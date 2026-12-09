/* Widgets de Français · DS1 (1re année) — vanilla JS. Chaque widget : (el, opts) => destroy() */
import { frame, $, $$, reduced } from './index.js';

const tabs = (list, on = 0, attr = 'k') => `<div class="w-chips">${list.map(([k, txt], i) => `<button type="button" data-${attr}="${k}" class="${i === on ? 'on' : ''}">${txt}</button>`).join('')}</div>`;
const setOn = (w, attr, k) => $$(`[data-${attr}]`, w).forEach((b) => b.classList.toggle('on', b.dataset[attr] === k));

/* ---------- les 4 expansions du nom : on construit le GN ---------- */
const EXP = [
  { det: 'Le', nom: 'train', reste: 'arrive en gare.', parts: { ep: 'petit', cdn: 'de banlieue', rel: 'que je prends chaque matin', app: 'toujours bondé' } },
  { det: 'La', nom: 'machine', reste: 'tourne encore.', parts: { ep: 'vieille', cdn: 'à coudre', rel: 'qui appartenait à ma grand-mère', app: 'un vrai trésor' } }
];
const EXPK = {
  ep: ['Épithète', 'Adjectif collé au nom, sans virgule.'],
  cdn: ['Complément du nom', 'Préposition (à, de, pour…) + nom ou infinitif.'],
  rel: ['Relative', 'Introduite par un pronom relatif (qui, que, dont, où…).'],
  app: ['Apposition', 'Détachée du nom par des virgules.']
};
function expansions(el) {
  const w = frame(el, `<div class="w-chips f2-exp-k">${Object.entries(EXPK).map(([k, [n]]) => `<button type="button" data-x="${k}" class="f2-${k}">+ ${n}</button>`).join('')}</div>
    <div class="f2-gn" aria-live="polite"></div><p class="f2-exp-info"></p>
    <div class="w-row"><button type="button" class="w-btn" data-a="next">Autre exemple</button><span class="f2-count"></span></div>`);
  let ex = 0, on = new Set(), last = null;
  const tok = (k, t) => `<span class="f2-tok f2-${k}${k === last ? ' new' : ''}"><span>${t}</span><small>${EXPK[k][0]}</small></span>`;
  function render() {
    const e = EXP[ex];
    let h = `<span class="f2-plain">${e.det}</span>`;
    if (on.has('ep')) h += tok('ep', e.parts.ep);
    h += `<span class="f2-tok f2-nom"><span>${e.nom}</span><small>NOM</small></span>`;
    if (on.has('cdn')) h += tok('cdn', e.parts.cdn);
    if (on.has('rel')) h += tok('rel', e.parts.rel);
    if (on.has('app')) h += `<span class="f2-comma">,</span>${tok('app', e.parts.app)}<span class="f2-comma">,</span>`;
    h += `<span class="f2-plain">${e.reste}</span>`;
    $('.f2-gn', w).innerHTML = h;
    $('.f2-exp-info', w).innerHTML = last ? `<b>${EXPK[last][0]}</b> : ${EXPK[last][1]}` : 'Touche une expansion pour l\'ajouter au nom.';
    $('.f2-count', w).textContent = `${on.size} expansion${on.size > 1 ? 's' : ''} sur 4`;
    $$('[data-x]', w).forEach((b) => b.classList.toggle('on', on.has(b.dataset.x)));
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.x) { const k = b.dataset.x; if (on.has(k)) { on.delete(k); last = null; } else { on.add(k); last = k; } }
    if (b.dataset.a === 'next') { ex = (ex + 1) % EXP.length; on = new Set(); last = null; }
    render();
  });
  render();
  return () => {};
}

/* ---------- l'apposition : 6 natures ---------- */
const APP = [
  ['gn', 'Groupe nominal', 'La mère', 'une femme anxieuse', 'cherche ses enfants sur le quai.'],
  ['pro', 'Pronom', 'La dame', 'elle', 'observe les passagers.'],
  ['adj', 'Adjectif', null, 'Inquiète', 'la mère cherche ses enfants.'],
  ['ppr', 'Participe présent', 'La mère', 'ne les voyant plus', 's\'affole.'],
  ['ppa', 'Participe passé', 'La mère', 'effrayée', 'appelle ses enfants.'],
  ['rel', 'Relative', 'La mère', 'qui a raté le train', 'attend le suivant.']
];
function apposition(el) {
  const w = frame(el, `${tabs(APP.map(([k, n]) => [k, n]))}<p class="f2-appbox"></p><p class="f2-exp-info"></p>`);
  function show(k) {
    setOn(w, 'k', k);
    const [, n, a, ap, b] = APP.find((x) => x[0] === k);
    $('.f2-appbox', w).innerHTML = a
      ? `${a}<span class="f2-comma big">,</span><span class="f2-tok f2-app"><span>${ap}</span><small>${n}</small></span><span class="f2-comma big">,</span> ${b}`
      : `<span class="f2-tok f2-app"><span>${ap}</span><small>${n}</small></span><span class="f2-comma big">,</span> ${b}`;
    $('.f2-exp-info', w).innerHTML = k === 'adj'
      ? 'Comparer : <b>la mère inquiète</b> (épithète, collée) ≠ <b>Inquiète, la mère…</b> (apposition, détachée).'
      : 'Les virgules <b>détachent</b> l\'apposition : on pourrait la supprimer, la phrase resterait correcte.';
  }
  w.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) show(b.dataset.k); });
  show('gn');
  return () => {};
}

/* ---------- la relative : fusionner deux phrases ---------- */
const REL = [
  { a: ['Le sentier', 'était trop étroit.'], b: ['J\'avais suivi ', 'ce sentier', '.'], ok: 'que', rel: 'que j\'avais suivi', fn: 'COD de « avais suivi »' },
  { a: ['L\'obscurité', 'rendait la piste de moins en moins visible.'], b: ['', 'L\'obscurité', ' augmentait.'], ok: 'qui', rel: 'qui augmentait', fn: 'sujet de « augmentait »' },
  { a: ['Il longeait le bord du fleuve', '.'], b: ['Le flot clapotait doucement ', 'au bord du fleuve', '.'], ok: 'où', rel: 'où le flot clapotait doucement', fn: 'complément de lieu' },
  { a: ['J\'aperçus une petite plage', '.'], b: ['Le sable fin ', 'de cette plage', ' s\'étendait à perte de vue.'], ok: 'dont', rel: 'dont le sable fin s\'étendait à perte de vue', fn: 'complément du nom « sable »' }
];
function relatif(el) {
  const w = frame(el, `<div class="f2-relbox"></div><div class="w-chips f2-pr">${['qui', 'que', 'dont', 'où'].map((p) => `<button type="button" data-p="${p}">${p}</button>`).join('')}</div>
    <p class="f2-exp-info"></p><div class="w-row"><button type="button" class="w-btn" data-a="next">Phrase suivante</button><span class="f2-count"></span></div>`);
  let i = 0, done = false;
  function render() {
    const r = REL[i]; done = false;
    $('.f2-relbox', w).innerHTML = `<p class="f2-s1"><b class="f2-ante">${r.a[0]}</b> ${r.a[1]}</p><p class="f2-s2">${r.b[0]}<b class="f2-rep">${r.b[1]}</b>${r.b[2]}</p>`;
    $('.f2-exp-info', w).innerHTML = 'Le nom en gras est <b>répété</b>. Quel pronom relatif le remplace ?';
    $('.f2-count', w).textContent = `${i + 1} / ${REL.length}`;
    $$('[data-p]', w).forEach((b) => b.classList.remove('good', 'bad'));
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'next') { i = (i + 1) % REL.length; render(); return; }
    if (!b.dataset.p || done) return;
    const r = REL[i];
    if (b.dataset.p !== r.ok) { b.classList.add('bad'); $('.f2-exp-info', w).innerHTML = 'Pas celui-là : regarde la <b>fonction</b> du mot répété dans la 2e phrase.'; return; }
    done = true; b.classList.add('good');
    const s2 = $('.f2-s2', w); s2.classList.add('merge');
    setTimeout(() => {
      const [x, y] = r.a;
      $('.f2-relbox', w).innerHTML = `<p class="f2-s1 joined"><b class="f2-ante">${x}</b> <span class="f2-tok f2-rel-t"><span>${r.rel}</span><small>relative</small></span>${y === '.' ? '.' : ' ' + y}</p>`;
      $('.f2-exp-info', w).innerHTML = `<b>${r.ok}</b> remplace « ${r.b[1].trim()} » : ${r.fn}.`;
    }, reduced() ? 0 : 450);
  });
  render();
  return () => {};
}

/* ---------- la banlieue et le train ---------- */
const ZONES = {
  ville: ['La ville', 'Le centre : c\'est autour de lui que tout s\'organise.'],
  faub: ['Le faubourg', 'Quartier situé à la périphérie d\'une ville.'],
  banl: ['La banlieue', 'Ensemble des communes qui entourent une grande ville.'],
  peri: ['La périphérie', 'Zone située autour d\'une ville.'],
  rame: ['La rame', 'Ensemble des voitures ou des wagons qui forment un train.'],
  voit: ['La voiture', 'Véhicule d\'un train destiné au transport des voyageurs.'],
  wag: ['Le wagon', 'Véhicule destiné au transport des marchandises ou des voyageurs.']
};
function banlieue(el) {
  const house = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-6" width="12" height="10" fill="var(--paper-2)" stroke="var(--ink-soft)"/><path d="M-8 -6 L0 -13 L8 -6z" fill="var(--red)"/></g>`;
  const tower = (x, h) => `<rect x="${x}" y="${78 - h}" width="11" height="${h}" rx="2" fill="var(--primary)"/>${Array.from({ length: Math.floor(h / 9) }, (_, j) => `<rect x="${x + 3}" y="${82 - h + j * 9}" width="5" height="4" fill="#fff" opacity=".7"/>`).join('')}`;
  const w = frame(el, `<svg class="w-svg f2-city" viewBox="0 0 360 260">
      <g data-z="peri" class="f2-z"><rect x="4" y="4" width="352" height="160" rx="24" fill="var(--ok-tint)" stroke="var(--ok)" stroke-dasharray="6 5" stroke-width="2"/><text x="16" y="24" class="f2-lbl">périphérie</text></g>
      <g data-z="banl" class="f2-z"><ellipse cx="180" cy="86" rx="160" ry="70" fill="var(--paper-2)" stroke="var(--ink-soft)" stroke-width="2"/>${house(46, 84)}${house(70, 118)}${house(300, 70)}${house(290, 120)}${house(120, 140)}${house(244, 142)}<text x="30" y="56" class="f2-lbl">banlieue</text></g>
      <g data-z="faub" class="f2-z"><ellipse cx="180" cy="86" rx="100" ry="46" fill="var(--surface-2)" stroke="var(--ink-soft)" stroke-width="2"/>${house(108, 92, 0.8)}${house(252, 90, 0.8)}${house(140, 118, 0.8)}${house(222, 116, 0.8)}<text x="236" y="62" class="f2-lbl">faubourg</text></g>
      <g data-z="ville" class="f2-z"><ellipse cx="180" cy="80" rx="44" ry="26" fill="var(--gem-tint)" stroke="var(--primary)" stroke-width="2"/>${tower(160, 30)}${tower(174, 40)}${tower(188, 26)}<text x="180" y="100" text-anchor="middle" class="f2-lbl">ville</text></g>
      <path d="M0 214 H360" stroke="var(--ink-soft)" stroke-width="3"/><path d="M0 222 H360" stroke="var(--ink-soft)" stroke-width="1.5" stroke-dasharray="4 6"/>
      <g class="f2-train">
        <g data-z="rame" class="f2-z"><path d="M20 176 V170 H330 V176" fill="none" stroke="var(--orange)" stroke-width="3"/><text x="175" y="166" text-anchor="middle" class="f2-lbl" style="fill:var(--orange)">rame</text></g>
        <g data-z="voit" class="f2-z"><rect x="22" y="180" width="100" height="30" rx="7" fill="var(--primary)"/>${[0, 1, 2, 3].map((k) => `<rect x="${32 + k * 22}" y="186" width="14" height="11" rx="2" fill="#fff"/><circle cx="${39 + k * 22}" cy="192" r="3" fill="var(--ink)"/>`).join('')}<text x="72" y="207" text-anchor="middle" style="fill:#fff;font:800 8px var(--f-body)">VOYAGEURS</text></g>
        <g data-z="voit" class="f2-z"><rect x="126" y="180" width="100" height="30" rx="7" fill="var(--primary)"/>${[0, 1, 2, 3].map((k) => `<rect x="${136 + k * 22}" y="186" width="14" height="11" rx="2" fill="#fff"/>`).join('')}</g>
        <g data-z="wag" class="f2-z"><rect x="230" y="180" width="100" height="30" rx="4" fill="var(--purple)"/>${[0, 1, 2].map((k) => `<rect x="${242 + k * 28}" y="184" width="22" height="16" fill="var(--gold)" stroke="#fff"/>`).join('')}<text x="280" y="207" text-anchor="middle" style="fill:#fff;font:800 8px var(--f-body)">MARCHANDISES</text></g>
        ${[40, 100, 144, 204, 248, 308].map((x) => `<circle cx="${x}" cy="212" r="5" fill="var(--ink)"/>`).join('')}
      </g>
    </svg><p class="f2-exp-info"></p>`);
  const info = $('.f2-exp-info', w);
  info.innerHTML = 'Touche la ville, le faubourg, la banlieue, la périphérie… puis le train.';
  w.addEventListener('click', (e) => {
    const g = e.target.closest('[data-z]'); if (!g) return;
    const k = g.dataset.z;
    $$('[data-z]', w).forEach((x) => x.classList.toggle('on', x.dataset.z === k));
    info.innerHTML = `<b>${ZONES[k][0]}</b> : ${ZONES[k][1]}`;
  });
  return () => {};
}

/* ---------- le suffixe -ard ---------- */
const ARD = [
  ['banlieue', 'banlieusard', 'une personne qui habite en banlieue'],
  ['chauffeur', 'chauffard', 'un conducteur imprudent'],
  ['cloche', 'clochard', 'un sans-abri'],
  ['mouche', 'mouchard', 'un espion, un délateur'],
  ['grogner', 'grognard', 'un ancien soldat'],
  ['taule', 'taulard', 'un prisonnier'],
  ['charogne', 'charognard', 'un animal qui mange les cadavres']
];
function suffixe(el) {
  const w = frame(el, `<div class="w-chips scroll-x">${ARD.map(([b], i) => `<button type="button" data-i="${i}" class="${i ? '' : 'on'}">${b}</button>`).join('')}</div>
    <div class="f2-ard"></div><p class="note">Le suffixe <b>-ard</b> donne souvent un sens <b>péjoratif</b> ou familier.</p>`);
  function show(i) {
    $$('[data-i]', w).forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
    const [b, mot, sens] = ARD[i];
    $('.f2-ard', w).innerHTML = `<div class="f2-ard-row"><span class="f2-piece a">${b}</span><span class="f2-plus">+</span><span class="f2-piece s">-ard</span></div>
      <div class="f2-ard-out"><b>${mot}</b><span>= ${sens}</span></div>`;
  }
  w.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i); });
  show(0);
  return () => {};
}

/* ---------- le Major Thompson : les hypothèses ---------- */
const HYP = [
  ['Un bandit de grand chemin ?', 'On était sur le point de cerner un bandit de grand chemin…', 'bandit'],
  ['Un défilé militaire ?', 'Puis il croit au passage d\'un défilé militaire.', 'defile'],
  ['Le président de la République ?', 'Enfin, il pense au passage du président de la République.', 'pres'],
  ['Le Tour de France !', 'En réalité, c\'est le Tour de France à bicyclette : quelle surprise !', 'tour']
];
function thompson(el) {
  const w = frame(el, `<svg class="w-svg" viewBox="0 0 360 200"></svg><p class="f2-exp-info"></p>
    <div class="w-row"><button type="button" class="w-btn primary" data-a="next">Hypothèse suivante</button><button type="button" class="w-btn" data-a="reset">Recommencer</button></div>`);
  const svg = $('svg', w);
  let h = -1, t0 = performance.now(), alive = true;
  const bubble = (k) => {
    if (k === 'bandit') return '<circle cx="250" cy="52" r="14" fill="var(--ink)"/><rect x="236" y="46" width="28" height="7" rx="3" fill="var(--bad)"/><text x="250" y="88" text-anchor="middle" class="f2-lbl">bandit</text>';
    if (k === 'defile') return [0, 1, 2].map((i) => `<g transform="translate(${226 + i * 22} 40)"><rect x="-5" y="0" width="10" height="22" fill="var(--primary)"/><circle cx="0" cy="-5" r="5" fill="var(--skin)"/><rect x="-6" y="-12" width="12" height="5" fill="var(--bad)"/></g>`).join('') + '<text x="250" y="88" text-anchor="middle" class="f2-lbl">défilé</text>';
    if (k === 'pres') return '<rect x="226" y="48" width="48" height="20" rx="6" fill="var(--ink)"/><rect x="232" y="40" width="34" height="12" rx="4" fill="var(--ink-2)"/><path d="M240 34 v-14 l14 5 -14 5" fill="var(--primary)" stroke="var(--ink)"/><text x="250" y="88" text-anchor="middle" class="f2-lbl">président</text>';
    return '<text x="250" y="66" text-anchor="middle" style="font:900 20px var(--f-display);fill:var(--orange)">?!</text>';
  };
  const bike = (x, c) => `<g transform="translate(${x} 0)"><circle cx="-10" cy="168" r="9" fill="none" stroke="var(--ink)" stroke-width="2.5"/><circle cx="12" cy="168" r="9" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M-10 168 L0 152 L12 168 M0 152 L6 140" stroke="var(--ink)" stroke-width="2.5" fill="none"/><path d="M2 150 L6 136" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="9" cy="131" r="5" fill="var(--skin)"/></g>`;
  function draw() {
    const t = reduced() ? 5 : (performance.now() - t0) / 1000;
    const k = h >= 0 ? HYP[h][2] : null;
    let s = `<rect x="0" y="150" width="360" height="40" fill="var(--paper-2)"/><path d="M0 170 H360" stroke="#fff" stroke-width="3" stroke-dasharray="14 10"/>
      <g transform="translate(40 0)"><rect x="0" y="124" width="74" height="30" rx="9" fill="var(--purple)"/><rect x="12" y="108" width="44" height="20" rx="6" fill="var(--purple)"/><rect x="18" y="112" width="30" height="12" rx="3" fill="var(--ice)"/><circle cx="34" cy="116" r="5" fill="var(--skin)"/><rect x="28" y="106" width="12" height="5" rx="2" fill="var(--ink)"/><circle cx="16" cy="156" r="8" fill="var(--ink)"/><circle cx="58" cy="156" r="8" fill="var(--ink)"/></g>
      <g transform="translate(150 0)"><rect x="-4" y="120" width="10" height="34" fill="var(--primary)"/><circle cx="1" cy="113" r="6" fill="var(--skin)"/><rect x="-6" y="104" width="14" height="5" fill="var(--primary-d)"/><path d="M6 124 l12 -14" stroke="var(--primary)" stroke-width="5" stroke-linecap="round"/><text x="1" y="98" text-anchor="middle" class="f2-lbl">STOP</text></g>`;
    if (k) {
      s += `<circle cx="120" cy="104" r="4" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><circle cx="140" cy="88" r="6" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/>
        <rect x="190" y="14" width="120" height="84" rx="20" fill="var(--surface)" stroke="var(--line)" stroke-width="2.5"/>${bubble(k)}`;
      if (k !== 'tour') s += '<text x="296" y="36" text-anchor="middle" style="font:900 18px var(--f-display);fill:var(--ink-2)">?</text>';
    }
    if (k === 'tour') {
      const cols = ['var(--gold)', 'var(--bad)', 'var(--ok)', 'var(--primary)', 'var(--orange)'];
      for (let i = 0; i < 5; i++) { const x = 380 - ((t * 120 + i * 46) % 460); s += bike(x, cols[i]); }
    }
    svg.innerHTML = s;
  }
  function setH(n) {
    h = n; t0 = performance.now();
    $('.f2-exp-info', w).innerHTML = h < 0 ? 'La circulation est arrêtée. Le Major Thompson ne comprend pas pourquoi…' : `<b>${h + 1}. ${HYP[h][0]}</b> ${HYP[h][1]}`;
    $('[data-a="next"]', w).disabled = h >= HYP.length - 1;
  }
  w.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; setH(b.dataset.a === 'reset' ? -1 : Math.min(HYP.length - 1, h + 1)); });
  setH(-1);
  (function loop() { if (!alive) return; draw(); requestAnimationFrame(loop); })();
  return () => { alive = false; };
}

/* ---------- les procédés : comparé / outil / comparant ---------- */
const FIG = {
  train: [
    { k: 'Comparaison', parts: [['tenant ', null], ['son attaché-case', 'compare', 'comparé'], [' ', null], ['comme', 'outil', 'outil'], [' ', null], ['un bouclier', 'comparant', 'comparant'], [' devant lui', null]], effet: 'Le voyageur se protège des autres derrière son attaché-case : les relations sont froides.' },
    { k: 'Refrain', rep: '« Nous, ses voisins du train de banlieue »', effet: 'Une phrase répétée plusieurs fois : elle insiste sur ces « voisins » qui se retrouvent chaque jour sans vraiment se connaître.' },
    { k: 'Néologisme', neo: ['morne', 'solitude', 'mornitude'], effet: 'Un mot inventé : morne (tristesse) + solitude. Il accentue la froideur des relations.' }
  ],
  alpage: [
    { k: 'Métaphore', parts: [['Les volailles accueillent les troupeaux par ', null], ['un formidable coup de trompette', 'comparant', 'comparant'], ['.', null]], effet: 'Pas d\'outil de comparaison : les cris de la basse-cour deviennent un coup de trompette (instrument de musique). Cela met en valeur la joie et le bonheur de la basse-cour.' },
    { k: 'Comparaison', parts: [['La basse-cour', 'compare', 'comparé'], [' est ', null], ['comme', 'outil', 'outil'], [' ', null], ['folle', 'comparant', 'comparant'], ['.', null]], effet: 'Folle = agitée, excitée : la basse-cour est pleine de joie au retour des troupeaux.' }
  ]
};
function figures(el, opts = {}) {
  const set = FIG[opts.set] || FIG.train;
  const w = frame(el, `${tabs(set.map((f, i) => [i, f.k]))}<div class="f2-fig"></div>
    <div class="w-row"><button type="button" class="w-btn primary" data-a="go">Analyser</button></div><p class="f2-exp-info"></p>`);
  let cur = 0, timers = [];
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  function show(i, analyse) {
    clear(); cur = i; setOn(w, 'k', String(i));
    const f = set[i], box = $('.f2-fig', w), info = $('.f2-exp-info', w);
    info.innerHTML = '';
    if (f.parts) {
      box.innerHTML = `<p class="f2-figs">${f.parts.map(([txt, cls, lbl]) => (cls ? `<span class="f2-tok f2-${cls}${analyse ? '' : ' hid'}"><span>${txt}</span><small>${lbl}</small></span>` : txt)).join('')}</p>`;
      if (analyse) {
        $$('.f2-tok', box).forEach((t, k) => { t.classList.add('hid'); timers.push(setTimeout(() => t.classList.remove('hid'), reduced() ? 0 : 250 + k * 450)); });
        timers.push(setTimeout(() => { info.innerHTML = `<b>Effet :</b> ${f.effet}`; }, reduced() ? 0 : 400 + f.parts.filter((p) => p[1]).length * 450));
      }
    } else if (f.rep) {
      box.innerHTML = `<div class="f2-rep">${[0, 1, 2].map((k) => `<p class="${analyse ? 'in' : ''}" style="animation-delay:${k * 0.35}s">${f.rep}</p>`).join('')}</div>`;
      if (analyse) timers.push(setTimeout(() => { info.innerHTML = `<b>Effet :</b> ${f.effet}`; }, reduced() ? 0 : 1100));
    } else {
      const [a, b, c] = f.neo;
      box.innerHTML = `<div class="f2-ard-row"><span class="f2-piece a">${a}</span><span class="f2-plus">+</span><span class="f2-piece s">${b}</span></div>${analyse ? `<div class="f2-ard-out"><b>${c}</b><span>mot inventé</span></div>` : ''}`;
      if (analyse) info.innerHTML = `<b>Effet :</b> ${f.effet}`;
    }
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k !== undefined) show(+b.dataset.k, false);
    if (b.dataset.a === 'go') show(cur, true);
  });
  show(0, false);
  return clear;
}

/* ---------- la machine à nominaliser ---------- */
const NOM = [
  ['traverser', 'la traversée', 'Ils traversent les Pyrénées.', 'La traversée des Pyrénées'],
  ['interrompre', 'l\'interruption', 'Le trafic est interrompu.', 'L\'interruption du trafic'],
  ['converser', 'la conversation', 'Le public converse avec les gendarmes.', 'La conversation du public avec les gendarmes'],
  ['étrange', 'l\'étrangeté', 'Cette course est étrange.', 'L\'étrangeté de cette course'],
  ['obéir', 'l\'obéissance', 'Il obéit à ses parents.', 'L\'obéissance à ses parents'],
  ['présent', 'la présence', 'Tous les élèves sont présents.', 'La présence de tous les élèves']
];
function nominal(el) {
  const w = frame(el, `<div class="w-chips scroll-x">${NOM.map(([m], i) => `<button type="button" data-i="${i}">${m}</button>`).join('')}</div>
    <svg class="w-svg" viewBox="0 0 360 120"></svg><div class="f2-nom-out"></div>`);
  const svg = $('svg', w);
  let i = -1, t0 = 0, alive = true;
  const gear = (cx, cy, r, a) => `<g transform="translate(${cx} ${cy}) rotate(${a})"><circle r="${r}" fill="var(--purple)"/>${Array.from({ length: 8 }, (_, k) => `<rect x="-4" y="${-r - 6}" width="8" height="9" rx="2" fill="var(--purple)" transform="rotate(${k * 45})"/>`).join('')}<circle r="${r * 0.35}" fill="var(--surface)"/></g>`;
  function draw() {
    const t = i < 0 ? 0 : (reduced() ? 3 : (performance.now() - t0) / 1000);
    const p = Math.min(1, t / 1.6), spin = i < 0 ? 0 : t * 220;
    const [m, n] = i >= 0 ? NOM[i] : ['?', '?'];
    let s = `<rect x="132" y="22" width="88" height="76" rx="18" fill="var(--surface-2)" stroke="var(--line)" stroke-width="3"/>${gear(160, 60, 15, spin)}${gear(195, 60, 11, -spin * 1.3)}
      <text x="176" y="114" text-anchor="middle" class="f2-lbl">NOMINALISATION</text>`;
    if (i >= 0) {
      const wi = m.length * 7.6 + 16, wo = n.length * 7.2 + 16;
      const xIn = 4 + Math.min(1, p * 2) * (128 - wi), xOut = 226 + Math.max(0, p * 2 - 1) * Math.max(0, 356 - 226 - wo);
      if (p < 0.5) s += `<g transform="translate(${xIn} 48)"><rect width="${wi}" height="26" rx="9" fill="var(--primary)"/><text x="${wi / 2}" y="18" text-anchor="middle" style="fill:#fff;font:800 13px var(--f-body)">${m}</text></g>`;
      if (p >= 0.5) s += `<g transform="translate(${Math.min(xOut, 356 - wo)} 48)" opacity="${Math.min(1, (p - 0.5) * 3)}"><rect width="${wo}" height="26" rx="9" fill="var(--orange)"/><text x="${wo / 2}" y="18" text-anchor="middle" style="fill:#fff;font:800 12px var(--f-body)">${n}</text></g>`;
    } else s += '<text x="8" y="66" class="f2-lbl">verbe / adjectif →</text><text x="232" y="66" class="f2-lbl">→ nom</text>';
    svg.innerHTML = s;
  }
  function pick(k) {
    i = k; t0 = performance.now();
    $$('[data-i]', w).forEach((b) => b.classList.toggle('on', +b.dataset.i === k));
    const [, , a, b] = NOM[k];
    $('.f2-nom-out', w).innerHTML = `<p><span class="f2-tag v">phrase verbale</span> ${a}</p><p class="pop"><span class="f2-tag n">phrase nominale</span> <b>${b}</b></p>`;
  }
  w.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); });
  $('.f2-nom-out', w).innerHTML = '<p class="f2-exp-info">Choisis un mot : la machine le transforme en nom.</p>';
  (function loop() { if (!alive) return; draw(); requestAnimationFrame(loop); })();
  return () => { alive = false; };
}

/* ---------- adjectifs : moments et sens ---------- */
const MOM = [
  ['printemps', 'printanier', 'un ciel printanier', '#7BD389', '#BFE9FF'],
  ['été', 'estival', 'une journée estivale', '#FFC93C', '#8FD3FF'],
  ['automne', 'automnal', 'un temps automnal', '#E8590C', '#C9D6DF'],
  ['matin', 'matinal', 'la lumière matinale', '#FFB37A', '#FFE3C2'],
  ['nuit', 'nocturne', 'un oiseau nocturne (≠ diurne)', '#5B6CFF', '#1B2340']
];
const SENS = [['la vue', 'visuel', 'eye'], ['l\'ouïe', 'auditif', 'ear'], ['l\'odorat', 'olfactif', 'nose'], ['le goût', 'gustatif', 'mouth'], ['le toucher', 'tactile', 'hand']];
function adjrel(el) {
  const w = frame(el, `${tabs([['m', 'Saisons et moments'], ['s', 'Les 5 sens']], 0, 't')}<div class="w-chips f2-sub"></div><svg class="w-svg" viewBox="0 0 360 150"></svg><p class="f2-exp-info"></p>`);
  const svg = $('svg', w), sub = $('.f2-sub', w), info = $('.f2-exp-info', w);
  let tab = 'm';
  function moment(i) {
    const [n, a, ex, c, sky] = MOM[i];
    const night = i === 4;
    let s = `<rect width="360" height="150" rx="16" fill="${sky}"/><rect y="112" width="360" height="38" fill="${night ? '#24304F' : '#9AD37C'}"/>`;
    s += night ? '<circle cx="300" cy="38" r="20" fill="#FFF6C9"/><circle cx="310" cy="32" r="18" fill="#1B2340"/>' : `<circle cx="${i === 3 ? 60 : 300}" cy="${i === 3 ? 100 : 38}" r="${i === 1 ? 26 : 20}" fill="${c}" class="f2-sun"/>`;
    if (i === 0) for (let k = 0; k < 7; k++) s += `<g transform="translate(${30 + k * 48} 120)"><path d="M0 0 v-14" stroke="#3D8B3D" stroke-width="2"/>${[0, 72, 144, 216, 288].map((r) => `<circle cx="0" cy="-20" r="4" fill="#FF8FB1" transform="rotate(${r} 0 -14)"/>`).join('')}</g>`;
    if (i === 2) for (let k = 0; k < 9; k++) s += `<ellipse cx="${20 + k * 38}" cy="${30 + (k * 37) % 70}" rx="6" ry="3.5" fill="${k % 2 ? '#E8590C' : '#C98A0B'}" class="f2-leaf" style="animation-delay:${k * 0.3}s"/>`;
    if (night) s += '<g transform="translate(90 70)"><ellipse rx="16" ry="20" fill="#8A6A4A"/><circle cx="-6" cy="-6" r="6" fill="#fff"/><circle cx="6" cy="-6" r="6" fill="#fff"/><circle cx="-6" cy="-6" r="3" fill="#000"/><circle cx="6" cy="-6" r="3" fill="#000"/><path d="M-3 2 L0 6 L3 2z" fill="#FFB000"/></g>';
    svg.innerHTML = s + `<text x="20" y="34" style="font:800 20px var(--f-display);fill:${night ? '#fff' : 'var(--ink)'}">${n} → ${a}</text>`;
    info.innerHTML = `<b>${n}</b> → <b>${a}</b> : ${ex}`;
  }
  function sens(i) {
    const [n, a, k] = SENS[i];
    const hl = (key) => (key === k ? 'var(--orange)' : 'var(--ink-soft)');
    svg.innerHTML = `<circle cx="120" cy="76" r="58" fill="var(--skin)" stroke="var(--ink-soft)" stroke-width="2"/>
      <g stroke="${hl('eye')}" stroke-width="${k === 'eye' ? 4 : 2}" fill="#fff"><ellipse cx="98" cy="62" rx="12" ry="8"/><ellipse cx="142" cy="62" rx="12" ry="8"/></g><circle cx="98" cy="62" r="4"/><circle cx="142" cy="62" r="4"/>
      <path d="M120 66 q-8 20 0 24" fill="none" stroke="${hl('nose')}" stroke-width="${k === 'nose' ? 5 : 2.5}"/>
      <path d="M100 100 q20 16 40 0" fill="none" stroke="${hl('mouth')}" stroke-width="${k === 'mouth' ? 5 : 2.5}"/>
      <path d="M62 66 q-12 10 0 22" fill="none" stroke="${hl('ear')}" stroke-width="${k === 'ear' ? 6 : 3}"/><path d="M178 66 q12 10 0 22" fill="none" stroke="${hl('ear')}" stroke-width="${k === 'ear' ? 6 : 3}"/>
      <g transform="translate(250 60)" stroke="${hl('hand')}" stroke-width="${k === 'hand' ? 5 : 3}" fill="var(--skin)" stroke-linejoin="round"><rect x="-18" y="10" width="36" height="34" rx="12"/>${[-14, -5, 4, 13].map((x) => `<rect x="${x - 3}" y="-14" width="8" height="30" rx="4"/>`).join('')}<rect x="-30" y="16" width="16" height="8" rx="4"/></g>
      <text x="250" y="138" text-anchor="middle" style="font:800 16px var(--f-display);fill:var(--orange)">sens ${a}</text>`;
    info.innerHTML = `<b>${n}</b> → le sens <b>${a}</b>`;
  }
  function setTab(t) {
    tab = t; setOn(w, 't', t);
    const list = t === 'm' ? MOM.map((x) => x[0]) : SENS.map((x) => x[0]);
    sub.innerHTML = list.map((x, i) => `<button type="button" data-i="${i}" class="${i ? '' : 'on'}">${x}</button>`).join('');
    (t === 'm' ? moment : sens)(0);
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) setTab(b.dataset.t);
    else if (b.dataset.i !== undefined) { $$('[data-i]', sub).forEach((x) => x.classList.toggle('on', x === b)); (tab === 'm' ? moment : sens)(+b.dataset.i); }
  });
  setTab('m');
  return () => {};
}

/* ---------- homonymes de genre : un / une ---------- */
const HOM = [
  ['voile', 'un voile', 'un foulard qui cache (voiler = cacher, dévoiler = montrer)', 'une voile', 'la toile qui fait avancer le bateau'],
  ['moule', 'un moule', 'un moule à gâteau', 'une moule', 'un fruit de mer'],
  ['mémoire', 'un mémoire', 'un projet écrit, un travail de recherche (les Mémoires : une autobiographie)', 'une mémoire', 'le souvenir, la faculté de se souvenir'],
  ['mode', 'un mode', 'une manière, une façon : un mode de vie', 'une mode', 'la tendance : suivre la mode']
];
const PIC = {
  'voile-m': '<circle cx="60" cy="44" r="20" fill="var(--skin)"/><path d="M34 46 q26 -44 52 0 v40 h-52z" fill="var(--purple)" opacity=".9"/><circle cx="53" cy="46" r="2.5"/><circle cx="67" cy="46" r="2.5"/>',
  'voile-f': '<path d="M20 92 h80 l-12 14 h-56z" fill="var(--orange)"/><path d="M60 20 v70" stroke="var(--ink)" stroke-width="3"/><path d="M62 24 q30 30 0 62z" fill="#fff" stroke="var(--ink-soft)" stroke-width="2"/><path d="M58 30 q-26 26 0 56z" fill="var(--primary)" opacity=".8"/>',
  'moule-m': '<path d="M24 60 h72 l-8 34 h-56z" fill="var(--gold)" stroke="var(--gold-d)" stroke-width="3"/>' + [0, 1, 2, 3, 4].map((k) => `<path d="M${30 + k * 14} 62 v28" stroke="var(--gold-d)" stroke-width="2"/>`).join('') + '<path d="M30 60 q30 -30 60 0" fill="#F6C7A1"/>',
  'moule-f': '<path d="M30 80 q10 -60 60 -50 q-10 50 -60 50z" fill="#24304F"/><path d="M36 76 q12 -40 48 -40" stroke="#5B6CFF" stroke-width="2" fill="none"/><path d="M40 70 q10 -26 36 -30" stroke="#FF8A1F" stroke-width="3" fill="none"/>',
  'mémoire-m': '<rect x="34" y="18" width="52" height="70" rx="4" fill="#fff" stroke="var(--ink-soft)" stroke-width="2"/>' + [0, 1, 2, 3, 4, 5].map((k) => `<path d="M42 ${32 + k * 9} h${k % 2 ? 28 : 36}" stroke="var(--ink-soft)" stroke-width="2"/>`).join('') + '<text x="60" y="104" text-anchor="middle" class="f2-lbl">MÉMOIRE</text>',
  'mémoire-f': '<path d="M60 26 c-26 0 -34 16 -30 30 c-6 14 4 30 22 30 h16 c18 0 28 -16 22 -30 c4 -14 -4 -30 -30 -30z" fill="#FF8FB1" stroke="#D94A7A" stroke-width="2.5"/><path d="M60 28 v56 M44 44 q8 6 16 0 M60 56 q10 -6 18 2 M40 66 q10 4 20 -2" stroke="#D94A7A" stroke-width="2" fill="none"/>',
  'mode-m': '<rect x="26" y="30" width="68" height="50" rx="6" fill="var(--paper-2)" stroke="var(--ink-soft)" stroke-width="2"/><path d="M26 44 h68" stroke="var(--ink-soft)" stroke-width="2"/>' + [0, 1, 2].map((k) => `<path d="M36 ${54 + k * 9} l4 4 l8 -8" stroke="var(--ok)" stroke-width="3" fill="none"/><path d="M54 ${56 + k * 9} h30" stroke="var(--ink-soft)" stroke-width="2"/>`).join(''),
  'mode-f': '<path d="M60 18 q-6 0 -6 6 q0 6 6 8 l-34 18 h68 l-34 -18" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="M44 50 h32 l12 46 h-56z" fill="var(--bad)"/><path d="M44 50 l16 12 l16 -12" fill="none" stroke="#fff" stroke-width="2"/>'
};
function homonymes(el) {
  const w = frame(el, `<div class="f2-hom">${HOM.map(([mot], i) => `<div class="f2-hcard" data-i="${i}"><svg viewBox="0 0 120 110"></svg><b></b><small></small><div class="f2-g"><button type="button" data-g="m">un</button><button type="button" data-g="f">une</button></div></div>`).join('')}</div>`);
  function set(i, g) {
    const c = $(`.f2-hcard[data-i="${i}"]`, w), [mot, um, us, fm, fs] = HOM[i];
    $('svg', c).innerHTML = PIC[`${mot}-${g}`];
    $('b', c).textContent = g === 'm' ? um : fm;
    $('small', c).textContent = g === 'm' ? us : fs;
    $$('[data-g]', c).forEach((b) => b.classList.toggle('on', b.dataset.g === g));
    c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
  }
  w.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) set(+b.closest('.f2-hcard').dataset.i, b.dataset.g); });
  HOM.forEach((_, i) => set(i, i % 2 ? 'f' : 'm'));
  return () => {};
}

/* ---------- objective / subjective et marques de l'auteur ---------- */
const OBJ = 'La place se trouve au centre du village. Elle est entourée de trois cafés et d\'une mosquée. Chaque matin, des marchands y installent leurs étals de fruits et de légumes.';
const SUBJ = [
  ['', ''], ['J\'', 'je'], ['', ''], ['adore', 'verbe'], [' cette place ', ''], ['magnifique', 'mel'], [', ', ''], ['le cœur vivant du village', 'exp'], [' ! Les cafés ', ''], ['bruyants', 'pej'], [' l\'entourent ', ''],
  ['comme une ronde joyeuse', 'fig'], ['. Chaque matin, les marchands y déversent ', ''], ['une montagne de fruits', 'fig'], [' ', ''], ['si', 'adv'], [' ', ''], ['éclatants', 'mel'], [' : ', ''], ['un vrai bonheur', 'mel'], [' !', '']
];
const MARQ = { je: 'Le « je »', verbe: 'Verbe de sentiment', mel: 'Mélioratif (+)', pej: 'Péjoratif (−)', adv: 'Adverbe d\'intensité', exp: 'Expansion du nom', fig: 'Procédé (comparaison, hyperbole)' };
function subjectif(el, opts = {}) {
  const marques = opts.mode === 'marques';
  const w = frame(el, `${marques ? '' : tabs([['o', 'Objective'], ['s', 'Subjective']], 0, 'm')}<div class="f2-desc"></div>
    <div class="w-chips f2-leg" ${marques ? '' : 'hidden'}>${Object.entries(MARQ).map(([k, n]) => `<button type="button" data-q="${k}" class="f2-q-${k}">${n}</button>`).join('')}</div><p class="f2-exp-info"></p>`);
  const box = $('.f2-desc', w), info = $('.f2-exp-info', w), leg = $('.f2-leg', w);
  let hl = null;
  function render(mode) {
    if (!marques) setOn(w, 'm', mode);
    leg.hidden = mode !== 's';
    if (mode === 'o') {
      box.innerHTML = `<p class="f2-txt in">${OBJ}</p>`;
      info.innerHTML = 'Des faits : localisation, organisation, activités. <b>Aucun sentiment</b>, aucun jugement.';
    } else {
      box.innerHTML = `<p class="f2-txt in">${SUBJ.map(([t, k]) => (k ? `<span class="f2-mq f2-q-${k}${hl === k ? ' on' : ''}" data-mq="${k}">${t}</span>` : t)).join('')}</p>`;
      info.innerHTML = hl ? `<b>${MARQ[hl]}</b> : ${SUBJ.filter(([, k]) => k === hl).map(([t]) => `« ${t} »`).join(', ')}` : 'Le même lieu, mais avec les <b>marques de l\'auteur</b>. Touche une marque dans la légende.';
    }
  }
  let mode = marques ? 's' : 'o';
  w.addEventListener('click', (e) => {
    const b = e.target.closest('button, [data-mq]'); if (!b) return;
    if (b.dataset.m) { mode = b.dataset.m; hl = null; }
    if (b.dataset.q || b.dataset.mq) { const k = b.dataset.q || b.dataset.mq; hl = hl === k ? null : k; $$('[data-q]', w).forEach((x) => x.classList.toggle('on', x.dataset.q === hl)); }
    render(mode);
  });
  render(mode);
  return () => {};
}

export const fr2Widgets = { expansions, apposition, relatif, banlieue, suffixe, thompson, figures, nominal, adjrel, homonymes, subjectif };
