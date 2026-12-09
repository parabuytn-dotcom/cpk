-- Boutique : nouveaux objets (persos, accessoires tunisiens, fonds, cadre, titres).
-- Ils sont dessinés dans src/components/Avatar.jsx ; pingo.avatar_ok vérifie déjà la possession pour tous les objets.
insert into pingo.shop_items(id, slot, value, name, price, consumable, sort) values
  ('s-hibou', 's', 'hibou', 'Hibou', 220, false, 14),
  ('s-tigre', 's', 'tigre', 'Tigre', 260, false, 15),
  ('x-jasmin', 'x', 'jasmin', 'Fleur de jasmin', 80, false, 26),
  ('x-chechia', 'x', 'chechia', 'Chéchia', 130, false, 27),
  ('x-masque', 'x', 'masque', 'Masque de super-héros', 150, false, 28),
  ('b-medina', 'b', 'medina', 'Fond Sidi Bou Saïd', 60, false, 36),
  ('b-sahara', 'b', 'sahara', 'Fond Sahara', 60, false, 37),
  ('b-ocean', 'b', 'ocean', 'Fond océan', 60, false, 38),
  ('fr-neon', 'fr', 'neon', 'Cadre néon', 280, false, 45),
  ('t-star', 't', 'star', 'Star de la classe', 150, false, 65),
  ('t-bac', 't', 'bac', 'Futur bachelier', 200, false, 66),
  ('t-genie', 't', 'genie', 'Génie', 300, false, 67)
on conflict (id) do nothing;
