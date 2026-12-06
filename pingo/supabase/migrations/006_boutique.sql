-- Pingo · boutique : série protégée par un gel, inscription sans objet payant, gemmes de bienvenue.
-- (La boutique elle-même — shop_items, inventory, pingo_shop, pingo_buy, gemmes gagnées dans pingo_submit —
--  est déjà en place sur la base.)

-- la série affichée tient compte d'un gel de série disponible (comme pingo_submit)
create or replace function pingo.pub(p pingo.players) returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object('id',p.id,'name',p.name,'avatar',pingo.av(p),'xp',p.xp,'streak',
    case when p.last_day >= (now() at time zone 'Africa/Tunis')::date - 1 then p.streak
         when p.last_day = (now() at time zone 'Africa/Tunis')::date - 2 and p.freezes > 0 then p.streak
         else 0 end,
    'level', 1 + p.xp/150, 'role', p.role, 'grade', p.grade, 'section', p.section, 'school', pingo.school_of(p),
    'gems', p.gems, 'freezes', p.freezes, 'bio', p.bio, 'subject', p.subject)
$$;

-- inscription : pas d'objet de la boutique gratuit, 50 gemmes offertes
create or replace function public.pingo_register(p_name text, p_phone text, p_pin text, p_avatar jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ph text := pingo.norm_phone(p_phone); nm text := btrim(coalesce(p_name,'')); r pingo.players;
begin
  if char_length(nm) < 2 or char_length(nm) > 24 then return jsonb_build_object('error','bad_name'); end if;
  if ph !~ '^[0-9]{8,15}$' then return jsonb_build_object('error','bad_phone'); end if;
  if coalesce(p_pin,'') !~ '^[0-9]{4}$' then return jsonb_build_object('error','bad_pin'); end if;
  if p_avatar is null or jsonb_typeof(p_avatar) <> 'object' or pg_column_size(p_avatar) > 600 then p_avatar := '{}'::jsonb; end if;
  p_avatar := p_avatar - 'photo';
  if exists(select 1 from pingo.players where phone = ph) then return jsonb_build_object('error','phone_taken'); end if;
  insert into pingo.players(name, phone, pin_hash, avatar, gems)
    values (nm, ph, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)), p_avatar, 50) returning * into r;
  if not pingo.avatar_ok(r.id, r.avatar) then
    update pingo.players set avatar = '{}'::jsonb where id = r.id returning * into r;
  end if;
  insert into pingo.notifications(player_id, kind, title, body)
    values (r.id, 'welcome', 'Bienvenue sur Pingo, ' || r.name || ' !',
      'Tu as reçu 50 gemmes pour la boutique. Termine ta première leçon pour gagner tes premiers XP et entrer dans le classement.');
  return jsonb_build_object('token', r.token, 'player', pingo.pub(r));
end $$;
