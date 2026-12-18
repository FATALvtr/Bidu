import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";

import { resolveSupabaseConfig } from "./supabase-config";

// Expo substitui referências diretas a EXPO_PUBLIC_* durante o bundle.
function configuration() {
  return resolveSupabaseConfig({
    enabled: process.env.EXPO_PUBLIC_BIDU_SUPABASE_ENABLED,
    url: process.env.EXPO_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}

type Client = ReturnType<typeof createClient>;
let client: Client | undefined;

// Apenas o estado é exposto; nunca mostrar a chave em logs ou mensagens.
export function getSupabaseStatus(): "disabled" | "invalid" | "ready" {
  return configuration().status;
}

/**
 * Inicializa sob demanda no dispositivo ou navegador.
 * Nenhuma tela chama esta função na AUTH.3.
 * Não usar durante a renderização estática/servidor do Expo Router.
 */
export function getSupabaseClient(): Client {
  const result = configuration();
  if (result.status === "disabled") {
    throw new Error("Integração Supabase desativada nesta etapa.");
  }
  if (result.status === "invalid") {
    throw new Error(result.reason);
  }
  if (Platform.OS === "web" && typeof window === "undefined") {
    throw new Error("Inicialize o Supabase somente no navegador.");
  }

  if (!client) {
    client = createClient(result.config.url, result.config.publishableKey, {
      auth: {
        ...(Platform.OS !== "web" ? { storage: AsyncStorage } : {}),
        storageKey: "bidu-mobile-auth-v1",
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    });
  }

  return client;
}

/**
 * Para o futuro provedor de autenticação: chamar uma única vez no useEffect.
 * Retorna a limpeza do listener; no navegador o SDK cuida da visibilidade.
 * Não montar durante a AUTH.3.
 */
export function observeSupabaseAppState(): () => void {
  const activeClient = getSupabaseClient();
  if (Platform.OS === "web") {
    return () => {};
  }

  const update = (state: string | null | undefined) => {
    if (state === "active") {
      void activeClient.auth.startAutoRefresh();
    } else {
      void activeClient.auth.stopAutoRefresh();
    }
  };

  update(AppState.currentState);
  const subscription = AppState.addEventListener("change", update);

  return () => {
    subscription.remove();
    void activeClient.auth.stopAutoRefresh();
  };
}
