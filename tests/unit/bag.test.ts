import { describe, expect, it } from "vitest";
import {
  bagReducer,
  calculateBagSummary,
  MAX_BAG_QTY,
  type BagItem,
} from "@/lib/bag";

describe("bagReducer", () => {
  it("adds a new item with default size M and qty 1", () => {
    const next = bagReducer([], { type: "ADD", id: "harvest" });
    expect(next).toEqual([{ id: "harvest", size: "M", qty: 1 }]);
  });

  it("increments quantity when adding the same product and size", () => {
    const initial: BagItem[] = [{ id: "harvest", size: "M", qty: 2 }];
    const next = bagReducer(initial, {
      type: "ADD",
      id: "harvest",
      size: "M",
      qty: 3,
    });
    expect(next).toEqual([{ id: "harvest", size: "M", qty: 5 }]);
  });

  it("keeps different sizes of the same product as separate line items", () => {
    const initial: BagItem[] = [{ id: "seafoam", size: "S", qty: 1 }];
    const next = bagReducer(initial, {
      type: "ADD",
      id: "seafoam",
      size: "L",
      qty: 2,
    });
    expect(next).toEqual([
      { id: "seafoam", size: "S", qty: 1 },
      { id: "seafoam", size: "L", qty: 2 },
    ]);
  });

  it("caps item quantity at MAX_BAG_QTY", () => {
    const initial: BagItem[] = [{ id: "berry", size: "M", qty: 7 }];
    const next = bagReducer(initial, {
      type: "ADD",
      id: "berry",
      size: "M",
      qty: 5,
    });
    expect(next).toEqual([{ id: "berry", size: "M", qty: MAX_BAG_QTY }]);
  });

  it("updates quantity with SET_QTY and clamps between 1 and MAX_BAG_QTY", () => {
    const initial: BagItem[] = [{ id: "marigold", size: "XS", qty: 1 }];
    expect(
      bagReducer(initial, { type: "SET_QTY", id: "marigold", size: "XS", qty: 4 }),
    ).toEqual([{ id: "marigold", size: "XS", qty: 4 }]);

    expect(
      bagReducer(initial, {
        type: "SET_QTY",
        id: "marigold",
        size: "XS",
        qty: 99,
      }),
    ).toEqual([{ id: "marigold", size: "XS", qty: MAX_BAG_QTY }]);
  });

  it("removes the line item when SET_QTY receives 0 or negative", () => {
    const initial: BagItem[] = [
      { id: "marigold", size: "S", qty: 2 },
      { id: "terracotta", size: "M", qty: 1 },
    ];
    expect(
      bagReducer(initial, { type: "SET_QTY", id: "marigold", size: "S", qty: 0 }),
    ).toEqual([{ id: "terracotta", size: "M", qty: 1 }]);
  });

  it("removes only the matching id and size on REMOVE", () => {
    const initial: BagItem[] = [
      { id: "seafoam", size: "S", qty: 1 },
      { id: "seafoam", size: "M", qty: 1 },
    ];
    expect(
      bagReducer(initial, { type: "REMOVE", id: "seafoam", size: "S" }),
    ).toEqual([{ id: "seafoam", size: "M", qty: 1 }]);
  });

  it("empties the bag on CLEAR", () => {
    const initial: BagItem[] = [{ id: "berry", size: "L", qty: 2 }];
    expect(bagReducer(initial, { type: "CLEAR" })).toEqual([]);
  });
});

describe("calculateBagSummary", () => {
  it("computes total item count and LKR subtotal while ignoring unknown ids", () => {
    const priceMap = {
      berry: 18500,
      terracotta: 6500,
    };
    const items: BagItem[] = [
      { id: "berry", size: "M", qty: 1 },
      { id: "terracotta", size: "S", qty: 2 },
      { id: "removed-product", size: "M", qty: 3 },
    ];

    expect(calculateBagSummary(items, priceMap)).toEqual({
      count: 3,
      subtotal: 31500,
    });
  });
});
