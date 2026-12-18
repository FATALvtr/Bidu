import assert from "node:assert/strict";
import test from "node:test";
import { validateRegistration } from "../src/lib/registration.ts";

const valid = {
  nome: "Pessoa Teste",
  email: "  TESTE@example.invalid ",
  senha: "senha-ficticia-123",
  confirmarSenha: "senha-ficticia-123",
  perfil: "tutor",
};

test("aceita tutor e normaliza nome e e-mail", () => {
  assert.deepEqual(
    validateRegistration({
      ...valid,
      nome: "  Pessoa Teste  ",
    }),
    {
      ok: true,
      nome: "Pessoa Teste",
      email: "teste@example.invalid",
      perfilSolicitado: "tutor",
    },
  );
});

test("aceita solicitação de perfil cuidador", () => {
  assert.equal(
    validateRegistration({
      ...valid,
      perfil: "cuidador",
    }).perfilSolicitado,
    "cuidador",
  );
});

for (const [label, patch, field] of [
  ["nome vazio", { nome: " " }, "nome"],
  ["nome curto", { nome: "A" }, "nome"],
  ["nome longo", { nome: "A".repeat(121) }, "nome"],
  ["nome com quebra de linha", { nome: "Nome\nTeste" }, "nome"],
  ["e-mail ausente", { email: "" }, "email"],
  ["e-mail sem domínio válido", { email: "teste@invalid" }, "email"],
  ["e-mail com espaços", { email: "a b@example.invalid" }, "email"],
  ["e-mail longo", { email: "a".repeat(255) + "@example.invalid" }, "email"],
  [
    "senha somente espaços",
    {
      senha: " ".repeat(12),
      confirmarSenha: " ".repeat(12),
    },
    "senha",
  ],
  [
    "senha curta",
    {
      senha: "curta",
      confirmarSenha: "curta",
    },
    "senha",
  ],
  [
    "senha longa",
    {
      senha: "A".repeat(73),
      confirmarSenha: "A".repeat(73),
    },
    "senha",
  ],
  [
    "senha multibyte longa",
    {
      senha: "🐶".repeat(19),
      confirmarSenha: "🐶".repeat(19),
    },
    "senha",
  ],
  [
    "confirmação divergente",
    { confirmarSenha: "outra-senha" },
    "confirmarSenha",
  ],
  ["confirmação vazia", { confirmarSenha: "" }, "confirmarSenha"],
  ["perfil admin", { perfil: "admin" }, "perfil"],
  ["perfil ausente", { perfil: "" }, "perfil"],
]) {
  test("rejeita " + label, () => {
    const result = validateRegistration({
      ...valid,
      ...patch,
    });

    assert.equal(result.ok, false);
    assert.ok(result.errors[field]);
  });
}

test("não remove espaços da senha para comparação", () => {
  const result = validateRegistration({
    ...valid,
    confirmarSenha: valid.senha + " ",
  });

  assert.equal(result.ok, false);
  assert.ok(result.errors.confirmarSenha);
});

test("não retorna senha nem campos de autorização injetados", () => {
  const result = validateRegistration({
    ...valid,
    role: "admin",
    status: "active",
  });

  assert.equal(result.ok, true);

  assert.deepEqual(Object.keys(result).sort(), [
    "email",
    "nome",
    "ok",
    "perfilSolicitado",
  ]);

  assert.ok(!JSON.stringify(result).includes(valid.senha));
});
