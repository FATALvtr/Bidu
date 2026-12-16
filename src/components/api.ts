import { Platform } from "react-native";

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  tipoPerfil: "tutor" | "cuidador";
};

// Guarda o login enquanto o app está aberto (some ao recarregar a página)
export const sessao: { token: string; usuario: Usuario | null } = {
  token: "",
  usuario: null,
};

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

export async function chamarApi(caminho: string, metodo = "GET", dados?: object) {
  const resposta = await fetch(`${enderecoApi()}/api${caminho}`, {
    method: metodo,
    headers: {
      "Content-Type": "application/json",
      ...(sessao.token ? { Authorization: `Bearer ${sessao.token}` } : {}),
    },
    body: dados ? JSON.stringify(dados) : undefined,
  });
  return { ok: resposta.ok, corpo: await resposta.json() };
}
