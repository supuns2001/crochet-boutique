import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { BagProvider } from "@/components/BagProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getAllProducts } from "@/lib/products";
import { SITE_CONFIG } from "@/data/site";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: "YOUR LABEL — Handmade Crochet Fashion",
    template: "%s | YOUR LABEL",
  },
  description:
    "One-of-one handmade crochet tops, sweaters, dresses and sets, stitched loop by loop in warm, earthy tones in Sri Lanka.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const priceMap = Object.fromEntries(
    getAllProducts().map((product) => [product.id, product.price]),
  );

  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-ivory font-body text-cocoa">
        <BagProvider priceMap={priceMap}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </BagProvider>
      </body>
    </html>
  );
}
