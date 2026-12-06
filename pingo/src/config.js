// Clé publique (publishable) : elle est faite pour être dans le navigateur.
// Les tables sont dans un schéma privé ; l'app ne passe que par les fonctions pingo_*.
export const SUPABASE_URL = 'https://krpagrssuwwzxcaercea.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_gxT0F4zCqUkpbT_Y3jEYuQ_b22-4z67';
// Serveur des duels (Cloudflare Workers). Pour tester en local : localStorage['pingo:duels-url'] = 'http://localhost:8787'
export const DUELS_URL = (() => { try { return localStorage.getItem('pingo:duels-url') || ''; } catch { return ''; } })() || 'https://pingo-duels.chkobba-tn.workers.dev';
