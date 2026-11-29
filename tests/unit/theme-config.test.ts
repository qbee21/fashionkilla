import { describe, expect, it } from "vitest";
import { DEFAULT_APPEARANCE, FONT_OPTIONS, THEME_MODES, THEME_PALETTES, parseAppearance } from "@/features/theme/config";

describe("theme configuration", () => {
  it("exposes five palettes, fonts, and three modes", () => {
    expect(THEME_PALETTES).toHaveLength(5);
    expect(FONT_OPTIONS).toHaveLength(5);
    expect(THEME_MODES).toHaveLength(3);
  });

  it("falls back safely for invalid persisted values", () => {
    expect(parseAppearance({ palette: "unknown", mode: "night" })).toEqual(DEFAULT_APPEARANCE);
  });

  it("keeps valid persisted values", () => {
    expect(parseAppearance({ palette: "cyber-blue", mode: "dark", font: "montserrat" })).toEqual({ palette: "cyber-blue", mode: "dark", font: "montserrat" });
  });
});
