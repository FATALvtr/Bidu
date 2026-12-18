/**
 * AUTH.5.1 — estado de autenticação, independente da interface e do transporte.
 * O painel só poderá ser exibido no estado active. RLS continua sendo a
 * barreira real de segurança; este módulo não concede permissões.
 */
export type AccountRole = "tutor" | "cuidador";

export type VerifiedIdentity = {
  id: string;
  email: string;
  emailConfirmed: boolean;
};

export type AccountState =
  | { status: "checking" }
  | { status: "signed-out" }
  | {
      status: "blocked";
      reason: "unprovisioned" | "pending" | "suspended" | "unconfirmed";
    }
  | {
      status: "active";
      user: { id: string; name: string; email: string; role: AccountRole };
    }
  | { status: "error"; reason: "session" | "login" | "logout" | "credentials" };

export interface AuthPort {
  signIn(email: string, password: string): Promise<void>;
  readIdentity(): Promise<VerifiedIdentity | null>;
  readRole(userId: string): Promise<unknown>;
  readProfile(userId: string): Promise<unknown>;
  signOut(): Promise<void>;
}

function object(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function isRole(value: unknown): value is AccountRole {
  return value === "tutor" || value === "cuidador";
}

/** Consulta o usuário validado no Auth e o papel no schema protegido por RLS. */
export async function resolveAccount(port: AuthPort): Promise<AccountState> {
  try {
    const identity = await port.readIdentity();
    if (identity === null) return { status: "signed-out" };
    if (!identity.id || !identity.email)
      return { status: "error", reason: "session" };
    if (identity.emailConfirmed !== true)
      return { status: "blocked", reason: "unconfirmed" };

    const rawRole = await port.readRole(identity.id);
    if (rawRole === null) return { status: "blocked", reason: "unprovisioned" };
    const role = object(rawRole);
    if (!role || role.user_id !== identity.id || !isRole(role.role)) {
      return { status: "error", reason: "session" };
    }
    if (role.status === "pending" || role.status === "suspended") {
      return { status: "blocked", reason: role.status };
    }
    if (role.status !== "active") return { status: "error", reason: "session" };

    // A política de profiles exige que a conta esteja ativa.
    const profile = object(await port.readProfile(identity.id));
    if (
      !profile ||
      profile.user_id !== identity.id ||
      typeof profile.display_name !== "string" ||
      profile.display_name !== profile.display_name.trim() ||
      [...profile.display_name].length < 2 ||
      [...profile.display_name].length > 120
    ) {
      return { status: "error", reason: "session" };
    }

    // Evita publicar uma resposta que ficou obsoleta durante troca de sessão.
    const current = await port.readIdentity();
    if (current === null) return { status: "signed-out" };
    if (
      current.id !== identity.id ||
      current.emailConfirmed !== true ||
      !current.email
    ) {
      return { status: "error", reason: "session" };
    }

    return {
      status: "active",
      user: {
        id: identity.id,
        name: profile.display_name,
        email: current.email,
        role: role.role,
      },
    };
  } catch {
    // Nunca propagar JWT, credenciais ou detalhes do servidor para a interface.
    return { status: "error", reason: "session" };
  }
}

export const INITIAL_ACCOUNT_STATE: AccountState = { status: "checking" };

type Listener = () => void;

/**
 * Controlador sem efeitos automáticos. O provider da AUTH.5.2 será responsável
 * por iniciar as leituras e revalidar em eventos do SDK/retorno ao aplicativo.
 */
export function createAuthSessionController(port: AuthPort) {
  let state: AccountState = INITIAL_ACCOUNT_STATE;
  let revision = 0;
  let mutating = false;
  const listeners = new Set<Listener>();

  function publish(next: AccountState) {
    state = next;
    for (const listener of listeners) listener();
  }

  function finish(ticket: number, next: AccountState): AccountState {
    if (ticket === revision) publish(next);
    return state;
  }

  function begin(): number {
    const ticket = ++revision;
    // Remove imediatamente dados anteriormente carregados.
    publish({ status: "checking" });
    return ticket;
  }

  async function refresh(): Promise<AccountState> {
    if (mutating) return state;
    const ticket = begin();
    return finish(ticket, await resolveAccount(port));
  }

  async function signIn(
    email: string,
    password: string,
  ): Promise<AccountState> {
    if (mutating) return state;
    // Não sobrescrever uma sessão autenticada: primeiro é necessário sair.
    if (state.status !== "signed-out") return state;
    const normalizedEmail = email.trim().toLowerCase();
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      normalizedEmail.length > 254 ||
      !password
    ) {
      // A tentativa inválida não altera uma sessão existente.
      return { status: "error", reason: "credentials" };
    }

    mutating = true;
    const ticket = begin();
    try {
      await port.signIn(normalizedEmail, password);
      return finish(ticket, await resolveAccount(port));
    } catch {
      return finish(ticket, { status: "error", reason: "login" });
    } finally {
      mutating = false;
    }
  }

  async function signOut(): Promise<AccountState> {
    if (mutating) return state;
    mutating = true;
    const ticket = begin(); // invalida consultas concorrentes
    try {
      await port.signOut();
      return finish(ticket, { status: "signed-out" });
    } catch {
      // O painel continua bloqueado mesmo se a revogação falhar.
      return finish(ticket, { status: "error", reason: "logout" });
    } finally {
      mutating = false;
    }
  }

  return {
    getSnapshot: () => state,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    refresh,
    signIn,
    signOut,
    /** Para mudança de sessão ou desmontagem: não deixa requisições antigas
     * restaurarem informação. Chamar refresh após o evento, fora do callback SDK. */
    invalidate() {
      begin();
    },
    /** Só após confirmar SIGNED_OUT pelo SDK, sem uma nova chamada ao servidor. */
    confirmSignedOut() {
      ++revision;
      publish({ status: "signed-out" });
    },
  };
}
