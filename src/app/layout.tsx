import type { Metadata, Viewport } from "next";
import { Literata, Manrope } from "next/font/google";
import { DEFAULT_DESCRIPTION, DEFAULT_KEYWORDS, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const literata = Literata({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-literata",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | Book publishing in Port Harcourt, Nigeria`, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  keywords: DEFAULT_KEYWORDS,
  icons: { icon: "/favicon.jpg" },
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_NG", images: ["/favicon.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#3c1304",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${literata.variable} ${manrope.variable}`}>
      <head>
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}.scene{min-height:0!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
