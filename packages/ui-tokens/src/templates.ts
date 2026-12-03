export interface TemplatePreset {
  id: string;
  name: string;
  bestFor: string;
  bg: string;
  text: string;
  accent: string;
  canvas: {
    width: 1080;
    height: 1920;
    aspectRatio: "9:16";
  };
}

export const storyTemplates: Record<string, TemplatePreset> = {
  noir: {
    id: "noir",
    name: "Noir",
    bestFor: "Default, any poster",
    bg: "#0A0A0C",
    text: "#F2EFE8",
    accent: "#E6A94B",
    canvas: { width: 1080, height: 1920, aspectRatio: "9:16" },
  },
  filmStock: {
    id: "film-stock",
    name: "Film Stock",
    bestFor: "Arthouse, warm tone",
    bg: "#EFE8D8",
    text: "#1C1A17",
    accent: "#A63D25",
    canvas: { width: 1080, height: 1920, aspectRatio: "9:16" },
  },
  midnight: {
    id: "midnight",
    name: "Midnight",
    bestFor: "Sci-fi, thrillers, Top Four",
    bg: "#0D1524",
    text: "#E8EEF8",
    accent: "#7FA6E0",
    canvas: { width: 1080, height: 1920, aspectRatio: "9:16" },
  },
  posterGlow: {
    id: "poster-glow",
    name: "Poster Glow",
    bestFor: "Low-light color shift",
    bg: "#0D0E12",
    text: "#F4F1EA",
    accent: "#E6A94B",
    canvas: { width: 1080, height: 1920, aspectRatio: "9:16" },
  },
};
