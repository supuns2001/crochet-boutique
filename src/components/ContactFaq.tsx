"use client";

import dynamic from "next/dynamic";
import type { FaqItem } from "@/data/site";

const FaqAccordion = dynamic(
  () => import("@/components/FaqAccordion").then((mod) => mod.FaqAccordion),
  {
    loading: () => (
      <div aria-label="Loading frequently asked questions">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className={`border-t border-beige py-7 ${
              index === 4 ? "border-b border-beige" : ""
            }`}
          >
            <div className="h-8 w-3/4 bg-cream" />
          </div>
        ))}
      </div>
    ),
  },
);

export interface ContactFaqProps {
  items: readonly FaqItem[];
}

export function ContactFaq({ items }: ContactFaqProps) {
  return <FaqAccordion items={items} />;
}
