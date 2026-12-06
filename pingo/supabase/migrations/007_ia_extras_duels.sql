-- Pingo · Pingo IA, jokers, boost XP, titres, coffre quotidien, gemmes des duels.
-- Les duels eux-mêmes tournent sur Cloudflare (worker pingo-duels) ; ici seulement les gemmes,
-- le « ticket » signé qui prouve l'identité du joueur au worker, et les notifications.
-- Les secrets (pingo.config 'duel_secret', 'cron_secret') sont posés à la main, jamais dans le dépôt.

-- ---------- sécurité : fonctions internes réservées au serveur (service_role) ----------
revoke execute on function public.pingo_push_config() from public, anon, authenticated;
revoke execute on function public.pingo_push_queue() from public, anon, authenticated;
revoke execute on function public.pingo_push_done(uuid[], bigint[], text[]) from public, anon, authenticated;
revoke execute on function public.pingo_push_set_keys(text, text) from public, anon, authenticated;
revoke execute on function public.pingo_set_photo(uuid, text) from public, anon, authenticated;
revoke execute on function public.pingo_photo_player(uuid) from public, anon, authenticated;

-- ---------- nouvelles colonnes ----------
alter table pingo.players add column if not exists ai_credits int not null default 5;
alter table pingo.players add column if not exists ai_used_at timestamptz[] not null default '{}';
alter table pingo.players add column if not exists jokers int not null default 2;
alter table pingo.players add column if not exists boost_until timestamptz;
alter table pingo.players add column if not exists chest_day date;
alter table pingo.players add column if not exists duels_won int not null default 0;
alter table pingo.players add column if not exists duels_played int not null default 0;

-- ---------- nouveaux objets ----------
insert into pingo.shop_items(id, slot, value, name, price, consumable, sort) values
  ('ia-10', 'ia', '10', '10 questions à Pingo IA', 40, true, 1),
  ('ia-30', 'ia', '30', '30 questions à Pingo IA', 100, true, 2),
  ('joker', 'joker', '1', 'Joker 50/50', 25, true, 3),
  ('boost', 'boost', '30', 'Boost XP ×2 (30 min)', 60, true, 4),
  ('t-machine', 't', 'machine', 'Machine à réviser', 120, false, 60),
  ('t-cerveau', 't', 'cerveau', 'Le Cerveau', 150, false, 61),
  ('t-duel', 't', 'duel', 'Pro des duels', 200, false, 62),
  ('t-boss', 't', 'boss', 'Boss final', 250, false, 63),
  ('t-legende', 't', 'legende', 'Légende', 400, false, 64)
on conflict (id) do nothing;

-- ---------- profil public ----------
create or replace function pingo.pub(p pingo.players) returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object('id',p.id,'name',p.name,'avatar',pingo.av(p),'xp',p.xp,'streak',
    case when p.last_day >= (now() at time zone 'Africa/Tunis')::date - 1 then p.streak
         when p.last_day = (now() at time zone 'Africa/Tunis')::date - 2 and p.freezes > 0 then p.streak
         else 0 end,
    'level', 1 + p.xp/150, 'role', p.role, 'grade', p.grade, 'section', p.section, 'school', pingo.school_of(p),
    'gems', p.gems, 'freezes', p.freezes, 'bio', p.bio, 'subject', p.subject,
    'ai', p.ai_credits, 'jokers', p.jokers,
    'boost', case when p.boost_until > now() then p.boost_until end,
    'chest', p.chest_day is distinct from (now() at time zone 'Africa/Tunis')::date,
    'duels', jsonb_build_object('won', p.duels_won, 'played', p.duels_played))
$$;

-- ---------- achat : chaque objet consommable a son effet ----------
create or replace function public.pingo_buy(p_token uuid, p_item text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare me pingo.players; it pingo.shop_items;
begin
  select * into me from pingo.players where token = p_token for update;
  if not found then return jsonb_build_object('error', 'bad_token'); end if;
  select * into it from pingo.shop_items where id = p_item;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if me.gems < it.price then return jsonb_build_object('error', 'not_enough'); end if;
  if it.consumable then
    if it.slot = 'gel' then
      if me.freezes >= 3 then return jsonb_build_object('error', 'max'); end if;
      update pingo.players set freezes = freezes + 1 where id = me.id;
    elsif it.slot = 'ia' then
      if me.ai_credits >= 200 then return jsonb_build_object('error', 'max'); end if;
      update pingo.players set ai_credits = ai_credits + it.value::int where id = me.id;
    elsif it.slot = 'joker' then
      if me.jokers >= 9 then return jsonb_build_object('error', 'max'); end if;
      update pingo.players set jokers = jokers + 1 where id = me.id;
    elsif it.slot = 'boost' then
      update pingo.players set boost_until = greatest(coalesce(boost_until, now()), now()) + make_interval(mins => it.value::int) where id = me.id;
    else return jsonb_build_object('error', 'not_found'); end if;
    update pingo.players set gems = gems - it.price where id = me.id returning * into me;
  else
    if exists(select 1 from pingo.inventory where player_id = me.id and item = it.id) then return jsonb_build_object('error', 'owned'); end if;
    insert into pingo.inventory(player_id, item) values (me.id, it.id);
    update pingo.players set gems = gems - it.price where id = me.id returning * into me;
  end if;
  return jsonb_build_object('ok', true, 'player', pingo.pub(me));
end $$;

create or replace function public.pingo_shop(p_token uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare me pingo.players;
begin
  select * into me from pingo.players where token = p_token;
  if not found then return jsonb_build_object('error', 'bad_token'); end if;
  return jsonb_build_object('gems', me.gems, 'freezes', me.freezes, 'player', pingo.pub(me),
    'items', (select jsonb_agg(jsonb_build_object('id', i.id, 'slot', i.slot, 'value', i.value, 'name', i.name, 'price', i.price,
       'consumable', i.consumable, 'owned', exists(select 1 from pingo.inventory v where v.player_id = me.id and v.item = i.id)) order by i.sort)
       from pingo.shop_items i));
end $$;

-- ---------- joker 50/50 ----------
create or replace function public.pingo_joker(p_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare me pingo.players;
begin
  update pingo.players set jokers = jokers - 1 where token = p_token and jokers > 0 returning * into me;
  if not found then
    if exists(select 1 from pingo.players where token = p_token) then return jsonb_build_object('error', 'none'); end if;
    return jsonb_build_object('error', 'bad_token');
  end if;
  return jsonb_build_object('ok', true, 'player', pingo.pub(me));
end $$;

-- ---------- coffre quotidien ----------
create or replace function public.pingo_chest(p_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare me pingo.players; today date := (now() at time zone 'Africa/Tunis')::date; x float := random();
  kind text; amount int;
begin
  select * into me from pingo.players where token = p_token for update;
  if not found then return jsonb_build_object('error', 'bad_token'); end if;
  if me.chest_day = today then return jsonb_build_object('error', 'already'); end if;
  if x < 0.62 then kind := 'gems'; amount := 5 + floor(random() * 11)::int;          -- 5 à 15
  elsif x < 0.85 then kind := 'gems'; amount := 20 + floor(random() * 11)::int;      -- 20 à 30
  elsif x < 0.95 then kind := 'joker'; amount := 1;
  else kind := 'ia'; amount := 3; end if;
  if me.streak >= 7 and kind = 'gems' then amount := amount + 5; end if;             -- bonus de série
  update pingo.players set chest_day = today,
    gems = gems + case when kind = 'gems' then amount else 0 end,
    jokers = least(9, jokers + case when kind = 'joker' then amount else 0 end),
    ai_credits = ai_credits + case when kind = 'ia' then amount else 0 end
  where id = me.id returning * into me;
  return jsonb_build_object('ok', true, 'kind', kind, 'amount', amount, 'player', pingo.pub(me));
end $$;

-- ---------- boost XP ×2 dans pingo_submit ----------
create or replace function public.pingo_submit(p_token uuid, p_exam text, p_lesson text, p_score integer, p_max integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r pingo.players; old int; oldmax int; gain int; earn int := 0; old_xp int; old_lvl int; boosted bool;
  today date := (now() at time zone 'Africa/Tunis')::date; new_streak int;
begin
  select * into r from pingo.players where token = p_token for update;
  if not found then return jsonb_build_object('error','bad_token'); end if;
  if p_max is null or p_max < 1 or p_max > 60 or p_score is null or p_score < 0 or p_score > p_max
     or char_length(coalesce(p_exam,'')) not between 1 and 40 or char_length(coalesce(p_lesson,'')) not between 1 and 40 then
    return jsonb_build_object('error','bad_input'); end if;
  old_xp := r.xp; old_lvl := 1 + r.xp / 150; boosted := coalesce(r.boost_until > now(), false);
  select best, max into old, oldmax from pingo.results where player_id = r.id and exam = p_exam and lesson = p_lesson;
  if old is null then
    gain := p_score * 10;
    earn := 3 + 2 * pingo.stars(p_score, p_max);
    insert into pingo.results(player_id, exam, lesson, best, max) values (r.id, p_exam, p_lesson, p_score, p_max);
  else
    gain := greatest(0, p_score - old) * 10 + 3;
    earn := 1 + 3 * greatest(0, pingo.stars(p_score, p_max) - pingo.stars(old, oldmax));
    update pingo.results set best = greatest(best, p_score), max = p_max, plays = plays + 1, updated_at = now()
      where player_id = r.id and exam = p_exam and lesson = p_lesson;
  end if;
  if boosted then gain := gain * 2; end if;
  new_streak := case when r.last_day = today then r.streak
                     when r.last_day = today - 1 then r.streak + 1
                     when r.last_day = today - 2 and r.freezes > 0 then r.streak + 1
                     else 1 end;
  if new_streak > r.streak and new_streak % 7 = 0 then earn := earn + 20; end if;
  if 1 + (r.xp + gain) / 150 > old_lvl then earn := earn + 15; end if;
  update pingo.players set xp = xp + gain, gems = gems + earn, streak = new_streak,
    freezes = case when r.last_day = today - 2 and r.freezes > 0 then r.freezes - 1 else r.freezes end,
    last_day = today
  where id = r.id returning * into r;
  if r.xp > old_xp then
    insert into pingo.notifications(player_id, kind, title, body)
    select o.id, 'rank', r.name || ' t''a dépassé !', r.name || ' vient de passer devant toi au classement. Fais une leçon pour reprendre ta place !'
    from pingo.players o
    where o.id <> r.id and o.xp >= old_xp and o.xp < r.xp and o.role = 'student'
      and (r.school_id is null or o.school_id = r.school_id)
      and not exists (select 1 from pingo.notifications n where n.player_id = o.id and n.kind = 'rank' and n.created_at > now() - interval '1 hour')
    limit 30;
  end if;
  return jsonb_build_object('gain', gain, 'gems', earn, 'boosted', boosted, 'player', pingo.pub(r),
    'rank', (select count(*) + 1 from pingo.players o where o.xp > r.xp and o.role = 'student'));
end $$;

-- ---------- Pingo IA : crédits (appelé par la fonction pingo-ia avec la clé service_role) ----------
create or replace function public.pingo_ai_take(p_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare me pingo.players; recent timestamptz[];
begin
  select * into me from pingo.players where token = p_token for update;
  if not found then return jsonb_build_object('error', 'bad_token'); end if;
  if me.ai_credits < 1 then return jsonb_build_object('error', 'no_credits', 'player', pingo.pub(me)); end if;
  recent := array(select t from unnest(me.ai_used_at) t where t > now() - interval '1 hour');
  if cardinality(recent) >= 40 then return jsonb_build_object('error', 'slow_down'); end if;
  update pingo.players set ai_credits = ai_credits - 1, ai_used_at = recent || now() where id = me.id returning * into me;
  return jsonb_build_object('ok', true, 'id', me.id, 'name', me.name, 'level', 1 + me.xp / 150, 'player', pingo.pub(me));
end $$;

create or replace function public.pingo_ai_refund(p_player uuid)
returns void language sql security definer set search_path='' as $$
  update pingo.players set ai_credits = ai_credits + 1 where id = p_player
$$;
revoke execute on function public.pingo_ai_take(uuid) from public, anon, authenticated;
revoke execute on function public.pingo_ai_refund(uuid) from public, anon, authenticated;

-- ---------- duels : gemmes, ticket signé, notifications ----------
create table if not exists pingo.duel_ledger (
  duel text not null, player_id uuid not null references pingo.players(id), kind text not null check (kind in ('stake', 'payout', 'refund')),
  amount int not null, created_at timestamptz not null default now(), primary key (duel, player_id, kind));
alter table pingo.duel_ledger enable row level security;

create or replace function pingo.duel_secret() returns text language sql stable set search_path='' as $$
  select value from pingo.config where key = 'duel_secret'
$$;

-- ticket = base64(json) + '.' + hex(hmac) ; valable 12 h ; vérifié par le worker sans appel réseau
create or replace function public.pingo_duel_ticket(p_token uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare me pingo.players; body text;
begin
  select * into me from pingo.players where token = p_token;
  if not found then return jsonb_build_object('error', 'bad_token'); end if;
  body := translate(encode(convert_to(jsonb_build_object('id', me.id, 'name', me.name, 'avatar', pingo.av(me), 'level', 1 + me.xp / 150,
    'exp', floor(extract(epoch from now() + interval '12 hours')))::text, 'UTF8'), 'base64'), E'\n', '');
  return jsonb_build_object('ticket', body || '.' || encode(extensions.hmac(body, pingo.duel_secret(), 'sha256'), 'hex'), 'player', pingo.pub(me));
end $$;

-- adversaires possibles : recherche par prénom, sinon les joueurs actifs récemment
create or replace function public.pingo_duel_players(p_token uuid, p_q text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare me pingo.players; q text := lower(btrim(coalesce(p_q, '')));
begin
  select * into me from pingo.players where token = p_token;
  if not found then return jsonb_build_object('error', 'bad_token'); end if;
  return coalesce((select jsonb_agg(x) from (
    select pingo.pub(o) || pingo.presence(o) as x from pingo.players o
    where o.id <> me.id and o.role = 'student'
      and not exists (select 1 from pingo.blocks b where (b.blocker = me.id and b.blocked = o.id) or (b.blocker = o.id and b.blocked = me.id))
      and (q = '' or lower(o.name) like '%' || q || '%')
    order by (o.last_seen > now() - interval '2 minutes') desc nulls last, o.last_seen desc nulls last
    limit 30) t), '[]'::jsonb);
end $$;

-- appelé par le worker : bloque la mise (idempotent par duel + joueur)
create or replace function public.pingo_duel_stake(p_secret text, p_duel text, p_player uuid, p_amount int)
returns jsonb language plpgsql security definer set search_path='' as $$
declare me pingo.players;
begin
  if p_secret is null or p_secret <> pingo.duel_secret() then return jsonb_build_object('error', 'forbidden'); end if;
  if p_amount < 0 or p_amount > 500 then return jsonb_build_object('error', 'bad_amount'); end if;
  if exists(select 1 from pingo.duel_ledger where duel = p_duel and player_id = p_player and kind = 'stake') then
    return jsonb_build_object('ok', true, 'again', true); end if;
  select * into me from pingo.players where id = p_player for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if me.gems < p_amount then return jsonb_build_object('error', 'not_enough', 'gems', me.gems); end if;
  update pingo.players set gems = gems - p_amount where id = me.id returning * into me;
  insert into pingo.duel_ledger(duel, player_id, kind, amount) values (p_duel, p_player, 'stake', p_amount);
  return jsonb_build_object('ok', true, 'gems', me.gems);
end $$;

-- appelé par le worker en fin de duel : gains / remboursements, XP, statistiques, notification
-- p_items : [{ "player": uuid, "kind": "payout"|"refund", "amount": int, "xp": int, "won": bool, "played": bool, "title": text, "body": text }]
create or replace function public.pingo_duel_settle(p_secret text, p_duel text, p_items jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare it jsonb; pid uuid; done int := 0;
begin
  if p_secret is null or p_secret <> pingo.duel_secret() then return jsonb_build_object('error', 'forbidden'); end if;
  for it in select * from jsonb_array_elements(p_items) loop
    pid := (it->>'player')::uuid;
    begin
      insert into pingo.duel_ledger(duel, player_id, kind, amount) values (p_duel, pid, it->>'kind', (it->>'amount')::int);
    exception when unique_violation then continue;
    end;
    update pingo.players set gems = gems + least(1000, greatest(0, (it->>'amount')::int)),
      xp = xp + least(200, greatest(0, coalesce((it->>'xp')::int, 0))),
      duels_won = duels_won + case when (it->>'won')::bool then 1 else 0 end,
      duels_played = duels_played + case when (it->>'played')::bool then 1 else 0 end
    where id = pid;
    if it ? 'title' then
      insert into pingo.notifications(player_id, kind, title, body) values (pid, 'duel', left(it->>'title', 120), left(it->>'body', 300));
    end if;
    done := done + 1;
  end loop;
  return jsonb_build_object('ok', true, 'done', done);
end $$;

-- appelé par le worker : notification (et push immédiat) pour une invitation
create or replace function public.pingo_duel_notify(p_secret text, p_player uuid, p_title text, p_body text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if p_secret is null or p_secret <> pingo.duel_secret() then return jsonb_build_object('error', 'forbidden'); end if;
  insert into pingo.notifications(player_id, kind, title, body) values (p_player, 'duel', left(p_title, 120), left(p_body, 300));
  perform pingo.push_now(p_player, left(p_title, 120), left(p_body, 300), '/#/duels');
  return jsonb_build_object('ok', true);
end $$;

-- push immédiat (sans attendre le passage horaire) : demande à la fonction pingo-push d'envoyer tout de suite
create or replace function pingo.push_now(p_player uuid, p_title text, p_body text, p_url text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from pingo.push_subs where player_id = p_player) then return; end if;
  perform net.http_post(url := 'https://krpagrssuwwzxcaercea.supabase.co/functions/v1/pingo-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select value from pingo.config where key = 'cron_secret')),
    body := jsonb_build_object('direct', jsonb_build_object('player', p_player, 'title', p_title, 'body', p_body, 'url', p_url)));
end $$;

create or replace function public.pingo_push_subs(p_player uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', endpoint, 'p256dh', p256dh, 'auth', auth)), '[]'::jsonb)
  from pingo.push_subs where player_id = p_player
$$;
revoke execute on function public.pingo_push_subs(uuid) from public, anon, authenticated;
