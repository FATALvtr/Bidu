-- EXCLUSIVAMENTE para o banco descartável criado pelo bootstrap de testes.
-- Dados sintéticos, sem e-mails, senhas ou chaves.
\set ON_ERROR_STOP on

begin;

do $guard$
begin
  if current_database() <> 'bidu_mobile_auth2_test'
     or to_regclass('auth2_test_harness.marker') is null then
    raise exception 'Ambiente de teste não autorizado.';
  end if;
end
$guard$;

-- Verificações administrativas: RLS e privilégios.
do $test$
begin
  if not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='bidu_mobile' and c.relname='profiles' and c.relrowsecurity
  ) then raise exception 'RLS ausente em profiles'; end if;

  if not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='bidu_mobile' and c.relname='user_roles' and c.relrowsecurity
  ) then raise exception 'RLS ausente em user_roles'; end if;

  if has_schema_privilege('anon','bidu_mobile','USAGE')
     or has_schema_privilege('anon','bidu_mobile_private','USAGE')
     or has_schema_privilege('authenticated','bidu_mobile_private','USAGE')
     or has_schema_privilege('service_role','bidu_mobile','USAGE')
     or has_schema_privilege('service_role','bidu_mobile_private','USAGE') then
    raise exception 'Schema acessível a papel indevido';
  end if;

  if has_table_privilege('authenticated','bidu_mobile.user_roles','INSERT,UPDATE,DELETE')
     or has_table_privilege('authenticated','bidu_mobile.profiles','INSERT,DELETE')
     or not has_column_privilege('authenticated','bidu_mobile.profiles','display_name','UPDATE')
     or has_column_privilege('authenticated','bidu_mobile.profiles','user_id','UPDATE')
     or has_column_privilege('authenticated','bidu_mobile.profiles','created_at','UPDATE') then
    raise exception 'Grants de mutação incorretos';
  end if;
  raise notice 'OK: RLS e privilégios mínimos';
end
$test$;

-- Alice e Bruno ativos; Carla suspensa; Daniel pendente; Eva sem perfil.
insert into auth.users (id) values
 ('10000000-0000-4000-8000-000000000001'),
 ('10000000-0000-4000-8000-000000000002'),
 ('10000000-0000-4000-8000-000000000003'),
 ('10000000-0000-4000-8000-000000000004'),
 ('10000000-0000-4000-8000-000000000005');

insert into bidu_mobile.profiles (user_id,display_name) values
 ('10000000-0000-4000-8000-000000000001','Alice Teste'),
 ('10000000-0000-4000-8000-000000000002','Bruno Teste'),
 ('10000000-0000-4000-8000-000000000003','Carla Teste'),
 ('10000000-0000-4000-8000-000000000004','Daniel Teste');

insert into bidu_mobile.user_roles (user_id,role,status) values
 ('10000000-0000-4000-8000-000000000001','tutor','active'),
 ('10000000-0000-4000-8000-000000000002','cuidador','active'),
 ('10000000-0000-4000-8000-000000000003','tutor','suspended'),
 ('10000000-0000-4000-8000-000000000004','cuidador','pending');

-- Integridade e check constraints, executadas como administrador de testes.
do $test$
begin
  begin
    insert into bidu_mobile.profiles(user_id,display_name)
      values ('99999999-9999-4999-8999-999999999999','Inexistente');
    raise exception 'Perfil sem usuário Auth foi aceito';
  exception when foreign_key_violation then null;
  end;

  begin
    update bidu_mobile.user_roles set role='admin'
      where user_id='10000000-0000-4000-8000-000000000001';
    raise exception 'Papel inválido foi aceito';
  exception when check_violation then null;
  end;

  begin
    update bidu_mobile.user_roles set status='invalid'
      where user_id='10000000-0000-4000-8000-000000000001';
    raise exception 'Estado inválido foi aceito';
  exception when check_violation then null;
  end;
  raise notice 'OK: integridade referencial e domínios de papel/estado';
end
$test$;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);

do $test$
declare
  changed integer;
begin
  if (select count(*) from bidu_mobile.profiles) <> 1
     or not exists (select 1 from bidu_mobile.profiles where display_name='Alice Teste')
     or (select count(*) from bidu_mobile.user_roles) <> 1
     or not exists (select 1 from bidu_mobile.user_roles where role='tutor') then
    raise exception 'Tutor não está isolado';
  end if;

  update bidu_mobile.profiles set display_name='Alice Editada'
    where user_id='10000000-0000-4000-8000-000000000001';
  get diagnostics changed = row_count;
  if changed <> 1 then raise exception 'Edição própria negada'; end if;

  update bidu_mobile.profiles set display_name='Alteração indevida'
    where user_id='10000000-0000-4000-8000-000000000002';
  get diagnostics changed = row_count;
  if changed <> 0 then raise exception 'Edição do perfil alheio permitida'; end if;

  begin
    update bidu_mobile.user_roles set role='cuidador'
      where user_id='10000000-0000-4000-8000-000000000001';
    raise exception 'Mudança de papel pelo cliente foi permitida';
  exception when insufficient_privilege then null;
  end;

  begin
    update bidu_mobile.user_roles set status='active'
      where user_id='10000000-0000-4000-8000-000000000003';
    raise exception 'Mudança de status pelo cliente foi permitida';
  exception when insufficient_privilege then null;
  end;

  begin
    update bidu_mobile.profiles set user_id='10000000-0000-4000-8000-000000000005'
      where user_id='10000000-0000-4000-8000-000000000001';
    raise exception 'Transferência de titularidade permitida';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into bidu_mobile.profiles (user_id,display_name)
      values ('10000000-0000-4000-8000-000000000005','Inserção indevida');
    raise exception 'Provisionamento pelo cliente foi permitido';
  exception when insufficient_privilege then null;
  end;

  begin
    delete from bidu_mobile.profiles
      where user_id='10000000-0000-4000-8000-000000000001';
    raise exception 'Exclusão pelo cliente foi permitida';
  exception when insufficient_privilege then null;
  end;

  raise notice 'OK: tutor, atualização própria, bloqueio de mutações alheias e escalonamento';
end
$test$;

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);

do $test$
begin
  if (select count(*) from bidu_mobile.profiles) <> 1
     or not exists (select 1 from bidu_mobile.profiles where display_name='Bruno Teste')
     or (select count(*) from bidu_mobile.user_roles) <> 1
     or not exists (select 1 from bidu_mobile.user_roles where role='cuidador') then
    raise exception 'Cuidador não está isolado';
  end if;
  raise notice 'OK: isolamento do cuidador';
end
$test$;

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);

do $test$
declare changed integer;
begin
  if (select count(*) from bidu_mobile.profiles) <> 0
     or not exists (select 1 from bidu_mobile.user_roles where status='suspended') then
    raise exception 'Suspensão não bloqueia perfil';
  end if;
  update bidu_mobile.profiles set display_name='Tentativa suspensa';
  get diagnostics changed = row_count;
  if changed <> 0 then raise exception 'Usuário suspenso pode editar'; end if;
  raise notice 'OK: usuário suspenso vê apenas o próprio status';
end
$test$;

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000004',true);

do $test$
begin
  if (select count(*) from bidu_mobile.profiles) <> 0
     or not exists (select 1 from bidu_mobile.user_roles where status='pending') then
    raise exception 'Pendente tem acesso indevido';
  end if;
  raise notice 'OK: usuário pendente bloqueado';
end
$test$;

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000005',true);

do $test$
begin
  if exists (select 1 from bidu_mobile.profiles)
     or exists (select 1 from bidu_mobile.user_roles) then
    raise exception 'Usuário sem provisionamento tem acesso';
  end if;
  raise notice 'OK: usuário sem provisionamento bloqueado';
end
$test$;

reset role;
set local role anon;

do $test$
begin
  begin
    perform 1 from bidu_mobile.profiles;
    raise exception 'Anônimo pode acessar perfis';
  exception when insufficient_privilege then null;
  end;
  raise notice 'OK: acesso anônimo negado';
end
$test$;

reset role;

do $test$
begin
  if (select count(*) from public.waitlist) <> 1
     or (select count(*) from public.waitlist_quota) <> 1
     or (select count(*) from bidu_private.sentinel) <> 1
     or has_table_privilege('anon','public.waitlist','SELECT,INSERT,UPDATE,DELETE')
     or has_table_privilege('authenticated','public.waitlist','SELECT,INSERT,UPDATE,DELETE')
     or has_table_privilege('anon','public.waitlist_quota','SELECT,INSERT,UPDATE,DELETE')
     or has_table_privilege('authenticated','public.waitlist_quota','SELECT,INSERT,UPDATE,DELETE') then
    raise exception 'Sentinelas da estrutura anterior alteradas';
  end if;
  if not exists (select 1 from bidu_mobile.profiles where display_name='Alice Editada')
     or not exists (select 1 from bidu_mobile.profiles where display_name='Bruno Teste') then
    raise exception 'Integridade final dos perfis comprometida';
  end if;
  raise notice 'OK: estruturas anteriores e integridade final preservadas';
end
$test$;

rollback;
\echo 'AUTH.2: todas as asserções SQL passaram no PostgreSQL descartável.'
