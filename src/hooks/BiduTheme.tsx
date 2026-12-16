import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";

import { Colors } from "../constants/theme";

export type ThemeMode = "light" | "dark";
export type ThemePreference = ThemeMode | "system";

type ThemeContextValue = {
  mode: ThemeMode;
  preference: ThemePreference;
  colors: (typeof Colors)[ThemeMode];
  toggleTheme: () => void;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function BiduThemeProvider({ children }: { children: ReactNode }) {
  const systemTheme = useColorScheme();
  const systemMode: ThemeMode = systemTheme === "dark" ? "dark" : "light";
  const [preference, setPreference] = useState<ThemePreference>("system");

  const value = useMemo<ThemeContextValue>(() => {
    const mode = preference === "system" ? systemMode : preference;

    return {
      mode,
      preference,
      colors: Colors[mode],
      setPreference,
      toggleTheme: () =>
        setPreference((previous) => {
          const current = previous === "system" ? systemMode : previous;
          return current === "dark" ? "light" : "dark";
        }),
    };
  }, [preference, systemMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useBiduTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("BiduThemeProvider não encontrado.");
  }
  return context;
}
