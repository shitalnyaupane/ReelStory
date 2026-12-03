export const darkColors = {
  bg: "#08090B",
  surface: "#101215",
  elev: "#171A1E",
  line: "#606671",
  text: "#F2EFE8",
  muted: "#8F939C",
  accent: "#E6A94B",
  accentHover: "#F2C26E",
  onAccent: "#1A1306",
  glow: "rgba(47, 111, 102, 0.28)",
  success: "#5FB89A",
  error: "#D9686B",
} as const;

export const lightColors = {
  bg: "#F6F2EA",
  surface: "#FFFFFF",
  elev: "#EFE9DD",
  line: "#8C8374",
  text: "#1A1A1F",
  muted: "#6B6860",
  accent: "#86550F",
  accentHover: "#70430A",
  onAccent: "#FFFEFA",
  glow: "rgba(47, 111, 102, 0.12)",
  success: "#3D997C",
  error: "#C24D50",
} as const;

export type ColorTheme = typeof darkColors;
