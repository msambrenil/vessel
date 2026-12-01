import {
  ADMIN_SESSION_COOKIE_NAME,
  readCookieValue,
  verifyAdminSessionToken,
} from "../../src/lib/admin/adminSessionToken";
import { serializeCookie } from "../_lib/cookies";

/**
 * Verifica del lado del servidor la validez de la cookie HttpOnly administrativa.
 * Evita cualquier manipulación de sessionStorage/localStorage en el cliente.
 */
export async function GET(request: Request): Promise<Response> {
  const token = readCookieValue(request.headers.get("cookie"), ADMIN_SESSION_COOKIE_NAME);
  const authorized = verifyAdminSessionToken(token);

  return Response.json(
    { authorized },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}

/**
 * Cierra la sesión administrativa expirando inmediatamente la cookie HttpOnly.
 */
export async function DELETE(): Promise<Response> {
  const expiredCookie = serializeCookie({
    name: ADMIN_SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return Response.json(
    { authorized: false },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Set-Cookie": expiredCookie,
      },
    }
  );
}
