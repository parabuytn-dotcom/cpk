/* Widgets Technologie : analyse fonctionnelle, dessin d'ensemble, graphes de montage/démontage,
   dessin de définition (vues, coupe, filetage). Les vues sont calculées par views.js. */
import { frame, $, $$, stepper, T, reduced } from './index.js';
import { PIECES, isoSvg, layoutSvg, viewSvg, viewLines, VIEW_NAMES } from './views.js';

const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const arrowDef = (id, c = 'var(--ink)') => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="${c}"/></marker>`;
let N = 0; const uid = (p) => p + (++N);

/* ======================= ANALYSE FONCTIONNELLE ======================= */

/* le rétroprojecteur : un ensemble d'éléments organisés pour un but */
function retro(el) {
  const draw = (on, big) => {
    const beam = on ? `<path d="M118 176 L104 96 L132 96 Z" fill="rgba(255,213,74,.45)"/><path d="M118 70 L300 ${big ? 28 : 60} L300 ${big ? 182 : 120} Z" fill="rgba(255,213,74,.35)"/>` : '';
    const scr = `<rect x="300" y="20" width="44" height="170" rx="4" fill="var(--card)" stroke="var(--ink-soft)" stroke-width="2"/>` + (on ? `<text x="322" y="${big ? 124 : 98}" text-anchor="middle" font-size="${big ? 64 : 22}" font-weight="900" fill="var(--primary)" font-family="var(--f-display)">A</text>` : '');
    return `${beam}
      <rect x="40" y="176" width="160" height="56" rx="8" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2.5"/>
      <rect x="52" y="168" width="136" height="10" rx="3" fill="${on ? '#FFF6CC' : 'var(--paper)'}" stroke="var(--ink)" stroke-width="2"/>
      <text x="120" y="176" text-anchor="middle" font-size="9" font-weight="900" fill="var(--primary)">A</text>
      <circle cx="120" cy="206" r="13" fill="${on ? '#FFD54A' : 'var(--paper-2)'}" stroke="var(--ink)" stroke-width="2"/>${on ? '<circle cx="120" cy="206" r="22" fill="none" stroke="#FFD54A" stroke-width="3" opacity=".6"/>' : ''}
      <rect x="176" y="214" width="16" height="10" rx="3" fill="${on ? 'var(--ok)' : 'var(--bad)'}"/>
      <rect x="196" y="72" width="8" height="104" fill="var(--ink-soft)"/>
      <rect x="150" y="104" width="54" height="8" rx="3" fill="var(--ink-soft)"/><circle cx="200" cy="140" r="6" fill="var(--orange)"/>
      <rect x="100" y="90" width="38" height="12" rx="4" fill="#9FE3FF" stroke="var(--ink)" stroke-width="2"/>
      <path d="M96 58 L146 46 L150 74 L100 84 Z" fill="#CFE0FF" stroke="var(--ink)" stroke-width="2.5"/>
      <line x1="150" y1="60" x2="198" y2="76" stroke="var(--ink-soft)" stroke-width="5"/>
      ${scr}`;
  };
  const lab = (x, y, px, py, t, c) => `<line class="lb-line" x1="${x}" y1="${y}" x2="${px}" y2="${py}"/>` + T(x, y + (y < py ? -4 : 14), t, c);
  return stepper(el, '0 0 360 250', [
    { svg: draw(false) + lab(54, 26, 120, 56, 'Miroir', 'w-t') + lab(46, 120, 104, 96, 'Lentille', 'w-t') + lab(250, 98, 202, 140, 'Réglage', 'w-t') + lab(62, 154, 90, 190, 'Boîte de lumière', 'w-t') + lab(262, 224, 193, 219, 'Bouton', 'w-t'), cap: '<b>Le rétroprojecteur</b> : une boîte de lumière, une tête de projection (miroir + lentille), un réglage, un bouton de mise en marche, un écran…' },
    { svg: draw(true, false), cap: 'On appuie sur le bouton : la lampe éclaire le <b>transparent</b>, la lumière monte vers la lentille et le miroir…' },
    { svg: draw(true, true), cap: '…et l\'information est <b>projetée et agrandie</b> sur l\'écran. Tous les éléments travaillent ensemble pour ce <b>but</b> : c\'est un <b>système technique</b>.' }
  ]);
}

/* la frontière d'étude du rétroprojecteur */
function frontiere(el) {
  const items = [
    ['Opérateur', 200, 86, 1], ['Rétroprojecteur', 200, 132, 1], ['Support', 146, 180, 1], ['Écran', 256, 180, 1],
    ['Énergie électrique', 82, 26, 0], ['Réglage', 326, 26, 0], ['Infos sur transparents', 86, 252, 0], ['Infos projetées et agrandies', 294, 252, 0]
  ];
  const bubble = ([t, x, y, inn], o) => {
    const w = Math.max(70, t.length * 6.6 + 16);
    const hi = o.hi && (o.hi === 'in' ? inn : !inn);
    return `<g class="tw-bub${hi ? ' hi' : ''}${inn ? ' in' : ''}"><rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="15"/><text x="${x}" y="${y + 5}" text-anchor="middle">${t}</text></g>`;
  };
  const line = (drawn) => `<path class="tw-fr${drawn ? ' on' : ''}" d="M200 56 C262 50 302 68 314 98 C342 118 338 170 308 192 C290 216 240 220 200 214 C150 222 100 212 90 188 C60 168 62 118 96 100 C116 68 150 58 200 56Z"/>` + (drawn ? T(362, 150, 'F.E', 'w-t-r') : '');
  const scene = (o) => line(o.line) + items.map((it) => bubble(it, o)).join('');
  return stepper(el, '0 0 400 272', [
    { svg: scene({}), cap: 'Voici le rétroprojecteur et <b>tout ce qui l\'entoure</b>. Que garde-t-on dans le système ?' },
    { svg: scene({ line: true, hi: 'in' }), cap: 'La <b>frontière d\'étude</b> (trait bleu) entoure les éléments <b>humains</b> et <b>matériels</b> nécessaires au fonctionnement : opérateur, rétroprojecteur (miroir, lentille, bouton, cordon…), support, écran.' },
    { svg: scene({ line: true, hi: 'out' }), cap: 'Restent <b>dehors</b> : l\'énergie électrique, les informations (sur transparents et sur écran) et le réglage. C\'est une <b>limite fictive</b> entre le système et son <b>environnement</b>.' }
  ]);
}

/* les systèmes du cours : FG, MOE, MOS, nature, VA, données de contrôle, sorties secondaires, support */
const SYS = {
  retro: { n: 'Rétroprojecteur', ic: '📽️', fg: 'Projeter et agrandir les informations', moe: 'Informations sur transparents', mos: 'Informations projetées et agrandies sur écran', nat: 'information', va: 'La projection et l\'agrandissement', dc: [['W', 'We'], ['E', 'Opérateur'], ['R', 'Réglage de la position de l\'écriture']], ss: ['Bruit', 'Chaleur'], sup: 'Rétroprojecteur', a: '📄', b: '🖼️' },
  lave: { n: 'Machine à laver', ic: '🫧', fg: 'Laver le linge', moe: 'Linge sale', mos: 'Linge propre', nat: 'matière', va: 'Le lavage', dc: [['W', 'We'], ['E', 'Opérateur'], ['C', 'Programme'], ['R', 'Réglage du temps'], ['', 'Eau + produits de lavage']], ss: ['Bruit', 'Signalisation', 'Eau usée'], sup: 'Machine à laver', a: '👕', b: '✨' },
  fer: { n: 'Fer à repasser', ic: '🧺', fg: 'Repasser le linge', moe: 'Linge froissé', mos: 'Linge repassé', nat: 'matière', va: 'Le repassage', dc: [['W', 'We'], ['E', 'Opérateur'], ['R', 'Réglage de la température']], ss: ['Chaleur', 'Vapeur'], sup: 'Fer à repasser', a: '👔', b: '👔' },
  seche: { n: 'Sèche-cheveux', ic: '💨', fg: 'Sécher les cheveux', moe: 'Cheveux mouillés', mos: 'Cheveux secs', nat: 'matière', va: 'Le séchage', dc: [['W', 'We'], ['E', 'Utilisateur'], ['R', 'Température, vitesse']], ss: ['Bruit', 'Chaleur'], sup: 'Sèche-cheveux', a: '💧', b: '💇' },
  eol: { n: 'Éolienne', ic: '🌬️', fg: 'Transformer l\'énergie du vent', moe: 'Énergie éolienne (vent)', mos: 'Énergie électrique', nat: 'énergie', va: 'La transformation de l\'énergie', dc: [['Wm', 'Vent'], ['R', 'Orientation des pales']], ss: ['Bruit'], sup: 'Éolienne', a: '🌬️', b: '⚡' },
  asc: { n: 'Ascenseur', ic: '🛗', fg: 'Se déplacer (déplacer la charge)', moe: 'Charge à l\'étage de départ', mos: 'Charge à l\'étage d\'arrivée', nat: 'matière', va: 'Le déplacement', dc: [['W', 'We'], ['E', 'Opérateur'], ['R', 'Réglage de position des étages']], ss: ['Bruit', 'Signalisation'], sup: 'Ascenseur d\'immeuble', a: '📦', b: '📦' },
  cafe: { n: 'Cafetière', ic: '☕', fg: 'Préparer le café', moe: 'Poudre de café + eau', mos: 'Café chaud', nat: 'matière', va: 'La préparation', dc: [['W', 'We'], ['E', 'Opérateur'], ['R', 'Réglage de température'], ['', 'Eau']], ss: ['Bruit', 'Chaleur'], sup: 'Cafetière électrique', a: '🫘', b: '☕' },
  etau: { n: 'Mini-étau', ic: '🗜️', fg: 'Maintenir en position', moe: 'Pièce non maintenue', mos: 'Pièce maintenue', nat: 'matière', va: 'Le maintien en position', dc: [['E', 'Opérateur'], ['Wm', 'Énergie mécanique (main)']], ss: ['Bruit', 'Chaleur'], sup: 'Mini-étau', a: '🧱', b: '🧱' }
};

/* FG, MOE → MOS, nature, valeur ajoutée */
function systeme(el, o = {}) {
  const keys = o.keys || ['retro', 'lave', 'seche', 'eol', 'fer', 'asc', 'cafe', 'etau'];
  const w = frame(el, `<div class="w-chips">${keys.map((k, i) => `<button type="button" data-k="${k}" class="${i ? '' : 'on'}">${SYS[k].ic} ${SYS[k].n}</button>`).join('')}</div><div class="tw-flow"></div><div class="tw-facts"></div>`);
  const flow = $('.tw-flow', w), facts = $('.tw-facts', w);
  const natCol = { matière: 'var(--orange)', énergie: 'var(--gold-d)', information: 'var(--primary)' };
  function show(k) {
    const s = SYS[k];
    flow.innerHTML = `<div class="tw-io in"><small>MOE</small><b>${s.moe}</b></div><div class="tw-box"><small>FG</small><b>${s.fg}</b><span>${s.ic}</span><i class="tw-token">${s.a}</i></div><div class="tw-io out"><small>MOS</small><b>${s.mos}</b></div>`;
    facts.innerHTML = `<div><small>Nature de la MO</small><b style="color:${natCol[s.nat]}">${s.nat}</b></div><div><small>Valeur ajoutée</small><b>${s.va}</b></div>`;
    const tok = $('.tw-token', flow);
    if (!reduced()) { tok.style.animation = 'none'; void tok.offsetWidth; tok.style.animation = ''; setTimeout(() => { tok.textContent = s.b; }, 1300); }
  }
  w.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (!b) return; $$('button[data-k]', w).forEach((x) => x.classList.toggle('on', x === b)); show(b.dataset.k); });
  show(keys[0]);
  return () => {};
}

/* W, C, R, E */
function dcontrole(el) {
  const D = [
    ['W', 'Contrainte d\'énergie', '« We » énergie électrique · « Wp » énergie pneumatique · « Wm » énergie mécanique.', 'var(--gold-d)'],
    ['C', 'Contrainte de configuration', 'Le programme (ex. : le programme de la machine à laver).', 'var(--purple)'],
    ['R', 'Contrainte de réglage', 'Réglage du temps, de la température, de la vitesse, de la position…', 'var(--ok-d)'],
    ['E', 'Contrainte d\'exploitation', 'L\'opérateur : celui qui met en marche, qui utilise.', 'var(--orange-d)']
  ];
  const svg = `<svg class="w-svg" viewBox="0 0 360 170"><defs>${arrowDef('dca')}</defs>
    <rect x="70" y="90" width="220" height="64" rx="8" fill="var(--cell)" stroke="var(--ink)" stroke-width="2.5"/><text x="180" y="128" text-anchor="middle" class="w-t">Fonction globale</text>
    ${D.map(([l, , , c], i) => { const x = 105 + i * 50; return `<g class="tw-dc" data-i="${i}" role="button" tabindex="0"><line x1="${x}" y1="34" x2="${x}" y2="86" stroke="${c}" stroke-width="3" marker-end="url(#dca)"/><circle cx="${x}" cy="22" r="17" fill="${c}"/><text x="${x}" y="29" text-anchor="middle" fill="#fff" font-weight="900" font-size="19" font-family="var(--f-display)">${l}</text></g>`; }).join('')}
    <text x="300" y="30" class="w-t-r">DC</text></svg>`;
  const w = frame(el, svg + '<p class="w-cap"></p>');
  const cap = $('.w-cap', w);
  const pick = (i) => { $$('.tw-dc', w).forEach((g) => g.classList.toggle('on', +g.dataset.i === i)); cap.innerHTML = `<b>${D[i][0]} : ${D[i][1]}.</b> ${D[i][2]}`; };
  w.addEventListener('click', (e) => { const g = e.target.closest('.tw-dc'); if (g) pick(+g.dataset.i); });
  pick(0);
  cap.insertAdjacentHTML('afterend', '<p class="muted tw-note">Touche une lettre. Les données de contrôle <b>déclenchent</b> (enclenchent) ou <b>modifient</b> le fonctionnement.</p>');
  return () => {};
}

/* sorties secondaires */
function sorties(el) {
  const svg = `<svg class="w-svg" viewBox="0 0 360 200"><defs>${arrowDef('ssa')}${arrowDef('ssb', 'var(--ink-soft)')}</defs>
    <rect x="40" y="40" width="150" height="90" rx="8" fill="var(--cell)" stroke="var(--ink)" stroke-width="2.5"/><text x="115" y="90" text-anchor="middle" class="w-t">Système</text>
    <path d="M190 62 H300" stroke="var(--ink)" stroke-width="4" marker-end="url(#ssa)"/><text x="304" y="58" class="w-t">MOS</text>
    <g class="tw-ss s1"><path d="M190 92 H262" stroke="var(--ink-soft)" stroke-width="2" marker-end="url(#ssb)"/>${[0, 1, 2].map((k) => `<path d="M${276 + k * 9} 82 q6 10 0 20" fill="none" stroke="var(--red)" stroke-width="2.4" stroke-linecap="round" class="wave" style="animation-delay:${k * 0.2}s"/>`).join('')}<text x="304" y="96" class="w-t-r">bruit</text></g>
    <g class="tw-ss s2"><path d="M190 112 H262" stroke="var(--ink-soft)" stroke-width="2" marker-end="url(#ssb)"/>${[0, 1, 2].map((k) => `<path d="M${276 + k * 9} 124 q-5 -6 0 -11 q5 -6 0 -11" fill="none" stroke="var(--orange)" stroke-width="2.4" stroke-linecap="round" class="heat" style="animation-delay:${k * 0.3}s"/>`).join('')}<text x="304" y="118" class="w-t-r">chaleur</text></g>
    <g class="tw-ss s3"><path d="M115 130 V160" stroke="var(--ink-soft)" stroke-width="2" marker-end="url(#ssb)"/><circle cx="115" cy="176" r="8" fill="var(--ok)" class="blink"/><text x="135" y="181" class="w-t-g" text-anchor="start">signalisation</text></g>
  </svg>`;
  frame(el, svg + '<div class="tw-two"><div><b>Informations</b><small>signalisation (voyant) ou signal sonore</small></div><div><b>Nuisances</b><small>bruit, déchets, odeur, chaleur…</small></div></div><p class="w-cap">Elles sortent du système en fonctionnement mais ne produisent <b>pas de valeur ajoutée</b>.</p>');
  return () => {};
}

/* actigramme A-0 construit en 6 étapes, pour plusieurs systèmes */
function actigramme(el, o = {}) {
  const keys = o.keys || ['retro', 'lave', 'asc', 'cafe', 'etau', 'seche'];
  const id = uid('ag');
  const w = frame(el, `<div class="w-chips">${keys.map((k, i) => `<button type="button" data-k="${k}" class="${i ? '' : 'on'}">${SYS[k].n}</button>`).join('')}</div><svg class="w-svg" viewBox="0 0 380 290"></svg><p class="w-cap"></p><div class="w-row"><button type="button" class="w-btn" data-a="prev" aria-label="Étape précédente">‹</button><div class="w-dots">${'<span></span>'.repeat(7)}</div><button type="button" class="w-btn primary" data-a="next">Étape suivante</button></div>`);
  const svg = $('svg', w), cap = $('.w-cap', w), dots = $$('.w-dots span', w);
  let k = keys[0], i = 0;
  const wrap = (t, x, y, max, cls, anchor = 'middle') => {
    const words = t.split(' '), lines = []; let cur = '';
    for (const wd of words) { if ((cur + ' ' + wd).trim().length > max) { lines.push(cur.trim()); cur = wd; } else cur += ' ' + wd; }
    lines.push(cur.trim());
    return lines.map((l, n) => `<text class="${cls}" x="${x}" y="${y + n * 15 - (lines.length - 1) * 7}" text-anchor="${anchor}">${l}</text>`).join('');
  };
  const CAPS = [
    'Un <b>actigramme A-0</b> est le modèle normalisé d\'un système. On le construit pièce par pièce.',
    '<b>1.</b> La boîte, avec la <b>fonction globale</b> (verbe à l\'infinitif).',
    '<b>2.</b> À gauche, une <b>double flèche</b> : la <b>MOE</b> (matière d\'œuvre d\'entrée).',
    '<b>3.</b> À droite, une <b>double flèche</b> : la <b>MOS</b> (matière d\'œuvre de sortie).',
    '<b>4.</b> En haut, des flèches simples : les <b>données de contrôle</b> (W, C, R, E).',
    '<b>5.</b> À droite, sous la MOS, des flèches simples : les <b>sorties secondaires</b>.',
    '<b>6.</b> En bas : le <b>support</b>, le processeur matériel qui intervient (le système lui-même).'
  ];
  function draw() {
    const s = SYS[k];
    let h = `<defs>${arrowDef(id)}${arrowDef(id + 'g', 'var(--ink-soft)')}</defs>`;
    const on = (n) => i >= n;
    const bx = 120, by = 120, bw = 140, bh = 70;
    if (on(1)) h += `<rect class="tw-pop" x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="var(--cell)" stroke="var(--ink)" stroke-width="2.5"/>` + wrap(s.fg, bx + bw / 2, by + bh / 2 + 5, 18, 'w-t tw-pop');
    if (on(2)) h += `<g class="tw-pop"><path d="M14 ${by + 30} H${bx - 4} M14 ${by + 38} H${bx - 4}" stroke="var(--ink)" stroke-width="2.5"/><path d="M${bx - 16} ${by + 24} L${bx - 2} ${by + 34} L${bx - 16} ${by + 44}" fill="var(--ink)"/>${wrap(s.moe, 60, by + 6, 15, 'w-t-r')}<text x="20" y="${by + 60}" class="w-mono">MOE</text></g>`;
    if (on(3)) h += `<g class="tw-pop"><path d="M${bx + bw} ${by + 16} H${bx + bw + 92} M${bx + bw} ${by + 24} H${bx + bw + 92}" stroke="var(--ink)" stroke-width="2.5"/><path d="M${bx + bw + 88} ${by + 10} L${bx + bw + 104} ${by + 20} L${bx + bw + 88} ${by + 30}" fill="var(--ink)"/>${wrap(s.mos, 318, by - 26, 15, 'w-t-g')}<text x="${bx + bw + 8}" y="${by + 10}" class="w-mono">MOS</text></g>`;
    if (on(4)) {
      const n = s.dc.length, step = bw / (n + 1);
      h += `<g class="tw-pop">` + s.dc.map(([l, t], j) => { const x = bx + step * (j + 1), yt = 20 + (j % 2) * 30; return `<line x1="${x}" y1="${yt + 20}" x2="${x}" y2="${by - 2}" stroke="var(--ink)" stroke-width="2" marker-end="url(#${id})"/>${l ? `<text x="${x + 4}" y="${by - 10}" class="w-mono">${l}</text>` : ''}${wrap(t, x, yt + 6, 14, 'w-t tw-sm')}`; }).join('') + `</g>`;
    }
    if (on(5)) h += `<g class="tw-pop">` + s.ss.map((t, j) => { const y = by + 42 + j * 14; return `<line x1="${bx + bw}" y1="${y}" x2="${bx + bw + 48}" y2="${y}" stroke="var(--ink-soft)" stroke-width="1.8" marker-end="url(#${id}g)"/><text x="${bx + bw + 54}" y="${y + 4}" class="w-t tw-sm" text-anchor="start">${t}</text>`; }).join('') + `<text x="${bx + bw + 54}" y="${by + 48 + s.ss.length * 14}" class="w-mono">SS</text></g>`;
    if (on(6)) h += `<g class="tw-pop"><line x1="${bx + bw / 2}" y1="${by + bh}" x2="${bx + bw / 2}" y2="${by + bh + 34}" stroke="var(--ink)" stroke-width="2.5"/>${wrap(s.sup, bx + bw / 2, by + bh + 54, 22, 'w-t')}</g>`;
    svg.innerHTML = h; cap.innerHTML = CAPS[i]; dots.forEach((d, j) => d.classList.toggle('on', j === i));
  }
  w.addEventListener('click', (e) => {
    const c = e.target.closest('button[data-k]'); if (c) { k = c.dataset.k; $$('button[data-k]', w).forEach((x) => x.classList.toggle('on', x === c)); i = 6; draw(); return; }
    const a = e.target.closest('button[data-a]'); if (!a) return;
    i = a.dataset.a === 'prev' ? (i + 6) % 7 : (i + 1) % 7; draw();
  });
  draw();
  return () => {};
}

/* ======================= DESSIN D'ENSEMBLE ======================= */

function formats(el) {
  /* A0 = 841 × 1189 mm (1 m²) ; chaque format est la moitié du précédent */
  const S = 0.2, W0 = 841 * S, H0 = 1189 * S;
  const rect = (x, y, w, h, t, c, cls = '') => `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="var(--ink)" stroke-width="2"/><text x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle" class="tw-fmt">${t}</text></g>`;
  const ox = 10, oy = 10;
  const frames = [
    rect(ox, oy, W0, H0, 'A0', 'var(--cell)'),
    rect(ox, oy, W0, H0 / 2, 'A1', 'var(--cell)') + rect(ox, oy + H0 / 2, W0, H0 / 2, 'A1', 'var(--cell-2)', 'tw-pop'),
    rect(ox, oy, W0, H0 / 2, 'A1', 'var(--cell)') + rect(ox, oy + H0 / 2, W0 / 2, H0 / 2, 'A2', 'var(--cell-2)') + rect(ox + W0 / 2, oy + H0 / 2, W0 / 2, H0 / 2, 'A2', '#FFE6C2', 'tw-pop'),
    rect(ox, oy, W0, H0 / 2, 'A1', 'var(--cell)') + rect(ox, oy + H0 / 2, W0 / 2, H0 / 2, 'A2', 'var(--cell-2)') + rect(ox + W0 / 2, oy + H0 / 2, W0 / 2, H0 / 4, 'A3', '#FFE6C2') + rect(ox + W0 / 2, oy + H0 * 3 / 4, W0 / 4, H0 / 4, 'A4', '#D8F5E6', 'tw-pop') + rect(ox + W0 * 3 / 4, oy + H0 * 3 / 4, W0 / 4, H0 / 4, 'A4', '#D8F5E6', 'tw-pop')
  ];
  const side = (t) => `<g transform="translate(200 20)">${t}</g>`;
  const a4 = side(`<rect x="10" y="10" width="${210 * 0.38}" height="${297 * 0.38}" fill="#D8F5E6" stroke="var(--ink)" stroke-width="2"/><text x="${10 + 105 * 0.38}" y="${10 + 148 * 0.38}" text-anchor="middle" class="tw-fmt">A4</text><text x="${10 + 105 * 0.38}" y="138" text-anchor="middle" class="w-t">portrait</text>
    <rect x="0" y="160" width="${297 * 0.38}" height="${210 * 0.38}" fill="#D8F5E6" stroke="var(--ink)" stroke-width="2"/><text x="${297 * 0.19}" y="${160 + 105 * 0.38 + 6}" text-anchor="middle" class="tw-fmt">A4</text><text x="${297 * 0.19}" y="258" text-anchor="middle" class="w-t">paysage</text>`);
  return stepper(el, '0 0 340 260', [
    { svg: frames[0] + side(`<text x="60" y="60" class="w-t" text-anchor="middle">A0 = 841 × 1189 mm</text><text x="60" y="84" class="w-t-r" text-anchor="middle">surface : 1 m²</text>`), cap: 'Le plus grand format normalisé : <b>A0</b>, une feuille de <b>1 m²</b> (841 × 1189 mm).' },
    { svg: frames[1], cap: 'On le coupe en deux : <b>A1</b>. Chaque format est <b>la moitié</b> du précédent.' },
    { svg: frames[2], cap: 'Encore en deux : <b>A2</b>…' },
    { svg: frames[3], cap: '…puis <b>A3</b> et <b>A4</b>. Les formats normalisés : <b>A0, A1, A2, A3, A4</b>.' },
    { svg: frames[3] + a4, cap: 'Le plus utilisé à l\'école : <b>A4 = 210 × 297 mm</b>. Debout : <b>portrait</b>. Couché : <b>paysage</b>.' }
  ]);
}

/* cartouche + nomenclature de l'étau de bricolage, zones à toucher */
function cartouche(el) {
  const Z = [
    ['ech', 'Échelle 1:2', 'L\'<b>échelle</b> : rapport entre la taille du dessin et la taille réelle.'],
    ['titre', 'ÉTAU DE BRICOLAGE', 'Le <b>titre</b> : le nom du mécanisme dessiné.'],
    ['des', 'Dessiné par · Le …/…/20…', 'Qui a dessiné et la <b>date</b>.'],
    ['lyc', 'Lycée secondaire', 'L\'<b>établissement</b>.'],
    ['fmt', 'A4', 'Le <b>format</b> de la feuille.'],
    ['sym', '', 'Le <b>symbole de projection</b> (un cône et deux cercles) : il indique la <b>projection européenne</b>.'],
    ['nom', 'Nom & Prénom · Classe', 'L\'élève : nom, prénom, classe.']
  ];
  const svg = `<svg class="w-svg" viewBox="0 0 360 120">
    <g class="tw-z" data-z="ech"><rect x="2" y="2" width="96" height="44"/><text x="50" y="29" text-anchor="middle">ÉCHELLE : 1/2</text></g>
    <g class="tw-z" data-z="titre"><rect x="98" y="2" width="160" height="62"/><text x="178" y="38" text-anchor="middle" class="big">ÉTAU DE BRICOLAGE</text></g>
    <g class="tw-z" data-z="des"><rect x="258" y="2" width="100" height="62"/><text x="308" y="22" text-anchor="middle">DESSINÉ PAR :</text><text x="308" y="50" text-anchor="middle">Le …/…/20…</text></g>
    <g class="tw-z" data-z="lyc"><rect x="2" y="64" width="356" height="24"/><text x="180" y="81" text-anchor="middle">LYCÉE SECONDAIRE : ……………</text></g>
    <g class="tw-z" data-z="fmt"><rect x="2" y="88" width="40" height="30"/><text x="22" y="108" text-anchor="middle">A4</text></g>
    <g class="tw-z" data-z="sym"><rect x="42" y="88" width="56" height="30"/><path d="M48 97 L68 93 L68 113 L48 109Z" fill="none" stroke="var(--ink)" stroke-width="1.6"/><circle cx="83" cy="103" r="8" fill="none" stroke="var(--ink)" stroke-width="1.6"/><circle cx="83" cy="103" r="3.5" fill="none" stroke="var(--ink)" stroke-width="1.6"/></g>
    <g class="tw-z" data-z="nom"><rect x="98" y="88" width="260" height="30"/><text x="228" y="108" text-anchor="middle">Nom &amp; Prénom : …………  Classe : ……</text></g>
    <g class="tw-z" data-z="ech2"><rect x="2" y="46" width="96" height="18"/></g>
  </svg>`;
  const w = frame(el, svg + '<p class="w-cap"></p><p class="muted tw-note">Le <b>cartouche</b> est un tableau dessiné <b>en bas du format</b>. Il permet l\'<b>identification</b> et l\'<b>exploitation</b> du document. Touche une case !</p>');
  const cap = $('.w-cap', w);
  const pick = (z) => { const d = Z.find((x) => x[0] === z); if (!d) return; $$('.tw-z', w).forEach((g) => g.classList.toggle('on', g.dataset.z === z)); cap.innerHTML = d[2]; };
  w.addEventListener('click', (e) => { const g = e.target.closest('.tw-z'); if (g) pick(g.dataset.z); });
  pick('titre');
  return () => {};
}

const BRICO = [['12', '1', 'Tige de manœuvre', 'Acier C 30', ''], ['11', '1', 'Vis de fixation', 'Acier C 50', ''], ['10', '1', 'Cuvette', 'Acier C 50', ''], ['9', '2', 'Embout', 'Acier S 275', ''], ['8', '1', 'Rondelle', 'Acier S 275', ''], ['7', '2', 'Tige de guidage', 'Acier C 50', ''], ['6', '1', 'Mors mobile', 'Fonte EN-JM 1050', 'Encastrée avec 3'], ['5', '2', 'Plaquette de serrage', 'Acier C 55', ''], ['4', '4', 'Vis à tête fraisée', 'Acier C 35', ''], ['3', '1', 'Mors fixe', 'Acier C 35', ''], ['2', '1', 'Levier de manœuvre', 'Fonte EN-JM 1050', 'Encastré avec 7'], ['1', '1', 'Vis de manœuvre', 'Acier C 30', '']];
function nomenclature(el, o = {}) {
  const rows = o.rows || BRICO;
  const w = frame(el, `<div class="tw-nom"><table><tbody>${rows.map((r) => `<tr data-r="${r[0]}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</tbody><tfoot><tr><th>Rp</th><th>Nb</th><th>Désignation</th><th>Matière</th><th>Obs.</th></tr></tfoot></table><div class="tw-cart">CARTOUCHE</div></div>
    <div class="w-row"><button type="button" class="w-btn primary" data-a="read">Lire de bas en haut</button><button type="button" class="w-btn" data-a="sum">Compter les pièces</button></div><p class="w-cap">La <b>nomenclature</b> est la liste complète des pièces : <b>repère, nombre, désignation, matière, observation</b>. Elle est juste au-dessus du cartouche.</p>`);
  const trs = $$('tbody tr', w).reverse(), cap = $('.w-cap', w);
  let timer = null;
  const clear = () => { clearInterval(timer); trs.forEach((t) => t.classList.remove('on', 'nb')); };
  w.addEventListener('click', (e) => {
    const a = e.target.closest('button[data-a]'); if (!a) return; clear();
    let n = 0, sum = 0;
    if (a.dataset.a === 'read') {
      timer = setInterval(() => { if (n > 0) trs[n - 1].classList.remove('on'); if (n >= trs.length) { clearInterval(timer); cap.innerHTML = 'Le repère <b>1</b> est en <b>bas</b>, juste au-dessus du cartouche : la nomenclature se lit <b>de bas en haut</b>.'; return; } trs[n].classList.add('on'); cap.innerHTML = `Repère <b>${rows[rows.length - 1 - n][0]}</b> : ${rows[rows.length - 1 - n][2]}`; n++; }, reduced() ? 60 : 420);
    } else {
      timer = setInterval(() => { if (n >= trs.length) { clearInterval(timer); cap.innerHTML = `<b>${rows.length} repères</b>, mais <b>${sum} pièces</b> ! On additionne la colonne <b>Nb</b> (nombre de pièces identiques).`; return; } trs[n].classList.add('nb'); sum += +rows[rows.length - 1 - n][1]; cap.innerHTML = `Total : <b>${sum}</b> pièce${sum > 1 ? 's' : ''}`; n++; }, reduced() ? 60 : 320);
    }
  });
  return () => clearInterval(timer);
}

/* échelle */
function echelle(el) {
  const draw = (k) => {
    const L = 60 * k, x0 = 180 - L / 2;
    return `<rect x="${x0}" y="${70 - 12 * k}" width="${L * 0.28}" height="${24 * k}" rx="${3 * k}" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2"/><rect x="${x0 + L * 0.28}" y="${70 - 6 * k}" width="${L * 0.72}" height="${12 * k}" fill="var(--cell)" stroke="var(--ink)" stroke-width="2"/>
      ${Array.from({ length: 9 }, (_, i) => `<line x1="${x0 + L * (0.34 + i * 0.075)}" y1="${70 - 6 * k}" x2="${x0 + L * (0.37 + i * 0.075)}" y2="${70 + 6 * k}" stroke="var(--ink-soft)" stroke-width="1"/>`).join('')}
      <path d="M${x0} 132 H${x0 + L}" stroke="var(--red)" stroke-width="2"/><path d="M${x0} 126 v12 M${x0 + L} 126 v12" stroke="var(--red)" stroke-width="2"/><text x="180" y="152" text-anchor="middle" class="w-t-r">${Math.round(30 * k)} mm sur le dessin</text>`;
  };
  const w = frame(el, `<div class="w-chips"><button type="button" data-k="0.5">1 : 2</button><button type="button" data-k="1" class="on">1 : 1</button><button type="button" data-k="2">2 : 1</button></div><svg class="w-svg" viewBox="0 0 360 165"></svg><p class="w-cap"></p>`);
  const svg = $('svg', w), cap = $('.w-cap', w);
  const CAP = { 0.5: '<b>1 : 2 → réduction.</b> Le dessin est 2 fois plus <b>petit</b> que l\'objet (étau de bricolage, étau de serrage).', 1: '<b>1 : 1 → vraie grandeur.</b> La vis mesure vraiment 30 mm (dispositif de serrage).', 2: '<b>2 : 1 → agrandissement.</b> Le dessin est 2 fois plus <b>grand</b> que l\'objet : utile pour les petites pièces (mini-étau).' };
  const show = (k) => { svg.innerHTML = draw(k) + `<text x="10" y="20" class="w-mono">objet réel : 30 mm</text>`; cap.innerHTML = CAP[k] + ' Le <b>1er nombre</b>, c\'est le dessin.'; };
  w.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (!b) return; $$('button[data-k]', w).forEach((x) => x.classList.toggle('on', x === b)); show(+b.dataset.k); });
  show(1);
  return () => {};
}

/* moyens de manœuvre : cartes à retourner */
function manoeuvre(el) {
  const head = {
    fendue: '<circle cx="40" cy="40" r="26" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2.5"/><rect x="16" y="36" width="48" height="8" rx="2" fill="var(--ink)"/>',
    cruci: '<circle cx="40" cy="40" r="26" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2.5"/><path d="M40 24 V56 M24 40 H56" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/>',
    H: '<polygon points="40,12 64,26 64,54 40,68 16,54 16,26" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2.5"/><circle cx="40" cy="40" r="14" fill="none" stroke="var(--ink-soft)" stroke-width="1.5"/>',
    HC: '<circle cx="40" cy="40" r="26" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2.5"/><polygon points="40,29 50,34 50,46 40,51 30,46 30,34" fill="var(--ink)"/>',
    molette: `<circle cx="40" cy="40" r="26" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2.5"/>${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283; return `<line x1="${40 + 22 * Math.cos(a)}" y1="${40 + 22 * Math.sin(a)}" x2="${40 + 26 * Math.cos(a)}" y2="${40 + 26 * Math.sin(a)}" stroke="var(--ink)" stroke-width="2"/>`; }).join('')}`
  };
  const tool = {
    fendue: '<rect x="14" y="34" width="34" height="12" rx="5" fill="var(--orange)"/><rect x="48" y="38" width="20" height="4" fill="var(--ink-soft)"/><rect x="66" y="37" width="4" height="6" fill="var(--ink)"/>',
    cruci: '<rect x="14" y="34" width="34" height="12" rx="5" fill="var(--purple)"/><rect x="48" y="38" width="20" height="4" fill="var(--ink-soft)"/><path d="M66 36 l4 4 l-4 4" fill="var(--ink)"/>',
    H: '<path d="M8 46 L50 34 L54 40 L12 52Z" fill="var(--ink-soft)"/><path d="M50 26 a14 14 0 1 1 0 26 l6 -7 h10 v-12 h-10z" fill="var(--ink-soft)"/>',
    HC: '<path d="M18 24 V58 H62" fill="none" stroke="var(--ink-soft)" stroke-width="8" stroke-linejoin="round"/>',
    molette: '<path d="M28 60 q-6 -18 4 -30 q6 -8 14 -4 q8 -6 14 2 q4 8 -2 14 q-2 14 -12 20z" fill="var(--skin)" stroke="var(--horn)" stroke-width="2"/>'
  };
  const C = [['fendue', 'Tête fendue', 'Tournevis'], ['cruci', 'Tête cruciforme', 'Tournevis cruciforme'], ['H', 'Tête hexagonale (H)', 'Clé plate, à pipe ou à œil'], ['HC', 'Six pans creux (HC)', 'Clé à six pans'], ['molette', 'Molette, levier', 'À la main']];
  const w = frame(el, `<div class="tw-cards">${C.map(([k, n, t]) => `<button type="button" class="tw-card" data-k="${k}"><span class="f"><svg viewBox="0 0 80 80">${head[k]}</svg><b>${n}</b><small>Avec quoi ?</small></span><span class="b"><svg viewBox="0 0 80 80">${tool[k]}</svg><b>${t}</b></span></button>`).join('')}</div><p class="w-cap">Regarde la <b>tête de la vis</b> (la désignation le dit : « vis à tête fendue », « vis HC »…). Touche une carte pour la retourner.</p>`);
  w.addEventListener('click', (e) => { const c = e.target.closest('.tw-card'); if (c) c.classList.toggle('flip'); });
  return () => {};
}

/* mouvements d'entrée et de sortie d'un étau */
function mouvements(el) {
  const w = frame(el, `<svg class="w-svg" viewBox="0 0 360 170">
    <rect x="20" y="120" width="300" height="20" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2"/>
    <rect x="20" y="50" width="40" height="70" fill="#BFE8C8" stroke="var(--ink)" stroke-width="2.5"/><text x="40" y="44" text-anchor="middle" class="w-t">mors fixe</text>
    <g class="tw-mors"><rect x="150" y="56" width="40" height="64" fill="#FFC9CF" stroke="var(--ink)" stroke-width="2.5"/><text x="170" y="48" text-anchor="middle" class="w-t-r">mors mobile</text></g>
    <rect x="60" y="88" width="270" height="10" fill="var(--paper-2)" stroke="var(--ink-soft)" stroke-width="1.5"/>
    ${Array.from({ length: 26 }, (_, i) => `<line x1="${64 + i * 10}" y1="88" x2="${69 + i * 10}" y2="98" stroke="var(--ink-soft)" stroke-width="1"/>`).join('')}
    <g class="tw-rot" style="transform-origin:334px 93px"><ellipse cx="334" cy="93" rx="9" ry="26" fill="var(--orange)" stroke="var(--ink)" stroke-width="2"/><line x1="334" y1="70" x2="334" y2="116" stroke="var(--ink)" stroke-width="1.5"/></g>
    <path d="M318 40 a18 10 0 1 1 30 0" fill="none" stroke="var(--orange-d)" stroke-width="3"/><path d="M346 34 l3 7 l-7 1" fill="none" stroke="var(--orange-d)" stroke-width="3"/>
    <text x="306" y="22" class="w-t" fill="var(--orange-d)">entrée : rotation</text>
    <path d="M140 158 H200" stroke="var(--red)" stroke-width="3" marker-end="url(#mva)"/><path d="M200 158 H140" stroke="var(--red)" stroke-width="3" marker-end="url(#mva)"/><text x="230" y="162" class="w-t-r">sortie : translation</text>
    <defs>${arrowDef('mva', 'var(--red)')}</defs></svg>
    <p class="w-cap"><b>Mouvement d'entrée</b> : celui qu'on donne (la <b>rotation</b> de la tête de la vis ou du levier). <b>Mouvement de sortie</b> : celui qu'on obtient (la <b>translation</b> du mors mobile).</p>`);
  return () => { void w; };
}

export const technoWidgets1 = { retro, frontiere, systeme, dcontrole, sorties, actigramme, formats, cartouche, nomenclature, echelle, manoeuvre, mouvements };
export { SYS, shuffle, uid, arrowDef, PIECES, isoSvg, layoutSvg, viewSvg, viewLines, VIEW_NAMES, frame, $, $$, stepper, T, reduced };
