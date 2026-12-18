import assert from "node:assert/strict";
import test from "node:test";

import {
    createAuthSessionController,
    resolveAccount,
} from "../src/lib/auth-session.ts";
import { createSupabaseAuthPort } from "../src/lib/auth-supabase-port.ts";

const identity = {
  id: "user-1",
  email: "tutor@example.invalid",
  emailConfirmed: true,
};
const role = { user_id: "user-1", role: "tutor", status: "active" };
const profile = { user_id: "user-1", display_name: "Tutor Teste" };
const active = {
  status: "active",
  user: {
    id: identity.id,
    email: identity.email,
    name: profile.display_name,
    role: "tutor",
  },
};

function port(overrides = {}) {
  return {
    async signIn() {},
    async readIdentity() {
      return identity;
    },
    async readRole() {
      return role;
    },
    async readProfile() {
      return profile;
    },
    async signOut() {},
    ...overrides,
  };
}

function deferred() {
  let resolve;
  const promise = new Promise((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

test("sem sessão não consulta tabelas", async () => {
  assert.deepEqual(
    await resolveAccount(
      port({
        async readIdentity() {
          return null;
        },
        async readRole() {
          assert.fail("consultou perfil sem sessão");
        },
      }),
    ),
    { status: "signed-out" },
  );
});

test("tutor ativo usa identidade verificada e papel da tabela", async () => {
  assert.deepEqual(await resolveAccount(port()), active);
});

test("cuidador ativo ignora metadados manipuláveis", async () => {
  const result = await resolveAccount(
    port({
      async readIdentity() {
        return { ...identity, user_metadata: { role: "admin" } };
      },
      async readRole() {
        return { ...role, role: "cuidador" };
      },
    }),
  );
  assert.equal(result.status, "active");
  assert.equal(result.user.role, "cuidador");
});

for (const status of ["pending", "suspended"]) {
  test(`conta ${status} não consulta perfil`, async () => {
    assert.deepEqual(
      await resolveAccount(
        port({
          async readRole() {
            return { ...role, status };
          },
          async readProfile() {
            assert.fail("perfil bloqueado consultado");
          },
        }),
      ),
      { status: "blocked", reason: status },
    );
  });
}

test("identidade sem provisionamento é bloqueada", async () => {
  assert.deepEqual(
    await resolveAccount(
      port({
        async readRole() {
          return null;
        },
      }),
    ),
    { status: "blocked", reason: "unprovisioned" },
  );
});

test("conta sem confirmação não consulta papel", async () => {
  assert.deepEqual(
    await resolveAccount(
      port({
        async readIdentity() {
          return { ...identity, emailConfirmed: false };
        },
        async readRole() {
          assert.fail("papel consultado");
        },
      }),
    ),
    { status: "blocked", reason: "unconfirmed" },
  );
});

for (const badRole of [
  { ...role, user_id: "outro" },
  { ...role, role: "admin" },
  { ...role, status: "unknown" },
  undefined,
]) {
  test(`papel inválido rejeitado: ${JSON.stringify(badRole)}`, async () => {
    assert.deepEqual(
      await resolveAccount(
        port({
          async readRole() {
            return badRole;
          },
        }),
      ),
      { status: "error", reason: "session" },
    );
  });
}

for (const badProfile of [
  null,
  { ...profile, user_id: "outro" },
  { ...profile, display_name: "" },
]) {
  test(`perfil inválido rejeitado: ${JSON.stringify(badProfile)}`, async () => {
    assert.deepEqual(
      await resolveAccount(
        port({
          async readProfile() {
            return badProfile;
          },
        }),
      ),
      { status: "error", reason: "session" },
    );
  });
}

test("erros de rede não revelam credenciais", async () => {
  const result = await resolveAccount(
    port({
      async readRole() {
        throw new Error("segredo-sintetico");
      },
    }),
  );
  assert.deepEqual(result, { status: "error", reason: "session" });
  assert.ok(!JSON.stringify(result).includes("segredo"));
});

test("troca de identidade durante consulta não libera painel", async () => {
  let reads = 0;
  const result = await resolveAccount(
    port({
      async readIdentity() {
        return ++reads === 1 ? identity : { ...identity, id: "outro" };
      },
    }),
  );
  assert.deepEqual(result, { status: "error", reason: "session" });
});

test("logout durante consulta de perfil prevalece", async () => {
  const pending = deferred();
  const controller = createAuthSessionController(
    port({
      async readProfile() {
        return pending.promise;
      },
    }),
  );
  const refresh = controller.refresh();
  await controller.signOut();
  pending.resolve(profile);
  await refresh;
  assert.deepEqual(controller.getSnapshot(), { status: "signed-out" });
});

test("invalidação descarta resultado de consulta antiga", async () => {
  const pending = deferred();
  const controller = createAuthSessionController(
    port({
      async readProfile() {
        return pending.promise;
      },
    }),
  );
  const refresh = controller.refresh();
  controller.invalidate();
  pending.resolve(profile);
  await refresh;
  assert.deepEqual(controller.getSnapshot(), { status: "checking" });
});

test("refresh restaura sessão ativa", async () => {
  const controller = createAuthSessionController(port());
  assert.equal(controller.getSnapshot().status, "checking");
  assert.deepEqual(await controller.refresh(), active);
});

test("revalidação bloqueia conta suspensa após estado ativo", async () => {
  let status = "active";
  const controller = createAuthSessionController(
    port({
      async readRole() {
        return { ...role, status };
      },
    }),
  );
  assert.equal((await controller.refresh()).status, "active");
  status = "suspended";
  assert.deepEqual(await controller.refresh(), {
    status: "blocked",
    reason: "suspended",
  });
});

test("login normaliza e-mail e preserva senha sem espaços removidos", async () => {
  let signed = false;
  const controller = createAuthSessionController(
    port({
      async readIdentity() {
        return signed ? identity : null;
      },
      async signIn(email, password) {
        assert.equal(email, "tutor@example.invalid");
        assert.equal(password, " senha sintética ");
        signed = true;
      },
    }),
  );
  await controller.refresh();
  assert.deepEqual(
    await controller.signIn(" TUTOR@example.invalid ", " senha sintética "),
    active,
  );
});

test("credenciais inválidas não chamam o SDK", async () => {
  const controller = createAuthSessionController(
    port({
      async readIdentity() {
        return null;
      },
      async signIn() {
        assert.fail("não deveria chamar signIn");
      },
    }),
  );
  await controller.refresh();
  assert.deepEqual(await controller.signIn("inválido", "senha"), {
    status: "error",
    reason: "credentials",
  });
  assert.equal(controller.getSnapshot().status, "signed-out");
});

test("falha de login é genérica e bloqueia painel", async () => {
  const controller = createAuthSessionController(
    port({
      async readIdentity() {
        return null;
      },
      async signIn() {
        throw new Error("senha incorreta");
      },
    }),
  );
  await controller.refresh();
  assert.deepEqual(await controller.signIn("tutor@example.invalid", "senha"), {
    status: "error",
    reason: "login",
  });
});

test("login duplicado não executa chamadas simultâneas", async () => {
  const pending = deferred();
  let calls = 0;
  let signed = false;
  const controller = createAuthSessionController(
    port({
      async readIdentity() {
        return signed ? identity : null;
      },
      async signIn() {
        calls++;
        await pending.promise;
        signed = true;
      },
    }),
  );
  await controller.refresh();
  const first = controller.signIn("tutor@example.invalid", "senha");
  await controller.signIn("tutor@example.invalid", "senha");
  pending.resolve();
  await first;
  assert.equal(calls, 1);
});

test("sessão ativa não pode ser substituída diretamente por outro login", async () => {
  const controller = createAuthSessionController(
    port({
      async signIn() {
        assert.fail("sessão ativa não pode ser sobrescrita");
      },
    }),
  );
  await controller.refresh();
  assert.deepEqual(
    await controller.signIn("outro@example.invalid", "senha"),
    active,
  );
});

test("falha de logout não preserva acesso ativo", async () => {
  const controller = createAuthSessionController(
    port({
      async signOut() {
        throw new Error("falha");
      },
    }),
  );
  await controller.refresh();
  assert.deepEqual(await controller.signOut(), {
    status: "error",
    reason: "logout",
  });
});

test("listeners recebem estado e podem cancelar inscrição", async () => {
  const controller = createAuthSessionController(port());
  const seen = [];
  const unsubscribe = controller.subscribe(() =>
    seen.push(controller.getSnapshot().status),
  );
  await controller.refresh();
  unsubscribe();
  controller.confirmSignedOut();
  assert.deepEqual(seen, ["checking", "active"]);
});

test("adaptador não acessa rede nem inicializa SDK ao ser criado", () => {
  const fake = new Proxy(
    {},
    {
      get() {
        assert.fail("acesso durante criação");
      },
    },
  );
  assert.equal(typeof createSupabaseAuthPort(fake).signIn, "function");
});

test("adaptador consulta getUser com token e ignora identidade local não verificada", async () => {
  const fake = {
    auth: {
      async getSession() {
        return {
          data: {
            session: {
              access_token: "token-sintetico",
              user: { id: "user-1", email: "falso" },
            },
          },
          error: null,
        };
      },
      async getUser(token) {
        assert.equal(token, "token-sintetico");
        return {
          data: {
            user: {
              id: "user-1",
              email: identity.email,
              email_confirmed_at: "2026-01-01",
            },
          },
          error: null,
        };
      },
    },
  };
  assert.deepEqual(await createSupabaseAuthPort(fake).readIdentity(), identity);
});

test("adaptador rejeita identidade diferente da sessão", async () => {
  const fake = {
    auth: {
      async getSession() {
        return {
          data: { session: { access_token: "token", user: { id: "user-1" } } },
          error: null,
        };
      },
      async getUser() {
        return {
          data: { user: { id: "outro", email: identity.email } },
          error: null,
        };
      },
    },
  };
  await assert.rejects(
    createSupabaseAuthPort(fake).readIdentity(),
    /IDENTITY_FAILED/,
  );
});

test("adaptador limita consultas ao próprio UUID e schema bidu_mobile", async () => {
  const calls = [];
  const fake = {
    schema(name) {
      calls.push(name);
      return {
        from(table) {
          calls.push(table);
          return {
            select(columns) {
              calls.push(columns);
              return {
                eq(column, id) {
                  calls.push([column, id]);
                  return {
                    async maybeSingle() {
                      return {
                        data: table === "profiles" ? profile : role,
                        error: null,
                      };
                    },
                  };
                },
              };
            },
          };
        },
      };
    },
  };
  const actual = createSupabaseAuthPort(fake);
  assert.deepEqual(await actual.readRole("user-1"), role);
  assert.deepEqual(await actual.readProfile("user-1"), profile);
  assert.deepEqual(calls, [
    "bidu_mobile",
    "user_roles",
    "user_id,role,status",
    ["user_id", "user-1"],
    "bidu_mobile",
    "profiles",
    "user_id,display_name",
    ["user_id", "user-1"],
  ]);
});

test("adaptador usa apenas login por senha e logout da sessão atual", async () => {
  const calls = [];
  const fake = {
    auth: {
      async signInWithPassword(input) {
        calls.push(input);
        return { data: { session: {} }, error: null };
      },
      async signOut(input) {
        calls.push(input);
        return { error: null };
      },
    },
  };
  const actual = createSupabaseAuthPort(fake);
  await actual.signIn("tutor@example.invalid", "senha");
  await actual.signOut();
  assert.deepEqual(calls, [
    { email: "tutor@example.invalid", password: "senha" },
    { scope: "local" },
  ]);
});
