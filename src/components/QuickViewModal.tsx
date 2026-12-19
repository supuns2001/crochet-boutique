"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getBlurDataUrl } from "@/lib/blur-placeholders";
import type {
  InteractiveProductItem,
  ProductSize,
} from "@/lib/product-types";
import { formatLKR } from "@/lib/format";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/data/site";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export interface QuickViewModalProps {
  product: InteractiveProductItem;
  onClose: () => void;
  onAddToBag: (
    product: InteractiveProductItem,
    size: ProductSize,
    qty: number,
  ) => void;
}

export function QuickViewModal({
  product,
  onClose,
  onAddToBag,
}: QuickViewModalProps) {
  const defaultSize: ProductSize = product.sizes.includes("M")
    ? "M"
    : (product.sizes[0] ?? "M");

  const [view, setView] = useState<"cutout" | "model">("cutout");
  const [size, setSize] = useState<ProductSize>(defaultSize);
  const [qty, setQty] = useState(1);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const hasModel = Boolean(product.model);
  const isSoldOut = product.status === "sold-out";
  const showingModel = view === "model" && hasModel;

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab") {
        const container = dialogRef.current;
        if (!container) return;

        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !container.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !container.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const whatsappUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.brandName}! I would like to order the ${product.name} (size ${size}, qty ${qty}, ${formatLKR(product.price * qty)}). Is it available?`,
  );

  const handleAdd = () => {
    if (isSoldOut) return;
    onAddToBag(product, size, qty);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/62 p-6 backdrop-blur-[6px] animate-[fadein_0.35s_both] motion-reduce:animate-none">
      <button
        type="button"
        aria-label="Close quick view"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default border-0 bg-transparent"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="relative grid max-h-[calc(100vh-48px)] w-full max-w-[1040px] grid-cols-1 overflow-y-auto bg-ivory animate-[pmin_0.6s_cubic-bezier(0.2,0.8,0.2,1)_both] motion-reduce:animate-none md:grid-cols-[1.05fr_1fr]"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3.5 right-3.5 z-[5] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-ivory/94 text-cocoa transition-colors hover:bg-cream"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        {/* Image panel */}
        <div className="relative min-h-[380px] overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#F7F1E8_0%,#EADFCF_100%)] md:min-h-[560px]">
          {isSoldOut && (
            <span className="absolute top-3.5 left-3.5 z-[3] inline-flex items-center gap-2 bg-ivory/95 px-3 py-2 font-body text-[11px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa">
              <span
                aria-hidden="true"
                className="h-[7px] w-[7px] rounded-full bg-[#8A7467]"
              />
              Sold out
            </span>
          )}

          <Image
            src={product.cutout.src}
            alt={product.cutout.alt}
            fill
            sizes="(max-width: 768px) 100vw, 520px"
            placeholder="blur"
            blurDataURL={getBlurDataUrl(product.cutout.src)}
            className={`object-contain p-7 transition-opacity duration-[600ms] ease-out ${
              showingModel ? "opacity-0" : "opacity-100"
            }`}
          />

          {product.model && (
            <Image
              src={product.model.src}
              alt={product.model.alt}
              fill
              sizes="(max-width: 768px) 100vw, 520px"
              placeholder="blur"
              blurDataURL={getBlurDataUrl(product.model.src)}
              className={`object-cover object-[50%_22%] transition-opacity duration-[600ms] ease-out ${
                showingModel ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {hasModel && (
            <div className="absolute bottom-4 left-4 z-[3] flex gap-2">
              <button
                type="button"
                aria-pressed={!showingModel}
                onClick={() => setView("cutout")}
                className={`min-h-[44px] cursor-pointer border px-4 font-body text-[11px] font-semibold leading-none tracking-[0.14em] uppercase transition-colors ${
                  !showingModel
                    ? "border-cocoa bg-cocoa text-ivory"
                    : "border-cocoa/40 bg-ivory/92 text-cocoa hover:border-cocoa"
                }`}
              >
                The piece
              </button>
              <button
                type="button"
                aria-pressed={showingModel}
                onClick={() => setView("model")}
                className={`min-h-[44px] cursor-pointer border px-4 font-body text-[11px] font-semibold leading-none tracking-[0.14em] uppercase transition-colors ${
                  showingModel
                    ? "border-cocoa bg-cocoa text-ivory"
                    : "border-cocoa/40 bg-ivory/92 text-cocoa hover:border-cocoa"
                }`}
              >
                On model
              </button>
            </div>
          )}
        </div>

        {/* Info panel */}
        <div className="flex flex-col p-8 md:px-11 md:pt-12 md:pb-10">
          <p className="mb-3.5 font-body text-[12px] font-medium leading-[1.2] tracking-[0.24em] uppercase text-terracotta-hover">
            {product.category}
          </p>

          <h2
            id="quick-view-title"
            className="mb-2.5 font-heading text-[clamp(34px,3.4vw,48px)] font-normal leading-[1.04] text-cocoa"
          >
            <Link
              href={`/shop/${product.slug}`}
              onClick={onClose}
              className="transition-colors hover:text-terracotta"
            >
              {product.name}
            </Link>
          </h2>

          <p className="mb-5 font-body text-[20px] font-medium leading-[1.2] text-cocoa">
            {formatLKR(product.price)}
          </p>

          <p className="mb-6 font-body text-[16px] font-normal leading-[1.7] text-cocoa-soft">
            {product.description}
          </p>

          <span className="mb-2.5 block font-body text-[11px] font-semibold leading-none tracking-[0.18em] uppercase text-terracotta-hover">
            Size
          </span>
          <div className="mb-6 flex flex-wrap gap-2">
            {product.sizes.map((option) => {
              const selected = size === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSize(option)}
                  className={`min-h-[46px] min-w-[52px] cursor-pointer border px-3.5 font-body text-[13px] font-semibold leading-none transition-colors duration-250 ${
                    selected
                      ? "border-cocoa bg-cocoa text-ivory"
                      : "border-beige bg-transparent text-cocoa hover:border-cocoa"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-beige">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((current) => Math.max(1, current - 1))}
                className="flex h-[46px] w-11 cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-normal leading-none text-cocoa transition-colors hover:bg-cream"
              >
                −
              </button>
              <span
                aria-live="polite"
                className="min-w-[30px] text-center font-body text-[14px] font-semibold leading-none text-cocoa"
              >
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((current) => Math.min(9, current + 1))}
                className="flex h-[46px] w-11 cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-normal leading-none text-cocoa transition-colors hover:bg-cream"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleAdd}
              className="inline-flex min-h-[52px] flex-1 cursor-pointer items-center justify-center border border-terracotta bg-terracotta px-8 font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-white transition-colors duration-300 hover:border-terracotta-hover hover:bg-terracotta-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSoldOut ? "Sold out" : "Add to bag"}
            </button>
          </div>

          <div className="mt-[22px] flex flex-wrap items-center gap-x-7 gap-y-2">
            <Link
              href={`/shop/${product.slug}`}
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center border-b border-cocoa font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa transition-colors hover:border-terracotta hover:text-terracotta"
            >
              View full details →
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center border-b border-cocoa font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa transition-colors hover:border-terracotta hover:text-terracotta"
            >
              Order this on WhatsApp
            </a>
          </div>

          <ul className="mt-5 list-none border-t border-sand-light pt-5 font-body text-[14px] font-normal leading-[1.9] text-cocoa-soft">
            <li className="flex items-center">
              <span
                aria-hidden="true"
                className="mr-3 inline-block h-[5px] w-[5px] rotate-45 bg-terracotta"
              />
              Colour: {product.color}
            </li>
            <li className="flex items-center">
              <span
                aria-hidden="true"
                className="mr-3 inline-block h-[5px] w-[5px] rotate-45 bg-terracotta"
              />
              Handmade in Sri Lanka, one piece at a time
            </li>
            <li className="flex items-center">
              <span
                aria-hidden="true"
                className="mr-3 inline-block h-[5px] w-[5px] rotate-45 bg-terracotta"
              />
              Made to measure on request
            </li>
            <li className="flex items-center">
              <span
                aria-hidden="true"
                className="mr-3 inline-block h-[5px] w-[5px] rotate-45 bg-terracotta"
              />
              Hand wash cool, reshape flat and dry in the shade
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
