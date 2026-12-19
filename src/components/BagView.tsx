"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useBag } from "@/components/BagProvider";
import { ProductCard } from "@/components/ProductCard";
import { getBlurDataUrl } from "@/lib/blur-placeholders";
import type {
  InteractiveProductItem,
  ProductSize,
} from "@/lib/product-types";
import { buildWhatsAppUrl } from "@/data/site";
import { formatLKR } from "@/lib/format";

const QuickViewModal = dynamic(
  () =>
    import("@/components/QuickViewModal").then((mod) => mod.QuickViewModal),
  { ssr: false },
);

export interface BagViewProps {
  catalog: InteractiveProductItem[];
}

type OrderSubmissionState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string }
  | { status: "success"; whatsappUrl: string; total: number };

interface OrderApiSuccess {
  ok: true;
  total: number;
  whatsappMessage: string;
  whatsappUrl?: string;
  emailSent: boolean;
}

interface OrderApiError {
  error?: string;
}

export function BagView({ catalog }: BagViewProps) {
  const { items, add, remove, setQty, count, subtotal } = useBag();
  const [customerName, setCustomerName] = useState("");
  const [note, setNote] = useState("");
  const [orderState, setOrderState] = useState<OrderSubmissionState>({
    status: "idle",
  });
  const [selectedProduct, setSelectedProduct] =
    useState<InteractiveProductItem | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage("");
    }, 3200);
  }, []);

  const productById = useMemo(
    () => new Map(catalog.map((product) => [product.id, product])),
    [catalog],
  );

  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = productById.get(item.id);
          if (!product) return null;
          return {
            item,
            product,
            lineTotal: product.price * item.qty,
          };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [items, productById],
  );

  const recommendations = useMemo(() => {
    const inBagIds = new Set(lines.map((entry) => entry.product.id));
    return catalog.filter((product) => !inBagIds.has(product.id)).slice(0, 3);
  }, [catalog, lines]);

  const handleAddToBag = useCallback(
    (product: InteractiveProductItem, size: ProductSize = "M", qty = 1) => {
      add(product.id, size, qty);
      setOrderState({ status: "idle" });
      showToast(`${product.name} added to your bag`);
    },
    [add, showToast],
  );

  const handleSendOrder = useCallback(async () => {
    if (lines.length === 0 || orderState.status === "submitting") return;

    setOrderState({ status: "submitting" });

    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map(({ product, item }) => ({
            slug: product.slug,
            size: item.size,
            qty: item.qty,
          })),
          customerName: customerName.trim(),
          note: note.trim(),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as
        | OrderApiSuccess
        | OrderApiError;

      if (!response.ok || !("ok" in payload && payload.ok)) {
        const errorMessage =
          ("error" in payload && payload.error) ||
          "We could not prepare your order right now. Please try again.";
        setOrderState({ status: "error", message: errorMessage });
        return;
      }

      const whatsappUrl =
        payload.whatsappUrl || buildWhatsAppUrl(payload.whatsappMessage);

      setOrderState({
        status: "success",
        whatsappUrl,
        total: payload.total,
      });

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setOrderState({
        status: "error",
        message:
          "Network error while preparing your order. Please check your connection and try again.",
      });
    }
  }, [customerName, lines, note, orderState.status]);

  const lede =
    count > 0
      ? `${count} ${count === 1 ? "piece" : "pieces"} ready to send to WhatsApp.`
      : "Nothing here yet.";

  const isSubmitting = orderState.status === "submitting";

  return (
    <div>
      {/* Page Head */}
      <section className="relative overflow-hidden bg-ivory px-6 pt-14 pb-9 md:px-16 md:pt-[88px] md:pb-9">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2.5 font-body text-[12px] font-medium leading-none tracking-[0.2em] uppercase text-terracotta-hover"
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center transition-colors hover:text-cocoa"
          >
            Home
          </Link>
          <span aria-hidden="true" className="block h-px w-7 bg-sand" />
          <span aria-current="page">Bag</span>
        </nav>

        <h1 className="m-0 font-heading text-[clamp(46px,6.2vw,92px)] font-normal leading-none tracking-[-0.01em] text-cocoa">
          <span className="line-wipe">
            <span style={{ animationDelay: "0.05s" }}>
              Your <em className="italic text-terracotta">bag.</em>
            </span>
          </span>
        </h1>

        <p className="mt-7 max-w-[520px] font-body text-[17px] font-normal leading-[1.7] text-cocoa-soft">
          {lede}
        </p>
      </section>

      {/* Bag body */}
      <section className="bg-ivory px-6 pt-6 pb-[104px] md:px-16">
        {/* Progress bar */}
        <ol className="mb-14 flex list-none gap-3 p-0 font-body text-[11px] font-semibold leading-[1.4] tracking-[0.14em] uppercase sm:gap-4 sm:tracking-[0.16em]">
          <li className="flex-1 border-t-2 border-terracotta pt-4 text-cocoa">
            1 · Your bag
          </li>
          <li
            className={`flex-1 border-t-2 pt-4 ${
              orderState.status === "success"
                ? "border-terracotta text-cocoa"
                : "border-beige text-cocoa-muted"
            }`}
          >
            2 · Confirm on WhatsApp
          </li>
          <li className="flex-1 border-t-2 border-beige pt-4 text-cocoa-muted">
            3 · We stitch &amp; deliver
          </li>
        </ol>

        {lines.length > 0 ? (
          <div className="grid grid-cols-1 items-start gap-12 min-[1101px]:grid-cols-[1.5fr_1fr] min-[1101px]:gap-[72px]">
            {/* Line items */}
            <div>
              {lines.map(({ product, item, lineTotal }, index) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className={`grid grid-cols-[96px_1fr] items-center gap-4 border-t border-beige py-7 md:grid-cols-[132px_1fr_auto] md:gap-7 ${
                    index === lines.length - 1 ? "border-b border-beige" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    aria-label={`View ${product.name}`}
                    className="relative h-[120px] w-24 cursor-pointer overflow-hidden border-0 bg-[radial-gradient(circle_at_50%_38%,#F7F1E8_0%,#EADFCF_100%)] p-0 md:h-[165px] md:w-[132px]"
                  >
                    <Image
                      src={product.cutout.src}
                      alt={product.cutout.alt}
                      fill
                      sizes="(max-width: 768px) 96px, 132px"
                      placeholder="blur"
                      blurDataURL={getBlurDataUrl(product.cutout.src)}
                      className="object-contain p-2"
                    />
                  </button>

                  <div>
                    <h2 className="mb-0 font-heading text-[28px] font-normal leading-[1.1] text-cocoa">
                      <Link
                        href={`/shop/${product.slug}`}
                        className="inline-flex min-h-[44px] items-center transition-colors hover:text-terracotta"
                      >
                        {product.name}
                      </Link>
                    </h2>
                    <p className="mb-4 font-body text-[14px] font-normal leading-[1.6] text-cocoa-muted">
                      Size {item.size} · {product.color}
                    </p>

                    <div className="inline-flex items-center border border-beige">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${product.name}`}
                        disabled={item.qty <= 1 || isSubmitting}
                        onClick={() => {
                          setQty(item.id, item.size, Math.max(1, item.qty - 1));
                          setOrderState({ status: "idle" });
                        }}
                        className="flex h-[46px] w-11 cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-normal leading-none text-cocoa transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        −
                      </button>
                      <span
                        aria-live="polite"
                        className="min-w-[30px] text-center font-body text-[14px] font-semibold leading-none text-cocoa"
                      >
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${product.name}`}
                        disabled={item.qty >= 9 || isSubmitting}
                        onClick={() => {
                          setQty(item.id, item.size, Math.min(9, item.qty + 1));
                          setOrderState({ status: "idle" });
                        }}
                        className="flex h-[46px] w-11 cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-normal leading-none text-cocoa transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="col-start-2 text-left md:col-start-auto md:text-right">
                    <div className="font-body text-[16px] font-medium leading-[1.2] text-cocoa">
                      {formatLKR(lineTotal)}
                    </div>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        remove(item.id, item.size);
                        setOrderState({ status: "idle" });
                      }}
                      className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center border-0 bg-transparent px-0 font-body text-[12px] font-medium leading-[1.4] tracking-[0.1em] uppercase text-cocoa-muted transition-colors hover:text-terracotta disabled:cursor-not-allowed disabled:opacity-40 md:mt-2"
                    >
                      <span className="border-b border-sand-placeholder py-0.5 transition-colors hover:border-terracotta">
                        Remove
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Sticky Order Summary */}
            <aside className="bg-cream px-7 py-9 md:px-9 md:py-10 min-[1101px]:sticky min-[1101px]:top-[100px]">
              <h2 className="mb-6 font-heading text-[36px] font-normal leading-none text-cocoa">
                Order summary
              </h2>

              <div className="flex justify-between gap-4 py-3 font-body text-[15px] leading-[1.4] text-cocoa-soft">
                <span>Pieces</span>
                <span>{count}</span>
              </div>
              <div className="flex justify-between gap-4 py-3 font-body text-[15px] leading-[1.4] text-cocoa-soft">
                <span>Subtotal</span>
                <span>{formatLKR(subtotal)}</span>
              </div>
              <div className="flex justify-between gap-4 py-3 font-body text-[15px] leading-[1.4] text-cocoa-soft">
                <span>Delivery</span>
                <span>Quoted on WhatsApp</span>
              </div>

              <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-sand pt-5 pb-3 font-body text-[18px] font-medium leading-[1.3] text-cocoa">
                <span>Total</span>
                <strong className="font-heading text-[34px] font-normal leading-none text-cocoa">
                  {formatLKR(subtotal)}
                </strong>
              </div>

              <label
                htmlFor="bag-customer-name"
                className="mt-4 mb-1.5 block font-body text-[11px] font-semibold leading-none tracking-[0.16em] uppercase text-terracotta-hover"
              >
                Your name (optional)
              </label>
              <input
                id="bag-customer-name"
                type="text"
                autoComplete="name"
                maxLength={100}
                value={customerName}
                disabled={isSubmitting}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Nimali"
                className="mb-3.5 block min-h-[44px] w-full border border-beige bg-ivory px-3.5 py-2.5 font-body text-[15px] leading-[1.5] text-cocoa placeholder:text-sand-placeholder focus:border-terracotta disabled:opacity-60"
              />

              <label
                htmlFor="bag-order-note"
                className="mb-1.5 block font-body text-[11px] font-semibold leading-none tracking-[0.16em] uppercase text-terracotta-hover"
              >
                Order note (optional)
              </label>
              <textarea
                id="bag-order-note"
                maxLength={1000}
                value={note}
                disabled={isSubmitting}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Add a note: colour wish, measurements, a date you need it by"
                className="mb-[22px] block min-h-[88px] w-full resize-y border border-beige bg-ivory p-3.5 font-body text-[15px] leading-[1.5] text-cocoa placeholder:text-sand-placeholder focus:border-terracotta disabled:opacity-60"
              />

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSendOrder}
                className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-3 border border-terracotta bg-terracotta px-8 font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-white transition-colors duration-300 hover:border-terracotta-hover hover:bg-terracotta-hover disabled:cursor-wait disabled:opacity-65"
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
                {isSubmitting ? "Preparing order…" : "Send order on WhatsApp"}
              </button>

              {orderState.status === "error" && (
                <p
                  role="alert"
                  className="mt-4 mb-0 border border-terracotta/40 bg-ivory px-4 py-3 font-body text-[13px] font-medium leading-[1.6] text-terracotta-hover"
                >
                  {orderState.message}
                </p>
              )}

              {orderState.status === "success" && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 border border-olive/35 bg-ivory px-4 py-3.5 text-center font-body text-[13px] leading-[1.6] text-cocoa"
                >
                  <p className="m-0 font-medium text-olive">
                    Order verified ({formatLKR(orderState.total)}) — WhatsApp
                    opened in a new tab.
                  </p>
                  <a
                    href={orderState.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-block border-b border-cocoa font-semibold tracking-[0.08em] uppercase text-cocoa hover:border-terracotta hover:text-terracotta"
                  >
                    Open WhatsApp message →
                  </a>
                </div>
              )}

              <p className="mt-4 mb-0 text-center font-body text-[13px] leading-[1.6] text-cocoa-muted">
                No payment taken here. We confirm stock, delivery and payment
                with you on WhatsApp.
              </p>

              <div className="mt-4 text-center">
                <Link
                  href="/shop"
                  className="inline-flex min-h-[44px] items-center border-b border-cocoa font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa transition-colors hover:border-terracotta hover:text-terracotta"
                >
                  Continue shopping
                </Link>
              </div>
            </aside>
          </div>
        ) : (
          /* Empty state */
          <div className="pt-[72px] pb-10 text-center">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="mx-auto mb-6 text-terracotta"
            >
              <path d="M5 8h14l-1 12H6L5 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <h2 className="mb-3 font-heading text-[clamp(36px,4vw,56px)] font-normal leading-[1.05] text-cocoa">
              Your bag is empty
            </h2>
            <p className="mx-auto mb-8 max-w-[420px] font-body text-[16px] font-normal leading-[1.7] text-cocoa-soft">
              Nothing here yet. Browse the shop and add something handmade you
              love.
            </p>
            <Link
              href="/shop"
              className="group inline-flex min-h-[52px] items-center justify-center gap-3 border border-terracotta bg-terracotta px-[34px] font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-white transition-colors duration-300 hover:border-terracotta-hover hover:bg-terracotta-hover"
            >
              Browse the shop
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-300 group-hover:translate-x-[5px]"
              >
                →
              </span>
            </Link>
          </div>
        )}

        {/* You may also like */}
        {recommendations.length > 0 && (
          <div className="mt-24">
            <p className="mb-5 font-body text-[12px] font-medium leading-[1.2] tracking-[0.24em] uppercase text-terracotta-hover">
              You may also like
            </p>
            <h2 className="mb-10 font-heading text-[clamp(40px,5vw,72px)] font-normal leading-[1.02] tracking-[-0.01em] text-cocoa">
              Stitched for you.
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {recommendations.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  variant="shop"
                  onQuickView={setSelectedProduct}
                  onAdd={(item) => handleAddToBag(item, "M", 1)}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {selectedProduct && (
        <QuickViewModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToBag={handleAddToBag}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-7 left-1/2 z-50 flex -translate-x-1/2 items-center gap-[18px] bg-cocoa px-[22px] py-3.5 font-body text-[14px] font-medium leading-[1.3] text-ivory shadow-[0_24px_50px_-20px_rgba(0,0,0,0.5)] animate-[toast_0.5s_cubic-bezier(0.2,0.8,0.2,1)_both] motion-reduce:animate-none"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
