-- EXCLUSIVAMENTE para PostgreSQL descartável da CI, nunca no Supabase remoto.
-- Simulação mínima de auth.users e auth.uid(); não é uma instância Supabase Auth.
\set ON_ERROR_STOP on

do $guard$
begin
  if current_database() <> 'bidu_mobile_auth2_test' then
    raise exception 'Banco de testes incorreto; operação interrompida.';
  end if;
  if exists (
    select 1 from pg_namespace
    where nspname in ('auth','bidu_mobile','bidu_mobile_private','bidu_private')
  ) then
    raise exception 'Banco de testes deve estar vazio.';
  end if;
end
$guard$;

create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create table auth.users (id uuid primary key);

create function auth.uid()
returns uuid
language sql stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

revoke all on schema auth from public;
revoke all on function auth.uid() from public;
grant usage on schema auth to authenticated;
grant execute on function auth.uid() to authenticated;

-- Sentinelas fictícias representam estruturas preexistentes. Nenhum dado real.
create table public.waitlist (id integer primary key);
insert into public.waitlist values (1);
alter table public.waitlist enable row level security;
revoke all on public.waitlist from public, anon, authenticated;

create table public.waitlist_quota (id integer primary key);
insert into public.waitlist_quota values (1);
alter table public.waitlist_quota enable row level security;
revoke all on public.waitlist_quota from public, anon, authenticated;

create schema bidu_private;
create table bidu_private.sentinel (id integer primary key);
insert into bidu_private.sentinel values (1);
alter table bidu_private.sentinel enable row level security;
revoke all on schema bidu_private from public, anon, authenticated;
revoke all on bidu_private.sentinel from public, anon, authenticated;

-- Identificador de ambiente descartável; os testes exigem esta sentinela.
create schema auth2_test_harness;
create table auth2_test_harness.marker (id boolean primary key check (id));
insert into auth2_test_harness.marker values (true);
