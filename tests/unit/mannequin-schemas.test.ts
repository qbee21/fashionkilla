import { describe, expect, it } from "vitest";
import { toLocalMannequinShape } from "@/features/mannequin/local-provider";
import { mannequinInputSchema } from "@/features/mannequin/schemas";

describe("mannequin parameters", () => {
  const base = { sex: "female", heightCm: 168, weightKg: 61, build: "average", bodyFatPercent: 22 };

  it("accepts the short creation form", () => {
    expect(mannequinInputSchema.safeParse(base).success).toBe(true);
  });

  it("rejects measurements outside human-friendly bounds", () => {
    expect(mannequinInputSchema.safeParse({ ...base, heightCm: 90 }).success).toBe(false);
    expect(mannequinInputSchema.safeParse({ ...base, waistCm: 250 }).success).toBe(false);
  });

  it("maps optional measurements into a deterministic local shape", () => {
    const withoutChest = toLocalMannequinShape(mannequinInputSchema.parse(base));
    const withChest = toLocalMannequinShape(mannequinInputSchema.parse({ ...base, chestCm: 108 }));
    expect(withChest.chestWidth).toBeGreaterThan(withoutChest.chestWidth);
    expect(withChest.height).toBeCloseTo(168 / 175);
  });
});
