import { useState } from 'preact/hooks';
import { Icon } from './ui.jsx';
import { sfx } from '../sfx.js';
import { t } from '../i18n.js';

/* Avatar humain, style plat et arrondi. Champs : k peau · h coiffure · hc couleur des cheveux · e yeux · m bouche
   o tenue · c couleur de la tenue · x accessoire · b fond · fr cadre · t titre. Les valeurs en texte de h, hc, o, x, b, fr, t
   peuvent être des objets de la boutique (pingo.shop_items) : le serveur vérifie qu'on les possède. */
export const COLORS = ['#2F6BFF', '#1FBF75', '#FF8A1F', '#FF4D5E', '#8B5CF6', '#FFC531', '#14B8C4', '#F472B6', '#3F4A6B', '#A0613A'];
export const BGS = ['#DCE8FF', '#D9F7E8', '#FFE7D1', '#FFE0E3', '#EBE2FF', '#FFF4C7', '#D3F5F7', '#1B2550'];
export const SKINS = ['#FFE0C7', '#F6C9A0', '#E4AA82', '#C68A5E', '#9E6640', '#6B4430'];
export const HAIR_COLORS = ['#2B1D16', '#5A3825', '#8F5B33', '#C2562B', '#E6B656', '#A9B0BD'];
export const SHOP_HAIR_COLORS = { rose: '#FF6FAE', bleu: '#4D8BFF', violet: '#9B5DE5', vert: '#22C38E' };
const SCARVES = ['#2B3A67', '#7A2E4E', '#1F7A6B', '#6B4A3A', '#D98FA9', '#8C93A6'];
export const HAIRS = [['court', 'Court'], ['meche', 'Mèche'], ['rase', 'Rasé'], ['boucles', 'Boucles'], ['afro', 'Afro'], ['long', 'Long'], ['carre', 'Carré'], ['queue', 'Queue de cheval'], ['chignon', 'Chignon'], ['hijab', 'Hijab']];
export const OUTFITS = [['tshirt', 'T-shirt'], ['chemise', 'Chemise'], ['pull', 'Pull'], ['claudine', 'Col rond']];
/* genre : 'g' garçon, 'f' fille. Les anciens avatars sans genre sont devinés d'après la coiffure. */
export const GENDERS = [['g', 'Garçon'], ['f', 'Fille']];
const FEM_HAIR = ['long', 'carre', 'queue', 'chignon', 'hijab', 'couettes', 'tresses'];
export const genderOf = (a) => (a && (a.g === 'f' || a.g === 'g') ? a.g : a && FEM_HAIR.includes(a.h) ? 'f' : 'g');
const HAIR_ORDER = { f: ['long', 'carre', 'queue', 'chignon', 'hijab', 'boucles', 'afro', 'meche', 'court', 'rase'], g: ['court', 'meche', 'rase', 'boucles', 'afro', 'long', 'carre', 'queue', 'chignon', 'hijab'] };
export const EYES = ['Ronds', 'Brillants', 'Joyeux', 'Clin d\'œil'];
export const MOUTHS = ['Sourire', 'Rire', 'Mignon', 'Surpris'];
export const ACCS = [
  ['none', 'Rien', 1], ['noeud', 'Nœud', 1], ['lunettes', 'Lunettes', 1], ['soleil', 'Lunettes de soleil', 2],
  ['casquette', 'Casquette', 3], ['casque', 'Casque audio', 4], ['bandana', 'Bandana', 5], ['couronne', 'Couronne', 6], ['diplome', 'Chapeau de diplômé', 8]
];
/* titres achetés dans la boutique (avatar.t), affichés sous le prénom */
export const TITLES = { machine: 'Machine à réviser', cerveau: 'Le Cerveau', duel: 'Pro des duels', boss: 'Boss final', legende: 'Légende', star: 'Star de la classe', bac: 'Futur bachelier', genie: 'Génie' };
export function TitlePill({ av, t }) {
  const k = t || (av && av.t);
  return k && TITLES[k] ? <span class={'title-pill t-' + k}>{TITLES[k]}</span> : null;
}
export const DEFAULT_AVATAR = { g: 'g', k: 1, h: 'court', hc: 0, e: 1, m: 0, o: 'tshirt', c: 0, x: 'none', b: 0 };
export const DEFAULT_GIRL = { ...DEFAULT_AVATAR, g: 'f', h: 'long', o: 'claudine', c: 7 };

/* objets de la boutique (slot → valeur) : dessinés ici, prix et possession viennent du serveur */
export const SHOP_BGS = {
  aurore: ['#7F7FD5', '#86A8E7', '#91EAE4'],
  coucher: ['#FF7E5F', '#FFA96B', '#FEC47B'],
  galaxie: ['#140F3D', '#3B2483', '#6A3FB8'],
  menthe: ['#E3FBEF', '#A8EDCD', '#6FD8AE'],
  medina: ['#1C6DD0', '#5AA9F0', '#EAF5FF'],
  sahara: ['#FCE4B0', '#F4A259', '#E07A2F'],
  ocean: ['#0FB5D6', '#1F7FD1', '#164A9E']
};
export const SHOP_FRAMES = {
  or: ['#FFE27A', '#E0A300'],
  feu: ['#FFD23F', '#FF4D1F'],
  arc: null,
  glace: ['#E8F8FF', '#7FCFF5'],
  neon: ['#00F5D4', '#9B5DE5']
};
export const bgCss = (v) => (SHOP_BGS[v] ? `linear-gradient(135deg, ${SHOP_BGS[v].join(', ')})` : BGS[v] || BGS[0]);
export const hairCss = (v) => SHOP_HAIR_COLORS[v] || HAIR_COLORS[v] || HAIR_COLORS[0];

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
  return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`;
};
const ink = '#13214A';

/* ---------- coiffures : [derrière la tête, devant] ---------- */
const CAP = 'M32 60 Q28 27 60 26 Q92 27 88 60 Q86 46 80 41 Q70 47 54 41 Q46 46 38 44 Q34 50 32 60Z';
const PART = 'M31 62 Q28 26 60 25 Q92 26 89 62 Q88 46 80 40 Q70 44 62 35 Q52 46 38 44 Q33 50 31 62Z';
const SLICK = 'M32 58 Q29 27 60 26 Q91 27 88 58 Q84 40 60 38 Q36 40 32 58Z';
function hair(h, col, scarf) {
  const p = (d, extra = '') => `<path d="${d}" fill="${col}"${extra}/>`;
  const dk = shade(col.startsWith('#') ? col : '#2B1D16', 0.8);
  switch (h) {
    case 'meche': return ['', p('M31 62 Q27 25 62 24 Q93 26 89 60 Q87 44 79 39 Q64 52 38 48 Q33 52 31 62Z')];
    case 'rase': return ['', p('M33 55 Q32 29 60 29 Q88 29 87 55 Q80 39 60 38 Q40 39 33 55Z', ' opacity=".7"')];
    case 'boucles': {
      const curls = [200, 218, 236, 254, 272, 290, 308, 326, 344].map((d) => { const t = d * Math.PI / 180; return `<circle cx="${(60 + 29 * Math.cos(t)).toFixed(1)}" cy="${(55 + 28 * Math.sin(t)).toFixed(1)}" r="8.5" fill="${col}"/>`; }).join('');
      return ['', p(CAP) + curls + [42, 52, 62, 72].map((x, i) => `<circle cx="${x + 3}" cy="${41 + (i % 2) * 2}" r="6" fill="${col}"/>`).join('')];
    }
    case 'afro': {
      const bumps = Array.from({ length: 16 }, (_, i) => { const t = i / 16 * Math.PI * 2; return `<circle cx="${(60 + 36 * Math.cos(t)).toFixed(1)}" cy="${(47 + 33 * Math.sin(t)).toFixed(1)}" r="8" fill="${col}"/>`; }).join('');
      return [`<ellipse cx="60" cy="47" rx="37" ry="34" fill="${col}"/>${bumps}`, p('M33 54 Q34 33 60 32 Q86 33 87 54 Q80 42 60 41 Q40 42 33 54Z')];
    }
    case 'long': return [p('M29 58 Q27 22 60 22 Q93 22 91 58 L95 104 Q78 110 60 107 Q42 110 25 104Z'), p(PART)];
    case 'carre': return [p('M27 60 Q25 21 60 21 Q95 21 93 60 L94 86 Q88 91 81 87 L39 87 Q32 91 26 86Z'), p('M31 58 Q29 24 60 23 Q91 24 89 58 Q88 47 84 45 Q72 48 60 45 Q48 48 36 45 Q32 47 31 58Z')];
    case 'queue': return [p('M83 34 Q106 38 101 70 Q99 88 90 98 Q94 76 85 56Z') + `<circle cx="85" cy="37" r="4.5" fill="#FF4D8D"/>`, p(SLICK)];
    case 'chignon': return [`<circle cx="60" cy="21" r="12" fill="${col}"/><path d="M50 29 q10 -5 20 0" stroke="#FF4D8D" stroke-width="3.5" fill="none" stroke-linecap="round"/>`, p(SLICK)];
    case 'hijab': return [`<path d="M22 66 Q20 16 60 16 Q100 16 98 66 Q100 96 88 112 L32 112 Q20 96 22 66Z" fill="${scarf}"/>`, ''];
    case 'iroquois': return ['', p('M33 55 Q32 29 60 29 Q88 29 87 55 Q80 39 60 38 Q40 39 33 55Z', ' opacity=".45"') + p('M50 41 L47 30 L42 15 L53 23 L55 6 L62 21 L68 7 L70 23 L79 15 L73 30 L70 41Z')];
    case 'tresses': {
      const braid = (x) => [66, 75, 84, 93, 102].map((y) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="6" fill="${col}" stroke="${dk}" stroke-width="1.2"/>`).join('') + `<circle cx="${x}" cy="110" r="3.5" fill="#FF4D8D"/>`;
      return [braid(31) + braid(89), p(PART)];
    }
    case 'manga': return ['', p('M28 62 L30 45 L19 40 L32 34 L27 19 L42 26 L45 10 L56 22 L64 6 L68 22 L80 11 L80 27 L95 23 L88 36 L99 42 L88 47 L90 62 Q86 47 78 42 L72 49 L66 40 L58 51 L52 41 L44 49 L40 43 Q32 49 28 62Z')];
    case 'couettes': return [`<circle cx="23" cy="56" r="12" fill="${col}"/><circle cx="97" cy="56" r="12" fill="${col}"/><circle cx="31" cy="50" r="3.5" fill="#FF4D8D"/><circle cx="89" cy="50" r="3.5" fill="#FF4D8D"/>`, p(PART)];
    default: return ['', p(CAP)];
  }
}

/* ---------- tenues ---------- */
const BODY = 'M20 121 Q22 99 44 94.5 Q52 99 60 99 Q68 99 76 94.5 Q98 99 100 121Z';
function outfit(o, col) {
  const dark = shade(col, 0.78), light = shade(col, 1.3);
  const body = (c) => `<path d="${BODY}" fill="${c}"/>`;
  switch (o) {
    case 'chemise': return body(col) + `<path d="M46 93.5 L60 104 L52 111 L42 98Z M74 93.5 L60 104 L68 111 L78 98Z" fill="#fff"/><circle cx="60" cy="109" r="1.7" fill="${dark}"/><circle cx="60" cy="116" r="1.7" fill="${dark}"/>`;
    case 'claudine': return body(col) + `<path d="M60 99 Q55 94 47 93.5 Q42 103 52 105 Q59 105 60 99Z M60 99 Q65 94 73 93.5 Q78 103 68 105 Q61 105 60 99Z" fill="#fff" stroke="${dark}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="60" cy="111" r="1.7" fill="${dark}"/><circle cx="60" cy="117" r="1.7" fill="${dark}"/>`;
    case 'pull': return body(col) + `<path d="M46 95 Q60 106 74 95" stroke="${light}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M23 107 h74 l1 6 h-76z" fill="${light}" opacity=".85"/>`;
    case 'hoodie': return body(col) + `<path d="M40 97 Q60 114 80 97 Q78 89 70 89 Q60 99 50 89 Q42 89 40 97Z" fill="${dark}"/><path d="M55 102 v11 M65 102 v11" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="60" cy="113" r="5.5" fill="${ink}"/><ellipse cx="60" cy="114.5" rx="3.3" ry="3.6" fill="#fff"/><path d="M58.6 112.6 h2.8 l-1.4 1.8z" fill="#FF9A2E"/>`;
    case 'maillot': return body('#D90F25') + `<path d="M49 95 L60 106 L71 95" stroke="#fff" stroke-width="3.5" fill="none" stroke-linejoin="round"/><path d="M27 104 l6 -5 M93 104 l-6 -5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="60" y="119" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="11" fill="#fff">10</text>`;
    case 'blouse': return body('#F4F7FB') + `<path d="M50 95 L60 113 L70 95Z" fill="${col}"/><path d="M48 95 L58 114 L53 121 M72 95 L62 114 L67 121" stroke="#C9D2E3" stroke-width="2.5" fill="none" stroke-linejoin="round"/><rect x="74" y="107" width="11" height="8" rx="1.5" fill="none" stroke="#C9D2E3" stroke-width="2"/><path d="M77 103 v8" stroke="#2F6BFF" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'costume': return body('#22304F') + `<path d="M50 95 L60 114 L70 95Z" fill="#fff"/><path d="M57.5 99 h5 l1.5 3 -2.5 12 h-3 l-2.5 -12z" fill="${col}"/><path d="M48 95 L58 115 M72 95 L62 115" stroke="#33456E" stroke-width="3" stroke-linecap="round"/>`;
    case 'jebba': return body('#F3E9D8') + `<path d="M46 95 Q60 108 74 95" stroke="#C9A227" stroke-width="3" fill="none"/>${[48, 53, 60, 67, 72].map((x, i) => `<circle cx="${x}" cy="${[99, 102.5, 104, 102.5, 99][i]}" r="1.4" fill="#C9A227"/>`).join('')}<path d="M60 107 V121" stroke="#C9A227" stroke-width="3" stroke-dasharray="2.5 2.5"/>`;
    case 'cape': return body(col) + `<circle cx="60" cy="110" r="7.5" fill="#FFC531"/><path d="M60 105 l1.6 3.4 3.7 .4 -2.8 2.5 .8 3.7 -3.3 -1.9 -3.3 1.9 .8 -3.7 -2.8 -2.5 3.7 -.4z" fill="${ink}"/><circle cx="45" cy="97" r="3" fill="#FFC531"/><circle cx="75" cy="97" r="3" fill="#FFC531"/>`;
    default: return body(col) + `<path d="M48 95.5 Q60 104 72 95.5" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M33 107 l2.5 13 M87 107 l-2.5 13" stroke="${dark}" stroke-width="2" opacity=".45" stroke-linecap="round"/>`;
  }
}

export function avatarSVG(av) {
  const a = { ...DEFAULT_AVATAR, ...(av || {}) };
  const skin = SKINS[a.k] || SKINS[1], skinD = shade(skin, 0.86);
  const col = COLORS[a.c] || COLORS[0];
  const hc = hairCss(a.hc), brow = shade(hc.startsWith('#') ? hc : '#2B1D16', 0.75);
  const scarf = SHOP_HAIR_COLORS[a.hc] || SCARVES[a.hc] || SCARVES[0];
  const L = 49, R = 71, ey = 60, my = 77;
  const girl = genderOf(a) === 'f';
  let s = '';
  // fond
  const g = SHOP_BGS[a.b];
  if (g) {
    s += `<defs><linearGradient id="pgb-${a.b}" x1="0" y1="0" x2="1" y2="1">${g.map((c, i) => `<stop offset="${i / (g.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><circle cx="60" cy="60" r="60" fill="url(#pgb-${a.b})"/>`;
    if (a.b === 'galaxie') s += [[22, 30, 1.6], [92, 22, 1.2], [100, 54, 1.8], [16, 70, 1.2], [30, 96, 1], [98, 92, 1.4], [76, 14, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`).join('');
    if (a.b === 'coucher') s += `<circle cx="60" cy="96" r="30" fill="#FFE08A" opacity=".55"/>`;
    if (a.b === 'medina') s += `<path d="M0 92 h22 v-14 h18 v8 q10 -14 20 0 v-10 h22 v16 h38 v40 H0z" fill="#fff"/><rect x="30" y="96" width="8" height="12" rx="4" fill="#1C6DD0"/><rect x="86" y="94" width="7" height="7" rx="1" fill="#1C6DD0"/>`;
    if (a.b === 'sahara') s += `<circle cx="92" cy="26" r="10" fill="#FFF3C4"/><path d="M0 92 q30 -18 60 -4 q30 14 60 -6 V120 H0z" fill="#E9A55A"/><path d="M0 104 q40 -14 80 2 q20 8 40 0 V120 H0z" fill="#D9883B"/>`;
    if (a.b === 'ocean') s += [84, 98, 110].map((y, i) => `<path d="M0 ${y} q15 -6 30 0 t30 0 t30 0 t30 0" stroke="#BFF4FF" stroke-width="3" fill="none" opacity="${0.8 - i * 0.2}"/>`).join('');
  } else s += `<circle cx="60" cy="60" r="60" fill="${BGS[a.b] || BGS[0]}"/>`;
  // cape (derrière les épaules)
  if (a.o === 'cape') s += `<path d="M12 121 Q14 92 42 89 L78 89 Q106 92 108 121Z" fill="#E5394B"/>`;
  const [hb, hf] = hair(a.h, hc, scarf);
  s += hb;
  // cou, corps
  s += `<path d="M51 76 h18 v15 q-9 9 -18 0z" fill="${skinD}"/>`;
  s += outfit(a.o, col);
  // oreilles, tête
  s += `<circle cx="33.5" cy="62" r="6" fill="${skin}"/><circle cx="86.5" cy="62" r="6" fill="${skin}"/><circle cx="34" cy="62" r="2.6" fill="${skinD}"/><circle cx="86" cy="62" r="2.6" fill="${skinD}"/>`;
  s += `<ellipse cx="60" cy="58" rx="27" ry="29" fill="${skin}"/>`;
  if (a.h !== 'hijab') s += hf;
  // visage
  s += `<ellipse cx="41" cy="71" rx="5.5" ry="3.5" fill="#FF7F98" opacity="${girl ? 0.55 : 0.4}"/><ellipse cx="79" cy="71" rx="5.5" ry="3.5" fill="#FF7F98" opacity="${girl ? 0.55 : 0.4}"/>`;
  const happy = a.e === 2;
  s += `<path d="M${L - 6} ${ey - (happy ? 9 : 10)} q6 -${happy ? 4 : 3} 12 0 M${R - 6} ${ey - (happy ? 9 : 10)} q6 -${happy ? 4 : 3} 12 0" stroke="${brow}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const big = (x) => `<ellipse cx="${x}" cy="${ey}" rx="5.4" ry="6.3" fill="#fff"/><circle cx="${x + 0.6}" cy="${ey + 0.8}" r="3.6" fill="${ink}"/><circle cx="${x + 2}" cy="${ey - 1}" r="1.3" fill="#fff"/>`;
  if (a.e === 0) s += `<circle cx="${L}" cy="${ey}" r="3.6" fill="${ink}"/><circle cx="${R}" cy="${ey}" r="3.6" fill="${ink}"/>`;
  if (a.e === 1) s += big(L) + big(R);
  if (a.e === 2) s += `<path d="M${L - 5} ${ey + 2} q5 -7 10 0 M${R - 5} ${ey + 2} q5 -7 10 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  if (a.e === 3) s += big(L) + `<path d="M${R - 5} ${ey + 1} q5 -5 10 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
 // cils (fille) : deux petits traits au coin extérieur de chaque œil ouvert
  if (girl) {
    const lash = (x, side, y0) => `<path d="M${x + side * 4.6} ${y0 + 1.4} l${side * 3.2} -2.6 M${x + side * 2.4} ${y0 - 0.4} l${side * 2.2} -3.2" stroke="${ink}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
    const open = a.e === 0 ? ey - 3.2 : a.e === 1 || a.e === 3 ? ey - 5.6 : null;
    if (open !== null) s += lash(L, -1, open) + (a.e !== 3 ? lash(R, 1, open) : '');
    if (a.e === 2) s += lash(L, -1, ey - 2) + lash(R, 1, ey - 2);
    if (a.e === 3) s += lash(R, 1, ey - 1);
  }
  s += `<path d="M57.5 68.5 q2.5 2.5 5 0" stroke="${skinD}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const lip = girl ? '#C93E63' : ink;
  if (a.m === 0) s += `<path d="M53 ${my - 1} q7 7 14 0" stroke="${lip}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (a.m === 1) s += `<path d="M51.5 ${my - 2} q8.5 13 17 0z" fill="${ink}"/><path d="M55.5 ${my + 3.4} q4.5 3.4 9 0" fill="#FF6B81"/>`;
 if (a.m === 2) s += `<path d="M54 ${my - 1} q3 3.5 6 0 q3 3.5 6 0" stroke="${lip}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  if (a.m === 3) s += `<ellipse cx="60" cy="${my}" rx="3.6" ry="4.6" fill="${ink}"/>`;
  // hijab : l'avant encadre le visage
  if (a.h === 'hijab') s += `<path fill-rule="evenodd" d="M22 66 Q20 16 60 16 Q100 16 98 66 Q100 96 88 112 L32 112 Q20 96 22 66Z M37.5 60 a22.5 25.5 0 1 0 45 0 a22.5 25.5 0 1 0 -45 0Z" fill="${scarf}"/><path d="M36 74 Q40 96 60 100 M84 74 Q80 96 60 100" stroke="${shade(scarf, 0.8)}" stroke-width="2" fill="none" opacity=".6"/>`;
  // accessoires
  const x = a.x;
  if (x === 'noeud') s += `<path d="M78 31 L66 24 L66 38Z M78 31 L90 24 L90 38Z" fill="#FF4D5E"/><circle cx="78" cy="31" r="4.5" fill="#E43A4C"/>`;
  if (x === 'lunettes') s += `<g fill="none" stroke="${ink}" stroke-width="2.6"><circle cx="${L}" cy="${ey}" r="8.6"/><circle cx="${R}" cy="${ey}" r="8.6"/><path d="M${L + 8.6} ${ey} h4.8 M${L - 8.6} ${ey - 1} L34 ${ey - 3} M${R + 8.6} ${ey - 1} L86 ${ey - 3}"/></g>`;
  if (x === 'soleil') s += `<path d="M${L - 10} ${ey - 6} h20 v5 q0 8 -10 8 q-10 0 -10 -8z M${R - 10} ${ey - 6} h20 v5 q0 8 -10 8 q-10 0 -10 -8z" fill="#0E1633"/><path d="M${L + 10} ${ey - 4} h2 M${L - 10} ${ey - 4} L34 ${ey - 5} M${R + 10} ${ey - 4} L86 ${ey - 5}" stroke="#0E1633" stroke-width="2.6"/><path d="M${L - 6} ${ey - 3} l4 0" stroke="#fff" stroke-width="1.6" opacity=".6"/>`;
  if (x === 'casquette') s += `<path d="M30 46 Q30 19 60 19 Q90 19 90 46Z" fill="#FF4D5E"/><path d="M60 42 Q89 40 106 48 Q91 53 60 48Z" fill="#E43A4C"/><circle cx="60" cy="20" r="3" fill="#fff"/>`;
  if (x === 'casque') s += `<path d="M27 62 Q27 21 60 21 Q93 21 93 62" fill="none" stroke="${ink}" stroke-width="6"/><rect x="20" y="52" width="13" height="22" rx="6" fill="#8B5CF6"/><rect x="87" y="52" width="13" height="22" rx="6" fill="#8B5CF6"/>`;
  if (x === 'bandana') s += `<path d="M31 43 Q60 30 89 43 L89 50 Q60 37 31 50Z" fill="#1FBF75"/><path d="M87 45 l13 -6 l-2 12z" fill="#1FBF75"/>`;
  if (x === 'couronne') s += `<path d="M40 32 L43 12 L52 24 L60 8 L68 24 L77 12 L80 32Z" fill="#FFC531" stroke="#E0A300" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="26" r="3" fill="#FF4D5E"/>`;
  if (x === 'magicien') s += `<path d="M36 34 L64 -6 L86 34Z" fill="#5B3FD6"/><ellipse cx="60" cy="34" rx="33" ry="6" fill="#4630B0"/><path d="M60 12 l1.8 4 4 .4 -3 2.8 .9 4 -3.7 -2 -3.7 2 .9 -4 -3 -2.8 4 -.4z" fill="#FFC531"/><circle cx="72" cy="24" r="2" fill="#FFC531"/><circle cx="50" cy="26" r="1.6" fill="#FFC531"/>`;
  if (x === 'coeurs') { const h = (cx) => `<path d="M${cx} ${ey + 8} C${cx - 13} ${ey} ${cx - 11} ${ey - 10} ${cx - 5} ${ey - 8} C${cx - 2} ${ey - 7} ${cx} ${ey - 5} ${cx} ${ey - 4} C${cx} ${ey - 5} ${cx + 2} ${ey - 7} ${cx + 5} ${ey - 8} C${cx + 11} ${ey - 10} ${cx + 13} ${ey} ${cx} ${ey + 8}Z" fill="#FF4D8D" opacity=".92" stroke="#D62F6E" stroke-width="1.5"/>`; s += h(L) + h(R) + `<path d="M${L + 8} ${ey - 3} q3 -2 6 0" stroke="#D62F6E" stroke-width="2.2" fill="none"/>`; }
  if (x === 'pirate') s += `<path d="M33 49 L88 69" stroke="${ink}" stroke-width="2.6"/><ellipse cx="${R}" cy="${ey}" rx="8.5" ry="8" fill="${ink}"/><path d="M31 42 Q60 18 89 42 L89 48 Q60 31 31 48Z" fill="#E43A4C"/><circle cx="42" cy="38" r="2" fill="#fff"/><circle cx="56" cy="32" r="2" fill="#fff"/><circle cx="72" cy="33" r="2" fill="#fff"/>`;
  if (x === 'fleur') s += [0, 72, 144, 216, 288].map((d) => `<ellipse cx="38" cy="23" rx="5.5" ry="8.5" transform="rotate(${d} 38 31)" fill="#FF8FB8"/>`).join('') + `<circle cx="38" cy="31" r="4.5" fill="#FFC531"/>`;
  if (x === 'ninja') s += `<path d="M31 41 Q60 29 89 41 L89 50 Q60 38 31 50Z" fill="#22263A"/><rect x="50" y="34" width="20" height="10" rx="2" fill="#C9D2E8" stroke="#7A86A8" stroke-width="1.5"/><path d="M88 45 l14 -6 M88 47 l12 6" stroke="#22263A" stroke-width="4" stroke-linecap="round"/>`;
  if (x === 'laurier') { const leaf = (cx, cy, r) => `<ellipse cx="${cx}" cy="${cy}" rx="7" ry="3.6" transform="rotate(${r} ${cx} ${cy})" fill="#3FA35B" stroke="#2C7A42" stroke-width="1"/>`; s += [[32, 44, -60], [35, 34, -40], [41, 26, -25], [49, 21, -10], [88, 44, 60], [85, 34, 40], [79, 26, 25], [71, 21, 10]].map((q) => leaf(...q)).join('') + `<circle cx="60" cy="20" r="3" fill="#FFC531"/>`; }
  if (x === 'jasmin') s += [[86, 36], [95, 44], [82, 46]].map(([cx, cy]) => [0, 72, 144, 216, 288].map((d) => `<ellipse cx="${cx}" cy="${cy - 4.5}" rx="3" ry="5" transform="rotate(${d} ${cx} ${cy})" fill="#fff" stroke="#E2E6F0" stroke-width=".8"/>`).join('') + `<circle cx="${cx}" cy="${cy}" r="2" fill="#FFD23F"/>`).join('');
  if (x === 'chechia') s += `<path d="M36 38 Q35 14 60 14 Q85 14 84 38Z" fill="#C8102E"/><ellipse cx="60" cy="38" rx="24.5" ry="4.5" fill="#9E0B23"/><path d="M60 14 q12 4 15 20" stroke="${ink}" stroke-width="2.5" fill="none"/><path d="M73 33 l2 8 l3 -7z" fill="${ink}"/>`;
  if (x === 'masque') s += `<path d="M30 ${ey - 3} Q60 ${ey - 15} 90 ${ey - 3} Q92 ${ey + 11} 73 ${ey + 10} Q60 ${ey + 3} 47 ${ey + 10} Q28 ${ey + 11} 30 ${ey - 3}Z" fill="#E5484D"/><path d="M27 ${ey - 2} l-8 -4 M27 ${ey + 2} l-8 4" stroke="#E5484D" stroke-width="3" stroke-linecap="round"/><ellipse cx="${L}" cy="${ey}" rx="6.5" ry="5.2" fill="#fff"/><ellipse cx="${R}" cy="${ey}" rx="6.5" ry="5.2" fill="#fff"/><circle cx="${L + 1}" cy="${ey}" r="3" fill="${ink}"/><circle cx="${R + 1}" cy="${ey}" r="3" fill="${ink}"/>`;
  if (x === 'diplome') s += `<path d="M60 9 L96 22 L60 35 L24 22Z" fill="${ink}"/><path d="M40 29 v8 q20 8 40 0 v-8 L60 35Z" fill="#26335F"/><path d="M92 24 v14" stroke="#FFC531" stroke-width="2.5"/><circle cx="92" cy="40" r="3" fill="#FFC531"/>`;
  // cadre
  const fr = a.fr;
  if (fr && fr in SHOP_FRAMES) {
    const C = 2 * Math.PI * 56.5;
    if (fr === 'arc') s += ['#FF4D5E', '#FF8A1F', '#FFC531', '#1FBF75', '#2F6BFF', '#8B5CF6'].map((c, i) => `<circle cx="60" cy="60" r="56.5" fill="none" stroke="${c}" stroke-width="7" stroke-dasharray="${C / 6 + 0.6} ${C}" stroke-dashoffset="${-i * C / 6}" transform="rotate(-90 60 60)"/>`).join('');
    else {
      const [c1, c2] = SHOP_FRAMES[fr];
      s += `<defs><linearGradient id="pgf-${fr}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><circle cx="60" cy="60" r="56.5" fill="none" stroke="url(#pgf-${fr})" stroke-width="7"/>`;
      if (fr === 'or') s += `<circle cx="60" cy="60" r="52.5" fill="none" stroke="#FFF3B8" stroke-width="1.2" opacity=".8"/>` + [0, 90, 180, 270].map((d) => `<circle cx="60" cy="3.5" r="3.4" fill="#FFF3B8" stroke="#E0A300" stroke-width="1" transform="rotate(${d} 60 60)"/>`).join('');
      if (fr === 'feu') s += [-28, -10, 8, 26].map((d, i) => `<path d="M60 ${i % 2 ? 1 : -2} q5 6 0 10 q-5 -4 0 -10z" fill="${i % 2 ? '#FFD23F' : '#FF7A1F'}" transform="rotate(${d} 60 60)"/>`).join('');
      if (fr === 'glace') s += [20, 110, 200, 290].map((d) => `<path d="M60 0 l3 4 -3 4 -3 -4z" fill="#fff" stroke="#7FCFF5" stroke-width="1" transform="rotate(${d} 60 60)"/>`).join('');
    }
  }
  return s;
}

export function Avatar({ av, size = 48, class: cls = '' }) {
  if (av && av.photo) return <img class={'avatar photo ' + (av.fr ? 'fr-' + av.fr + ' ' : '') + cls} src={av.photo} width={size} height={size} style={{ width: size + 'px', height: size + 'px' }} alt="" loading="lazy" decoding="async" />;
  return <svg class={'avatar ' + cls} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" dangerouslySetInnerHTML={{ __html: avatarSVG(av) }} />;
}

const TABS = [['h', 'Coiffure'], ['hc', 'Cheveux'], ['k', 'Peau'], ['e', 'Yeux'], ['m', 'Bouche'], ['o', 'Tenue'], ['c', 'Couleur'], ['x', 'Accessoire'], ['b', 'Fond'], ['fr', 'Cadre']];

/* shop : objets de la boutique (avec owned) ; sans shop, seuls les choix gratuits sont proposés */
export function AvatarBuilder({ value, onChange, level = 1, shop, onShop }) {
  const [tab, setTab] = useState('h');
  const av = { ...DEFAULT_AVATAR, ...value, photo: undefined };
  const set = (k, v) => { sfx.tap(); onChange({ ...av, [k]: v }); };
  const gender = genderOf(av);
  const setGender = (g) => {
    if (g === gender && av.g) return;
    sfx.tap();
    const n = { ...av, g };
    // coiffure et tenue par défaut du genre choisi, si celles d'avant n'y correspondent pas
    if ((g === 'f') !== FEM_HAIR.includes(av.h)) n.h = g === 'f' ? 'long' : 'court';
    if (g === 'f' && av.o === 'tshirt') n.o = 'claudine';
    if (g === 'g' && av.o === 'claudine') n.o = 'tshirt';
    onChange(n);
  };
  let opts = [];
  if (tab === 'h') opts = HAIR_ORDER[gender].map((k) => HAIRS.find((h) => h[0] === k)).map(([k, n]) => ({ v: k, n, prev: { ...av, h: k, x: 'none' } }));
  if (tab === 'hc') opts = HAIR_COLORS.map((c, i) => ({ v: i, color: c }));
  if (tab === 'k') opts = SKINS.map((c, i) => ({ v: i, color: c }));
  if (tab === 'c') opts = COLORS.map((c, i) => ({ v: i, color: c }));
  if (tab === 'b') opts = BGS.map((c, i) => ({ v: i, color: c }));
  if (tab === 'e') opts = EYES.map((n, i) => ({ v: i, n, prev: { ...av, e: i } }));
  if (tab === 'm') opts = MOUTHS.map((n, i) => ({ v: i, n, prev: { ...av, m: i } }));
  if (tab === 'o') opts = OUTFITS.map(([k, n]) => ({ v: k, n, prev: { ...av, o: k } }));
  if (tab === 'x') opts = ACCS.map(([k, n, lv]) => ({ v: k, n, prev: { ...av, x: k }, lv }));
  if (tab === 'fr') opts = [{ v: undefined, n: 'Aucun', prev: { ...av, fr: undefined } }];
  if (shop) for (const it of shop.filter((i) => i.slot === tab)) {
    if (tab === 'b') opts.push({ v: it.value, n: it.name, grad: bgCss(it.value), shop: it });
    else if (tab === 'hc') opts.push({ v: it.value, n: it.name, color: hairCss(it.value), shop: it });
    else opts.push({ v: it.value, n: it.name, prev: { ...av, [tab]: it.value }, shop: it });
  }
  const swatches = opts[0] && (opts[0].color || opts[0].grad) && !opts.some((o) => o.prev);
  return (
    <div class="builder">
      <div class="builder-preview"><Avatar av={av} size={132} class="pop" key={JSON.stringify(av)} /></div>
      <div class="gender-pick" role="radiogroup" aria-label="Genre">
        {GENDERS.map(([g, n]) => (
          <button type="button" role="radio" aria-checked={gender === g} class={'gender-opt' + (gender === g ? ' on' : '')} onClick={() => setGender(g)}>
            <Avatar av={{ ...(g === 'f' ? DEFAULT_GIRL : DEFAULT_AVATAR), k: av.k, hc: typeof av.hc === 'number' ? av.hc : 0, b: 0 }} size={34} />{t(n)}
          </button>
        ))}
      </div>
      <div class="chips scroll-x" role="tablist">
        {TABS.filter(([k]) => k !== 'fr' || shop).map(([k, n]) => <button type="button" role="tab" aria-selected={tab === k} class={'chip-tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{n}</button>)}
      </div>
      <div class={'opt-grid' + (swatches ? ' colors' : '')}>
        {opts.map((o) => {
          const locked = o.lv && level < o.lv;
          const toBuy = o.shop && !o.shop.owned;
          const on = av[tab] === o.v;
          return (
            <button type="button" class={'opt' + (on ? ' on' : '') + (locked || toBuy ? ' locked' : '') + (o.shop ? ' shop' : '')} aria-pressed={on} disabled={locked}
              onClick={() => (toBuy ? onShop && onShop(o.shop) : set(tab, o.v))} aria-label={o.n || 'couleur'}>
              {o.color || o.grad ? <span class="swatch" style={{ background: o.color || o.grad }} /> : <Avatar av={o.prev} size={54} />}
              {o.n && <small>{o.n}</small>}
              {locked && <span class="lockbadge"><Icon name="lock" size={12} />Niv. {o.lv}</span>}
              {toBuy && <span class="lockbadge gem"><Icon name="gem" size={12} />{o.shop.price}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
