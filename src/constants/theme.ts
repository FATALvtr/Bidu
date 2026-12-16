import "@/global.css";
import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#1A100A",
    background: "#FFF3E2",
    backgroundElement: "#FFFCF7",
    backgroundSelected: "#F3DDBF",
    textSecondary: "#5C4636",
    primary: "#F08A2E",
    onPrimary: "#1A100A",
    border: "#A98463",
    link: "#963C0E",
    focus: "#963C0E",
    danger: "#9B2B20",
    dangerSurface: "#FDE5DF",
    success: "#22663B",
    successSurface: "#E1F1E5",
    muted: "#EFE1D0",
  },
  dark: {
    text: "#FFF3E2",
    background: "#1A100A",
    backgroundElement: "#2A1A10",
    backgroundSelected: "#4A2A14",
    textSecondary: "#D9C3A5",
    primary: "#F4A25A",
    onPrimary: "#1A100A",
    border: "#99795D",
    link: "#F4A25A",
    focus: "#F4A25A",
    danger: "#FFB4A7",
    dangerSurface: "#49241E",
    success: "#A2E0B0",
    successSurface: "#20412C",
    muted: "#3A2A20",
  },
} as const;
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "var(--font-display)",
    serif: "var(--font-serif)",
    rounded: "var(--font-rounded)",
    mono: "var(--font-mono)",
  },
});
export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;
export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
export const Radius = { small: 8, control: 12, panel: 24, pill: 999 } as const;
export const MinTouchTarget = 48;

export const Typography = {
  display: { fontSize: 40, lineHeight: 48 },
  heading: { fontSize: 24, lineHeight: 32 },
  subheading: { fontSize: 18, lineHeight: 25 },
  body: { fontSize: 16, lineHeight: 24 },
  label: { fontSize: 14, lineHeight: 20 },
  caption: { fontSize: 13, lineHeight: 19 },
} as const;
