-- AUTH.2 | BIDU Mobile: fundação de autenticação.
-- RASCUNHO PARA REVISÃO. Não aplicar ao Supabase remoto antes da homologação.
-- Não altera public, auth.users, schemas existentes, Edge Functions ou Auth.
-- O provedor Auth deverá ter inscrições públicas desabilitadas antes da integração.
-- Sem triggers em auth.users e sem provisionamento automático de contas.

begin;

-- Proteção de rascunho: somente a base descartável pode executá-lo.
-- Esta proteção será retirada exclusivamente na migration definitiva aprovada.
do $draft_guard$
begin
  if current_database() <> 'bidu_mobile_auth2_test'
     or to_regclass('auth2_test_harness.marker') is null then
    raise exception 'Rascunho AUTH.2: ambiente descartável obrigatório.';
  end if;
end
$draft_guard$;

-- Fail closed: não reutilizar um schema preexistente com configuração desconhecida.
create schema bidu_mobile;
create schema bidu_mobile_private;

comment on schema bidu_mobile is
  'Dados de perfis do BIDU Mobile. Não expor na Data API antes de homologação.';
comment on schema bidu_mobile_private is
  'Reservado para operações internas futuras. Não expor na Data API.';

revoke all on schema bidu_mobile
  from public, anon, authenticated, service_role;
revoke all on schema bidu_mobile_private
  from public, anon, authenticated, service_role;

create table bidu_mobile.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now(),
  constraint profiles_display_name_valid check (
    display_name = btrim(display_name)
    and char_length(display_name) between 2 and 120
  )
);

create table bidu_mobile.user_roles (
  user_id uuid primary key
    references bidu_mobile.profiles(user_id) on delete cascade,
  role text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint user_roles_role_valid check (role in ('tutor', 'cuidador')),
  constraint user_roles_status_valid check (
    status in ('pending', 'active', 'suspended')
  )
);

comment on table bidu_mobile.profiles is
  'Perfil mínimo vinculado ao identificador do Auth. Sem email duplicado ou senha.';
comment on table bidu_mobile.user_roles is
  'Autorização controlada administrativamente. Cliente não pode criar ou alterar papel/estado.';

-- Remove eventuais grants automáticos herdados dos defaults do projeto.
-- Os dois schemas são novos; nenhuma tabela do projeto original é afetada.
revoke all privileges on all tables in schema bidu_mobile
  from public, anon, authenticated, service_role;
revoke all privileges on all tables in schema bidu_mobile_private
  from public, anon, authenticated, service_role;

alter table bidu_mobile.profiles enable row level security;
alter table bidu_mobile.user_roles enable row level security;

-- O usuário autenticado pode ler apenas o próprio papel/status.
-- Mesmo suspenso, pode consultar seu estado para exibição da tela de bloqueio.
create policy user_roles_read_own
  on bidu_mobile.user_roles
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Somente perfis provisionados e com papel ativo podem ler seus próprios dados.
create policy profiles_read_active_owner
  on bidu_mobile.profiles
  for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from bidu_mobile.user_roles as r
      where r.user_id = profiles.user_id
        and r.status = 'active'
    )
  );

create policy profiles_update_active_owner
  on bidu_mobile.profiles
  for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from bidu_mobile.user_roles as r
      where r.user_id = profiles.user_id and r.status = 'active'
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from bidu_mobile.user_roles as r
      where r.user_id = profiles.user_id and r.status = 'active'
    )
  );

-- Permissões mínimas. RLS restringe cada linha e GRANT restringe a operação.
-- Nenhum INSERT/DELETE de perfis pela API; nenhuma alteração de user_roles.
grant usage on schema bidu_mobile to authenticated;
grant select on bidu_mobile.profiles to authenticated;
grant select on bidu_mobile.user_roles to authenticated;
grant update (display_name) on bidu_mobile.profiles to authenticated;

-- Não conceder UPDATE de user_id/created_at, nem acesso ao schema privado.
-- Não usar raw_user_meta_data, email, ou parâmetros do frontend como autorização.
-- Provisionamento de testes, quando autorizado, será uma operação administrativa
-- distinta após criação de usuário no Auth. O schema fica fora da lista Exposed
-- schemas até aprovação específica. Nenhuma alteração da Data API neste arquivo.

commit;
