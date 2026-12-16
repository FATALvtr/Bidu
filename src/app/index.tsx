import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors, Radius } from "../constants/theme";
import { router } from "expo-router";
import { BolhaPerfil, Coleira } from "../components/Bolhas";

export default function Home() {
  const c = Colors[useColorScheme() === "dark" ? "dark" : "light"];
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
          <View style={styles.bolhas}>
            <BolhaPerfil
              icone="🐶"
              titulo="Sou tutor"
              onPress={() =>
                router.push({ pathname: "/entrar", params: { perfil: "tutor" } })
              }
            />
            <BolhaPerfil
              icone="🦮"
              titulo="Sou cuidador"
              onPress={() =>
                router.push({ pathname: "/entrar", params: { perfil: "cuidador" } })
              }
            />
          </View>
          <Coleira />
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
  bolhas: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 20,
  },
  heading: { fontSize: 22, fontWeight: "800" },
  note: { fontSize: 14, lineHeight: 21 },
});
