import { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors, Radius } from "../constants/theme";
import { BiduButton } from "../components/BiduButton";

const roles = {
  tutor: {
    title: "Encontre cuidado para seu pet",
    body: "Cadastre seus pets, solicite passeios e acompanhe os serviços.",
  },
  cuidador: {
    title: "Cuide de quem faz parte da família",
    body: "Organize sua disponibilidade e acompanhe suas solicitações de passeio.",
  },
};
export default function Home() {
  const c = Colors[useColorScheme() === "dark" ? "dark" : "light"];
  const [role, setRole] = useState<keyof typeof roles>("tutor");
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.content}>
          <View style={styles.brand}>
            <Text
              style={[
                styles.mark,
                { backgroundColor: c.primary, color: c.onPrimary },
              ]}
            >
              B
            </Text>
            <Text style={[styles.brandText, { color: c.text }]}>bidu.</Text>
          </View>
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>CUIDADO • CONFIANÇA • CONEXÃO</Text>
            <Text accessibilityRole="header" style={styles.title}>
              Cuidado em cada passeio.
            </Text>
            <Text style={styles.lead}>
              Conectando tutores, cuidadores e seus melhores amigos.
            </Text>
          </View>
          <Text
            accessibilityRole="header"
            style={[styles.heading, { color: c.text }]}
          >
            Como você quer usar o BIDU?
          </Text>
          <BiduButton
            label="Sou tutor"
            secondary={role !== "tutor"}
            onPress={() => setRole("tutor")}
          />
          <BiduButton
            label="Sou cuidador"
            secondary={role !== "cuidador"}
            onPress={() => setRole("cuidador")}
          />
          <View
            style={[
              styles.panel,
              { backgroundColor: c.backgroundElement, borderColor: c.border },
            ]}
          >
            <Text
              accessibilityRole="header"
              style={[styles.heading, { color: c.text }]}
            >
              {roles[role].title}
            </Text>
            <Text style={[styles.body, { color: c.textSecondary }]}>
              {roles[role].body}
            </Text>
            <Text style={[styles.note, { color: c.textSecondary }]}>
              Prévia visual — integração com o backend ainda não implementada.
            </Text>
          </View>
          <Text style={[styles.note, { color: c.textSecondary }]}>
            BIDU · Cuidado com responsabilidade
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, alignItems: "center" },
  content: { width: "100%", maxWidth: 640, gap: 16 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  mark: {
    fontSize: 24,
    fontWeight: "900",
    borderRadius: 14,
    width: 44,
    height: 44,
    textAlign: "center",
    lineHeight: 44,
  },
  brandText: { fontSize: 32, fontWeight: "900" },
  hero: {
    borderRadius: Radius.panel,
    backgroundColor: "#1A100A",
    padding: 28,
    gap: 16,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#F4A25A",
    letterSpacing: 1,
  },
  title: { fontSize: 40, fontWeight: "800", color: "#FFF3E2", lineHeight: 46 },
  lead: { fontSize: 18, lineHeight: 27, color: "#E9D6BD" },
  heading: { fontSize: 22, fontWeight: "800" },
  panel: { borderWidth: 1, borderRadius: Radius.panel, padding: 20, gap: 12 },
  body: { fontSize: 16, lineHeight: 24 },
  note: { fontSize: 14, lineHeight: 21 },
});
