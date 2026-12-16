import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { BiduButton } from "../components/BiduButton";
import { Coleira, FundoBolhas } from "../components/Bolhas";
import { chamarApi, sessao } from "../components/api";

export default function Entrar() {
  const params = useLocalSearchParams<{ perfil?: string }>();
  const perfil = params.perfil === "cuidador" ? "cuidador" : "tutor";

  const [cadastro, setCadastro] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function confirmar() {
    if (carregando) return;
    if (!email || !senha || (cadastro && !nome)) {
      setAviso("Preencha todos os campos.");
      return;
    }
    setCarregando(true);
    setAviso("");
    try {
      if (cadastro) {
        const { ok, corpo } = await chamarApi("/usuarios", "POST", {
          nome,
          email,
          senha,
          tipoPerfil: perfil,
        });
        setAviso(corpo.mensagem);
        if (ok) {
          setCadastro(false);
          setSenha("");
        }
      } else {
        const { ok, corpo } = await chamarApi("/usuarios/login", "POST", {
          email,
          senha,
        });
        if (!ok) {
          setAviso(corpo.mensagem);
        } else if (corpo.usuario.tipoPerfil !== perfil) {
          setAviso(`Esta conta é de ${corpo.usuario.tipoPerfil}.`);
        } else {
          sessao.token = corpo.token;
          sessao.usuario = corpo.usuario;
          router.replace("/painel");
        }
      }
    } catch {
      setAviso("Não consegui falar com o servidor. O backend está ligado?");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={styles.tela}>
      <FundoBolhas />
      <ScrollView
        contentContainerStyle={styles.rolagem}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.conteudo}>
          <Pressable accessibilityRole="button" onPress={() => router.replace("/")}>
            <Text style={styles.link}>← Voltar</Text>
          </Pressable>

          <Coleira tamanho={96} />

          <Text accessibilityRole="header" style={styles.titulo}>
            {perfil === "tutor" ? "Sou tutor 🐶" : "Sou cuidador 🦮"}
          </Text>

          <Text style={styles.texto}>
            {cadastro ? "Crie sua conta" : "Entre na sua conta"}
          </Text>

          {cadastro && (
            <TextInput
              style={styles.campo}
              placeholder="🐾  Nome"
              placeholderTextColor="#7A6250"
              accessibilityLabel="Nome"
              value={nome}
              onChangeText={setNome}
            />
          )}
          <TextInput
            style={styles.campo}
            placeholder="✉️  E-mail"
            placeholderTextColor="#7A6250"
            accessibilityLabel="E-mail"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={styles.campo}
            placeholder="🦴  Senha (mínimo 8 caracteres)"
            placeholderTextColor="#7A6250"
            accessibilityLabel="Senha"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
            onSubmitEditing={confirmar}
          />

          {!!aviso && <Text style={styles.aviso}>{aviso}</Text>}

          <BiduButton
            label={carregando ? "Aguarde..." : cadastro ? "Cadastrar" : "Entrar"}
            disabled={carregando}
            onPress={confirmar}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setCadastro(!cadastro);
              setAviso("");
            }}
          >
            <Text style={styles.link}>
              {cadastro ? "Já tenho conta" : "Criar uma conta"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: "#1A100A" },
  rolagem: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  conteudo: { width: "100%", maxWidth: 380, gap: 14 },
  titulo: { fontSize: 30, fontWeight: "900", color: "#FFF3E2", textAlign: "center" },
  texto: { fontSize: 16, color: "#E9D6BD", textAlign: "center" },
  campo: {
    backgroundColor: "#FFF3E2",
    color: "#1A100A",
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 14,
    fontSize: 16,
  },
  aviso: { color: "#F4A25A", textAlign: "center", fontWeight: "700" },
  link: { color: "#F4A25A", textAlign: "center", fontWeight: "700", padding: 8 },
});
