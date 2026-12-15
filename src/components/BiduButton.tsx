
import {
  Pressable,
  Text,
  StyleSheet,
  useColorScheme,
} from "react-native";

import {
  Colors,
  Radius,
  MinTouchTarget,
} from "../constants/theme";

type BiduButtonProps = {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
};

export function BiduButton({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: BiduButtonProps) {
  const theme =
    useColorScheme() === "dark" ? "dark" : "light";

  const colors = Colors[theme];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: secondary
            ? colors.backgroundElement
            : colors.primary,
          borderColor: secondary
            ? colors.border
            : colors.primary,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: secondary
              ? colors.text
              : colors.onPrimary,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MinTouchTarget,
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
  },

  label: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
});
