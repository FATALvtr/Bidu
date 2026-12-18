import type { SupabaseClient } from "@supabase/supabase-js";

import type { AuthPort } from "./auth-session";

/**
 * AUTH.5.1 — adaptador do SDK existente (sem inicialização nem rede ao importar).
 * Recebe o cliente explicitamente; NÃO deve ser montado no aplicativo até
 * a integração descartável da AUTH.5.2 e autorização do ambiente.
 */
export function createSupabaseAuthPort(client: SupabaseClient): AuthPort {
  return {
    async signIn(email, password) {
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (error || !data.session) throw new Error("LOGIN_FAILED");
    },

    async readIdentity() {
      // getSession serve apenas para detectar ausência de sessão e obter o token.
      // A identidade vem de getUser, validado pelo servidor Auth.
      const { data, error } = await client.auth.getSession();
      if (error) throw new Error("SESSION_FAILED");
      if (!data.session) return null;
      const { data: verified, error: userError } = await client.auth.getUser(
        data.session.access_token,
      );
      if (
        userError ||
        !verified.user ||
        verified.user.id !== data.session.user.id ||
        typeof verified.user.email !== "string"
      ) {
        throw new Error("IDENTITY_FAILED");
      }
      return {
        id: verified.user.id,
        email: verified.user.email,
        emailConfirmed: Boolean(verified.user.email_confirmed_at),
      };
    },

    async readRole(userId) {
      const { data, error } = await client
        .schema("bidu_mobile")
        .from("user_roles")
        .select("user_id,role,status")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw new Error("ROLE_FAILED");
      return data;
    },

    async readProfile(userId) {
      const { data, error } = await client
        .schema("bidu_mobile")
        .from("profiles")
        .select("user_id,display_name")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw new Error("PROFILE_FAILED");
      return data;
    },

    async signOut() {
      // Encerra somente a sessão atual; a política de outras sessões é uma
      // decisão futura. A revogação de refresh não invalida JWTs já emitidos.
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw new Error("LOGOUT_FAILED");
    },
  };
}
