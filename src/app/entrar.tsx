import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BiduButton } from "../components/BiduButton";
import { BiduText } from "../components/BiduTypography";
import {
  BiduBrand,
  BiduCard,
  BiduField,
  BiduHeading,
  BiduNotice,
  BiduTag,
  BiduThemeToggle,
  useBiduColors,
} from "../components/BiduUI";
import { MinTouchTarget, Spacing } from "../constants/theme";

export default function Entrar() {
  const c = useBiduColors();
  const params = useLocalSearchParams<{ perfil?: string }>();
  const perfil = params.perfil === "cuidador" ? "cuidador" : "tutor";

  const [cadastro, setCadastro] = useState(false);

  function alternarFormulario() {
    setCadastro((atual) => !atual);
  }

  return (
    <SafeAreaView style={[styles.tela, { backgroundColor: c.background }]}>
      <KeyboardAvoidingView
        style={styles.tela}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.rolagem}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.conteudo}>
            <View style={styles.cabecalho}>
              <BiduBrand />
              <BiduThemeToggle />
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Voltar para a tela inicial"
              onPress={() => router.replace("/")}
              style={({ pressed }) => [
                styles.link,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <BiduText variant="label" tone="link">
                ← Voltar
              </BiduText>
            </Pressable>

            <BiduTag
              label={perfil === "tutor" ? "🐶 Tutor" : "🦮 Cuidador"}
              active
            />

            <BiduHeading
              title={cadastro ? "Crie sua conta" : "Entre na sua conta"}
              subtitle={
                cadastro
                  ? "Cadastro temporariamente indisponível."
                  : "Login temporariamente indisponível."
              }
            />

            <BiduCard>
              {cadastro ? (
                <BiduField
                  label="Nome"
                  placeholder="Seu nome completo"
                  autoComplete="name"
                  autoCapitalize="words"
                  editable={false}
                  value=""
                />
              ) : null}

              <BiduField
                label="E-mail"
                placeholder="Ex.: voce@email.com"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                editable={false}
                value=""
              />

              <View style={styles.senhaGrupo}>
                <BiduField
                  label="Senha"
                  placeholder="Digite sua senha"
                  hint={
                    cadastro
                      ? "Mínimo de 12 caracteres; até 72 bytes."
                      : undefined
                  }
                  autoComplete={cadastro ? "new-password" : "current-password"}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry
                  returnKeyType="go"
                  editable={false}
                  value=""
                />
              </View>

              {cadastro ? (
                <BiduField
                  label="Confirmar senha"
                  placeholder="Repita sua senha"
                  autoComplete="new-password"
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry
                  editable={false}
                  value=""
                />
              ) : null}

              <BiduNotice message="Estamos preparando a nova autenticação. Nenhum dado será enviado." />

              <BiduButton
                label={cadastro ? "Cadastrar" : "Entrar"}
                disabled
                onPress={() => {}}
              />
            </BiduCard>

            <View style={styles.alternativa}>
              <BiduText tone="textSecondary" style={styles.centralizado}>
                {cadastro ? "Já possui uma conta?" : "Ainda não tem uma conta?"}
              </BiduText>

              <BiduButton
                label={cadastro ? "Entrar na minha conta" : "Criar uma conta"}
                secondary
                onPress={alternarFormulario}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
  },
  rolagem: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
  },
  conteudo: {
    width: "100%",
    maxWidth: 440,
    gap: Spacing.three,
  },
  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  link: {
    alignSelf: "flex-start",
    justifyContent: "center",
    minHeight: MinTouchTarget,
  },
  senhaGrupo: {
    gap: Spacing.half,
  },
  alternativa: {
    gap: Spacing.two,
  },
  centralizado: {
    textAlign: "center",
  },
});
