import { useState } from "react";
import {
  Platform,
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

// Descobre o endereço do backend (porta 3000)
function enderecoApi() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return "http://localhost:3000";
  }
  const { protocol, hostname } = window.location;
  if (hostname.endsWith(".app.github.dev")) {
    return `${protocol}//${hostname.replace(/-\d+\.app/, "-3000.app")}`;
  }
  return `http://${hostname}:3000`;
}

async function enviar(caminho: string, dados: object) {
  const resposta = await fetch(`${enderecoApi()}/api/usuarios${caminho}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  return { ok: resposta.ok, corpo: await resposta.json() };
}

export default function Entrar() {
  const params = useLocalSearchParams<{ perfil?: string }>();
  const perfil = params.perfil === "cuidador" ? "cuidador" : "tutor";

  const [cadastro, setCadastro] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [logado, setLogado] = useState("");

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
        const { ok, corpo } = await enviar("", {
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
        const { ok, corpo } = await enviar("/login", { email, senha });
        if (!ok) {
          setAviso(corpo.mensagem);
        } else if (corpo.usuario.tipoPerfil !== perfil) {
          setAviso(`Esta conta é de ${corpo.usuario.tipoPerfil}.`);
        } else {
          setLogado(corpo.usuario.nome);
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

          {logado ? (
            <>
              <Text style={styles.texto}>Olá, {logado}! Login realizado. 🐾</Text>
              <BiduButton label="Sair" onPress={() => router.replace("/")} />
            </>
          ) : (
            <>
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
            </>
          )}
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
