import { describe, expect, it } from "vitest";
import { calculateOrderTotals } from "@/lib/order";
import type { Product } from "@/lib/product-types";

const MOCK_CATALOG: Record<string, Product> = {
  "harvest-mesh-sweater": {
    id: "harvest",
    slug: "harvest-mesh-sweater",
    name: "Harvest Mesh Sweater",
    price: 16500,
    category: "Sweaters",
    color: "Mustard, rust & spice",
    description: "An airy mesh sweater.",
    sizes: ["S", "M", "L"],
    images: [
      { role: "cutout", src: "/images/harvest.png", alt: "Harvest cutout" },
    ],
    status: "available",
    featured: true,
    sortOrder: 1,
    createdAt: "2026-11-14",
  },
  "terracotta-ruffle-top": {
    id: "terracotta",
    slug: "terracotta-ruffle-top",
    name: "Terracotta Ruffle Top",
    price: 6500,
    category: "Tops",
    color: "Terracotta",
    description: "Signature ruffle strap top.",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [
      {
        role: "cutout",
        src: "/images/terracotta.png",
        alt: "Terracotta cutout",
      },
    ],
    status: "available",
    featured: true,
    sortOrder: 2,
    createdAt: "2026-11-26",
  },
  "sold-out-dress": {
    id: "sold-out-dress",
    slug: "sold-out-dress",
    name: "Sold Out Crochet Dress",
    price: 22000,
    category: "Tops",
    color: "Ivory",
    description: "Limited edition piece.",
    sizes: ["S", "M"],
    images: [
      { role: "cutout", src: "/images/dress.png", alt: "Sold out dress" },
    ],
    status: "sold-out",
    featured: false,
    sortOrder: 3,
    createdAt: "2026-11-28",
  },
};

const lookup = (slug: string) => MOCK_CATALOG[slug];

describe("calculateOrderTotals", () => {
  it("computes line totals and grand total strictly from catalog prices", () => {
    const result = calculateOrderTotals(
      [
        { slug: "harvest-mesh-sweater", size: "M", qty: 1 },
        { slug: "terracotta-ruffle-top", size: "S", qty: 2 },
      ],
      lookup,
    );

    expect(result).toEqual({
      ok: true,
      total: 29500,
      lines: [
        {
          name: "Harvest Mesh Sweater",
          slug: "harvest-mesh-sweater",
          size: "M",
          qty: 1,
          unitPrice: 16500,
          lineTotal: 16500,
        },
        {
          name: "Terracotta Ruffle Top",
          slug: "terracotta-ruffle-top",
          size: "S",
          qty: 2,
          unitPrice: 6500,
          lineTotal: 13000,
        },
      ],
    });
  });

  it("rejects empty item lists", () => {
    const result = calculateOrderTotals([], lookup);
    expect(result).toEqual({
      ok: false,
      status: 400,
      error: "Your bag must contain at least one item.",
    });
  });

  it("rejects unknown product slugs", () => {
    const result = calculateOrderTotals(
      [{ slug: "non-existent-top", size: "M", qty: 1 }],
      lookup,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.error).toContain("non-existent-top");
    }
  });

  it("rejects sold-out products with 409 status", () => {
    const result = calculateOrderTotals(
      [{ slug: "sold-out-dress", size: "M", qty: 1 }],
      lookup,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(409);
      expect(result.error).toContain("Sold Out Crochet Dress");
    }
  });

  it("rejects sizes not available on the product", () => {
    const result = calculateOrderTotals(
      [{ slug: "harvest-mesh-sweater", size: "XL", qty: 1 }],
      lookup,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.error).toContain("XL");
    }
  });

  it("rejects out-of-range or non-integer quantities", () => {
    expect(
      calculateOrderTotals(
        [{ slug: "harvest-mesh-sweater", size: "M", qty: 0 }],
        lookup,
      ).ok,
    ).toBe(false);

    expect(
      calculateOrderTotals(
        [{ slug: "harvest-mesh-sweater", size: "M", qty: 10 }],
        lookup,
      ).ok,
    ).toBe(false);
  });
});
