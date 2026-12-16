import type { Metadata, Viewport } from "next";
import { Archivo, Manrope } from "next/font/google";
import { SITE } from "@/lib/data";
import { carveCss } from "@/lib/carve";
import "./globals.css";

const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });

const description = "Trek three river-carved canyons in Guwang, Bali, with a local guide. See prices, the route, what to bring and how to book.";

// Share images must load from wherever this build is hosted.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : SITE.url),
  title: "Bali Hidden Canyon | Canyon trekking in Beji Guwang",
  description,
  alternates: { canonical: SITE.url },
  openGraph: {
    title: "Bali Hidden Canyon, Beji Guwang", description, url: "/", siteName: SITE.name, type: "website",
    images: [{ url: "/img/s-two.webp", width: 1600, height: 900, alt: "Amber rock walls and rushing water in the canyon" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#15191a", colorScheme: "light", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <head><style dangerouslySetInnerHTML={{ __html: carveCss() }} /></head>
      <body>{children}</body>
    </html>
  );
}
