import type { Product, ProductSize } from "@/lib/product-types";

export interface OrderLineInput {
  slug: string;
  size: ProductSize;
  qty: number;
}

export interface CalculatedOrderLine {
  name: string;
  slug: string;
  size: ProductSize;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export type OrderCalculationResult =
  | {
      ok: true;
      lines: CalculatedOrderLine[];
      total: number;
    }
  | {
      ok: false;
      status: 400 | 409;
      error: string;
    };

export function calculateOrderTotals(
  items: readonly OrderLineInput[],
  lookupProduct: (slug: string) => Product | undefined,
): OrderCalculationResult {
  if (items.length === 0) {
    return {
      ok: false,
      status: 400,
      error: "Your bag must contain at least one item.",
    };
  }

  const lines: CalculatedOrderLine[] = [];
  let total = 0;

  for (const item of items) {
    if (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > 9) {
      return {
        ok: false,
        status: 400,
        error: `Invalid quantity "${item.qty}" for "${item.slug}".`,
      };
    }

    const product = lookupProduct(item.slug);
    if (!product) {
      return {
        ok: false,
        status: 400,
        error: `Unknown product "${item.slug}". Please refresh your bag.`,
      };
    }

    if (product.status === "sold-out") {
      return {
        ok: false,
        status: 409,
        error: `"${product.name}" is currently sold out. Please remove it from your bag before ordering.`,
      };
    }

    if (!product.sizes.includes(item.size)) {
      return {
        ok: false,
        status: 400,
        error: `Size "${item.size}" is not available for "${product.name}".`,
      };
    }

    const lineTotal = product.price * item.qty;
    total += lineTotal;
    lines.push({
      name: product.name,
      slug: product.slug,
      size: item.size,
      qty: item.qty,
      unitPrice: product.price,
      lineTotal,
    });
  }

  return { ok: true, lines, total };
}
