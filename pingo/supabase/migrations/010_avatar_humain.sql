-- Avatar humain : les personnages animaux disparaissent de la boutique (personne ne les avait achetés),
-- remplacés par des coiffures, des couleurs de cheveux et des tenues.
delete from pingo.inventory where item in (select id from pingo.shop_items where slot = 's');
delete from pingo.shop_items where slot = 's';
update pingo.players set avatar = avatar - 's' where avatar ? 's';

insert into pingo.shop_items(id, slot, value, name, price, consumable, sort) values
  ('o-hoodie',   'o',  'hoodie',   'Sweat à capuche Pingo', 120, false, 10),
  ('o-maillot',  'o',  'maillot',  'Maillot de foot',       150, false, 11),
  ('o-blouse',   'o',  'blouse',   'Blouse de labo',        120, false, 12),
  ('o-jebba',    'o',  'jebba',    'Jebba brodée',          180, false, 13),
  ('o-costume',  'o',  'costume',  'Costume et cravate',    200, false, 14),
  ('o-cape',     'o',  'cape',     'Cape de super-héros',   250, false, 15),
  ('h-couettes', 'h',  'couettes', 'Couettes',              100, false, 16),
  ('h-iroquois', 'h',  'iroquois', 'Crête',                 120, false, 17),
  ('h-tresses',  'h',  'tresses',  'Tresses',               150, false, 18),
  ('h-manga',    'h',  'manga',    'Coiffure manga',        180, false, 19),
  ('hc-rose',    'hc', 'rose',     'Cheveux roses',          70, false, 20),
  ('hc-bleu',    'hc', 'bleu',     'Cheveux bleus',          70, false, 21),
  ('hc-violet',  'hc', 'violet',   'Cheveux violets',        70, false, 22),
  ('hc-vert',    'hc', 'vert',     'Cheveux verts',          70, false, 23)
on conflict (id) do nothing;
