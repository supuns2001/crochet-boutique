"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type {
  InteractiveProductItem,
  ProductSize,
} from "@/lib/product-types";
import { useBag } from "@/components/BagProvider";
import { ProductCard } from "@/components/ProductCard";

const QuickViewModal = dynamic(
  () =>
    import("@/components/QuickViewModal").then((mod) => mod.QuickViewModal),
  { ssr: false },
);

export interface ShopCatalogProps {
  products: InteractiveProductItem[];
  initialProduct?: InteractiveProductItem | null;
}

export function ShopCatalog({
  products,
  initialProduct = null,
}: ShopCatalogProps) {
  const { add } = useBag();
  const [selectedProduct, setSelectedProduct] =
    useState<InteractiveProductItem | null>(initialProduct);
  const [toastMessage, setToastMessage] = useState<string>("");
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

  const handleAddToBag = useCallback(
    (product: InteractiveProductItem, size: ProductSize = "M", qty = 1) => {
      add(product.id, size, qty);
      showToast(`${product.name} added to your bag`);
    },
    [add, showToast],
  );

  const handleCloseModal = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  return (
    <>
      {products.length === 0 ? (
        <div className="py-20 text-center font-heading text-[34px] italic leading-[1.2] text-cocoa-soft">
          No pieces match this filter right now.
        </div>
      ) : (
        <div className="product-grid-shop">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              variant="shop"
              eager={index === 0}
              onQuickView={setSelectedProduct}
              onAdd={(item) => handleAddToBag(item, "M", 1)}
            />
          ))}
        </div>
      )}

      {selectedProduct && (
        <QuickViewModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={handleCloseModal}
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
