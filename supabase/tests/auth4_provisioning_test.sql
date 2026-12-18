-- Testes locais com identidades simuladas; não executar no projeto remoto.
\set ON_ERROR_STOP on
begin;

do $guard$
begin
  if current_database() <> 'bidu_mobile_auth2_test'
     or to_regclass('auth2_test_harness.marker') is null then
    raise exception 'Ambiente descartável obrigatório.';
  end if;
end
$guard$;

insert into auth.users (id) values
 ('20000000-0000-4000-8000-000000000001'),
 ('20000000-0000-4000-8000-000000000002'),
 ('20000000-0000-4000-8000-000000000003');

-- Grupo 1: privilégios mínimos e função invoker.
do $test$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if has_schema_privilege(r, 'bidu_mobile_private', 'USAGE')
       or has_function_privilege(r,
         'bidu_mobile_private.provision_pending_profile(uuid,text,text)', 'EXECUTE') then
      raise exception 'Privilégio indevido: %', r;
    end if;
  end loop;
  if (select prosecdef from pg_proc where oid =
      'bidu_mobile_private.provision_pending_profile(uuid,text,text)'::regprocedure) then
    raise exception 'Função não deve executar com privilégio do proprietário';
  end if;
  raise notice 'OK AUTH.4: função privada e privilégios mínimos';
end
$test$;

-- Grupo 2: ambos os papéis são provisionados como pendentes.
select bidu_mobile_private.provision_pending_profile(
 '20000000-0000-4000-8000-000000000001', 'Tutor Teste', 'tutor');
select bidu_mobile_private.provision_pending_profile(
 '20000000-0000-4000-8000-000000000002', 'Cuidador Teste', 'cuidador');

do $test$
begin
  if (select count(*) from bidu_mobile.profiles) <> 2
     or (select count(*) from bidu_mobile.user_roles where status='pending') <> 2
     or not exists (select 1 from bidu_mobile.user_roles
       where user_id='20000000-0000-4000-8000-000000000001' and role='tutor')
     or not exists (select 1 from bidu_mobile.user_roles
       where user_id='20000000-0000-4000-8000-000000000002' and role='cuidador') then
    raise exception 'Provisionamento incorreto';
  end if;
  raise notice 'OK AUTH.4: tutor e cuidador pendentes';
end
$test$;

-- Grupo 3: papel inválido, nome inválido e usuário inexistente.
do $test$
begin
  begin
    perform bidu_mobile_private.provision_pending_profile(
      '20000000-0000-4000-8000-000000000003','Teste','admin');
    raise exception 'Admin indevido';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform bidu_mobile_private.provision_pending_profile(
      '20000000-0000-4000-8000-000000000003',' ','tutor');
    raise exception 'Nome inválido aceito';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform bidu_mobile_private.provision_pending_profile(
      '20000000-0000-4000-8000-000000000099','Teste','tutor');
    raise exception 'Usuário inexistente aceito';
  exception when foreign_key_violation then null;
  end;
  if (select count(*) from bidu_mobile.profiles) <> 2
     or (select count(*) from bidu_mobile.user_roles) <> 2 then
    raise exception 'Inserção parcial';
  end if;
  raise notice 'OK AUTH.4: validação e ausência de registros parciais';
end
$test$;

-- Grupo 4: duplicação não altera o papel nem o nome existente.
do $test$
begin
  begin
    perform bidu_mobile_private.provision_pending_profile(
      '20000000-0000-4000-8000-000000000001','Nome Alterado','cuidador');
    raise exception 'Duplicação aceita';
  exception when unique_violation then null;
  end;
  if not exists (select 1 from bidu_mobile.profiles
    where user_id='20000000-0000-4000-8000-000000000001' and display_name='Tutor Teste')
    or not exists (select 1 from bidu_mobile.user_roles
    where user_id='20000000-0000-4000-8000-000000000001' and role='tutor' and status='pending') then
    raise exception 'Duplicação modificou conta';
  end if;
  raise notice 'OK AUTH.4: duplicação não sobrescreve conta';
end
$test$;

-- Grupo 5: usuário autenticado não pode provisionar perfil.
set local role authenticated;
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000003',true);

do $test$
begin
  begin
    perform bidu_mobile_private.provision_pending_profile(
      '20000000-0000-4000-8000-000000000003','Tentativa','tutor');
    raise exception 'Cliente pode provisionar';
  exception when insufficient_privilege then null;
  end;
  if exists (select 1 from bidu_mobile.profiles)
     or exists (select 1 from bidu_mobile.user_roles) then
    raise exception 'Usuário sem perfil tem acesso';
  end if;
  raise notice 'OK AUTH.4: cliente sem provisionamento bloqueado';
end
$test$;

-- Grupo 6: pendente só enxerga o próprio papel/status e não altera autorização.
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000001',true);

do $test$
begin
  if (select count(*) from bidu_mobile.user_roles) <> 1
     or not exists (select 1 from bidu_mobile.user_roles where role='tutor' and status='pending')
     or exists (select 1 from bidu_mobile.profiles) then
    raise exception 'Acesso indevido de pendente';
  end if;
  begin
    update bidu_mobile.user_roles set status='active';
    raise exception 'Ativação indevida';
  exception when insufficient_privilege then null;
  end;
  raise notice 'OK AUTH.4: pendente isolado e impedido de se ativar';
end
$test$;

reset role;
set local role anon;
do $test$
begin
  begin
    perform bidu_mobile_private.provision_pending_profile(
      '20000000-0000-4000-8000-000000000003','Tentativa','tutor');
    raise exception 'Anônimo pode provisionar';
  exception when insufficient_privilege then null;
  end;
  raise notice 'OK AUTH.4: anônimo impedido';
end
$test$;

reset role;
set local role service_role;
do $test$
begin
  begin
    perform bidu_mobile_private.provision_pending_profile(
      '20000000-0000-4000-8000-000000000003','Tentativa','tutor');
    raise exception 'Service role pode provisionar diretamente';
  exception when insufficient_privilege then null;
  end;
  raise notice 'OK AUTH.4: service role sem acesso direto';
end
$test$;

reset role;
do $test$
begin
  if (select count(*) from public.waitlist) <> 1
     or (select count(*) from public.waitlist_quota) <> 1
     or (select count(*) from bidu_private.sentinel) <> 1
     or (select count(*) from bidu_mobile.profiles) <> 2
     or (select count(*) from bidu_mobile.user_roles where status='pending') <> 2 then
    raise exception 'Integridade final comprometida';
  end if;
  raise notice 'OK AUTH.4: sentinelas e integridade preservadas';
end
$test$;

rollback;
\echo 'AUTH.4: todas as asserções SQL passaram no PostgreSQL descartável.'
