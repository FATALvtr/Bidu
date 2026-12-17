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
import { chamarApi, sessao } from "../components/api";
import { MinTouchTarget, Spacing } from "../constants/theme";

type Aviso = {
  message: string;
  kind: "success" | "error";
};

export default function Entrar() {
  const c = useBiduColors();
  const params = useLocalSearchParams<{ perfil?: string }>();
  const perfil = params.perfil === "cuidador" ? "cuidador" : "tutor";

  const [cadastro, setCadastro] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [carregando, setCarregando] = useState(false);

  // Mantém as rotas, o payload e as regras de autenticação existentes.
  async function confirmar() {
    if (carregando) return;

    if (!email || !senha || (cadastro && !nome)) {
      setAviso({ message: "Preencha todos os campos.", kind: "error" });
      return;
    }

    setCarregando(true);
    setAviso(null);

    try {
      if (cadastro) {
        const { ok, corpo } = await chamarApi("/usuarios", "POST", {
          nome,
          email,
          senha,
          tipoPerfil: perfil,
        });

        setAviso({
          message: corpo.mensagem,
          kind: ok ? "success" : "error",
        });

        if (ok) {
          setCadastro(false);
          setSenha("");
          setMostrarSenha(false);
        }
      } else {
        const { ok, corpo } = await chamarApi("/usuarios/login", "POST", {
          email,
          senha,
        });

        if (!ok) {
          setAviso({ message: corpo.mensagem, kind: "error" });
        } else if (corpo.usuario.tipoPerfil !== perfil) {
          setAviso({
            message: `Esta conta é de ${corpo.usuario.tipoPerfil}.`,
            kind: "error",
          });
        } else {
          sessao.token = corpo.token;
          sessao.usuario = corpo.usuario;
          router.replace("/painel");
        }
      }
    } catch {
      setAviso({
        message: "Não consegui falar com o servidor. O backend está ligado?",
        kind: "error",
      });
    } finally {
      setCarregando(false);
    }
  }

  function alternarFormulario() {
    if (carregando) return;
    setCadastro((atual) => !atual);
    setMostrarSenha(false);
    setAviso(null);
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
              accessibilityState={{ disabled: carregando }}
              disabled={carregando}
              onPress={() => router.replace("/")}
              style={({ pressed }) => [
                styles.link,
                { opacity: carregando ? 0.5 : pressed ? 0.7 : 1 },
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
                  ? "Preencha seus dados para criar seu perfil."
                  : "Continue com seu e-mail e senha."
              }
            />

            <BiduCard>
              {cadastro ? (
                <BiduField
                  label="Nome"
                  placeholder="Seu nome completo"
                  autoComplete="name"
                  autoCapitalize="words"
                  editable={!carregando}
                  value={nome}
                  onChangeText={setNome}
                />
              ) : null}

              <BiduField
                label="E-mail"
                placeholder="Ex.: voce@email.com"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                editable={!carregando}
                value={email}
                onChangeText={setEmail}
              />

              <View style={styles.senhaGrupo}>
                <BiduField
                  label="Senha"
                  placeholder="Digite sua senha"
                  hint={cadastro ? "Mínimo de 8 caracteres." : undefined}
                  autoComplete={cadastro ? "new-password" : "current-password"}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry={!mostrarSenha}
                  returnKeyType="go"
                  editable={!carregando}
                  value={senha}
                  onChangeText={setSenha}
                  onSubmitEditing={confirmar}
                />

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  accessibilityState={{ disabled: carregando }}
                  disabled={carregando}
                  onPress={() => setMostrarSenha((atual) => !atual)}
                  style={({ pressed }) => [
                    styles.link,
                    styles.senhaAcao,
                    { opacity: carregando ? 0.5 : pressed ? 0.7 : 1 },
                  ]}
                >
                  <BiduText variant="label" tone="link">
                    {mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  </BiduText>
                </Pressable>
              </View>

              {aviso ? <BiduNotice message={aviso.message} kind={aviso.kind} /> : null}

              <BiduButton
                label={carregando ? "Aguarde..." : cadastro ? "Cadastrar" : "Entrar"}
                loading={carregando}
                onPress={confirmar}
              />
            </BiduCard>

            <View style={styles.alternativa}>
              <BiduText tone="textSecondary" style={styles.centralizado}>
                {cadastro ? "Já possui uma conta?" : "Ainda não tem uma conta?"}
              </BiduText>

              <BiduButton
                label={cadastro ? "Entrar na minha conta" : "Criar uma conta"}
                secondary
                disabled={carregando}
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
  senhaAcao: {
    alignSelf: "flex-end",
  },
  alternativa: {
    gap: Spacing.two,
  },
  centralizado: {
    textAlign: "center",
  },
});
