import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { BiduThemeProvider, useBiduTheme } from "../hooks/BiduTheme";

function AppLayout() {
  const { mode, colors } = useBiduTheme();

  return (
    <>
      <StatusBar style={mode === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <BiduThemeProvider>
        <AppLayout />
      </BiduThemeProvider>
    </SafeAreaProvider>
  );
}
