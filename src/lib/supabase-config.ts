/**
 * AUTH.3 — configuração validada, sem rede.
 * A opção de ativação é um controle do aplicativo, não uma barreira de segurança.
 */
const BIDU_PROJECT_URL = "https://osukasuaygeqkxehmcux.supabase.co";

type ConfigurationInput = {
  enabled?: string;
  url?: string;
  publishableKey?: string;
};

type SupabaseConfig = {
  url: string;
  publishableKey: string;
};

export type SupabaseConfigResult =
  | { status: "disabled" }
  | { status: "invalid"; reason: string }
  | { status: "ready"; config: SupabaseConfig };

export function resolveSupabaseConfig(
  input: ConfigurationInput,
): SupabaseConfigResult {
  if (input.enabled !== "true") {
    return { status: "disabled" };
  }

  // Nesta etapa aceitamos somente o projeto BIDU previamente auditado.
  // Não aceitar outros hosts evita enviar credenciais ao destino errado.
  if (input.url !== BIDU_PROJECT_URL) {
    return { status: "invalid", reason: "URL do projeto BIDU inválida." };
  }

  // Aceitar exclusivamente o formato de chave pública moderna.
  // O formato não garante que a chave exista ou pertença a este projeto.
  const key = input.publishableKey;
  if (!key || !/^sb_publishable_[A-Za-z0-9_-]{20,}$/.test(key)) {
    return {
      status: "invalid",
      reason: "Configure uma chave publishable válida do BIDU.",
    };
  }

  return {
    status: "ready",
    config: { url: BIDU_PROJECT_URL, publishableKey: key },
  };
}
