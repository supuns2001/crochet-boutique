"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useBag } from "@/components/BagProvider";
import { ProductCard } from "@/components/ProductCard";
import { QuickViewModal } from "@/components/QuickViewModal";
import {
  PRODUCTS,
  getProductById,
  type Product,
  type ProductSize,
} from "@/data/products";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/data/site";
import { formatLKR } from "@/lib/format";

export function BagView() {
  const { items, add, remove, setQty, count, subtotal } = useBag();
  const [note, setNote] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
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

  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = getProductById(item.id);
          if (!product) return null;
          return {
            item,
            product,
            lineTotal: product.price * item.qty,
          };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [items],
  );

  const recommendations = useMemo(() => {
    const inBagIds = new Set(lines.map((entry) => entry.product.id));
    return PRODUCTS.filter((product) => !inBagIds.has(product.id)).slice(0, 3);
  }, [lines]);

  const whatsappUrl = useMemo(() => {
    const itemLines = lines
      .map(
        ({ product, item, lineTotal }) =>
          `• ${product.name} (size ${item.size}) x ${item.qty} = ${formatLKR(lineTotal)}`,
      )
      .join("\n");

    const trimmedNote = note.trim();
    const message =
      `Hello ${SITE_CONFIG.brandName}! I would like to order:\n` +
      `${itemLines}\n\n` +
      `Total: ${formatLKR(subtotal)}` +
      (trimmedNote ? `\nNote: ${trimmedNote}` : "") +
      `\n\nPlease confirm availability and delivery.`;

    return buildWhatsAppUrl(message);
  }, [lines, subtotal, note]);

  const handleAddToBag = useCallback(
    (product: Product, size: ProductSize = "M", qty = 1) => {
      add(product.id, size, qty);
      showToast(`${product.name} added to your bag`);
    },
    [add, showToast],
  );

  const lede =
    count > 0
      ? `${count} ${count === 1 ? "piece" : "pieces"} ready to send to WhatsApp.`
      : "Nothing here yet.";

  return (
    <div className="animate-[pgin_0.9s_cubic-bezier(0.2,0.8,0.2,1)_both] motion-reduce:animate-none">
      {/* Page Head */}
      <section className="relative overflow-hidden bg-ivory px-6 pt-14 pb-9 md:px-16 md:pt-[88px] md:pb-9">
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex items-center gap-2.5 font-body text-[12px] font-medium leading-none tracking-[0.2em] uppercase text-terracotta-hover"
        >
          <Link
            href="/"
            className="opacity-70 transition-opacity hover:opacity-100"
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
        <ol className="mb-14 flex list-none p-0 font-body text-[11px] font-semibold leading-none tracking-[0.16em] uppercase">
          <li className="flex-1 border-t-2 border-terracotta pt-4 text-cocoa">
            1 · Your bag
          </li>
          <li className="flex-1 border-t-2 border-beige pt-4 text-sand-placeholder">
            2 · Confirm on WhatsApp
          </li>
          <li className="flex-1 border-t-2 border-beige pt-4 text-sand-placeholder">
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
                      src={product.images.cutout}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 96px, 132px"
                      className="object-contain p-2"
                    />
                  </button>

                  <div>
                    <h2 className="mb-1.5 font-heading text-[28px] font-normal leading-[1.1] text-cocoa">
                      {product.name}
                    </h2>
                    <p className="mb-4 font-body text-[14px] font-normal leading-[1.6] text-cocoa-muted">
                      Size {item.size} · {product.color}
                    </p>

                    <div className="inline-flex items-center border border-beige">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${product.name}`}
                        disabled={item.qty <= 1}
                        onClick={() =>
                          setQty(item.id, item.size, Math.max(1, item.qty - 1))
                        }
                        className="flex h-[46px] w-[42px] cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-normal leading-none text-cocoa transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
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
                        disabled={item.qty >= 9}
                        onClick={() =>
                          setQty(item.id, item.size, Math.min(9, item.qty + 1))
                        }
                        className="flex h-[46px] w-[42px] cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-normal leading-none text-cocoa transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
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
                      onClick={() => remove(item.id, item.size)}
                      className="mt-2 inline-block cursor-pointer border-0 border-b border-sand-placeholder bg-transparent px-0 py-0.5 font-body text-[12px] font-medium leading-[1.4] tracking-[0.1em] uppercase text-cocoa-muted transition-colors hover:border-terracotta hover:text-terracotta md:mt-3.5"
                    >
                      Remove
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

              <label htmlFor="bag-order-note" className="sr-only">
                Order note (optional)
              </label>
              <textarea
                id="bag-order-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Add a note: colour wish, measurements, a date you need it by"
                className="mt-4 mb-[22px] block min-h-[88px] w-full resize-y border border-beige bg-ivory p-3.5 font-body text-[15px] leading-[1.5] text-cocoa placeholder:text-sand-placeholder focus:border-terracotta focus:outline-none"
              />

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 border border-terracotta bg-terracotta px-8 font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-white transition-colors duration-300 hover:border-terracotta-hover hover:bg-terracotta-hover"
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
                Send order on WhatsApp
              </a>

              <p className="mt-4 mb-0 text-center font-body text-[13px] leading-[1.6] text-cocoa-muted">
                No payment taken here. We confirm stock, delivery and payment
                with you on WhatsApp.
              </p>

              <div className="mt-5 text-center">
                <Link
                  href="/shop"
                  className="inline-block border-b border-cocoa py-3 font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa transition-colors hover:border-terracotta hover:text-terracotta"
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
