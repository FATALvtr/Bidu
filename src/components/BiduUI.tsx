import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from "react-native";

import { MinTouchTarget, Radius, Spacing } from "../constants/theme";
import { useBiduTheme } from "../hooks/BiduTheme";
import { BiduText, useBiduTypography } from "./BiduTypography";

export function useBiduColors() {
  return useBiduTheme().colors;
}

export function BiduBrand() {
  const c = useBiduColors();
  return (
    <View style={s.brand} accessible accessibilityLabel="BIDU">
      <View style={[s.mark, { backgroundColor: c.primary }]}>
        <BiduText variant="heading" tone="onPrimary">B</BiduText>
      </View>
      <BiduText variant="display" style={s.brandText}>bidu.</BiduText>
    </View>
  );
}

export function BiduThemeToggle() {
  const { mode, colors, toggleTheme } = useBiduTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={mode === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
      onPress={toggleTheme}
      style={({ pressed }) => [
        s.themeToggle,
        {
          backgroundColor: colors.backgroundElement,
          borderColor: colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <BiduText variant="label">{mode === "dark" ? "☀️ Claro" : "🌙 Escuro"}</BiduText>
    </Pressable>
  );
}

export function BiduHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={s.group}>
      <BiduText variant="heading" accessibilityRole="header">{title}</BiduText>
      {subtitle ? <BiduText tone="textSecondary">{subtitle}</BiduText> : null}
    </View>
  );
}

export function BiduCard({ children }: { children: ReactNode }) {
  const c = useBiduColors();
  return (
    <View style={[s.card, { backgroundColor: c.backgroundElement, borderColor: c.border }]}>
      {children}
    </View>
  );
}

export function BiduField({
  label,
  hint,
  error,
  style,
  accessibilityLabel,
  editable = true,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & { label: string; hint?: string; error?: string }) {
  const c = useBiduColors();
  const fonts = useBiduTypography();
  const [focused, setFocused] = useState(false);

  return (
    <View style={s.group}>
      <BiduText variant="label">{label}</BiduText>
      <TextInput
        {...props}
        editable={editable}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={error ?? hint}
        accessibilityState={{ disabled: !editable }}
        placeholderTextColor={c.textSecondary}
        selectionColor={c.focus}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
        style={[
          s.field,
          fonts.body,
          {
            color: c.text,
            backgroundColor: editable ? c.backgroundElement : c.muted,
            borderColor: error ? c.danger : focused ? c.focus : c.border,
            borderWidth: 2,
          },
          style,
        ]}
      />
      {error || hint ? (
        <BiduText
          variant="caption"
          tone={error ? "danger" : "textSecondary"}
          accessibilityLiveRegion={error ? "polite" : "none"}
        >
          {error ? `Erro: ${error}` : hint}
        </BiduText>
      ) : null}
    </View>
  );
}

export function BiduTag({ label, active = false }: { label: string; active?: boolean }) {
  const c = useBiduColors();
  return (
    <View style={[s.tag, { backgroundColor: active ? c.primary : c.backgroundSelected, borderColor: active ? c.primary : c.border }]}>
      <BiduText variant="label" tone={active ? "onPrimary" : "text"}>{label}</BiduText>
    </View>
  );
}

export function BiduNotice({
  message,
  kind = "info",
}: {
  message: string;
  kind?: "info" | "success" | "error";
}) {
  const c = useBiduColors();
  const text = kind === "error" ? "danger" : kind === "success" ? "success" : "text";
  const background = kind === "error" ? c.dangerSurface : kind === "success" ? c.successSurface : c.backgroundSelected;
  return (
    <View style={[s.notice, { backgroundColor: background }]}>
      <BiduText tone={text} accessibilityLiveRegion="polite">{message}</BiduText>
    </View>
  );
}

const s = StyleSheet.create({
  brand: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  mark: { width: 44, height: 44, borderRadius: Radius.control, alignItems: "center", justifyContent: "center" },
  brandText: { fontSize: 32, lineHeight: 40 },
  group: { gap: Spacing.two },
  card: { borderWidth: 1, borderRadius: Radius.panel, padding: Spacing.three, gap: Spacing.three },
  field: { minHeight: MinTouchTarget, borderRadius: Radius.control, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two + Spacing.one, fontSize: 16 },
  tag: { alignSelf: "flex-start", borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: Spacing.two + Spacing.one, paddingVertical: Spacing.two },
  notice: { borderRadius: Radius.control, padding: Spacing.three },
  themeToggle: {
    minHeight: MinTouchTarget,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
