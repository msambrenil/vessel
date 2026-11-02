import type { Metadata, Viewport } from "next";
import "./globals.css";
import { VesselProvider } from "@/context/VesselContext";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import { AppShell } from "@/components/shell/AppShell";

export const metadata: Metadata = {
  title: "VESSEL — Built to Receive",
  description:
    "High-end carnal encounters and brutalist queer radar. The body is a vessel. Claim it.",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "VESSEL",
  },
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F4F8" },
    { media: "(prefers-color-scheme: dark)", color: "#060608" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 3,
  userScalable: true,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-glass-theme="dark" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var el=document.documentElement;el.setAttribute("data-glass-theme","dark");el.style.colorScheme="dark";el.classList.remove("light");el.classList.add("dark");var tcs=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<tcs.length;i++){tcs[i].setAttribute("content","#060608");}var cs=document.querySelector('meta[name="color-scheme"]');if(cs)cs.setAttribute("content","dark");}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className="bg-glass-canvas min-h-[100dvh] text-glass-primary antialiased transition-colors duration-200"
        suppressHydrationWarning
      >
        <VesselProvider>
          <PwaRegister />
          <AppShell>{children}</AppShell>
        </VesselProvider>
      </body>
    </html>
  );
}
