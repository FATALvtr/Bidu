import {
    createContext,
    useContext,
    useState,
    type ReactNode,
} from "react";
import { useColorScheme } from "react-native";

import { Colors } from "../constants/theme";

type ThemeMode = "light" | "dark";

type ThemeContextValue = {
  mode: ThemeMode;
  colors: (typeof Colors)[ThemeMode];
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function BiduThemeProvider({ children }: { children: ReactNode }) {
  const systemTheme = useColorScheme();
  const systemMode: ThemeMode = systemTheme === "dark" ? "dark" : "light";
  const [selectedTheme, setSelectedTheme] = useState<ThemeMode | null>(null);

  const mode = selectedTheme ?? systemMode;

  function toggleTheme() {
    setSelectedTheme((previous) =>
      (previous ?? systemMode) === "dark" ? "light" : "dark",
    );
  }

  return (
    <ThemeContext.Provider
      value={{ mode, colors: Colors[mode], toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useBiduTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("BiduThemeProvider não encontrado.");
  }

  return context;
}
