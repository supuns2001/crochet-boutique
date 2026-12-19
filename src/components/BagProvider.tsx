"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { ProductSize } from "@/lib/product-types";

export const BAG_STORAGE_KEY = "crochet-boutique-b-v1";
const MAX_QTY = 9;

export interface BagItem {
  id: string;
  size: ProductSize;
  qty: number;
}

export interface BagContextValue {
  items: BagItem[];
  add: (id: string, size?: ProductSize, qty?: number) => void;
  remove: (id: string, size: ProductSize) => void;
  setQty: (id: string, size: ProductSize, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
}

const EMPTY_BAG: BagItem[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cachedItems: BagItem[] = EMPTY_BAG;

function isValidItem(entry: unknown): entry is BagItem {
  if (!entry || typeof entry !== "object") return false;
  const candidate = entry as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.size === "string" &&
    typeof candidate.qty === "number" &&
    Number.isFinite(candidate.qty) &&
    candidate.qty > 0
  );
}

function readBagFromStorage(): BagItem[] {
  if (typeof window === "undefined") return EMPTY_BAG;
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;

    if (!raw) {
      cachedItems = EMPTY_BAG;
      return cachedItems;
    }

    const parsed: unknown = JSON.parse(raw);
    const list =
      parsed && typeof parsed === "object" && "bag" in parsed
        ? (parsed as { bag: unknown }).bag
        : parsed;

    if (!Array.isArray(list)) {
      cachedItems = EMPTY_BAG;
      return cachedItems;
    }

    const valid = list
      .filter(isValidItem)
      .map((item) => ({
        id: item.id,
        size: item.size,
        qty: Math.min(MAX_QTY, Math.max(1, Math.floor(item.qty))),
      }));

    cachedItems = valid.length > 0 ? valid : EMPTY_BAG;
    return cachedItems;
  } catch {
    cachedRaw = null;
    cachedItems = EMPTY_BAG;
    return cachedItems;
  }
}

function writeBagToStorage(items: BagItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const next = items.length > 0 ? items : EMPTY_BAG;
    const raw = JSON.stringify({ bag: next });
    window.localStorage.setItem(BAG_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedItems = next;
  } catch {
    // Ignore storage quota or private-mode errors
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === BAG_STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
      listener();
    }
  };

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getServerSnapshot(): BagItem[] {
  return EMPTY_BAG;
}

const BagContext = createContext<BagContextValue | null>(null);

export interface BagProviderProps {
  priceMap: Record<string, number>;
  children: ReactNode;
}

export function BagProvider({ priceMap, children }: BagProviderProps) {
  const items = useSyncExternalStore(
    subscribe,
    readBagFromStorage,
    getServerSnapshot,
  );

  const add = useCallback(
    (id: string, size: ProductSize = "M", qty = 1) => {
      const amount = Math.max(1, Math.floor(qty));
      const current = readBagFromStorage();
      const existingIndex = current.findIndex(
        (item) => item.id === id && item.size === size,
      );

      let next: BagItem[];
      if (existingIndex >= 0) {
        next = current.map((item, idx) =>
          idx === existingIndex
            ? { ...item, qty: Math.min(MAX_QTY, item.qty + amount) }
            : item,
        );
      } else {
        next = [...current, { id, size, qty: Math.min(MAX_QTY, amount) }];
      }

      writeBagToStorage(next);
    },
    [],
  );

  const remove = useCallback((id: string, size: ProductSize) => {
    const current = readBagFromStorage();
    const next = current.filter(
      (item) => !(item.id === id && item.size === size),
    );
    writeBagToStorage(next);
  }, []);

  const setQty = useCallback((id: string, size: ProductSize, qty: number) => {
    const current = readBagFromStorage();
    const rounded = Math.floor(qty);

    if (rounded <= 0) {
      writeBagToStorage(
        current.filter((item) => !(item.id === id && item.size === size)),
      );
      return;
    }

    const clamped = Math.min(MAX_QTY, rounded);
    const next = current.map((item) =>
      item.id === id && item.size === size ? { ...item, qty: clamped } : item,
    );
    writeBagToStorage(next);
  }, []);

  const clear = useCallback(() => {
    writeBagToStorage([]);
  }, []);

  const { count, subtotal } = useMemo(() => {
    let totalCount = 0;
    let totalAmount = 0;

    for (const item of items) {
      const price = priceMap[item.id];
      if (typeof price !== "number") continue;
      totalCount += item.qty;
      totalAmount += item.qty * price;
    }

    return { count: totalCount, subtotal: totalAmount };
  }, [items, priceMap]);

  const value = useMemo<BagContextValue>(
    () => ({
      items,
      add,
      remove,
      setQty,
      clear,
      count,
      subtotal,
    }),
    [items, add, remove, setQty, clear, count, subtotal],
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag(): BagContextValue {
  const ctx = useContext(BagContext);
  if (!ctx) {
    throw new Error("useBag must be used within a BagProvider");
  }
  return ctx;
}
