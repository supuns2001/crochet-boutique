"use client";

import { useId, useState } from "react";
import type { FaqItem } from "@/data/site";

export interface FaqAccordionProps {
  items: readonly FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);
  const baseId = useId();

  return (
    <div>
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${baseId}-faq-btn-${index}`;
        const panelId = `${baseId}-faq-panel-${index}`;

        return (
          <div
            key={item.question}
            className={`border-t border-beige ${
              index === items.length - 1 ? "border-b border-beige" : ""
            }`}
          >
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
                className="flex w-full cursor-pointer items-center justify-between gap-6 border-0 bg-transparent py-7 text-left font-heading text-[clamp(24px,2.4vw,32px)] font-normal leading-[1.15] text-cocoa"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="relative h-5 w-5 flex-none"
                >
                  <span className="absolute top-[9px] right-0 left-0 h-px bg-cocoa" />
                  <span
                    className={`absolute top-[9px] right-0 left-0 h-px bg-cocoa transition-transform duration-500 ease-boutique motion-reduce:transition-none ${
                      isOpen ? "rotate-0" : "rotate-90"
                    }`}
                  />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows] duration-[600ms] ease-boutique motion-reduce:transition-none ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div
                aria-hidden={!isOpen}
                className={`overflow-hidden ${isOpen ? "visible" : "invisible"}`}
              >
                <p className="m-0 max-w-[640px] pb-7 font-body text-[16px] font-normal leading-[1.75] text-cocoa-soft">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
