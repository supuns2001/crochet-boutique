import type { Metadata } from "next";
import { BagView } from "@/components/BagView";
import { getAllProducts, toInteractiveProduct } from "@/lib/products";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Bag",
    description:
      "Review your handmade crochet pieces and send your order directly on WhatsApp.",
    path: "/bag",
    image: "/images/d3decdf70900a796b31ddb225f383df7.jpg",
    imageAlt: "Handmade crochet fashion bag summary",
    noIndex: true,
  });
}

export default function BagPage() {
  const catalog = getAllProducts().map(toInteractiveProduct);
  return <BagView catalog={catalog} />;
}
