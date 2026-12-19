import { describe, expect, it } from "vitest";
import { formatLKR } from "@/lib/format";

describe("formatLKR", () => {
  it("formats thousands with commas and LKR prefix", () => {
    expect(formatLKR(18500)).toBe("LKR 18,500");
    expect(formatLKR(6500)).toBe("LKR 6,500");
    expect(formatLKR(1250000)).toBe("LKR 1,250,000");
  });

  it("formats zero and small integers cleanly", () => {
    expect(formatLKR(0)).toBe("LKR 0");
    expect(formatLKR(500)).toBe("LKR 500");
  });
});
