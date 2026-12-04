import path from "path";
import type { IncomingMessage, ServerResponse } from "http";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const API_ROUTE_MAP: Record<string, string> = {
  "/api/admin/verify-passcode": "./api/admin/verify-passcode.ts",
  "/api/admin/session": "./api/admin/session.ts",
  "/api/system/version": "./api/system/version.ts",
  "/api/user/entitlements": "./api/user/entitlements.ts",
};

function readRawBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer | string) => {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function vesselLocalApiPlugin(): Plugin {
  return {
    name: "vessel-local-api",
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), "");
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) {
          process.env[key] = value;
        }
      }

      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const rawUrl = req.url || "/";
        const pathname = rawUrl.split("?")[0];
        const targetModule = API_ROUTE_MAP[pathname];

        if (!targetModule) {
          return next();
        }

        try {
          const method = (req.method || "GET").toUpperCase();
          const host = req.headers.host || "localhost:3001";
          const requestUrl = `http://${host}${rawUrl}`;

          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (value === undefined) continue;
            if (Array.isArray(value)) {
              for (const item of value) headers.append(key, item);
            } else {
              headers.set(key, value);
            }
          }

          const hasBody = method !== "GET" && method !== "HEAD";
          const bodyBuffer = hasBody ? await readRawBody(req) : undefined;
          const webRequest = new Request(requestUrl, {
            method,
            headers,
            body:
              hasBody && bodyBuffer && bodyBuffer.length > 0
                ? new Uint8Array(bodyBuffer)
                : undefined,
          });

          const mod = await server.ssrLoadModule(targetModule);
          const handler = mod[method] as
            | ((request: Request) => Promise<Response>)
            | undefined;

          if (typeof handler !== "function") {
            res.statusCode = 405;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: `Method ${method} not allowed` }));
            return;
          }

          const webResponse = await handler(webRequest);
          res.statusCode = webResponse.status;

          const getSetCookie = (
            webResponse.headers as Headers & { getSetCookie?: () => string[] }
          ).getSetCookie;
          const setCookies = typeof getSetCookie === "function" ? getSetCookie.call(webResponse.headers) : [];

          webResponse.headers.forEach((value, key) => {
            if (key.toLowerCase() === "set-cookie") return;
            res.setHeader(key, value);
          });

          if (setCookies.length > 0) {
            res.setHeader("Set-Cookie", setCookies);
          } else {
            const singleCookie = webResponse.headers.get("set-cookie");
            if (singleCookie) {
              res.setHeader("Set-Cookie", singleCookie);
            }
          }

          const arrayBuffer = await webResponse.arrayBuffer();
          res.end(Buffer.from(arrayBuffer));
        } catch (err) {
          console.error("[VESSEL Dev API Error]", err);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Internal server error" }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), vesselLocalApiPlugin()],
  define: {
    "import.meta.env.VITE_VERCEL_COMMIT_SHA": JSON.stringify(
      (process.env.VERCEL_GIT_COMMIT_SHA || "").trim()
    ),
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
  server: {
    port: 3001,
    strictPort: true,
    host: true,
  },
  preview: {
    port: 3001,
  },
  build: {
    outDir: "dist",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/firebase")) return "firebase";
          if (id.includes("node_modules/framer-motion")) return "framer-motion";
          if (id.includes("node_modules/lucide-react")) return "lucide";
        },
      },
    },
  },
});
