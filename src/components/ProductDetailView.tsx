"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useBag } from "@/components/BagProvider";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/data/site";
import { getBlurDataUrl } from "@/lib/blur-placeholders";
import { formatLKR } from "@/lib/format";
import type {
  InteractiveProductItem,
  ProductSize,
} from "@/lib/product-types";

export interface ProductDetailViewProps {
  product: InteractiveProductItem;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const { add } = useBag();
  const defaultSize: ProductSize = product.sizes.includes("M")
    ? "M"
    : (product.sizes[0] ?? "M");

  const [view, setView] = useState<"cutout" | "model">("cutout");
  const [size, setSize] = useState<ProductSize>(defaultSize);
  const [qty, setQty] = useState(1);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimerRef = useRef<number | null>(null);

  const hasModel = Boolean(product.model);
  const showingModel = view === "model" && hasModel;
  const isSoldOut = product.status === "sold-out";
  const statusLabel = isSoldOut ? "Sold out" : "Available";

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleAddToBag = useCallback(() => {
    if (isSoldOut) return;
    add(product.id, size, qty);
    setToastMessage(`${product.name} added to your bag`);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage("");
    }, 3200);
  }, [add, isSoldOut, product.id, product.name, qty, size]);

  const whatsappUrl = buildWhatsAppUrl(
    isSoldOut
      ? `Hello ${SITE_CONFIG.brandName}! Could you let me know if the ${product.name} (size ${size}) will be restocked or made to order?`
      : `Hello ${SITE_CONFIG.brandName}! I would like to order the ${product.name} (size ${size}, qty ${qty}, ${formatLKR(product.price * qty)}). Is it available?`,
  );

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.08fr_1fr] lg:gap-20">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#F7F1E8_0%,#EADFCF_100%)] lg:min-h-[600px]">
            <span className="absolute top-4 left-4 z-[3] inline-flex items-center gap-2 bg-ivory/95 px-3.5 py-2 font-body text-[11px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa">
              <span
                aria-hidden="true"
                className={`h-[7px] w-[7px] rounded-full ${
                  isSoldOut ? "bg-[#8A7467]" : "bg-[#6F7F3F]"
                }`}
              />
              {statusLabel}
            </span>

            <Image
              src={product.cutout.src}
              alt={product.cutout.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 640px) 384px, (max-width: 1024px) 92vw, 48vw"
              placeholder="blur"
              blurDataURL={getBlurDataUrl(product.cutout.src)}
              className={`object-contain p-8 transition-opacity duration-[600ms] ease-out ${
                showingModel ? "opacity-0" : "opacity-100"
              }`}
            />

            {product.model && showingModel && (
              <Image
                src={product.model.src}
                alt={product.model.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                placeholder="blur"
                blurDataURL={getBlurDataUrl(product.model.src)}
                className="object-cover object-[50%_22%] transition-opacity duration-[600ms] ease-out opacity-100"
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

          {product.model && (
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                aria-label={`Show ${product.name} cutout`}
                aria-pressed={!showingModel}
                onClick={() => setView("cutout")}
                className={`relative h-[116px] w-24 cursor-pointer overflow-hidden border bg-[radial-gradient(circle_at_50%_38%,#F7F1E8_0%,#EADFCF_100%)] p-0 transition-colors ${
                  !showingModel
                    ? "border-cocoa ring-1 ring-cocoa"
                    : "border-beige opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={product.cutout.src}
                  alt={product.cutout.alt}
                  fill
                  sizes="96px"
                  placeholder="blur"
                  blurDataURL={getBlurDataUrl(product.cutout.src)}
                  className="object-contain p-1.5"
                />
              </button>

              <button
                type="button"
                aria-label={`Show ${product.name} on model`}
                aria-pressed={showingModel}
                onClick={() => setView("model")}
                className={`relative h-[116px] w-24 cursor-pointer overflow-hidden border bg-cream p-0 transition-colors ${
                  showingModel
                    ? "border-cocoa ring-1 ring-cocoa"
                    : "border-beige opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={product.model.src}
                  alt={product.model.alt}
                  fill
                  sizes="96px"
                  placeholder="blur"
                  blurDataURL={getBlurDataUrl(product.model.src)}
                  className="object-cover object-[50%_22%]"
                />
              </button>
            </div>
          )}
        </div>

        {/* Details & Purchase Controls */}
        <div className="flex flex-col lg:pt-4">
          <p className="mb-4 font-body text-[12px] font-medium leading-[1.2] tracking-[0.24em] uppercase text-terracotta-hover">
            {product.category}
          </p>

          <h1 className="m-0 font-heading text-[clamp(42px,4.8vw,68px)] font-normal leading-[1.02] tracking-[-0.01em] text-cocoa">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <p className="m-0 font-body text-[22px] font-medium leading-[1.2] text-cocoa">
              {formatLKR(product.price)}
            </p>
            <span
              className={`font-body text-[13px] font-medium leading-none ${
                isSoldOut ? "text-rust" : "text-olive"
              }`}
            >
              ● {statusLabel}
            </span>
          </div>

          <p className="mt-7 mb-8 max-w-[500px] font-body text-[17px] font-normal leading-[1.75] text-cocoa-soft">
            {product.description}
          </p>

          {/* Size picker */}
          <span className="mb-2.5 block font-body text-[11px] font-semibold leading-none tracking-[0.18em] uppercase text-terracotta-hover">
            Size
          </span>
          <div className="mb-7 flex flex-wrap gap-2">
            {product.sizes.map((option) => {
              const selected = size === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSize(option)}
                  className={`min-h-[46px] min-w-[54px] cursor-pointer border px-3.5 font-body text-[13px] font-semibold leading-none transition-colors duration-250 ${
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

          {/* Quantity + Add to bag */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-beige">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={isSoldOut || qty <= 1}
                onClick={() => setQty((current) => Math.max(1, current - 1))}
                className="flex h-[52px] w-[44px] cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-normal leading-none text-cocoa transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
              >
                −
              </button>
              <span
                aria-live="polite"
                className="min-w-[34px] text-center font-body text-[14px] font-semibold leading-none text-cocoa"
              >
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={isSoldOut || qty >= 9}
                onClick={() => setQty((current) => Math.min(9, current + 1))}
                className="flex h-[52px] w-[44px] cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-normal leading-none text-cocoa transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleAddToBag}
              className="inline-flex min-h-[52px] flex-1 cursor-pointer items-center justify-center border border-terracotta bg-terracotta px-8 font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-white transition-colors duration-300 hover:border-terracotta-hover hover:bg-terracotta-hover disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isSoldOut ? "Sold out" : "Add to bag"}
            </button>
          </div>

          {/* Order on WhatsApp */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3.5 inline-flex min-h-[52px] w-full items-center justify-center gap-3 border border-cocoa bg-transparent px-8 font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa transition-colors duration-300 hover:bg-cocoa hover:text-ivory"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.3 15.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8Zm-3 4.2c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3l-1.9-.9c-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.5-.6.3-.5v-.5l-.9-2.1c-.2-.5-.4-.5-.6-.5H9Z" />
            </svg>
            {isSoldOut ? "Ask about restock on WhatsApp" : "Order on WhatsApp"}
          </a>

          <ul className="mt-8 list-none border-t border-sand-light pt-6 font-body text-[14px] font-normal leading-[2] text-cocoa-soft">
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

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-7 left-1/2 z-50 flex -translate-x-1/2 items-center gap-[18px] bg-cocoa px-[22px] py-3.5 font-body text-[14px] font-medium leading-[1.3] text-ivory shadow-[0_24px_50px_-20px_rgba(0,0,0,0.5)] animate-[toast_0.5s_cubic-bezier(0.2,0.8,0.2,1)_both] motion-reduce:animate-none"
        >
          <span>{toastMessage}</span>
          <Link
            href="/bag"
            className="border-b border-blush py-1 font-body text-[12px] font-semibold leading-none tracking-[0.14em] uppercase text-blush transition-colors hover:border-ivory hover:text-ivory"
          >
            View bag
          </Link>
        </div>
      )}
    </>
  );
}
