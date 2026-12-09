/* Widgets de Français · DS1 (suite) : les verbes attributifs et la rédaction — vanilla JS. Chaque widget : (el, opts) => destroy() */
import { frame, $, $$, reduced } from './index.js';

const chips = (list, attr, on) => `<div class="w-chips">${list.map(([k, txt]) => `<button type="button" data-${attr}="${k}" class="${k === on ? 'on' : ''}">${txt}</button>`).join('')}</div>`;
const tok = (txt, label, cls) => `<span class="f2-tok ${cls}"><span>${txt}</span><small>${label}</small></span>`;

/* ---------- les 4 sortes de verbes d'état, sur un visage ---------- */
const ETATS = {
  etre: ['être', 'un état réel', 'Sami <u>est</u> <b>calme</b>.', 'Sami est vraiment calme, c\'est un fait.'],
  devenir: ['devenir', 'un changement d\'état', 'Sami <u>devient</u> <b>calme</b>.', 'Avant il était énervé, maintenant il est calme : l\'état change.'],
  rester: ['rester · demeurer', 'le maintien dans le même état', 'Sami <u>reste</u> <b>calme</b>.', 'Le temps passe, mais Sami ne change pas : il garde le même état.'],
  sembler: ['paraître · sembler · avoir l\'air · passer pour', 'un état apparent', 'Sami <u>semble</u> <b>calme</b>.', 'On voit Sami calme… mais on n\'est pas sûr que ce soit vrai : c\'est une apparence.']
};
function etat(el) {
  const w = frame(el, `${chips([['etre', 'être'], ['devenir', 'devenir'], ['rester', 'rester'], ['sembler', 'sembler']], 'k', 'etre')}
    <svg class="f3-etat" viewBox="0 0 300 150" role="img" aria-label="Le visage de Sami">
      <g class="f3-clock" transform="translate(246 50)"><circle r="24" fill="var(--surface)" stroke="var(--ink-soft)" stroke-width="3"/><path class="f3-hand" d="M0 0 V-16" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><path d="M0 0 H10" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><circle r="2.5" fill="var(--ink)"/></g>
      <g class="f3-bubble" transform="translate(232 30)"><circle r="20" fill="var(--surface)" stroke="var(--ink-soft)" stroke-width="2.5"/><circle cx="-18" cy="24" r="5" fill="var(--surface)" stroke="var(--ink-soft)" stroke-width="2"/><text y="8" text-anchor="middle" class="f3-q">?</text></g>
      <g class="f3-steam"><path d="M112 34 q-6 -8 0 -16 q6 -8 0 -16" /><path d="M188 34 q6 -8 0 -16 q-6 -8 0 -16" /></g>
      <g transform="translate(150 82)"><g class="f3-face">
        <path d="M-44 -8 Q-46 -52 0 -54 Q46 -52 44 -8 Q36 -36 0 -38 Q-34 -36 -44 -8Z" fill="#3B2A22"/>
        <circle class="f3-skin" r="42" />
        <path d="M-42 -12 Q-40 -48 0 -50 Q40 -48 42 -12 Q30 -34 0 -34 Q-28 -34 -42 -12Z" fill="#3B2A22"/>
        <g class="f3-calm"><path d="M-22 0 q7 6 14 0 M8 0 q7 6 14 0" stroke="#13214A" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-11 18 q11 9 22 0" stroke="#13214A" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="-27" cy="12" rx="6" ry="3.5" fill="#FF7F98" opacity=".5"/><ellipse cx="27" cy="12" rx="6" ry="3.5" fill="#FF7F98" opacity=".5"/></g>
        <g class="f3-angry"><path d="M-25 -12 l14 6 M25 -12 l-14 6" stroke="#13214A" stroke-width="4" stroke-linecap="round"/><circle cx="-15" cy="2" r="4.5" fill="#13214A"/><circle cx="15" cy="2" r="4.5" fill="#13214A"/><path d="M-11 22 q11 -9 22 0" stroke="#13214A" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
        <circle class="f3-mask" r="47" fill="none" stroke="var(--purple)" stroke-width="3" stroke-dasharray="7 6"/>
      </g></g>
      <text class="f3-cap f3-cap-a" x="60" y="140" text-anchor="middle">avant</text><text class="f3-cap f3-cap-b" x="240" y="140" text-anchor="middle">après</text>
    </svg>
    <p class="f3-sent"></p><p class="f2-exp-info"></p>`);
  const svg = $('.f3-etat', w);
  function show(k) {
    $$('[data-k]', w).forEach((b) => b.classList.toggle('on', b.dataset.k === k));
    const [v, sens, ph, info] = ETATS[k];
    svg.setAttribute('class', 'f3-etat');
    void svg.getBoundingClientRect();
    svg.classList.add('s-' + k);
    if (reduced()) svg.classList.add('still');
    $('.f3-sent', w).innerHTML = ph;
    $('.f2-exp-info', w).innerHTML = `<b>${v}</b> = ${sens}. ${info}`;
  }
  w.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) show(b.dataset.k); });
  show('etre');
  return () => {};
}

/* ---------- la classe grammaticale de l'attribut du sujet ---------- */
const ACC = [['Le garçon', 'est', 'attenti', 'f'], ['La fille', 'est', 'attenti', 've'], ['Les garçons', 'sont', 'attenti', 'fs'], ['Les filles', 'sont', 'attenti', 'ves']];
const CLS = {
  adj: ['Adjectif', 'Un <b>adjectif</b> ou un <b>groupe adjectival</b>. Il s\'<b>accorde</b> en genre et en nombre avec le sujet : change le sujet.'],
  inf: ['Infinitif', 'Un <b>infinitif</b> (souvent introduit par « de ») : il dit en quoi consiste le sujet.'],
  nom: ['Nom', 'Un <b>nom commun</b> ou un <b>nom propre</b>.'],
  pro: ['Pronom', 'Un <b>pronom</b> : « les miens » remplace « mes documents ».'],
  comp: ['Complétive', 'Une <b>subordonnée conjonctive complétive</b> : verbe + <b>que</b> + sujet + verbe. « que » est une <b>conjonction de subordination</b>.']
};
function attrclasse(el) {
  const w = frame(el, `${chips(Object.entries(CLS).map(([k, [n]]) => [k, n]), 'k', 'adj')}<div class="f3-lines"></div><div class="w-chips f3-acc"></div><p class="f2-exp-info"></p>`);
  let k = 'adj', a = 0;
  const line = (s, v, at) => `<p class="f3-line">${tok(s, 'sujet', 'f3-s')} ${tok(v, 'verbe d\'état', 'f3-v')} ${at}<span class="f3-dot">.</span></p>`;
  function render(anim) {
    $$('[data-k]', w).forEach((b) => b.classList.toggle('on', b.dataset.k === k));
    const box = $('.f3-lines', w), acc = $('.f3-acc', w);
    acc.style.display = k === 'adj' ? '' : 'none';
    if (k === 'adj') {
      const [s, v, r, end] = ACC[a];
      box.innerHTML = line(s, v, tok(`${r}<i class="f3-end">${end}</i>`, 'adjectif', 'f3-a new'));
      acc.innerHTML = ACC.map(([s2], i) => `<button type="button" data-a="${i}" class="${i === a ? 'on' : ''}">${s2}</button>`).join('');
    }
    if (k === 'inf') box.innerHTML = line('Leur désir', 'est', tok('de connaître la vérité', 'infinitif', 'f3-a new'));
    if (k === 'nom') box.innerHTML = line('Mon père', 'est', tok('médecin', 'nom commun', 'f3-a new')) + line('Le vainqueur', 'est', tok('Ahmed', 'nom propre', 'f3-a new'));
    if (k === 'pro') box.innerHTML = line('Ces documents', 'sont', tok('les miens', 'pronom', 'f3-a new'));
    if (k === 'comp') box.innerHTML = line('Mon souhait', 'est', tok('<i class="f3-que">que</i> tu réussisses', 'complétive', 'f3-a new')) + '<p class="f3-formula">verbe + <i class="f3-que">que</i> + sujet + verbe<br><small>« que » = conjonction de subordination</small></p>';
    $('.f2-exp-info', w).innerHTML = CLS[k][1];
    if (!anim) $$('.new', box).forEach((x) => x.classList.remove('new'));
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { k = b.dataset.k; render(true); }
    if (b.dataset.a) { a = +b.dataset.a; render(true); }
  });
  render(false);
  return () => {};
}

/* ---------- l'attribut du COD : flèche + COD pronom qui passe devant le verbe ---------- */
const COD = [
  { s: 'On', v: 'a jugé', c: 'l\'accusé', at: 'coupable', fam: 'jugement', cl: 'adjectif' },
  { s: 'Son succès', v: 'a rendu', c: 'cet homme', at: 'fou', fam: 'transformation', cl: 'adjectif' },
  { s: 'Le juge', v: 'a déclaré', c: 'le candidat', at: 'reçu', fam: 'jugement', cl: 'adjectif' },
  { s: 'On', v: 'a surnommé', c: 'le gardien', at: 'le tigre', fam: 'désignation', cl: 'nom' },
  { s: 'Les élèves', v: 'ont élu', vp: 'ont élue', c: 'Sarra', at: 'déléguée', fam: 'désignation', cl: 'nom', note: 'Avec le pronom avant « avoir », le participe s\'accorde : <b>élue</b>.' }
];
function attrcod(el) {
  const w = frame(el, `<div class="f3-codbox"><p class="f3-line f3-cod"></p><svg class="f3-arrow" aria-hidden="true"><path class="f3-arc"/><path class="f3-head"/></svg></div>
    <div class="w-row"><button type="button" class="w-btn" data-a="pro">Pronom COD</button><button type="button" class="w-btn" data-a="next">Autre exemple</button><span class="f2-count"></span></div><p class="f2-exp-info"></p>`);
  const row = $('.f3-cod', w), box = $('.f3-codbox', w), svg = $('.f3-arrow', w);
  let i = 0, pro = false, t1 = 0;
  const pieces = (r) => ({
    s: tok(r.s, 'sujet', 'f3-s'),
    v: tok(pro && r.vp ? r.vp : r.v, 'verbe', 'f3-v'),
    c: tok(pro ? 'l\'' : r.c, pro ? 'pronom COD' : 'COD', 'f3-c'),
    at: tok(r.at, 'attribut', 'f3-a')
  });
  function arrow(animate) {
    const at = $('[data-p="at"] > span', row), c = $('[data-p="c"] > span', row);
    if (!at || !c) return;
    const B = box.getBoundingClientRect(), A = at.getBoundingClientRect(), C = c.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${B.width} ${B.height}`);
    const x1 = A.left + A.width / 2 - B.left, y1 = A.bottom - B.top + 16, x2 = C.left + C.width / 2 - B.left, y2 = C.bottom - B.top + 16;
    const yb = Math.max(y1, y2) + 22;
    $('.f3-arc', svg).setAttribute('d', `M${x1} ${y1} C${x1} ${yb} ${x2} ${yb} ${x2} ${y2 + 4}`);
    $('.f3-head', svg).setAttribute('d', `M${x2 - 6} ${y2 + 12} L${x2} ${y2 + 2} L${x2 + 6} ${y2 + 12}`);
    svg.classList.remove('draw'); void svg.getBoundingClientRect();
    if (animate && !reduced()) svg.classList.add('draw');
  }
  function render(flip) {
    const r = COD[i], p = pieces(r), order = pro ? ['s', 'c', 'v', 'at'] : ['s', 'v', 'c', 'at'];
    const before = {};
    if (flip) $$('[data-p]', row).forEach((x) => { before[x.dataset.p] = x.getBoundingClientRect(); });
    row.innerHTML = order.map((k) => p[k].replace('class="f2-tok', `data-p="${k}" class="f2-tok`)).join(' ') + '.';
    if (flip && !reduced()) {
      $$('[data-p]', row).forEach((x) => {
        const b = before[x.dataset.p]; if (!b) return;
        const a = x.getBoundingClientRect();
        x.animate([{ transform: `translate(${b.left - a.left}px, ${b.top - a.top}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
    }
    $('[data-a="pro"]', w).textContent = pro ? 'COD en entier' : 'Pronom COD';
    $('.f2-count', w).textContent = `${i + 1} / ${COD.length}`;
    $('.f2-exp-info', w).innerHTML = pro
      ? `Le COD devient le pronom <b>l\'</b> et passe <b>avant le verbe</b> : Sujet + COD + verbe + attribut. L\'attribut « ${r.at} » <b>reste</b>.${r.note ? ' ' + r.note : ''}`
      : `« ${r.at} » (${r.cl}) dit ce qu\'on pense ou ce que devient <b>${r.c}</b>, le COD. Verbe de <b>${r.fam}</b>.`;
    clearTimeout(t1);
    svg.classList.add('hide');
    t1 = setTimeout(() => { svg.classList.remove('hide'); arrow(true); }, flip && !reduced() ? 540 : 30);
  }
  const onResize = () => arrow(false);
  addEventListener('resize', onResize);
  w.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'pro') { pro = !pro; render(true); }
    if (b.dataset.a === 'next') { i = (i + 1) % COD.length; pro = false; render(false); }
  });
  render(false);
  return () => { clearTimeout(t1); removeEventListener('resize', onResize); };
}

/* ---------- la proposition de rédaction : surligner les outils ---------- */
const TAGS = {
  lieu: 'Indicateurs de lieu', temps: 'Indicateurs de temps', vue: 'La vue', oui: 'L\'ouïe', odo: 'L\'odorat',
  exp: 'Expansions du nom', fig: 'Figures de style', sent: 'Sentiments'
};
const TEXT = [
  ['Introduction', 'Arrivée : où, quand, la première impression.', [['Dès mon arrivée', 'temps'], ' ', ['au cœur de la ville', 'lieu'], ', un spectacle ', ['fascinant', 'sent'], ' ', ['s\'est offert à mes yeux', 'vue'], '. ', ['Sur la grande place animée', 'lieu'], ', la vie ', ['semblait bouillonner', 'fig'], ' ', ['à chaque coin de rue', 'lieu'], '. ', ['Sous un soleil doux d\'automne', 'temps'], ', les passants flânaient ', ['le long des cafés', 'lieu'], ' ', ['aux terrasses bondées', 'exp'], ', où ', ['l\'arôme du café chaud', 'odo'], ' se mêlait au ', ['bruit léger des conversations', 'oui'], '.']],
  ['Développement 1', '« Plus loin » : le marché, avec les sens.', [['Plus loin', 'lieu'], ', un marché ', ['coloré', 'vue'], ' attirait tous les regards. Les étals ', ['débordants de fruits frais', 'exp'], ', de ', ['fromages affinés', 'exp'], ' et de ', ['baguettes dorées', 'exp'], ' formaient ', ['une véritable mosaïque de saveurs et de couleurs', 'fig'], '. Les marchands, ', ['souriants et chaleureux', 'exp'], ', interpellaient les clients ', ['d\'une voix joviale', 'oui'], ', tandis que des musiciens de rue faisaient résonner ', ['des mélodies entraînantes', 'oui'], ' qui invitaient chacun à ralentir le pas.']],
  ['Développement 2', '« Au fil des minutes » : l\'animation grandit.', [['Au fil des minutes', 'temps'], ', l\'animation gagnait encore en intensité : des enfants ', ['riaient', 'oui'], ' ', ['près d\'une fontaine', 'lieu'], ', des cyclistes glissaient entre les piétons et les façades anciennes, ', ['baignées de lumière', 'vue'], ', ', ['semblaient veiller sur cette effervescence joyeuse', 'fig'], '.']],
  ['Conclusion', 'Le sentiment final.', [['J\'ai ressenti un profond sentiment d\'émerveillement', 'sent'], ' face à cette scène vivante, où ', ['la convivialité et la douceur de vivre', 'sent'], ' donnaient à l\'instant ', ['une saveur inoubliable', 'sent'], '.']]
];
const FIGS = { 'semblait bouillonner': 'métaphore', 'une véritable mosaïque de saveurs et de couleurs': 'métaphore', 'semblaient veiller sur cette effervescence joyeuse': 'personnification' };
function redac(el) {
  const w = frame(el, `<div class="w-chips f3-tags"><button type="button" data-t="plan" class="f3-t-plan">Plan</button>${Object.entries(TAGS).map(([k, n]) => `<button type="button" data-t="${k}" class="f3-t-${k}">${n}</button>`).join('')}</div>
    <div class="f3-redac">${TEXT.map(([t, d, segs], i) => `<div class="f3-par" style="--d:${i}"><p class="f3-plan"><b>${t}</b> · ${d}</p><p>${segs.map((s) => (typeof s === 'string' ? s : `<span class="f3-hl f3-t-${s[1]}" data-h="${s[1]}">${s[0]}</span>`)).join('')}</p></div>`).join('')}</div>
    <p class="f2-exp-info">Touche un outil pour le retrouver dans le texte.</p>`);
  const box = $('.f3-redac', w), info = $('.f2-exp-info', w);
  let on = null;
  w.addEventListener('click', (e) => {
    const b = e.target.closest('[data-t], [data-h]'); if (!b) return;
    const k = b.dataset.t || b.dataset.h;
    on = on === k ? null : k;
    $$('[data-t]', w).forEach((x) => x.classList.toggle('on', x.dataset.t === on));
    box.classList.toggle('plan', on === 'plan');
    $$('.f3-hl', box).forEach((x, n) => { x.classList.toggle('on', x.dataset.h === on); x.style.setProperty('--n', n % 8); });
    if (!on) info.innerHTML = 'Touche un outil pour le retrouver dans le texte.';
    else if (on === 'plan') info.innerHTML = '<b>Introduction</b> (arrivée) → <b>développement</b> organisé par « Plus loin » et « Au fil des minutes » → <b>conclusion</b> (sentiment).';
    else {
      const found = $$(`.f3-hl[data-h="${on}"]`, box).map((x) => x.textContent);
      info.innerHTML = `<b>${TAGS[on]}</b> (${found.length}) : ${found.map((f) => `« ${f} »${on === 'fig' && FIGS[f] ? ` <small>(${FIGS[f]})</small>` : ''}`).join(', ')}`;
    }
  });
  return () => {};
}

export const fr3Widgets = { etat, attrclasse, attrcod, redac };
