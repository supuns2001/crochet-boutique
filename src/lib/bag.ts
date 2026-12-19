import type { ProductSize } from "@/lib/product-types";

export const MAX_BAG_QTY = 9;

export interface BagItem {
  id: string;
  size: ProductSize;
  qty: number;
}

export type BagAction =
  | { type: "ADD"; id: string; size?: ProductSize; qty?: number }
  | { type: "REMOVE"; id: string; size: ProductSize }
  | { type: "SET_QTY"; id: string; size: ProductSize; qty: number }
  | { type: "CLEAR" };

export function bagReducer(state: BagItem[], action: BagAction): BagItem[] {
  switch (action.type) {
    case "ADD": {
      const size: ProductSize = action.size ?? "M";
      const amount = Math.max(1, Math.floor(action.qty ?? 1));
      const existingIndex = state.findIndex(
        (item) => item.id === action.id && item.size === size,
      );

      if (existingIndex >= 0) {
        return state.map((item, index) =>
          index === existingIndex
            ? { ...item, qty: Math.min(MAX_BAG_QTY, item.qty + amount) }
            : item,
        );
      }

      return [
        ...state,
        { id: action.id, size, qty: Math.min(MAX_BAG_QTY, amount) },
      ];
    }

    case "REMOVE": {
      return state.filter(
        (item) => !(item.id === action.id && item.size === action.size),
      );
    }

    case "SET_QTY": {
      const rounded = Math.floor(action.qty);
      if (rounded <= 0) {
        return state.filter(
          (item) => !(item.id === action.id && item.size === action.size),
        );
      }

      const clamped = Math.min(MAX_BAG_QTY, rounded);
      return state.map((item) =>
        item.id === action.id && item.size === action.size
          ? { ...item, qty: clamped }
          : item,
      );
    }

    case "CLEAR": {
      return [];
    }
  }
}

export function calculateBagSummary(
  items: readonly BagItem[],
  priceMap: Record<string, number>,
): { count: number; subtotal: number } {
  let count = 0;
  let subtotal = 0;

  for (const item of items) {
    const unitPrice = priceMap[item.id];
    if (typeof unitPrice !== "number" || !Number.isFinite(unitPrice)) continue;
    count += item.qty;
    subtotal += item.qty * unitPrice;
  }

  return { count, subtotal };
}
