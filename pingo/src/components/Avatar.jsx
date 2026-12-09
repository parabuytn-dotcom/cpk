import { useState } from 'preact/hooks';
import { Icon } from './ui.jsx';
import { sfx } from '../sfx.js';

export const COLORS = ['#2F6BFF', '#1FBF75', '#FF8A1F', '#FF4D5E', '#8B5CF6', '#FFC531', '#14B8C4', '#F472B6', '#3F4A6B', '#A0613A'];
export const BGS = ['#DCE8FF', '#D9F7E8', '#FFE7D1', '#FFE0E3', '#EBE2FF', '#FFF4C7', '#D3F5F7', '#1B2550'];
export const SPECIES = [['pingo', 'Pingouin'], ['chat', 'Chat'], ['ours', 'Ours'], ['lapin', 'Lapin'], ['renard', 'Renard'], ['grenouille', 'Grenouille'], ['blob', 'Blob']];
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
export const DEFAULT_AVATAR = { s: 'pingo', c: 0, e: 1, m: 0, x: 'none', b: 0 };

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

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
  return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`;
};

export function avatarSVG(av) {
  const a = { ...DEFAULT_AVATAR, ...(av || {}) };
  const col = COLORS[a.c] || COLORS[0], dark = shade(col, 0.72), light = shade(col, 1.35), bg = BGS[a.b] || BGS[0];
  const ink = '#13214A';
  let s = '';
  const g = SHOP_BGS[a.b];
  if (g) {
    s += `<defs><linearGradient id="pgb-${a.b}" x1="0" y1="0" x2="1" y2="1">${g.map((c, i) => `<stop offset="${i / (g.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><circle cx="60" cy="60" r="60" fill="url(#pgb-${a.b})"/>`;
    if (a.b === 'galaxie') s += [[22, 30, 1.6], [92, 22, 1.2], [100, 54, 1.8], [16, 70, 1.2], [30, 96, 1], [98, 92, 1.4], [76, 14, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`).join('');
    if (a.b === 'coucher') s += `<circle cx="60" cy="96" r="30" fill="#FFE08A" opacity=".55"/>`;
    if (a.b === 'medina') s += `<path d="M0 92 h22 v-14 h18 v8 q10 -14 20 0 v-10 h22 v16 h38 v40 H0z" fill="#fff"/><rect x="30" y="96" width="8" height="12" rx="4" fill="#1C6DD0"/><rect x="86" y="94" width="7" height="7" rx="1" fill="#1C6DD0"/>`;
    if (a.b === 'sahara') s += `<circle cx="92" cy="26" r="10" fill="#FFF3C4"/><path d="M0 92 q30 -18 60 -4 q30 14 60 -6 V120 H0z" fill="#E9A55A"/><path d="M0 104 q40 -14 80 2 q20 8 40 0 V120 H0z" fill="#D9883B"/>`;
    if (a.b === 'ocean') s += [84, 98, 110].map((y, i) => `<path d="M0 ${y} q15 -6 30 0 t30 0 t30 0 t30 0" stroke="#BFF4FF" stroke-width="3" fill="none" opacity="${0.8 - i * 0.2}"/>`).join('');
  } else s += `<circle cx="60" cy="60" r="60" fill="${bg}"/>`;
  s += `<ellipse cx="60" cy="126" rx="40" ry="34" fill="${col}"/>`;
  const ey = a.s === 'grenouille' ? 40 : 58;
  const eink = a.s === 'panda' ? '#fff' : ink;
  // oreilles / extras derrière la tête
  if (a.s === 'chat' || a.s === 'renard') s += `<path d="M30 46 L36 16 L56 34Z M90 46 L84 16 L64 34Z" fill="${col}"/><path d="M36 40 L39 24 L50 34Z M84 40 L81 24 L70 34Z" fill="${a.s === 'renard' ? '#fff' : '#FF9FB2'}"/>`;
  if (a.s === 'ours') s += `<circle cx="34" cy="34" r="12" fill="${col}"/><circle cx="86" cy="34" r="12" fill="${col}"/><circle cx="34" cy="34" r="6" fill="${light}"/><circle cx="86" cy="34" r="6" fill="${light}"/>`;
  if (a.s === 'lapin') s += `<ellipse cx="46" cy="22" rx="8" ry="22" fill="${col}"/><ellipse cx="74" cy="22" rx="8" ry="22" fill="${col}"/><ellipse cx="46" cy="24" rx="4" ry="15" fill="#FF9FB2"/><ellipse cx="74" cy="24" rx="4" ry="15" fill="#FF9FB2"/>`;
  if (a.s === 'grenouille') s += `<circle cx="45" cy="40" r="13" fill="${col}"/><circle cx="75" cy="40" r="13" fill="${col}"/>`;
  if (a.s === 'blob') s += `<path d="M60 22 q4 -10 10 -6" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (a.s === 'panda') s += `<circle cx="33" cy="34" r="12" fill="#22263A"/><circle cx="87" cy="34" r="12" fill="#22263A"/>`;
  if (a.s === 'lion') s += Array.from({ length: 14 }, (_, i) => { const t = i / 14 * Math.PI * 2; return `<circle cx="${(60 + Math.cos(t) * 36).toFixed(1)}" cy="${(62 + Math.sin(t) * 36).toFixed(1)}" r="13" fill="${dark}"/>`; }).join('') + `<circle cx="36" cy="36" r="9" fill="${col}"/><circle cx="84" cy="36" r="9" fill="${col}"/>`;
  if (a.s === 'robot') s += `<path d="M60 29 V14" stroke="#7A86A8" stroke-width="4"/><circle cx="60" cy="12" r="6" fill="#FF4D5E"/><rect x="19" y="52" width="10" height="22" rx="4" fill="#7A86A8"/><rect x="91" y="52" width="10" height="22" rx="4" fill="#7A86A8"/>`;
  if (a.s === 'hibou') s += `<path d="M32 44 L28 14 L52 32Z M88 44 L92 14 L68 32Z" fill="${dark}"/>`;
  if (a.s === 'tigre') s += `<circle cx="35" cy="36" r="11" fill="${col}"/><circle cx="85" cy="36" r="11" fill="${col}"/><circle cx="35" cy="36" r="5" fill="#13214A"/><circle cx="85" cy="36" r="5" fill="#13214A"/>`;
  if (a.s === 'alien') s += `<path d="M44 34 L34 12 M76 34 L86 12" stroke="${dark}" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="12" r="6" fill="${light}"/><circle cx="86" cy="12" r="6" fill="${light}"/>`;
  if (a.s === 'robot') s += `<rect x="27" y="29" width="66" height="66" rx="14" fill="${col}"/><rect x="33" y="40" width="54" height="40" rx="10" fill="${light}" opacity=".55"/>`;
  else if (a.s === 'alien') s += `<ellipse cx="60" cy="60" rx="35" ry="37" fill="${col}"/>`;
  else s += `<circle cx="60" cy="62" r="33" fill="${a.s === 'panda' ? '#F4F6FB' : col}"/>`;
  if (a.s === 'panda') s += `<ellipse cx="46" cy="${ey + 1}" rx="10" ry="12" transform="rotate(-25 46 ${ey + 1})" fill="#22263A"/><ellipse cx="74" cy="${ey + 1}" rx="10" ry="12" transform="rotate(25 74 ${ey + 1})" fill="#22263A"/><ellipse cx="60" cy="${ey + 13}" rx="5" ry="3.5" fill="#22263A"/>`;
  if (a.s === 'lion') s += `<ellipse cx="60" cy="76" rx="15" ry="11" fill="${light}"/><path d="M55 70 h10 l-5 6z" fill="${ink}"/>`;
  if (a.s === 'hibou') s += `<circle cx="47" cy="${ey}" r="13" fill="${light}"/><circle cx="73" cy="${ey}" r="13" fill="${light}"/><path d="M40 80 q20 14 40 0" stroke="${dark}" stroke-width="3" fill="none" opacity=".5"/>`;
  if (a.s === 'tigre') s += `<path d="M60 30 v9 M49 32 l2 7 M71 32 l-2 7 M28 58 h8 M28 66 h7 M92 58 h-8 M92 66 h-7" stroke="#13214A" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="60" cy="77" rx="15" ry="10" fill="#FFF6EC"/><path d="M55 71 h10 l-5 6z" fill="${ink}"/>`;
  if (a.s === 'pingo') s += `<path d="M60 52 C48 40 30 50 32 66 C34 84 50 92 60 92 C70 92 86 84 88 66 C90 50 72 40 60 52Z" fill="#fff"/>`;
  if (a.s === 'renard') s += `<path d="M28 66 Q44 70 60 90 Q76 70 92 66 Q84 92 60 95 Q36 92 28 66Z" fill="#fff"/>`;
  if (a.s === 'ours') s += `<ellipse cx="60" cy="76" rx="14" ry="10" fill="${light}"/><ellipse cx="60" cy="71" rx="5" ry="3.5" fill="${ink}"/>`;
  if (a.s === 'grenouille') s += `<circle cx="45" cy="40" r="9" fill="#fff"/><circle cx="75" cy="40" r="9" fill="#fff"/>`;
  // joues
  s += `<ellipse cx="40" cy="${ey + 14}" rx="6" ry="4" fill="#FF7F98" opacity=".45"/><ellipse cx="80" cy="${ey + 14}" rx="6" ry="4" fill="#FF7F98" opacity=".45"/>`;
  // yeux
  const L = 47, R = 73;
  if (a.e === 0) s += `<circle cx="${L}" cy="${ey}" r="4.5" fill="${eink}"/><circle cx="${R}" cy="${ey}" r="4.5" fill="${eink}"/>`;
  if (a.e === 1) s += `<circle cx="${L}" cy="${ey}" r="7.5" fill="#fff"/><circle cx="${R}" cy="${ey}" r="7.5" fill="#fff"/><circle cx="${L + 1}" cy="${ey + 1}" r="4.8" fill="${ink}"/><circle cx="${R + 1}" cy="${ey + 1}" r="4.8" fill="${ink}"/><circle cx="${L + 2.5}" cy="${ey - 1}" r="1.6" fill="#fff"/><circle cx="${R + 2.5}" cy="${ey - 1}" r="1.6" fill="#fff"/>`;
  if (a.e === 2) s += `<path d="M${L - 6} ${ey + 2} q6 -8 12 0 M${R - 6} ${ey + 2} q6 -8 12 0" stroke="${eink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  if (a.e === 3) s += `<circle cx="${L}" cy="${ey}" r="4.5" fill="${eink}"/><path d="M${R - 6} ${ey + 1} q6 -6 12 0" stroke="${eink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  // bouche
  const my = ey + 20;
  if (a.s === 'pingo') s += `<path d="M52 ${my - 6} L68 ${my - 6} L60 ${my + 3}Z" fill="#FF9A2E"/>`;
  else if (a.s === 'hibou') s += `<path d="M55 ${ey + 9} L65 ${ey + 9} L60 ${ey + 17}Z" fill="#FFB000"/>`;
  else {
    if (a.m === 0) s += `<path d="M52 ${my} q8 8 16 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    if (a.m === 1) s += `<path d="M50 ${my - 2} q10 16 20 0z" fill="${ink}"/><path d="M55 ${my + 4} q5 4 10 0" fill="#FF6B81"/>`;
    if (a.m === 2) s += `<path d="M52 ${my} q4 4 8 0 q4 4 8 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (a.m === 3) s += `<ellipse cx="60" cy="${my + 2}" rx="4.5" ry="5.5" fill="${ink}"/>`;
  }
  // accessoires
  const x = a.x;
  if (x === 'noeud') s += `<path d="M60 30 L44 21 L44 39Z M60 30 L76 21 L76 39Z" fill="#FF4D5E"/><circle cx="60" cy="30" r="5" fill="#E43A4C"/>`;
  if (x === 'lunettes') s += `<g fill="none" stroke="${ink}" stroke-width="3"><circle cx="${L}" cy="${ey}" r="10"/><circle cx="${R}" cy="${ey}" r="10"/><path d="M${L + 10} ${ey} h6"/></g>`;
  if (x === 'soleil') s += `<path d="M${L - 12} ${ey - 7} h24 v6 q0 9 -12 9 q-12 0 -12 -9z M${R - 12} ${ey - 7} h24 v6 q0 9 -12 9 q-12 0 -12 -9z" fill="#0E1633"/><path d="M${L + 12} ${ey - 5} h2" stroke="#0E1633" stroke-width="3"/>`;
  if (x === 'casquette') s += `<path d="M28 50 Q30 22 60 22 Q90 22 92 50Z" fill="#FF4D5E"/><path d="M60 46 Q90 44 104 52 Q90 56 60 52Z" fill="#E43A4C"/><circle cx="60" cy="23" r="3" fill="#fff"/>`;
  if (x === 'casque') s += `<path d="M26 62 Q26 24 60 24 Q94 24 94 62" fill="none" stroke="#13214A" stroke-width="6"/><rect x="19" y="54" width="14" height="22" rx="6" fill="#8B5CF6"/><rect x="87" y="54" width="14" height="22" rx="6" fill="#8B5CF6"/>`;
  if (x === 'bandana') s += `<path d="M27 46 Q60 30 93 46 L93 52 Q60 38 27 52Z" fill="#1FBF75"/><path d="M90 48 l12 -6 l-2 12z" fill="#1FBF75"/>`;
  if (x === 'couronne') s += `<path d="M38 34 L42 14 L52 26 L60 10 L68 26 L78 14 L82 34Z" fill="#FFC531" stroke="#E0A300" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="27" r="3" fill="#FF4D5E"/>`;
  if (x === 'magicien') s += `<path d="M36 36 L64 -4 L86 36Z" fill="#5B3FD6"/><ellipse cx="60" cy="36" rx="32" ry="6" fill="#4630B0"/><path d="M60 14 l1.8 4 4 .4 -3 2.8 .9 4 -3.7 -2 -3.7 2 .9 -4 -3 -2.8 4 -.4z" fill="#FFC531"/><circle cx="72" cy="26" r="2" fill="#FFC531"/><circle cx="50" cy="28" r="1.6" fill="#FFC531"/>`;
  if (x === 'coeurs') { const h = (cx) => `<path d="M${cx} ${ey + 9} C${cx - 14} ${ey} ${cx - 12} ${ey - 11} ${cx - 5} ${ey - 9} C${cx - 2} ${ey - 8} ${cx} ${ey - 6} ${cx} ${ey - 5} C${cx} ${ey - 6} ${cx + 2} ${ey - 8} ${cx + 5} ${ey - 9} C${cx + 12} ${ey - 11} ${cx + 14} ${ey} ${cx} ${ey + 9}Z" fill="#FF4D8D" opacity=".92" stroke="#D62F6E" stroke-width="1.5"/>`; s += h(L) + h(R) + `<path d="M${L + 9} ${ey - 4} q4 -3 8 0" stroke="#D62F6E" stroke-width="2.5" fill="none"/>`; }
  if (x === 'pirate') s += `<path d="M28 44 L92 70" stroke="#13214A" stroke-width="3"/><ellipse cx="${R}" cy="${ey}" rx="10" ry="9" fill="#13214A"/><path d="M28 40 Q60 18 92 40 L92 46 Q60 30 28 46Z" fill="#E43A4C"/><circle cx="40" cy="38" r="2" fill="#fff"/><circle cx="56" cy="33" r="2" fill="#fff"/><circle cx="74" cy="34" r="2" fill="#fff"/>`;
  if (x === 'fleur') s += [0, 72, 144, 216, 288].map((d) => `<ellipse cx="38" cy="22" rx="6" ry="9" transform="rotate(${d} 38 31)" fill="#FF8FB8"/>`).join('') + `<circle cx="38" cy="31" r="5" fill="#FFC531"/><path d="M44 36 q6 4 10 2" stroke="#1FBF75" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (x === 'ninja') s += `<path d="M27 40 Q60 28 93 40 L93 50 Q60 38 27 50Z" fill="#22263A"/><rect x="50" y="34" width="20" height="10" rx="2" fill="#C9D2E8" stroke="#7A86A8" stroke-width="1.5"/><path d="M92 44 l14 -6 M92 46 l12 6" stroke="#22263A" stroke-width="4" stroke-linecap="round"/>`;
  if (x === 'laurier') { const leaf = (cx, cy, r) => `<ellipse cx="${cx}" cy="${cy}" rx="7" ry="3.6" transform="rotate(${r} ${cx} ${cy})" fill="#3FA35B" stroke="#2C7A42" stroke-width="1"/>`; s += [[30, 46, -60], [33, 36, -40], [39, 28, -25], [47, 23, -10], [90, 46, 60], [87, 36, 40], [81, 28, 25], [73, 23, 10]].map((q) => leaf(...q)).join('') + `<circle cx="60" cy="22" r="3" fill="#FFC531"/>`; }
  if (x === 'chechia') s += `<path d="M36 38 Q35 15 60 15 Q85 15 84 38Z" fill="#C8102E"/><ellipse cx="60" cy="38" rx="24" ry="4.5" fill="#9E0B23"/><path d="M60 15 q12 4 15 20" stroke="#13214A" stroke-width="2.5" fill="none"/><path d="M73 33 l2 8 l3 -7z" fill="#13214A"/>`;
  if (x === 'jasmin') s += [[88, 32], [97, 41], [83, 45]].map(([cx, cy]) => [0, 72, 144, 216, 288].map((d) => `<ellipse cx="${cx}" cy="${cy - 4.5}" rx="3" ry="5" transform="rotate(${d} ${cx} ${cy})" fill="#fff" stroke="#E2E6F0" stroke-width=".8"/>`).join('') + `<circle cx="${cx}" cy="${cy}" r="2" fill="#FFD23F"/>`).join('');
  if (x === 'masque') s += `<path d="M28 ${ey - 3} Q60 ${ey - 15} 92 ${ey - 3} Q94 ${ey + 11} 75 ${ey + 10} Q60 ${ey + 3} 45 ${ey + 10} Q26 ${ey + 11} 28 ${ey - 3}Z" fill="#E5484D"/><path d="M24 ${ey - 2} l-8 -4 M24 ${ey + 2} l-8 4" stroke="#E5484D" stroke-width="3" stroke-linecap="round"/><ellipse cx="${L}" cy="${ey}" rx="7" ry="5.5" fill="#fff"/><ellipse cx="${R}" cy="${ey}" rx="7" ry="5.5" fill="#fff"/><circle cx="${L + 1}" cy="${ey}" r="3.2" fill="${ink}"/><circle cx="${R + 1}" cy="${ey}" r="3.2" fill="${ink}"/>`;
  if (x === 'diplome') s += `<path d="M60 12 L96 26 L60 40 L24 26Z" fill="#13214A"/><path d="M40 33 v8 q20 8 40 0 v-8 L60 40Z" fill="#26335F"/><path d="M92 28 v14" stroke="#FFC531" stroke-width="2.5"/><circle cx="92" cy="44" r="3" fill="#FFC531"/>`;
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

const TABS = [['s', 'Perso'], ['c', 'Couleur'], ['e', 'Yeux'], ['m', 'Bouche'], ['x', 'Accessoire'], ['b', 'Fond'], ['fr', 'Cadre']];

/* shop : objets de la boutique (avec owned) ; sans shop, seuls les choix gratuits sont proposés */
export function AvatarBuilder({ value, onChange, level = 1, shop, onShop }) {
  const [tab, setTab] = useState('s');
  const av = { ...DEFAULT_AVATAR, ...value, photo: undefined };
  const set = (k, v) => { sfx.tap(); onChange({ ...av, [k]: v }); };
  let opts = [];
  if (tab === 's') opts = SPECIES.map(([k, n]) => ({ v: k, n, prev: { ...av, s: k } }));
  if (tab === 'c') opts = COLORS.map((c, i) => ({ v: i, color: c }));
  if (tab === 'b') opts = BGS.map((c, i) => ({ v: i, color: c }));
  if (tab === 'e') opts = EYES.map((n, i) => ({ v: i, n, prev: { ...av, e: i } }));
  if (tab === 'm') opts = MOUTHS.map((n, i) => ({ v: i, n, prev: { ...av, m: i } }));
  if (tab === 'x') opts = ACCS.map(([k, n, lv]) => ({ v: k, n, prev: { ...av, x: k }, lv }));
  if (tab === 'fr') opts = [{ v: undefined, n: 'Aucun', prev: { ...av, fr: undefined } }];
  if (shop) for (const it of shop.filter((i) => i.slot === tab)) {
    opts.push(tab === 'b' ? { v: it.value, n: it.name, grad: bgCss(it.value), shop: it } : { v: it.value, n: it.name, prev: { ...av, [tab]: it.value }, shop: it });
  }
  return (
    <div class="builder">
      <div class="builder-preview"><Avatar av={av} size={132} class="pop" key={JSON.stringify(av)} /></div>
      <div class="chips scroll-x" role="tablist">
        {TABS.filter(([k]) => k !== 'fr' || shop).map(([k, n]) => <button type="button" role="tab" aria-selected={tab === k} class={'chip-tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{n}</button>)}
      </div>
      <div class={'opt-grid' + (opts[0] && opts[0].color ? ' colors' : '')}>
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
