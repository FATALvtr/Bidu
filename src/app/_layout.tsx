
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "react-native";
import {
  SafeAreaProvider,
} from "react-native-safe-area-context";

import { Colors } from "../constants/theme";

export default function RootLayout() {
  const isDark = useColorScheme() === "dark";
  const colors = Colors[isDark ? "dark" : "light"];

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? "light" : "dark"} />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      />
    </SafeAreaProvider>
  );
}
