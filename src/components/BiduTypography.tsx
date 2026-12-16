import { useFonts } from "expo-font";
import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { TextStyle } from "react-native";

import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque";
import {
    Figtree_400Regular,
    Figtree_600SemiBold,
} from "@expo-google-fonts/figtree";

const FontReady = createContext(false);

export function BiduTypographyProvider({ children }: { children: ReactNode }) {
  const [loaded, error] = useFonts({
    BricolageGrotesque_800ExtraBold,
    Figtree_400Regular,
    Figtree_600SemiBold,
  });

  return (
    <FontReady.Provider value={loaded && !error}>{children}</FontReady.Provider>
  );
}

export function useBiduTypography(): Record<
  "heading" | "body" | "label",
  TextStyle
> {
  const ready = useContext(FontReady);

  return ready
    ? {
        heading: {
          fontFamily: "BricolageGrotesque_800ExtraBold",
          fontWeight: "normal",
        },
        body: {
          fontFamily: "Figtree_400Regular",
          fontWeight: "normal",
        },
        label: {
          fontFamily: "Figtree_600SemiBold",
          fontWeight: "normal",
        },
      }
    : {
        heading: { fontWeight: "800" },
        body: { fontWeight: "400" },
        label: { fontWeight: "600" },
      };
}
