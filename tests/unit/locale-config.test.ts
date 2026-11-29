import { describe, expect, it } from "vitest";
import { getDictionary, LOCALE_OPTIONS, parseLocale } from "@/features/i18n/config";

describe("locale configuration", () => {
  it("supports Russian and English", () => {
    expect(LOCALE_OPTIONS.map((option) => option.id)).toEqual(["ru", "en"]);
    expect(getDictionary("en").appearance.title).toBe("Appearance");
  });

  it("falls back to Russian for unknown values", () => {
    expect(parseLocale("de")).toBe("ru");
  });
});
