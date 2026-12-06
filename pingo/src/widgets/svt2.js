/* Widgets SVT · Devoir de synthèse 1 : inflammation, phagocytose, souris de labo, courbe des anticorps,
   vaccination, vaccination vs sérothérapie, géologie */
import { frame, $, $$, stepper, T, reduced } from './index.js';

/* ---------- petits dessins réutilisables ---------- */
const bact = (x, y, a = 0, o = 1) => `<g opacity="${o}" transform="rotate(${a} ${x} ${y})"><rect x="${x - 9}" y="${y - 4.5}" width="18" height="9" rx="4.5" fill="#8FD16A" stroke="#3E8E2A" stroke-width="1.6"/></g>`;
const rbc = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.5" fill="var(--blood)"/><ellipse cx="${x}" cy="${y}" rx="3" ry="1.6" fill="rgba(0,0,0,.18)"/>`;
const wbc = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F4F1FF" stroke="#7A63D6" stroke-width="2"/><path d="M${x - 5} ${y - 2} q3 -5 6 0 q3 5 6 0" fill="none" stroke="#6D3FE0" stroke-width="3.2" stroke-linecap="round"/>`;
const Yab = (x, y, s = 1, c = 'var(--primary)', a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" stroke="${c}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M0 7 V0 M0 0 L-5 -6 M0 0 L5 -6"/></g>`;

/* ---------- réaction inflammatoire ---------- */
function inflammation(el) {
  const bacPos = [[178, 104], [196, 112], [170, 122], [188, 128], [206, 98], [160, 108], [214, 120], [180, 140], [150, 126], [204, 140], [166, 92], [226, 108]];
  const scene = (o) => {
    const bulge = o.swell ? 14 : 0, capH = o.dilate ? 22 : 13, cy = 186;
    let h = `<rect x="0" y="-30" width="360" height="280" fill="var(--paper-2)"/>`;
    h += `<path d="M0 46 Q180 ${46 - bulge * 2} 360 46 V250 H0Z" fill="var(--derm)"/>`;
    h += `<path d="M0 30 Q180 ${30 - bulge * 2} 360 30 V54 Q180 ${54 - bulge * 2} 0 54Z" fill="var(--skin)" stroke="var(--horn)" stroke-width="1.5"/>`;
    if (o.heat) h += [130, 180, 230].map((x) => `<path d="M${x} ${(x === 180 ? 26 : 22) - bulge * 2} q6 -8 0 -14 q-6 -8 0 -14" fill="none" stroke="var(--orange)" stroke-width="3" stroke-linecap="round"><animate attributeName="opacity" values="1;.25;1" dur="1.2s" repeatCount="indefinite"/></path>`).join('');
    // nerf
    h += `<path d="M10 236 C60 220 90 170 130 150 l12 -6 m-12 6 l8 8 m-8 -8 l-2 -12" fill="none" stroke="#E0A300" stroke-width="3" stroke-linecap="round"/>`;
    if (o.pain) h += `<path d="M132 120 l-10 16 h10 l-8 16" fill="none" stroke="var(--gold-d)" stroke-width="3.4" stroke-linejoin="round"><animate attributeName="opacity" values="1;0;1" dur=".6s" repeatCount="indefinite"/></path>` + T(84, 112, 'douleur', 'w-t-r');
    // capillaire
    h += `<rect x="-5" y="${cy - capH}" width="370" height="${capH * 2}" rx="${capH}" fill="${o.dilate ? 'rgba(207,63,85,.42)' : 'rgba(207,63,85,.22)'}" stroke="var(--blood)" stroke-width="2.5" stroke-dasharray="${o.diap ? '18 5' : ''}"/>`;
    const n = o.dilate ? 9 : 5;
    h += `<g>${Array.from({ length: n }, (_, i) => rbc(i * (380 / n) - 10, cy + (i % 2 ? -capH / 3 : capH / 3))).join('')}${reduced() ? '' : `<animateTransform attributeName="transform" type="translate" from="0 0" to="${380 / n} 0" dur="${o.dilate ? 1.6 : 1}s" repeatCount="indefinite"/>`}</g>`;
    if (o.swell) h += [[70, cy - capH - 14], [120, cy - capH - 26], [250, cy - capH - 18], [300, cy - capH - 30], [200, cy - capH - 22]].map(([x, y]) => `<path d="M${x} ${y} q5 8 0 11 q-5 -3 0 -11Z" fill="var(--sweat)"><animateTransform attributeName="transform" type="translate" values="0 10;0 -6;0 10" dur="2s" repeatCount="indefinite"/></path>`).join('');
    // épine + bactéries
    if (o.thorn) h += `<path d="M${172} ${-6 - bulge} L${194} ${-6 - bulge} L${186} ${112}Z" fill="#8A5A2B" stroke="#5E3A17" stroke-width="2"/>`;
    const nb = o.bact || 0;
    h += bacPos.slice(0, nb).map(([x, y], i) => bact(x, y, i * 37, o.eaten && i % 3 ? 0.25 : 1)).join('');
    if (o.diap) h += `<circle cx="150" cy="${cy}" r="10" fill="#F4F1FF" stroke="#7A63D6" stroke-width="2"/><ellipse cx="150" cy="${cy - capH - 4}" rx="6" ry="9" fill="#F4F1FF" stroke="#7A63D6" stroke-width="2"/>` + wbc(150, cy - capH - 22, 10) + `<path d="M150 ${cy - capH - 38} l-6 -8 m6 8 l6 -8" stroke="var(--ink-soft)" stroke-width="2" fill="none"/>` + T(70, cy - capH - 22, 'diapédèse', 'w-t-r');
    if (o.eaten) h += wbc(176, 116, 15) + wbc(208, 128, 14) + wbc(160, 138, 13) + bact(178, 116, 20, 0.5) + bact(208, 128, -30, 0.5);
    h += T(330, 44 - bulge * 0.2, 'peau', 'w-t') + T(320, cy + capH + 22, 'capillaire', 'w-t');
    if (o.dilate) h += T(250, cy + capH + 22, 'dilaté !', 'w-t-r');
    return h;
  };
  return stepper(el, '0 -30 360 280', [
    { svg: scene({}), cap: '<b>Peau saine.</b> La peau (barrière naturelle) protège le derme, où passent les <b>capillaires sanguins</b> et des terminaisons nerveuses.' },
    { svg: scene({ thorn: true, bact: 3 }), cap: '<b>1. Piqûre :</b> l\'épine franchit la barrière naturelle. Des <b>bactéries</b> pénètrent dans l\'organisme…' },
    { svg: scene({ thorn: true, bact: 12 }), cap: '<b>2. Infection :</b> les bactéries se <b>multiplient</b> dans les tissus.' },
    { svg: scene({ bact: 12, dilate: true }), cap: '<b>Rougeur :</b> les capillaires se <b>dilatent</b>, plus de sang arrive → la zone devient rouge. Et l\'afflux de sang apporte de la <b>chaleur</b>.' },
    { svg: scene({ bact: 12, dilate: true, swell: true }), cap: '<b>Gonflement (œdème) :</b> des <b>liquides sortent du sang</b> vers les tissus. La zone gonfle.' },
    { svg: scene({ bact: 12, dilate: true, swell: true, heat: true, pain: true }), cap: '<b>Chaleur</b> (afflux sanguin) et <b>douleur</b> (les récepteurs de la douleur sont stimulés). Les 4 signes sont là : <b>rougeur, gonflement, chaleur, douleur</b>.' },
    { svg: scene({ bact: 12, dilate: true, swell: true, diap: true }), cap: '<b>Diapédèse :</b> des globules blancs (leucocytes) se faufilent à travers la paroi du capillaire et sortent vers la zone infectée.' },
    { svg: scene({ bact: 12, dilate: true, swell: true, eaten: true }), cap: '<b>Phagocytose :</b> les globules blancs englobent et digèrent les bactéries. L\'infection est stoppée. 💪' }
  ]);
}

/* ---------- phagocytose détaillée ---------- */
function phago2(el) {
  const nuc = `<path d="M196 132 q10 -16 22 -4 q12 12 24 -2" fill="none" stroke="var(--nuc)" stroke-width="9" stroke-linecap="round"/>`;
  const cell = (extra = '') => `<path d="M140 70 C190 40 290 50 300 120 C310 190 220 210 170 190 C120 172 110 100 140 70Z" fill="var(--cell)" stroke="var(--ink-soft)" stroke-width="3"/>${extra}` + nuc;
  const B = (x, y, a, o = 1) => `<g opacity="${o}" transform="rotate(${a} ${x} ${y})"><rect x="${x - 20}" y="${y - 9}" width="40" height="18" rx="9" fill="#8FD16A" stroke="#3E8E2A" stroke-width="2.4"/></g>`;
  const lyso = (pts, glow) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${glow ? 'var(--orange)' : '#FFC98F'}" stroke="var(--orange-d)" stroke-width="1.6"/>`).join('');
  const L = (x1, y1, x2, y2) => `<line class="lb-line" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  return stepper(el, '0 0 360 240', [
    { svg: cell(lyso([[250, 90], [262, 160], [210, 170]])) + B(92, 112, 10) + T(80, 80, 'bactérie', 'w-t-r') + T(230, 228, 'phagocyte (globule blanc)') + T(320, 70, 'lysosomes', 'w-t-g') + L(312, 76, 258, 90), cap: '<b>1. Adhésion :</b> la bactérie se fixe sur la membrane du phagocyte.' },
    { svg: `<path d="M140 70 C190 40 290 50 300 120 C310 190 220 210 170 190 C150 183 136 170 128 158 C100 168 70 150 74 128 C80 140 108 150 126 140 C122 120 118 104 124 92 C104 86 82 92 76 106 C80 82 112 66 140 70Z" fill="var(--cell)" stroke="var(--ink-soft)" stroke-width="3"/>` + nuc + lyso([[250, 90], [262, 160], [210, 170]]) + B(118, 116, 10) + T(56, 60, 'pseudopodes', 'w-t-r') + L(66, 66, 90, 96), cap: '<b>2. Ingestion :</b> le phagocyte émet des <b>pseudopodes</b> qui entourent la bactérie.' },
    { svg: cell(lyso([[236, 92], [250, 150], [210, 172]])) + `<circle cx="172" cy="118" r="30" fill="var(--paper)" stroke="var(--red)" stroke-width="2.4"/>` + B(172, 118, 10) + T(110, 40, 'phagosome', 'w-t-r') + L(118, 46, 160, 92), cap: 'La bactérie est enfermée dans une vésicule : le <b>phagosome</b>.' },
    { svg: cell(lyso([[196, 92], [204, 140], [174, 150]], true)) + `<circle cx="172" cy="118" r="30" fill="#FFE2C2" stroke="var(--orange-d)" stroke-width="2.4"/>` + B(172, 118, 10, 0.45) + [[160, 106], [184, 128], [166, 132], [186, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="var(--orange-d)"/>`).join('') + T(290, 36, 'enzymes', 'w-t-r') + L(282, 42, 200, 104), cap: '<b>3. Digestion :</b> les <b>lysosomes</b> fusionnent avec le phagosome et y déversent leurs <b>enzymes</b> : la bactérie est détruite.' },
    { svg: cell() + `<path d="M298 128 q14 -4 20 6" fill="none" stroke="var(--ink-soft)" stroke-width="3"/>` + [[318, 110], [330, 128], [322, 146], [338, 150], [334, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#3E8E2A" opacity=".7"/>`).join('') + T(320, 84, 'déchets', 'w-t-r'), cap: '<b>4. Rejet des déchets</b> non digérés à l\'extérieur : c\'est l\'<b>exocytose</b>.' },
    { svg: `<rect width="360" height="240" fill="rgba(229,57,75,.08)"/>` + wbc(120, 120, 26) + Array.from({ length: 22 }, (_, i) => B(40 + (i * 53) % 290, 30 + ((i * 37) % 190), i * 31)).join('') + T(180, 230, 'les bactéries vont trop vite !', 'w-t-r'), cap: '<b>Attention :</b> si les bactéries se multiplient <b>très rapidement</b>, elles résistent à la phagocytose et envahissent tout l\'organisme : c\'est la <b>septicémie</b> (infection généralisée).' }
  ]);
}

/* ---------- labo des souris ---------- */
const LIQ = { tox: ['#E5394B', 'toxine tétanique'], ana: ['#1FBF75', 'anatoxine tétanique'], dip: ['#8B5CF6', 'toxine diphtérique'], ser: ['#F2C230', 'sérum'] };
function mouseSvg(x, y, st, name) {
  const dead = st === 'dead', ok = st === 'alive';
  const eye = dead ? `<path d="M${x + 28} ${y - 11} l5 5 m0 -5 l-5 5" stroke="#13214A" stroke-width="2"/>` : `<circle cx="${x + 31}" cy="${y - 8}" r="2.4" fill="#13214A"/>`;
  const g = `<path d="M${x - 28} ${y + 4} C${x - 50} ${y + 10} ${x - 50} ${y - 16} ${x - 66} ${y - 6}" fill="none" stroke="#E8A5B5" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="${x}" cy="${y}" rx="30" ry="18" fill="${dead ? '#A9AFBD' : '#D5DAE6'}" stroke="#5B6890" stroke-width="2"/>
    <circle cx="${x + 24}" cy="${y - 8}" r="13" fill="${dead ? '#A9AFBD' : '#D5DAE6'}" stroke="#5B6890" stroke-width="2"/>
    <circle cx="${x + 20}" cy="${y - 21}" r="7.5" fill="#F3C1CE" stroke="#5B6890" stroke-width="2"/>${eye}
    <circle cx="${x + 38}" cy="${y - 5}" r="2.8" fill="#E8789A"/>
    <path d="M${x - 14} ${y + 16} v6 M${x + 12} ${y + 16} v6" stroke="#5B6890" stroke-width="3" stroke-linecap="round"/>`;
  return `<g class="ms ${st || ''}">${dead ? `<g transform="rotate(180 ${x} ${y - 8})">${g}</g>` : g}
    ${ok ? `<text x="${x + 40}" y="${y - 26}" class="ms-heart">♥</text>` : ''}
    <text x="${x}" y="${y + 48}" text-anchor="middle" class="w-t">${name}${dead ? ' · morte' : ok ? ' · survit' : ''}</text></g>`;
}
const syr = (liq) => `<g class="syr"><rect x="-6" y="-46" width="12" height="36" rx="3" fill="var(--surface)" stroke="var(--ink-soft)" stroke-width="2"/><rect class="syr-liq" x="-4" y="-34" width="8" height="22" fill="${LIQ[liq][0]}"/><rect x="-9" y="-52" width="18" height="5" rx="2" fill="var(--ink-soft)"/><line x1="0" y1="-10" x2="0" y2="4" stroke="var(--ink-soft)" stroke-width="2"/></g>`;

const EXPS = {
  1: [
    { title: 'Souris A', mice: ['A'], steps: [{ btn: 'Injecter la toxine tétanique', liq: 'tox', to: 0, end: 'dead', cap: 'La souris A, non immunisée, <b>meurt</b> du tétanos.' }] },
    { title: 'Souris B', mice: ['B'], steps: [{ btn: 'Injecter l\'anatoxine tétanique', liq: 'ana', to: 0, cap: 'Rien ne se passe : l\'anatoxine a perdu son pouvoir pathogène.' }, { btn: 'Attendre 3 semaines', wait: true, cap: '3 semaines plus tard…' }, { btn: 'Injecter la toxine tétanique', liq: 'tox', to: 0, end: 'alive', cap: 'La souris B <b>survit</b> : elle a <b>acquis</b> une immunité contre la toxine tétanique.' }] }
  ],
  2: [
    { title: 'Souris C', mice: ['C'], steps: [{ btn: 'Injecter l\'anatoxine tétanique', liq: 'ana', to: 0, cap: 'La souris C s\'immunise contre le tétanos…' }, { btn: 'Attendre 3 semaines', wait: true, cap: '3 semaines plus tard…' }, { btn: 'Injecter la toxine diphtérique', liq: 'dip', to: 0, end: 'dead', cap: 'La souris C <b>meurt</b> : son immunité antitétanique ne la protège pas contre la diphtérie. L\'immunité est <b>spécifique</b>.' }] }
  ],
  3: [
    { title: 'Expérience : D → E', mice: ['D', 'E'], steps: [{ btn: 'Injecter l\'anatoxine tétanique à D', liq: 'ana', to: 0, cap: 'D est immunisée contre le tétanos.' }, { btn: 'Attendre 3 semaines', wait: true, cap: '3 semaines plus tard…' }, { btn: 'Prélever le sérum de D et l\'injecter à E', liq: 'ser', to: 1, from: 0, cap: 'E reçoit le sérum de D (avec ses anticorps).' }, { btn: 'Injecter la toxine tétanique à E', liq: 'tox', to: 1, end: 'alive', cap: 'E <b>survit</b> : l\'immunité est <b>transférable par le sérum</b>.' }] },
    { title: 'Témoin : T → F', mice: ['T', 'F'], steps: [{ btn: 'Prélever le sérum de T (non immunisée) et l\'injecter à F', liq: 'ser', to: 1, from: 0, cap: 'F reçoit le sérum d\'une souris non immunisée.' }, { btn: 'Injecter la toxine tétanique à F', liq: 'tox', to: 1, end: 'dead', cap: 'F <b>meurt</b> : le sérum de T ne contient pas d\'anticorps antitétaniques.' }] }
  ]
};
function souris(el, opts = {}) {
  const lanes = EXPS[opts.exp || 1];
  const w = frame(el, `<div class="ms-legend">${Object.values(LIQ).map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>` + lanes.map((l, k) => `<div class="ms-lane" data-k="${k}"><b class="ms-title">${l.title}</b><svg class="w-svg" viewBox="0 -6 320 132"></svg><p class="w-cap"></p><div class="w-row"><button type="button" class="w-btn primary ms-go"></button><button type="button" class="w-btn ms-re" aria-label="Recommencer">↺</button></div></div>`).join(''));
  const timers = [];
  lanes.forEach((lane, k) => {
    const box = $$('.ms-lane', w)[k], svg = $('svg', box), cap = $('.w-cap', box), go = $('.ms-go', box), re = $('.ms-re', box);
    const xs = lane.mice.length === 1 ? [150] : [80, 230];
    let i = 0, st = lane.mice.map(() => ''), busy = false;
    const draw = (extra = '') => {
      svg.innerHTML = (lane.mice.length > 1 ? `<path d="M118 60 H190" stroke="var(--line)" stroke-width="3" stroke-dasharray="6 6"/><path d="M186 54 l8 6 -8 6" fill="none" stroke="var(--line)" stroke-width="3"/>` : '') + lane.mice.map((m, j) => mouseSvg(xs[j], 72, st[j], 'Souris ' + m)).join('') + extra;
      const s = lane.steps[i];
      go.textContent = s ? s.btn : 'Expérience terminée ✓'; go.disabled = !s || busy;
    };
    const reset = () => { i = 0; st = lane.mice.map(() => ''); busy = false; cap.innerHTML = 'Appuie sur le bouton pour faire l\'expérience.'; draw(); };
    go.addEventListener('click', () => {
      const s = lane.steps[i]; if (!s || busy) return;
      busy = true;
      if (s.wait) {
        draw(`<g class="ms-clock"><circle cx="290" cy="30" r="20" fill="var(--surface)" stroke="var(--ink-soft)" stroke-width="2.5"/><line x1="290" y1="30" x2="290" y2="16" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" class="ms-hand"/><text x="290" y="66" text-anchor="middle" class="w-t">3 sem.</text></g>`);
      } else {
        let extra = '';
        if (s.from !== undefined) extra += `<g class="ms-tube" style="--dx:${xs[s.to] - xs[s.from]}px"><g transform="translate(${xs[s.from] - 6} 4)"><rect width="12" height="34" rx="6" fill="var(--surface)" stroke="var(--ink-soft)" stroke-width="2"/><rect x="2" y="14" width="8" height="18" rx="4" fill="#F2C230"/></g></g>`;
        extra += `<g class="ms-syr" style="transform:translate(${xs[s.to] + 4}px, 58px)">${syr(s.liq)}</g>`;
        draw(extra);
      }
      cap.innerHTML = '…';
      timers.push(setTimeout(() => {
        if (s.end) st[s.to] = s.end;
        i++; busy = false; cap.innerHTML = s.cap; draw();
      }, reduced() ? 200 : 1300));
    });
    re.addEventListener('click', reset);
    reset();
  });
  return () => timers.forEach(clearTimeout);
}

/* ---------- courbe des anticorps (graphique du livre p. 126) ---------- */
const TET = [[0, 1], [1, 1.1], [1.4, 2.5], [1.7, 6], [2, 10], [2.4, 7.5], [3, 4.5], [4, 3.2], [4.8, 3], [5.1, 8], [5.4, 60], [5.8, 400], [6.3, 900], [6.7, 1000], [7.5, 800], [8.5, 550], [10, 320]];
const DIP = [[0, 1], [5.3, 1], [5.6, 1.8], [6, 5], [6.4, 10], [6.8, 7.5], [7.5, 3.8], [8.5, 2], [10, 1.4]];
const at = (pts, t) => { for (let k = 1; k < pts.length; k++) if (t <= pts[k][0]) { const [t0, a] = pts[k - 1], [t1, b] = pts[k], f = (t - t0) / (t1 - t0 || 1); return 10 ** (Math.log10(a) + (Math.log10(b) - Math.log10(a)) * f); } return pts[pts.length - 1][1]; };
function courbeAc(el) {
  const X = (t) => 46 + t * 29, Y = (v) => 196 - Math.log10(Math.max(1, v)) * 46;
  const path = (pts, upto) => { let d = ''; for (let t = 0; t <= upto + 1e-6; t += 0.05) d += (d ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(at(pts, t)).toFixed(1); return d; };
  const w = frame(el, `<svg class="w-svg ac-g" viewBox="0 0 340 250"></svg>
    <p class="w-cap"></p>
    <div class="w-row"><button type="button" class="w-btn primary ac-play">▶ Lancer le temps</button><input type="range" class="ac-r" min="0" max="10" step="0.05" value="0" aria-label="Temps en semaines"/></div>
    <div class="ac-leg"><span><i style="background:var(--primary)"></i>anticorps antitétaniques</span><span><i style="background:var(--red)"></i>anticorps antidiphtériques</span></div>`);
  const g = $('.ac-g', w), cap = $('.w-cap', w), r = $('.ac-r', w), play = $('.ac-play', w);
  let t = 0, raf = 0;
  const axes = `<line x1="46" y1="196" x2="336" y2="196" stroke="var(--ink-soft)" stroke-width="2"/><line x1="46" y1="196" x2="46" y2="40" stroke="var(--ink-soft)" stroke-width="2"/>`
    + [1, 10, 100, 1000].map((v) => `<line x1="42" y1="${Y(v)}" x2="336" y2="${Y(v)}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="38" y="${Y(v) + 4}" text-anchor="end" class="w-mono">${v}</text>`).join('')
    + Array.from({ length: 11 }, (_, k) => `<text x="${X(k)}" y="212" text-anchor="middle" class="w-mono">${k}</text>`).join('')
    + `<text x="190" y="246" text-anchor="middle" class="w-mono">temps en semaines</text><text x="10" y="30" class="w-mono">taux d'anticorps (UI)</text>`
    + `<path d="M${X(0)} 238 v-18" stroke="var(--green)" stroke-width="3"/><path d="M${X(0) - 5} 225 l5 -7 5 7" fill="var(--green)"/><text x="${X(0) + 4}" y="236" class="ac-inj">1re inj.</text>`
    + `<path d="M${X(4.8)} 238 v-18" stroke="var(--green)" stroke-width="3"/><path d="M${X(4.8) - 5} 225 l5 -7 5 7" fill="var(--green)"/><text x="${X(4.8) + 5}" y="236" class="ac-inj">2e inj.</text>`;
  function draw() {
    let h = axes;
    h += `<path d="${path(TET, 10)}" fill="none" stroke="var(--primary)" stroke-width="2" opacity=".15"/>`;
    h += `<path d="${path(TET, t)}" fill="none" stroke="var(--primary)" stroke-width="3.5" stroke-linejoin="round"/>`;
    if (t > 4.8) h += `<path d="${path(DIP, t)}" fill="none" stroke="var(--red)" stroke-width="3.5" stroke-linejoin="round"/>`;
    if (t > 2) h += `<text x="${X(2)}" y="${Y(10) - 10}" text-anchor="middle" class="w-t-g">RI primaire</text>`;
    if (t > 6.3) h += `<text x="${X(7.6)}" y="${Y(1000) - 8}" text-anchor="middle" class="w-t-g">RI secondaire</text>` + `<text x="${X(7.9)}" y="${Y(10) - 6}" text-anchor="middle" class="ac-dip">primaire (diphtérie)</text>`;
    const vt = at(TET, t), vd = at(DIP, t);
    h += `<line x1="${X(t)}" y1="40" x2="${X(t)}" y2="196" stroke="var(--orange)" stroke-width="2"/><circle cx="${X(t)}" cy="${Y(vt)}" r="6" fill="var(--primary)" stroke="var(--surface)" stroke-width="2"/>`;
    if (t > 4.8) h += `<circle cx="${X(t)}" cy="${Y(vd)}" r="6" fill="var(--red)" stroke="var(--surface)" stroke-width="2"/>`;
    // la souris se remplit d'anticorps
    const nt = Math.round(Math.log10(vt) * 7), nd = Math.round(Math.log10(vd) * 7);
    const spots = [[38, 62], [52, 52], [66, 60], [46, 76], [60, 72], [74, 74], [34, 48], [80, 58], [56, 86], [42, 90], [70, 88], [86, 70], [30, 70], [64, 44], [48, 40], [78, 46], [88, 84], [26, 58], [58, 30], [40, 30], [74, 32]];
    h += `<g transform="translate(70 30) scale(.62)"><path d="M18 80 C4 84 4 100 -6 96" fill="none" stroke="#E8A5B5" stroke-width="3"/><ellipse cx="56" cy="66" rx="42" ry="34" fill="#D5DAE6" stroke="#5B6890" stroke-width="2"/><circle cx="96" cy="44" r="16" fill="#D5DAE6" stroke="#5B6890" stroke-width="2"/><circle cx="90" cy="27" r="9" fill="#F3C1CE" stroke="#5B6890" stroke-width="2"/><circle cx="102" cy="42" r="2.6" fill="#13214A"/>`
      + spots.slice(0, nt).map(([x, y], k) => Yab(x, y, 1, 'var(--primary)', k * 47)).join('') + spots.slice(0, nd).map(([x, y], k) => Yab(x + 6, y + 5, 1, 'var(--red)', k * 71)).join('') + '</g>';
    g.innerHTML = h;
    const fm = (v) => (v < 1.5 ? '≈ 0' : '≈ ' + (v >= 100 ? Math.round(v / 10) * 10 : Math.round(v)));
    const wk = t.toFixed(1).replace('.', ',');
    let msg = `<b>Semaine ${wk}</b> · antitétaniques <b style="color:var(--primary)">${fm(vt)} UI</b>${t > 4.8 ? ` · antidiphtériques <b style="color:var(--red)">${fm(vd)} UI</b>` : ''}<br>`;
    if (t < 1) msg += '1re injection d\'<b>anatoxine tétanique</b>. Au début, pas encore d\'anticorps : il faut environ <b>une semaine</b>.';
    else if (t < 2.6) msg += '<b>Réponse primaire</b> : les anticorps apparaissent lentement et le maximum est faible (≈ <b>10 UI</b> vers la 2e semaine).';
    else if (t < 4.8) msg += 'Le taux diminue… mais l\'organisme garde une <b>mémoire immunitaire</b>.';
    else if (t < 6.3) msg += '2e injection : anatoxine <b>tétanique</b> (2e contact) + anatoxine <b>diphtérique</b> (1er contact). Regarde la vitesse de la courbe bleue !';
    else msg += 'Antitétaniques : <b>réponse secondaire</b>, plus <b>rapide</b>, plus <b>forte</b> (≈ <b>1000 UI</b>) et plus <b>durable</b>. Antidiphtériques : simple <b>réponse primaire</b> (1er contact).';
    cap.innerHTML = msg;
  }
  const set = (v) => { t = Math.max(0, Math.min(10, v)); r.value = t; draw(); };
  r.addEventListener('input', () => { cancelAnimationFrame(raf); play.textContent = '▶ Lancer le temps'; set(+r.value); });
  play.addEventListener('click', () => {
    if (raf) { cancelAnimationFrame(raf); raf = 0; play.textContent = '▶ Reprendre'; return; }
    if (t >= 10) set(0);
    play.textContent = '❚❚ Pause';
    let last = performance.now();
    const loop = (now) => { set(t + (now - last) / 1000 * 0.9); last = now; if (t < 10) raf = requestAnimationFrame(loop); else { raf = 0; play.textContent = '↺ Revoir'; } };
    raf = requestAnimationFrame(loop);
  });
  set(0);
  return () => cancelAnimationFrame(raf);
}

/* ---------- la vaccination ---------- */
function vaccin(el) {
  const kid = (x, y, mood) => `<circle cx="${x}" cy="${y}" r="22" fill="var(--skin)" stroke="var(--horn)" stroke-width="2"/><path d="M${x - 22} ${y - 6} q22 -30 44 0 q-8 -14 -22 -14 q-14 0 -22 14Z" fill="#4A2C1A"/><circle cx="${x - 8}" cy="${y}" r="2.6" fill="#13214A"/><circle cx="${x + 8}" cy="${y}" r="2.6" fill="#13214A"/>${mood === 'sad' ? `<path d="M${x - 7} ${y + 12} q7 -6 14 0" fill="none" stroke="#13214A" stroke-width="2.4"/>` : `<path d="M${x - 8} ${y + 9} q8 8 16 0" fill="none" stroke="#13214A" stroke-width="2.4"/>`}<rect x="${x - 24}" y="${y + 24}" width="48" height="46" rx="16" fill="var(--primary)"/>`;
  const germ = (x, y, s = 1, weak) => `<g transform="translate(${x} ${y}) scale(${s})">${Array.from({ length: 8 }, (_, k) => { const a = k / 8 * 6.283; return `<line x1="${Math.cos(a) * 12}" y1="${Math.sin(a) * 12}" x2="${Math.cos(a) * 19}" y2="${Math.sin(a) * 19}" stroke="${weak ? '#9AA2B8' : 'var(--red)'}" stroke-width="3" stroke-linecap="round"/>`; }).join('')}<circle r="13" fill="${weak ? '#C9CED9' : '#FF8A95'}" stroke="${weak ? '#9AA2B8' : 'var(--red)'}" stroke-width="2.4"/>${weak ? '<text x="9" y="-14" class="w-t" style="font-size:11px">z z</text>' : '<path d="M-6 -3 l4 2 M6 -3 l-4 2 M-5 6 q5 -4 10 0" stroke="#13214A" stroke-width="2" fill="none"/>'}</g>`;
  const shield = (x, y) => `<path d="M${x} ${y - 26} l22 8 v14 c0 16 -10 26 -22 32 c-12 -6 -22 -16 -22 -32 v-14Z" fill="var(--ok-tint)" stroke="var(--ok)" stroke-width="3"/><path d="M${x - 9} ${y} l6 6 12 -13" fill="none" stroke="var(--ok)" stroke-width="3.4" stroke-linecap="round"/>`;
  return stepper(el, '0 0 360 200', [
    { svg: kid(240, 70) + germ(90, 70, 1.3, true) + `<path d="M130 74 H200" stroke="var(--green)" stroke-width="3" stroke-dasharray="6 5"/>` + T(90, 130, 'vaccin : germe atténué', 'w-t-g') + T(240, 170, 'personne saine'), cap: '<b>1.</b> On injecte le <b>vaccin</b> à une personne <b>saine</b> : un germe ou une toxine <b>atténué(e)</b>. Il a perdu son pouvoir pathogène mais garde son <b>pouvoir immunogène</b>.' },
    { svg: kid(240, 70) + germ(250, 120, 0.6, true) + [[200, 40], [290, 52], [280, 112], [206, 110], [222, 140], [262, 150]].map(([x, y], k) => Yab(x, y, 1.3, 'var(--primary)', k * 50)).join('') + T(90, 90, 'RI primaire', 'w-t-r') + T(90, 112, '(artificielle)'), cap: '<b>2.</b> L\'organisme fait une <b>réponse immunitaire primaire</b> (artificielle) : il fabrique lui-même des anticorps et garde une <b>mémoire immunitaire</b>.' },
    { svg: kid(240, 70) + germ(80, 60) + germ(120, 110) + germ(60, 140) + `<path d="M150 90 H200" stroke="var(--red)" stroke-width="3"/><path d="M194 84 l8 6 -8 6" fill="none" stroke="var(--red)" stroke-width="3"/>` + T(100, 190, 'le vrai microbe arrive', 'w-t-r'), cap: '<b>3.</b> Des mois ou des années plus tard, le <b>vrai</b> agent pathogène entre dans l\'organisme pour la 1re fois…' },
    { svg: kid(240, 70) + shield(100, 90) + Array.from({ length: 16 }, (_, k) => Yab(190 + (k * 37) % 110, 30 + ((k * 23) % 130), 1.2, 'var(--primary)', k * 40)).join('') + germ(170, 140, 0.6, true) + T(100, 150, 'RI secondaire', 'w-t-g') + T(240, 196, 'pas malade !', 'w-t-g'), cap: '<b>4.</b> C\'est une <b>réponse secondaire</b> qui se déclenche : plus <b>rapide</b>, plus <b>intense</b> et plus <b>durable</b>. Le microbe est neutralisé avant de rendre malade. La vaccination est <b>préventive</b>.' }
  ]);
}

/* ---------- vaccination ou sérothérapie ---------- */
function vaxSero(el) {
  const rows = [
    ['But', 'Préventive (protéger avant)', 'Curative (soigner, en urgence)'],
    ['Qui la reçoit ?', 'Personnes saines', 'Personnes malades ou exposées (morsure, piqûre…)'],
    ['On injecte…', 'un antigène atténué (germe ou toxine)', 'un sérum contenant des anticorps'],
    ['Les anticorps', 'élaborés par l\'organisme vacciné', 'élaborés par un autre organisme, puis injectés'],
    ['Immunité', 'Active', 'Passive'],
    ['Action', 'Tardive', 'Immédiate'],
    ['Durée', 'Longue (mémoire)', 'Courte (quelques semaines)']
  ];
  const w = frame(el, `<div class="vs-head"><span class="vs-v">💉 Vaccination</span><span class="vs-s">🐴 Sérothérapie</span></div><div class="vs-rows">${rows.map(([k, a, b], i) => `<button type="button" class="vs-row" data-i="${i}"><small>${k}</small><span class="vs-c vs-v"><b>?</b><em>${a}</em></span><span class="vs-c vs-s"><b>?</b><em>${b}</em></span></button>`).join('')}</div><div class="w-row"><button type="button" class="w-btn primary vs-all">Tout révéler</button><button type="button" class="w-btn vs-hide">Tout cacher</button><span class="w-stat"><b class="vs-n">0</b>/${rows.length}</span></div>`);
  const upd = () => { $('.vs-n', w).textContent = $$('.vs-row.on', w).length; };
  w.addEventListener('click', (e) => {
    const r = e.target.closest('.vs-row'); if (r) { r.classList.toggle('on'); upd(); }
    if (e.target.closest('.vs-all')) { $$('.vs-row', w).forEach((x) => x.classList.add('on')); upd(); }
    if (e.target.closest('.vs-hide')) { $$('.vs-row', w).forEach((x) => x.classList.remove('on')); upd(); }
  });
  return () => {};
}

/* ---------- les spécialités de la géologie ---------- */
function geologie(el) {
  const cards = [
    ['Stratigraphie', 'Étudie la <b>disposition des couches de roches</b> (les strates), leur épaisseur et leur âge.', `<rect x="6" y="14" width="68" height="14" fill="#E9C98F"/><rect x="6" y="28" width="68" height="10" fill="#B98A5A"/><rect x="6" y="38" width="68" height="16" fill="#D9B36F"/><rect x="6" y="54" width="68" height="10" fill="#8F6A45"/><rect x="6" y="64" width="68" height="10" fill="#C7A06C"/>`],
    ['Tectonique', 'Étudie les <b>déformations</b> des couches de roches : les <b>plis</b> et les <b>failles</b>.', `<path d="M4 50 Q24 14 40 40 T76 34 V46 Q60 52 40 52 T4 62Z" fill="#D9B36F"/><path d="M4 62 Q24 26 40 52 T76 46 V58 Q60 64 40 64 T4 74Z" fill="#8F6A45"/><path d="M52 6 L32 76" stroke="var(--red)" stroke-width="3" stroke-dasharray="5 3"/>`],
    ['Pétrographie', 'Décrit la <b>composition des roches en minéraux</b>. Une roche = un assemblage de minéraux.', `<path d="M10 58 L18 24 L46 12 L70 30 L68 62 L36 72Z" fill="#B9B4AA" stroke="#77736B" stroke-width="2"/><path d="M24 34 l8 -4 4 8 -8 4Z" fill="#F6F1E7"/><path d="M44 44 l10 -2 2 9 -10 2Z" fill="#3D3B38"/><path d="M30 52 l6 -6 6 6 -6 6Z" fill="#E7A9B7"/><circle cx="58" cy="26" r="13" fill="rgba(255,255,255,.35)" stroke="var(--ink-soft)" stroke-width="3"/><line x1="67" y1="35" x2="76" y2="44" stroke="var(--ink-soft)" stroke-width="4"/>`],
    ['Paléontologie', 'Étudie les <b>fossiles</b> : restes d\'êtres vivants conservés dans les roches (coquilles, dents de requin…).', `<rect x="4" y="10" width="72" height="62" rx="8" fill="#D8CBB3"/><path d="M40 42 m-22 0 a22 22 0 1 1 22 22 a17 17 0 1 1 -17 -17 a12 12 0 1 1 12 12 a7 7 0 1 1 -7 -7" fill="none" stroke="#7E5A36" stroke-width="3"/>`]
  ];
  const w = frame(el, `<div class="w-groups geo">${cards.map(([t, , svg], i) => `<button type="button" class="w-group" data-i="${i}" style="animation-delay:${i * 0.1}s"><svg viewBox="0 0 80 80">${svg}</svg><b>${t}</b></button>`).join('')}</div><p class="w-cap">Touche une spécialité.</p>`);
  const cap = $('.w-cap', w);
  w.addEventListener('click', (e) => { const c = e.target.closest('.w-group'); if (!c) return; $$('.w-group', w).forEach((x) => x.classList.toggle('on', x === c)); const [t, d] = cards[+c.dataset.i]; cap.innerHTML = `<b>${t}</b> : ${d}`; });
  return () => {};
}

export const svt2Widgets = { inflammation, phago2, souris, courbeAc, vaccin, vaxSero, geologie };
