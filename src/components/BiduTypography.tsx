import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque";
import { Figtree_400Regular, Figtree_600SemiBold } from "@expo-google-fonts/figtree";
import { useFonts } from "expo-font";
import { createContext, useContext, type ReactNode } from "react";
import { Text, type TextProps, type TextStyle } from "react-native";

import { Typography, type ThemeColor } from "../constants/theme";
import { useBiduTheme } from "../hooks/BiduTheme";

const FontReady = createContext(false);

export function BiduTypographyProvider({ children }: { children: ReactNode }) {
  const [loaded, error] = useFonts({
    BricolageGrotesque_800ExtraBold,
    Figtree_400Regular,
    Figtree_600SemiBold,
  });
  return (
    <FontReady.Provider value={loaded && !error}>
      {children}
    </FontReady.Provider>
  );
}

export function useBiduTypography(): Record<"heading" | "body" | "label", TextStyle> {
  const ready = useContext(FontReady);

  return ready
    ? {
        heading: { fontFamily: "BricolageGrotesque_800ExtraBold", fontWeight: "normal" },
        body: { fontFamily: "Figtree_400Regular", fontWeight: "normal" },
        label: { fontFamily: "Figtree_600SemiBold", fontWeight: "normal" },
      }
    : {
        heading: { fontWeight: "800" },
        body: { fontWeight: "400" },
        label: { fontWeight: "600" },
      };
}

type BiduTextProps = TextProps & {
  variant?: keyof typeof Typography;
  tone?: ThemeColor;
};

export function BiduText({
  variant = "body",
  tone = "text",
  style,
  ...props
}: BiduTextProps) {
  const { colors } = useBiduTheme();
  const fonts = useBiduTypography();
  const font = variant === "display" || variant === "heading"
    ? fonts.heading
    : variant === "label" || variant === "subheading"
      ? fonts.label
      : fonts.body;

  return (
    <Text
      {...props}
      style={[Typography[variant], font, { color: colors[tone] }, style]}
    />
  );
}
