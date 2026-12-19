"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getBlurDataUrl } from "@/lib/blur-placeholders";
import type { HomeProductCardItem } from "@/lib/product-types";
import { formatLKR } from "@/lib/format";
import { useBag } from "@/components/BagProvider";

export interface ProductCardData extends HomeProductCardItem {
  color?: string;
  description?: string;
}

export interface ProductCardProps<T extends ProductCardData = ProductCardData> {
  product: T;
  variant?: "home" | "shop";
  href?: string;
  eager?: boolean;
  onQuickView?: (product: T) => void;
  onAdd?: (product: T) => void;
  className?: string;
}

export function ProductCard<T extends ProductCardData>({
  product,
  variant = "shop",
  href,
  eager = false,
  onQuickView,
  onAdd,
  className = "",
}: ProductCardProps<T>) {
  const { add } = useBag();
  const [hovered, setHovered] = useState(false);
  const [modelRequested, setModelRequested] = useState(false);

  const hasModel = Boolean(product.model);
  const isHome = variant === "home";
  const isSoldOut = product.status === "sold-out";
  const statusLabel = isSoldOut ? "Sold out" : "Available";

  const imageSizes = isHome
    ? "(max-width: 860px) 46vw, 25vw"
    : "(max-width: 560px) 384px, (max-width: 1100px) 46vw, 31vw";

  const tileClasses = [
    "product-tile relative block w-full overflow-hidden border-0 p-0 text-left cursor-pointer",
    "bg-[radial-gradient(circle_at_50%_38%,#F7F1E8_0%,#EADFCF_100%)]",
    isHome
      ? "aspect-[4/5] min-[861px]:aspect-auto min-[861px]:h-[430px]"
      : "aspect-[4/5]",
    "transition-[box-shadow,transform,opacity] duration-700 ease-boutique motion-reduce:transition-opacity",
    hovered
      ? "shadow-[0_36px_60px_-24px_rgba(57,40,32,0.55)]"
      : "shadow-none",
  ].join(" ");

  const cutoutClasses = [
    "object-contain transition-[transform,opacity] duration-[900ms] ease-boutique motion-reduce:transition-opacity",
    hovered && hasModel
      ? "opacity-0"
      : hovered && !hasModel
        ? "opacity-100 scale-[1.08] -rotate-2 motion-reduce:scale-100 motion-reduce:rotate-0"
        : "opacity-100 scale-100 rotate-0",
  ].join(" ");

  const modelClasses = [
    "object-cover object-[50%_22%] transition-opacity duration-700 ease-out",
    hovered ? "opacity-100" : "opacity-0",
  ].join(" ");

  const tileInner = (
    <>
      {!isHome && (
        <span className="absolute top-3.5 left-3.5 z-[3] inline-flex items-center gap-2 bg-ivory/95 px-3 py-2 font-body text-[11px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa">
          <span
            aria-hidden="true"
            className={`h-[7px] w-[7px] rounded-full ${
              isSoldOut ? "bg-[#8A7467]" : "bg-[#6F7F3F]"
            }`}
          />
          {statusLabel}
        </span>
      )}

      {isHome && isSoldOut && (
        <span className="absolute top-3.5 left-3.5 z-[3] inline-flex items-center gap-2 bg-ivory/95 px-3 py-2 font-body text-[11px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa">
          <span
            aria-hidden="true"
            className="h-[7px] w-[7px] rounded-full bg-[#8A7467]"
          />
          Sold out
        </span>
      )}

      {isHome && hasModel && !isSoldOut && (
        <span
          className={`absolute top-3.5 left-3.5 z-[3] bg-ivory/92 px-3 py-2 font-body text-[11px] font-semibold leading-none tracking-[0.16em] uppercase text-cocoa transition-[opacity,transform] duration-500 ease-boutique motion-reduce:transition-opacity ${
            hovered
              ? "translate-y-0 opacity-100 delay-300"
              : "-translate-y-2 opacity-0"
          }`}
        >
          On model
        </span>
      )}

      <Image
        src={product.cutout.src}
        alt={product.cutout.alt}
        fill
        quality={65}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        sizes={imageSizes}
        placeholder="blur"
        blurDataURL={getBlurDataUrl(product.cutout.src)}
        className={cutoutClasses}
      />

      {product.model && modelRequested && (
        <Image
          src={product.model.src}
          alt={product.model.alt}
          fill
          quality={65}
          sizes={imageSizes}
          placeholder="blur"
          blurDataURL={getBlurDataUrl(product.model.src)}
          className={modelClasses}
        />
      )}

      <span
        className={`absolute right-4 bottom-4 left-4 z-[3] flex min-h-[44px] items-center justify-center bg-ivory font-body text-[12px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa transition-[opacity,transform] duration-300 ease-boutique [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 ${
          hovered ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        Quick view
      </span>
    </>
  );

  const handleAdd = () => {
    if (isSoldOut) return;
    if (onAdd) {
      onAdd(product);
    } else {
      add(product.id, "M", 1);
    }
  };

  return (
    <article
      data-hovered={hovered ? "true" : "false"}
      data-has-model={hasModel ? "true" : "false"}
      onMouseEnter={() => {
        setHovered(true);
        if (hasModel) setModelRequested(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => {
        setHovered(true);
        if (hasModel) setModelRequested(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setHovered(false);
        }
      }}
      className={`product-card relative z-[1] ${className}`.trim()}
    >
      {href && !onQuickView ? (
        <Link
          href={href}
          aria-label={`View ${product.name}`}
          className={tileClasses}
        >
          {tileInner}
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => onQuickView?.(product)}
          aria-label={`View ${product.name}`}
          className={tileClasses}
        >
          {tileInner}
        </button>
      )}

      {isHome ? (
        <div className="transition-opacity duration-500">
          <h3 className="mt-2.5 mb-0 font-heading text-[24px] font-normal leading-[1.1] text-cocoa">
            <Link
              href={`/shop/${product.slug}`}
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-terracotta"
            >
              {product.name}
            </Link>
          </h3>
          <p className="m-0 font-body text-[15px] font-medium leading-[1.4] text-cocoa">
            {formatLKR(product.price)}
          </p>
          <p
            className={`m-0 font-body text-[13px] font-medium leading-[1.4] ${
              isSoldOut ? "text-rust" : "text-olive"
            }`}
          >
            ● {statusLabel}
          </p>
        </div>
      ) : (
        <div className="pt-3 transition-opacity duration-500">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="mb-0 font-heading text-[28px] font-normal leading-[1.1] text-cocoa">
                <Link
                  href={`/shop/${product.slug}`}
                  className="inline-flex min-h-[44px] items-center transition-colors hover:text-terracotta"
                >
                  {product.name}
                </Link>
              </h3>
              <p className="m-0 font-body text-[15px] font-medium leading-[1.4] text-cocoa">
                {formatLKR(product.price)}
              </p>
              {product.color && (
                <span className="mt-1 block font-body text-[13px] font-normal leading-[1.4] text-cocoa-muted">
                  {product.color}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleAdd}
              className="min-h-[44px] flex-none cursor-pointer border border-cocoa bg-transparent px-[18px] font-body text-[11px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa transition-colors duration-300 hover:bg-cocoa hover:text-ivory disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSoldOut ? "Sold out" : "+ Add"}
            </button>
          </div>

          {product.description && (
            <p className="mt-2.5 mb-0 line-clamp-2 font-body text-[13px] font-normal leading-[1.6] text-cocoa-soft">
              {product.description}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
