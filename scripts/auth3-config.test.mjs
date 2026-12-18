import assert from "node:assert/strict";
import test from "node:test";
import { resolveSupabaseConfig } from "../src/lib/supabase-config.ts";

const VALID = {
  enabled: "true",
  url: "https://osukasuaygeqkxehmcux.supabase.co",
  publishableKey: "sb_publishable_fake_test_value_1234567890",
};

test("integração desativada por padrão", () => {
  assert.deepEqual(resolveSupabaseConfig({}), { status: "disabled" });
});

test("flag desativada impede configuração válida", () => {
  assert.equal(
    resolveSupabaseConfig({
      ...VALID,
      enabled: "false",
    }).status,
    "disabled",
  );
});

test("flag precisa ser exatamente true", () => {
  assert.equal(
    resolveSupabaseConfig({
      ...VALID,
      enabled: "TRUE",
    }).status,
    "disabled",
  );
});

test("rejeita URL de outro projeto", () => {
  assert.equal(
    resolveSupabaseConfig({
      ...VALID,
      url: "https://other.supabase.co",
    }).status,
    "invalid",
  );
});

test("rejeita HTTP", () => {
  assert.equal(
    resolveSupabaseConfig({
      ...VALID,
      url: VALID.url.replace("https:", "http:"),
    }).status,
    "invalid",
  );
});

test("rejeita URL enganosa", () => {
  assert.equal(
    resolveSupabaseConfig({
      ...VALID,
      url: VALID.url + ".example.com",
    }).status,
    "invalid",
  );
});

test("rejeita URL ausente", () => {
  assert.equal(
    resolveSupabaseConfig({
      ...VALID,
      url: undefined,
    }).status,
    "invalid",
  );
});

test("rejeita chave vazia", () => {
  assert.equal(
    resolveSupabaseConfig({
      ...VALID,
      publishableKey: "",
    }).status,
    "invalid",
  );
});

test("rejeita chave secreta", () => {
  const result = resolveSupabaseConfig({
    ...VALID,
    publishableKey: "sb_secret_fake_test_value_1234567890",
  });

  assert.equal(result.status, "invalid");

  assert.ok(!JSON.stringify(result).includes("sb_secret_"));
});

test("rejeita JWT legado (inclusive service_role)", () => {
  assert.equal(
    resolveSupabaseConfig({
      ...VALID,
      publishableKey: "eyJ.fake.signature",
    }).status,
    "invalid",
  );
});

test("rejeita placeholder de chave", () => {
  assert.equal(
    resolveSupabaseConfig({
      ...VALID,
      publishableKey: "sb_publishable_xxx",
    }).status,
    "invalid",
  );
});

test("aceita configuração sintética válida sem conexão de rede", () => {
  assert.deepEqual(resolveSupabaseConfig(VALID), {
    status: "ready",
    config: {
      url: VALID.url,
      publishableKey: VALID.publishableKey,
    },
  });
});
