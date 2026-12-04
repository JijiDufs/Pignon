import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/pignon/providers";
import { INDEXABLE, NO_INDEX, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// One family for the whole interface, and its mono partner for figures and dimensions.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

const description = "Pignon repère les commerces sans site web autour de toi, prépare leur maquette et t'aide à décrocher le rendez-vous.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Pignon, le radar à clients de ceux qui créent des sites web",
    template: "%s | Pignon",
  },
  description,
  applicationName: SITE_NAME,
  // No title or description here: each page's own are used for its share card.
  openGraph: { type: "website", siteName: SITE_NAME, locale: "fr_FR" },
  twitter: { card: "summary_large_image" },
  // One switch for the whole public site (see src/lib/site.ts): closed while it is a prototype with invented
  // businesses and simulated plans. The application, the sign-in pages and the mockups set their own, always closed.
  robots: INDEXABLE ? { index: true, follow: true } : NO_INDEX,
};

export const viewport: Viewport = {
  themeColor: "#fafafa",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${geist.variable} ${geistMono.variable} h-full`}>
      <head>
        {/* The map tiles come from another host: open the connection while the page parses. */}
        <link rel="preconnect" href="https://tiles.openfreemap.org" crossOrigin="" />
      </head>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
