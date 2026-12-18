#!/usr/bin/env python3
"""AUTH.4.2 - Supabase Auth e PostgREST reais, somente no runner descartável."""
import json
import os
from pathlib import Path
import secrets
import subprocess
import sys
import tomllib
import urllib.error
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[1]
BASE = "http://127.0.0.1:55321"
DB_PORT = "55322"
PROJECT = "bidu-auth42-ci"
DRAFTS = (
    "auth2_schema_draft.sql",
    "auth4_provisioning_draft.sql",
)
CONFIG = ROOT / "supabase/tests/auth42/config.toml"


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def workdir():
    require(os.environ.get("GITHUB_ACTIONS") == "true", "Somente GitHub Actions.")
    temp = Path(os.environ["RUNNER_TEMP"]).resolve(strict=True)
    work = temp / "bidu-auth42"
    require(not work.is_symlink(), "Diretório temporário inválido.")
    require(work.resolve().parent == temp, "Diretório fora do runner.")
    require(not (work / "supabase/.temp/project-ref").exists(), "Projeto vinculado proibido.")
    return work


def validate_config(path):
    config = tomllib.loads(path.read_text(encoding="utf-8"))
    require(config["project_id"] == PROJECT, "Identificador inesperado.")
    require(config["api"]["port"] == 55321, "Porta API inesperada.")
    require(config["api"]["schemas"] == ["bidu_mobile"], "Exposição de schema inesperada.")
    require(config["db"]["port"] == int(DB_PORT), "Porta DB inesperada.")
    require(config["auth"]["enable_signup"] is False, "Signup deve estar bloqueado.")
    require(config["auth"]["enable_anonymous_sign_ins"] is False, "Login anônimo proibido.")
    require(config["auth"]["email"]["enable_signup"] is True, "Provedor de login por email deve estar ativo.")
    require(config["auth"]["email"]["enable_confirmations"] is True, "Confirmação obrigatória.")
    require(config["db"]["seed"]["enabled"] is False, "Seed desnecessário.")
    return config


def prepare():
    work = workdir()
    validate_config(CONFIG)
    work.mkdir(mode=0o700, exist_ok=False)
    target = work / "supabase"
    migrations = target / "migrations"
    migrations.mkdir(parents=True)
    (target / "config.toml").write_bytes(CONFIG.read_bytes())

    # Somente as cópias efêmeras têm a guarda adaptada. Os rascunhos reais
    # continuam intocados e não são migrations de produção.
    (migrations / "20260101000000_auth42_marker.sql").write_text(
        """
do $guard$
begin
  if current_database() <> 'postgres'
     or to_regclass('auth.users') is null
     or to_regnamespace('bidu_mobile') is not null
     or to_regnamespace('bidu_mobile_private') is not null then
    raise exception 'Base Auth descartável nova obrigatória.';
  end if;
end
$guard$;
create schema auth42_test_harness;
create table auth42_test_harness.marker (id boolean primary key);
insert into auth42_test_harness.marker values (true);
revoke all on schema auth42_test_harness from public, anon, authenticated, service_role;
""",
        encoding="utf-8",
    )
    for index, name in enumerate(DRAFTS, start=1):
        source = (ROOT / "supabase/drafts" / name).read_text(encoding="utf-8")
        old_db = "current_database() <> 'bidu_mobile_auth2_test'"
        old_marker = "to_regclass('auth2_test_harness.marker') is null"
        require(source.count(old_db) == 1 and source.count(old_marker) == 1,
                "Guarda original mudou; revisar adaptação de teste.")
        adapted = source.replace(old_db, "current_database() <> 'postgres'", 1)
        adapted = adapted.replace(old_marker, "to_regclass('auth42_test_harness.marker') is null", 1)
        (migrations / f"2026010100000{index}_{name}").write_text(adapted, encoding="utf-8")
    print("Cópias SQL e configuração descartáveis preparadas.")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def test():
    work = workdir()
    validate_config(work / "supabase/config.toml")
    status = subprocess.run(["supabase", "status", "-o", "env"], cwd=work,
                            capture_output=True, text=True, timeout=30)
    require(status.returncode == 0, "Não foi possível obter status local.")
    values = dict(line.split("=", 1) for line in status.stdout.splitlines() if "=" in line)

    def value(name):
        return values.get(name, "").strip().strip('"').strip("'")

    require(value("API_URL") in (BASE, "http://localhost:55321"), "API não é local.")
    require(value("DB_URL") in (
        "postgresql://postgres:postgres@127.0.0.1:55322/postgres",
        "postgresql://postgres:postgres@localhost:55322/postgres",
    ), "DB não é local.")
    anon, service = value("ANON_KEY"), value("SERVICE_ROLE_KEY")
    require(bool(anon and service and anon != service), "Chaves locais indisponíveis.")
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    total = 0

    def request(path, method="GET", token=None, data=None, admin=False, schema="bidu_mobile"):
        require(path.startswith("/") and not path.startswith("//"), "Caminho inválido.")
        key = service if admin else anon
        headers = {
            "apikey": key,
            "Authorization": "Bearer " + (token or key),
            "Content-Type": "application/json",
        }
        if path.startswith("/rest/"):
            headers.update({"Accept-Profile": schema, "Content-Profile": schema,
                            "Prefer": "return=representation"})
        req = urllib.request.Request(BASE + path, method=method, headers=headers,
                                     data=None if data is None else json.dumps(data).encode())
        try:
            with opener.open(req, timeout=15) as response:
                raw = response.read()
                return response.status, json.loads(raw) if raw else None
        except urllib.error.HTTPError as exc:
            # Extrair somente códigos públicos conhecidos do Auth, nunca mensagens,
            # credenciais ou corpo de erro completo. O PostgREST permanece inalterado.
            auth_error = None
            try:
                if path.startswith("/auth/"):
                    code = exc.headers.get("x-sb-error-code")
                    if not code:
                        try:
                            payload = json.loads(exc.read(65536))
                            if isinstance(payload, dict):
                                code = payload.get("error_code") or payload.get("code")
                        except (ValueError, UnicodeError):
                            pass
                    known = ("signup_disabled", "email_not_confirmed",
                             "invalid_credentials", "email_provider_disabled",
                             "validation_failed", "over_request_rate_limit")
                    auth_error = {"auth_error": code if code in known else "unknown"}
            finally:
                exc.close()
            return exc.code, auth_error

    def expect(label, result, codes, predicate=lambda body: True):
        nonlocal total
        code, body = result
        reason = body.get("auth_error") if isinstance(body, dict) else None
        detail = f", Auth {reason}" if reason in ("signup_disabled", "email_not_confirmed",
            "invalid_credentials", "email_provider_disabled", "validation_failed",
            "over_request_rate_limit", "unknown") else ""
        require(code in codes and predicate(body),
                f"{label}: resultado inesperado (HTTP {code}{detail}).")
        total += 1
        print("PASS " + label)
        return body

    def sql(statement):
        # Sem herdar qualquer configuração PG externa.
        env = {k: v for k, v in os.environ.items() if not k.startswith("PG")}
        env.update(PGPASSWORD="postgres", PGCONNECT_TIMEOUT="5",
                   PGOPTIONS="-c statement_timeout=10000")
        result = subprocess.run(
            ["psql", "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-h", "127.0.0.1",
             "-p", DB_PORT, "-U", "postgres", "-d", "postgres"],
            input=statement, text=True, capture_output=True, env=env, timeout=20,
        )
        require(result.returncode == 0, "Falha SQL na base descartável.")
        return result.stdout.strip()

    require(sql("select count(*) from auth42_test_harness.marker where id;") == "1",
            "Marcador local ausente.")
    require(sql("select count(*) from auth.users;") == "0", "Auth não está vazio.")

    password = secrets.token_urlsafe(32)
    blocked_email = "blocked-auth42@example.invalid"
    expect("cadastro público negado", request("/auth/v1/signup", "POST",
           data={"email": blocked_email, "password": password}), (422,),
           lambda b: b == {"auth_error": "signup_disabled"})
    require(sql("select count(*) from auth.users;") == "0", "Signup criou usuário.")

    def create(label, confirmed):
        email = f"auth42-{label}@example.invalid"
        pw = secrets.token_urlsafe(32)
        body = expect("criação administrativa " + label,
                      request("/auth/v1/admin/users", "POST", admin=True,
                              data={"email": email, "password": pw,
                                    "email_confirm": confirmed,
                                    "user_metadata": {"role": "admin", "status": "active"}}),
                      (200, 201), lambda b: isinstance(b, dict) and b.get("email") == email)
        user_id = str(uuid.UUID(body["id"]))
        require(sql(f"select count(*) from auth.identities where user_id='{user_id}' "
                    "and provider='email';") == "1", "Identidade Auth ausente.")
        return user_id, email, pw

    def login(fixture, valid=True):
        uid, email, pw = fixture
        result = request("/auth/v1/token?grant_type=password", "POST",
                         data={"email": email, "password": pw})
        if not valid:
            expect("login sem confirmação rejeitado", result, (400,),
                   lambda b: b == {"auth_error": "email_not_confirmed"})
            return None
        body = expect("login com JWT real", result, (200,),
                      lambda b: isinstance(b, dict) and bool(b.get("access_token"))
                      and b.get("user", {}).get("id") == uid)
        return body["access_token"]

    def provision(fixture, name, role):
        uid = fixture[0]
        require(role in ("tutor", "cuidador"), "Papel inválido na fixture.")
        require(name in ("Tutor Teste", "Cuidador Teste"), "Nome inválido na fixture.")
        sql(f"select bidu_mobile_private.provision_pending_profile('{uid}', '{name}', '{role}');")

    tutor = create("tutor", True)
    caregiver = create("cuidador", True)
    unconfirmed = create("nao-confirmado", False)
    outsider = create("sem-perfil", True)
    login(unconfirmed, valid=False)
    expect("senha incorreta rejeitada", request("/auth/v1/token?grant_type=password", "POST",
           data={"email": tutor[1], "password": secrets.token_urlsafe(32)}), (400,),
           lambda b: b == {"auth_error": "invalid_credentials"})

    tutor_token = login(tutor)
    caregiver_token = login(caregiver)
    outsider_token = login(outsider)
    expect("JWT identifica tutor", request("/auth/v1/user", token=tutor_token), (200,),
           lambda b: b.get("id") == tutor[0])

    provision(tutor, "Tutor Teste", "tutor")
    provision(caregiver, "Cuidador Teste", "cuidador")
    profiles = "/rest/v1/profiles?select=user_id,display_name"
    roles = "/rest/v1/user_roles?select=user_id,role,status"
    own_profile = profiles + "&user_id=eq." + tutor[0]
    other_profile = profiles + "&user_id=eq." + caregiver[0]

    expect("anônimo não lê perfis", request(profiles), (401, 403))
    expect("JWT inválido rejeitado", request(profiles, token="invalid.jwt.token"), (401, 403))
    expect("identidade sem provisionamento não lê perfis", request(profiles, token=outsider_token),
           (200,), lambda b: b == [])
    expect("metadados admin não concedem papel", request(roles, token=outsider_token),
           (200,), lambda b: b == [])
    expect("tutor pendente vê somente papel próprio", request(roles, token=tutor_token),
           (200,), lambda b: b == [{"user_id": tutor[0], "role": "tutor", "status": "pending"}])
    expect("cuidador pendente vê somente papel próprio", request(roles, token=caregiver_token),
           (200,), lambda b: b == [{"user_id": caregiver[0], "role": "cuidador", "status": "pending"}])
    expect("pendente não lê perfis", request(profiles, token=tutor_token), (200,), lambda b: b == [])
    expect("pendente não edita perfil", request(own_profile, "PATCH", tutor_token,
           {"display_name": "Alteracao indevida"}), (200,), lambda b: b == [])
    expect("cliente não ativa a própria conta", request(roles + "&user_id=eq." + tutor[0],
           "PATCH", tutor_token, {"status": "active"}), (401, 403))
    expect("cliente não insere perfil", request("/rest/v1/profiles", "POST",
           outsider_token, {"user_id": outsider[0], "display_name": "Perfil indevido"}), (401, 403))
    expect("RPC privada inacessível", request("/rest/v1/rpc/provision_pending_profile", "POST",
           outsider_token, {"p_user_id": outsider[0], "p_display_name": "Indevido",
                            "p_requested_role": "tutor"}, schema="bidu_mobile_private"),
           (400, 401, 403, 404, 406))

    # Simula decisão administrativa exclusivamente no ambiente de testes.
    sql(f"update bidu_mobile.user_roles set status='active' where user_id in "
        f"('{tutor[0]}', '{caregiver[0]}');")
    expect("tutor ativo lê só o próprio perfil", request(profiles, token=tutor_token), (200,),
           lambda b: b == [{"user_id": tutor[0], "display_name": "Tutor Teste"}])
    expect("cuidador ativo lê só o próprio perfil", request(profiles, token=caregiver_token), (200,),
           lambda b: b == [{"user_id": caregiver[0], "display_name": "Cuidador Teste"}])
    expect("perfil de terceiro invisível", request(other_profile, token=tutor_token),
           (200,), lambda b: b == [])
    expect("tutor ativo edita próprio nome", request(own_profile, "PATCH", tutor_token,
           {"display_name": "Tutor Atualizado"}), (200,),
           lambda b: b == [{"user_id": tutor[0], "display_name": "Tutor Atualizado"}])
    expect("tutor não edita terceiro", request(other_profile, "PATCH", tutor_token,
           {"display_name": "Alteracao indevida"}), (200,), lambda b: b == [])
    expect("tutor não eleva o papel", request(roles + "&user_id=eq." + tutor[0], "PATCH",
           tutor_token, {"role": "cuidador"}), (401, 403))
    expect("usuário não exclui perfil", request(own_profile, "DELETE", tutor_token), (401, 403))

    sql(f"update bidu_mobile.user_roles set status='suspended' where user_id='{tutor[0]}';")
    expect("JWT válido de suspenso perde acesso ao perfil", request(profiles, token=tutor_token),
           (200,), lambda b: b == [])
    expect("suspenso ainda lê estado próprio", request(roles, token=tutor_token), (200,),
           lambda b: b == [{"user_id": tutor[0], "role": "tutor", "status": "suspended"}])
    expect("suspenso não edita perfil", request(own_profile, "PATCH", tutor_token,
           {"display_name": "Alteracao indevida"}), (200,), lambda b: b == [])

    require(sql("select count(*) from bidu_mobile.profiles;") == "2", "Contagem final incorreta.")
    require(sql("select count(*) from bidu_mobile.user_roles;") == "2", "Contagem de papéis incorreta.")
    require(sql("select count(*) from auth.users;") == "4", "Contagem Auth incorreta.")
    require(sql(f"select display_name from bidu_mobile.profiles where user_id='{caregiver[0]}';")
            == "Cuidador Teste", "Perfil de terceiro alterado.")
    require(sql(f"select display_name from bidu_mobile.profiles where user_id='{tutor[0]}';")
            == "Tutor Atualizado", "Perfil do tutor alterado indevidamente.")
    print(f"AUTH.4.2: {total} verificações HTTP aprovadas e invariantes SQL confirmadas.")


if __name__ == "__main__":
    try:
        require(len(sys.argv) == 2 and sys.argv[1] in ("prepare", "test"), "Use prepare ou test.")
        {"prepare": prepare, "test": test}[sys.argv[1]]()
    except RuntimeError as exc:
        sys.exit(str(exc))
    except Exception as exc:
        # Não exibir mensagens de bibliotecas que possam incluir tokens ou segredos.
        sys.exit("AUTH.4.2 falhou: " + type(exc).__name__)
