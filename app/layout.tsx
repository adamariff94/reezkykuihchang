import type { Metadata, Viewport } from "next";
import { Nunito, Baloo_2 } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { shop } from "@/lib/shop";

// Every page is pre-built at deploy time. Build fails if something makes a page server-rendered.
export const ensureStatic = "navigation";

const body = Nunito({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Baloo_2({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-heading", display: "swap" });

const description =
  "Bakchang halal buatan sendiri di Kuching. Chang daging & ayam, nasi itik. Open order setiap minggu, hantar sekitar Kuching, Miri & Bintulu. Homemade halal bakchang (kuih chang) in Kuching, Sarawak.";

export const metadata: Metadata = {
  metadataBase: new URL(shop.siteUrl),
  title: { default: "Reezky Kuih Chang | Bakchang Halal Kuching", template: "%s | Reezky Kuih Chang" },
  description,
  keywords: ["bakchang halal Kuching", "kuih chang Kuching", "bakchang halal", "chang daging", "chang ayam", "nasi itik Kuching", "Reezky Kuih Chang"],
  openGraph: { type: "website", locale: "ms_MY", alternateLocale: "en_MY", siteName: shop.name, title: "Reezky Kuih Chang | Bakchang Halal Kuching", description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#2e6b30" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms" className={`${body.variable} ${heading.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <LangProvider>
          <Header />
          {children}
          <Footer />
        </LangProvider>
      </body>
    </html>
  );
}
