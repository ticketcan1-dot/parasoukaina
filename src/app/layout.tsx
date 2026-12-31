import type { Metadata, Viewport } from "next";
import { Cairo, Montserrat, Mulish } from "next/font/google";
import { DESCRIPTION_SITE, TITRE_SITE, URL_SITE } from "@/lib/site";
import "./globals.css";

const mulish = Mulish({ variable: "--font-mulish", subsets: ["latin"], display: "swap" });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], display: "swap" });
const cairo = Cairo({ variable: "--font-cairo", subsets: ["arabic"], display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITE),
  title: { default: TITRE_SITE, template: `%s | ${TITRE_SITE}` },
  description: DESCRIPTION_SITE,
  openGraph: { type: "website", locale: "fr_MA", siteName: TITRE_SITE },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${mulish.variable} ${montserrat.variable} ${cairo.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">{children}</body>
    </html>
  );
}
