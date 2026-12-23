import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

/**
 * BACKEND_URL      Base URL of the NestJS API (server-only), e.g. https://api.parakletuspublishing.com.ng
 *                  The browser always talks to /api/v1 on this origin; we proxy it there, so the
 *                  session cookies stay first-party.
 * NEXT_PUBLIC_API_MOCK
 *                  "1" serves every /api/v1 call from in-browser fixtures (no backend needed).
 *                  Unset: ON in `next dev` when BACKEND_URL is missing, OFF otherwise.
 */
export default function config(phase: string): NextConfig {
  const backend = process.env.BACKEND_URL?.replace(/\/+$/, "");
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  const explicitMock = process.env.NEXT_PUBLIC_API_MOCK;
  const mock = explicitMock !== undefined && explicitMock !== "" ? (explicitMock === "1" ? "1" : "0") : isDev && !backend ? "1" : "0";

  return {
    reactStrictMode: true,
    poweredByHeader: false,
    env: {
      NEXT_PUBLIC_API_MOCK: mock,
      // EmailJS keys are public by design (they shipped in the Vite bundle too). The VITE_* names are
      // accepted so the existing Vercel settings keep working until they are renamed.
      NEXT_PUBLIC_EMAILJS_SERVICE_ID: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || process.env.VITE_SERVICE_ID || "",
      NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || process.env.VITE_TEMPLATE_ID || "",
      NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || process.env.VITE_PUBLIC_KEY || "",
    },
    async rewrites() {
      if (!backend || mock === "1") return [];
      return [{ source: "/api/v1/:path*", destination: `${backend}/api/v1/:path*` }];
    },
    async redirects() {
      // The old SPA served the barcode tool on two paths; keep both working.
      return [{ source: "/tools", destination: "/barcode-gen", permanent: true }];
    },
    async headers() {
      const privateHeaders = [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Cache-Control", value: "no-store" },
      ];
      return [
        { source: "/portal/:path*", headers: privateHeaders },
        { source: "/staff/:path*", headers: privateHeaders },
        {
          source: "/:path*",
          headers: [
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
            { key: "X-Frame-Options", value: "SAMEORIGIN" },
          ],
        },
      ];
    },
  };
}
