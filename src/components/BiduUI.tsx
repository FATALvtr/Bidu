import type { ReactNode } from "react";
import type { TextInputProps } from "react-native";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { MinTouchTarget, Radius } from "../constants/theme";
import { useBiduTheme } from "../hooks/BiduTheme";

export function useBiduColors() {
  return useBiduTheme().colors;
}

export function BiduBrand() {
  const c = useBiduColors();

  return (
    <View style={s.brand} accessible accessibilityLabel="BIDU">
      <View style={[s.mark, { backgroundColor: c.primary }]}>
        <Text style={[s.markText, { color: c.onPrimary }]}>B</Text>
      </View>
      <Text style={[s.brandText, { color: c.text }]}>bidu.</Text>
    </View>
  );
}

export function BiduHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  const c = useBiduColors();

  return (
    <View style={s.group}>
      <Text accessibilityRole="header" style={[s.heading, { color: c.text }]}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[s.body, { color: c.textSecondary }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

export function BiduCard({ children }: { children: ReactNode }) {
  const c = useBiduColors();

  return (
    <View
      style={[
        s.card,
        {
          backgroundColor: c.backgroundElement,
          borderColor: c.border,
        },
      ]}
    >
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
  ...props
}: TextInputProps & { label: string; hint?: string; error?: string }) {
  const c = useBiduColors();

  return (
    <View style={s.group}>
      <Text style={[s.label, { color: c.text }]}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={error ?? hint}
        placeholderTextColor={c.textSecondary}
        style={[
          s.field,
          {
            color: c.text,
            backgroundColor: c.backgroundElement,
            borderColor: error ? c.focus : c.border,
            borderWidth: error ? 2 : 1,
          },
          style,
        ]}
      />
      {error || hint ? (
        <Text
          style={[s.small, { color: error ? c.link : c.textSecondary }]}
          accessibilityLiveRegion={error ? "polite" : "none"}
        >
          {error ? `Erro: ${error}` : hint}
        </Text>
      ) : null}
    </View>
  );
}

export function BiduTag({
  label,
  active = false,
}: {
  label: string;
  active?: boolean;
}) {
  const c = useBiduColors();

  return (
    <View
      style={[
        s.tag,
        {
          backgroundColor: active ? c.primary : c.backgroundSelected,
          borderColor: active ? c.primary : c.border,
        },
      ]}
    >
      <Text style={[s.label, { color: active ? c.onPrimary : c.text }]}>
        {label}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  mark: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  markText: {
    fontSize: 24,
    fontWeight: "900",
  },
  brandText: {
    fontSize: 32,
    fontWeight: "900",
  },
  group: {
    gap: 6,
  },
  heading: {
    fontSize: 24,
    fontWeight: "800",
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
  },
  small: {
    fontSize: 14,
    lineHeight: 21,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
  },
  card: {
    borderWidth: 1,
    borderRadius: Radius.panel,
    padding: 20,
    gap: 12,
  },
  field: {
    minHeight: MinTouchTarget,
    borderRadius: Radius.control,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  tag: {
    alignSelf: "flex-start",
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
});
