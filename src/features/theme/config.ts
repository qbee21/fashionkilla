export const THEME_STORAGE_KEY = "fashion-killa-appearance";

export const FONT_OPTIONS = [
  {
    id: "manrope",
    name: "Manrope",
    description: "Чистый и выразительный",
    descriptionEn: "Clean and expressive",
    sample: "Стиль начинается с точки зрения.",
    sampleEn: "Style starts with a point of view.",
    variable: "--font-manrope",
  },
  {
    id: "plus-jakarta-sans",
    name: "Plus Jakarta Sans",
    description: "Молодёжный и универсальный",
    descriptionEn: "Youthful and versatile",
    sample: "Стиль начинается с точки зрения.",
    sampleEn: "Style starts with a point of view.",
    variable: "--font-plus-jakarta",
  },
  {
    id: "montserrat",
    name: "Montserrat",
    description: "Геометричный и fashion-oriented",
    descriptionEn: "Geometric and fashion-oriented",
    sample: "Стиль начинается с точки зрения.",
    sampleEn: "Style starts with a point of view.",
    variable: "--font-montserrat",
  },
  {
    id: "rubik",
    name: "Rubik",
    description: "Мягкий и энергичный",
    descriptionEn: "Soft and energetic",
    sample: "Стиль начинается с точки зрения.",
    sampleEn: "Style starts with a point of view.",
    variable: "--font-rubik",
  },
  {
    id: "ibm-plex-sans",
    name: "IBM Plex Sans",
    description: "Редакционный и функциональный",
    descriptionEn: "Editorial and functional",
    sample: "Стиль начинается с точки зрения.",
    sampleEn: "Style starts with a point of view.",
    variable: "--font-ibm-plex",
  },
] as const;

export const THEME_PALETTES = [
  {
    id: "electric-purple",
    name: "Electric Purple",
    shortName: "Electric",
    colors: ["#FAF9FF", "#7655D9", "#B7A1F7"],
  },
  {
    id: "cyber-blue",
    name: "Cyber Blue",
    shortName: "Cyber",
    colors: ["#F7FAFF", "#3978ED", "#8BB8FF"],
  },
  {
    id: "pink-purple",
    name: "Pink & Purple",
    shortName: "Pink",
    colors: ["#FFF8FC", "#D65CA9", "#A85BD5"],
  },
  {
    id: "monochrome-acid",
    name: "Monochrome + Acid Lime",
    shortName: "Acid Lime",
    colors: ["#FFFFFF", "#B5DC32", "#C8F04A"],
  },
  {
    id: "ice-violet",
    name: "Ice Blue + Violet",
    shortName: "Ice Violet",
    colors: ["#F7FBFF", "#8D79DB", "#A8D4F5"],
  },
] as const;

export const THEME_MODES = [
  { id: "light", label: "Светлая", labelEn: "Light" },
  { id: "dark", label: "Тёмная", labelEn: "Dark" },
  { id: "system", label: "Системная", labelEn: "System" },
] as const;

export type ThemePalette = (typeof THEME_PALETTES)[number]["id"];
export type ThemeMode = (typeof THEME_MODES)[number]["id"];
export type ThemeFont = (typeof FONT_OPTIONS)[number]["id"];
export type AppearancePreferences = { palette: ThemePalette; mode: ThemeMode; font: ThemeFont };

export const DEFAULT_APPEARANCE: AppearancePreferences = { palette: "electric-purple", mode: "system", font: "manrope" };

export function isThemePalette(value: unknown): value is ThemePalette {
  return typeof value === "string" && THEME_PALETTES.some((palette) => palette.id === value);
}

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

export function isThemeFont(value: unknown): value is ThemeFont {
  return typeof value === "string" && FONT_OPTIONS.some((font) => font.id === value);
}

export function parseAppearance(value: unknown): AppearancePreferences {
  if (!value || typeof value !== "object") return DEFAULT_APPEARANCE;
  const candidate = value as Record<string, unknown>;
  return {
    palette: isThemePalette(candidate.palette) ? candidate.palette : DEFAULT_APPEARANCE.palette,
    mode: isThemeMode(candidate.mode) ? candidate.mode : DEFAULT_APPEARANCE.mode,
    font: isThemeFont(candidate.font) ? candidate.font : DEFAULT_APPEARANCE.font,
  };
}
