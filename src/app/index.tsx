import { router } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BiduBrand, useBiduColors } from "../components/BiduUI";
import { BolhaPerfil } from "../components/Bolhas";
import { Radius } from "../constants/theme";
import { useBiduTheme } from "../hooks/BiduTheme";

export default function Home() {
  const c = useBiduColors();
  const { mode, toggleTheme } = useBiduTheme();
  const { width } = useWindowDimensions();
  const compact = width < 400;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: compact ? 16 : 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Identidade visual e seletor de tema */}
          <View style={styles.header}>
            <BiduBrand />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                mode === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
              }
              onPress={toggleTheme}
              style={({ pressed }) => [
                styles.themeButton,
                {
                  backgroundColor: c.backgroundElement,
                  borderColor: c.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={[styles.themeLabel, { color: c.text }]}>
                {mode === "dark" ? "☀️ Claro" : "🌙 Escuro"}
              </Text>
            </Pressable>
          </View>

          {/* Apresentação */}
          <View style={styles.hero}>
            <Text
              accessibilityRole="header"
              style={[
                styles.title,
                {
                  fontSize: compact ? 32 : 40,
                  lineHeight: compact ? 38 : 48,
                },
              ]}
            >
              Cuidado em cada passeio.
            </Text>

            <Text style={styles.lead}>
              Conectando tutores, cuidadores e seus melhores amigos.
            </Text>
          </View>

          {/* Seleção de perfil */}
          <View style={styles.section}>
            <Text
              accessibilityRole="header"
              style={[styles.heading, { color: c.text }]}
            >
              Como você quer usar o BIDU?
            </Text>

            <Text style={[styles.description, { color: c.textSecondary }]}>
              Escolha seu perfil para continuar.
            </Text>

            <View style={styles.profiles}>
              <View style={styles.profile}>
                <BolhaPerfil
                  icone="🐶"
                  titulo="Sou tutor"
                  onPress={() =>
                    router.push({
                      pathname: "/entrar",
                      params: { perfil: "tutor" },
                    })
                  }
                />

                <Text
                  style={[
                    styles.profileDescription,
                    { color: c.textSecondary },
                  ]}
                >
                  Encontre cuidado para seu pet.
                </Text>
              </View>

              <View style={styles.profile}>
                <BolhaPerfil
                  icone="🦮"
                  titulo="Sou cuidador"
                  onPress={() =>
                    router.push({
                      pathname: "/entrar",
                      params: { perfil: "cuidador" },
                    })
                  }
                />

                <Text
                  style={[
                    styles.profileDescription,
                    { color: c.textSecondary },
                  ]}
                >
                  Ofereça passeios e cuidados.
                </Text>
              </View>
            </View>
          </View>

          {/* Rodapé */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: c.textSecondary }]}>
              Cuidado com responsabilidade
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: 24,
  },
  content: {
    width: "100%",
    maxWidth: 640,
    gap: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
  themeButton: {
    minHeight: 48,
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  themeLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  hero: {
    backgroundColor: "#1A100A",
    borderColor: "#80502D",
    borderWidth: 1,
    borderRadius: Radius.panel,
    padding: 24,
    gap: 12,
  },
  title: {
    fontWeight: "800",
    color: "#FFF3E2",
  },
  lead: {
    color: "#E9D6BD",
    fontSize: 17,
    lineHeight: 26,
  },
  section: {
    gap: 10,
  },
  heading: {
    fontSize: 24,
    fontWeight: "800",
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  profiles: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 20,
    marginTop: 14,
  },
  profile: {
    width: 150,
    alignItems: "center",
    gap: 12,
  },
  profileDescription: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  footer: {
    alignItems: "center",
    marginTop: 8,
    paddingVertical: 8,
  },
  footerText: {
    fontSize: 13,
    textAlign: "center",
  },
});
