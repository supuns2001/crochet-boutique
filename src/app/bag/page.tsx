import type { Metadata } from "next";
import { BagView } from "@/components/BagView";

export const metadata: Metadata = {
  title: "Bag",
  description:
    "Review your handmade crochet pieces and send your order directly on WhatsApp.",
};

export default function BagPage() {
  return <BagView />;
}
