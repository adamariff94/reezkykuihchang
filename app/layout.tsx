import type { Metadata, Viewport } from "next";
import { Nunito, Baloo_2 } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Motion } from "@/components/Motion";
import { ScrollFx } from "@/components/ScrollFx";
import { MotionProvider } from "@/components/Fx";
import { shop } from "@/lib/shop";

// Every page is pre-built at deploy time. Build fails if something makes a page server-rendered.
export const ensureStatic = "navigation";

const body = Nunito({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Baloo_2({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-heading", display: "swap" });

const description =
  "Homemade halal bakchang (kuih chang) in Kuching, Sarawak. Beef Chang and Chicken Chang from a family recipe of 10 years. Pre-order for delivery around Kuching, and gift boxes for every occasion.";

export const metadata: Metadata = {
  metadataBase: new URL(shop.siteUrl),
  title: { default: "Reezky Kuih Chang | Halal Bakchang in Kuching", template: "%s | Reezky Kuih Chang" },
  description,
  keywords: ["bakchang halal Kuching", "kuih chang Kuching", "bakchang halal", "beef chang", "chicken chang", "chang daging", "chang ayam", "Reezky Kuih Chang"],
  openGraph: { type: "website", locale: "en_MY", siteName: shop.name, title: "Reezky Kuih Chang | Halal Bakchang in Kuching", description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#f4e7cc" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <MotionProvider>
          <Header />
          {children}
          <Footer />
        </MotionProvider>
        <Motion />
        <ScrollFx />
      </body>
    </html>
  );
}
