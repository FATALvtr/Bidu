import { ActivityIndicator, Pressable, StyleSheet } from "react-native";
import { MinTouchTarget, Radius, Spacing } from "../constants/theme";
import { useBiduTheme } from "../hooks/BiduTheme";
import { BiduText } from "./BiduTypography";

type BiduButtonProps = {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  loading?: boolean;
};

export function BiduButton({
  label,
  onPress,
  secondary = false,
  disabled = false,
  loading = false,
}: BiduButtonProps) {
  const { colors } = useBiduTheme();
  const blocked = disabled || loading;
  const foreground = disabled ? colors.textSecondary : secondary ? colors.text : colors.onPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: disabled ? colors.muted : secondary ? colors.backgroundElement : colors.primary,
          borderColor: disabled || secondary ? colors.border : colors.primary,
          opacity: pressed && !blocked ? 0.85 : 1,
        },
      ]}
    >
      {loading ? <ActivityIndicator color={foreground} /> : null}
      <BiduText variant="label" style={[styles.label, { color: foreground }]}>
        {label}
      </BiduText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MinTouchTarget,
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingVertical: Spacing.two + Spacing.one,
    paddingHorizontal: Spacing.four,
    flexDirection: "row",
    gap: Spacing.two,
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
    flexShrink: 1,
  },
});
