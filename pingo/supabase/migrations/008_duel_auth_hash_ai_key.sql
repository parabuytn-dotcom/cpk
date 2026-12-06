-- Duels : Supabase ne garde plus que l'empreinte SHA-256 du secret du worker (config 'duel_auth_sha256').
-- Le worker lit la clé des tickets (config 'duel_secret') avec pingo_duel_key, en prouvant qu'il connaît le secret.
-- Pingo IA : la clé Gemini peut être rangée dans pingo.config ('gemini_key') au lieu d'un secret de fonction.
-- Les valeurs sont posées à part, jamais dans le dépôt.

create or replace function pingo.duel_ok(p_secret text) returns boolean language sql stable set search_path='' as $$
  select p_secret is not null and length(p_secret) >= 32
    and encode(extensions.digest(p_secret, 'sha256'), 'hex') = (select value from pingo.config where key = 'duel_auth_sha256')
$$;

-- les trois fonctions appelées par le worker vérifient maintenant l'empreinte
do $$
declare f text;
begin
  foreach f in array array['public.pingo_duel_stake(text,text,uuid,integer)', 'public.pingo_duel_settle(text,text,jsonb)', 'public.pingo_duel_notify(text,uuid,text,text)'] loop
    execute replace(pg_get_functiondef(f::regprocedure), 'p_secret is null or p_secret <> pingo.duel_secret()', 'not pingo.duel_ok(p_secret)');
  end loop;
end $$;

create or replace function public.pingo_duel_key(p_secret text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not pingo.duel_ok(p_secret) then return jsonb_build_object('error', 'forbidden'); end if;
  return jsonb_build_object('key', pingo.duel_secret());
end $$;
grant execute on function public.pingo_duel_key(text) to anon, authenticated;

create or replace function public.pingo_ai_key() returns text
language sql stable security definer set search_path='' as $$
  select value from pingo.config where key = 'gemini_key'
$$;
revoke execute on function public.pingo_ai_key() from public, anon, authenticated;
grant execute on function public.pingo_ai_key() to service_role;
