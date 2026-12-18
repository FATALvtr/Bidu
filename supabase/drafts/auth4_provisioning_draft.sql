-- AUTH.4.1: provisionamento administrativo de um usuário Auth já autorizado.
-- RASCUNHO: somente PostgreSQL descartável. Sem autenticação pública, sem triggers.
begin;

do $guard$
begin
  if current_database() <> 'bidu_mobile_auth2_test'
     or to_regclass('auth2_test_harness.marker') is null
     or to_regclass('bidu_mobile.profiles') is null
     or to_regclass('bidu_mobile.user_roles') is null then
    raise exception 'Rascunho AUTH.4 exige o ambiente descartável da AUTH.2.';
  end if;
end
$guard$;

-- O operador confiável deve confirmar que o UUID pertence a um usuário
-- especificamente autorizado para o BIDU Mobile antes de chamar a função.
-- Existência em auth.users, sozinha, não é autorização de ingresso.
create function bidu_mobile_private.provision_pending_profile(
  p_user_id uuid,
  p_display_name text,
  p_requested_role text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if p_user_id is null
     or p_display_name is null
     or p_display_name <> btrim(p_display_name)
     or char_length(p_display_name) not between 2 and 120
     or p_display_name ~ '[[:cntrl:]]'
     or p_requested_role is null
     or p_requested_role not in ('tutor', 'cuidador') then
    raise exception using errcode = '22023', message = 'Dados de provisionamento inválidos.';
  end if;

  -- A FK da AUTH.2 exige um usuário existente.
  -- Operação atômica: se qualquer INSERT falhar, nenhum perfil novo é gravado.
  -- Rejeita duplicação em vez de sobrescrever papel, perfil ou status.
  insert into bidu_mobile.profiles (user_id, display_name)
  values (p_user_id, p_display_name);

  insert into bidu_mobile.user_roles (user_id, role, status)
  values (p_user_id, p_requested_role, 'pending');
end
$function$;

revoke all on function bidu_mobile_private.provision_pending_profile(uuid, text, text)
  from public, anon, authenticated, service_role;

comment on function bidu_mobile_private.provision_pending_profile(uuid, text, text) is
  'Operação privada e administrativa. Somente usuário previamente autorizado; sempre pending. Não expor na Data API.';

commit;
