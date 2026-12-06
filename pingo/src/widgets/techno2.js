/* Widgets Technologie (2) : graphes de montage / démontage, dessin de définition. */
import { shuffle, uid, arrowDef, PIECES, isoSvg, layoutSvg, viewSvg, viewLines, VIEW_NAMES, frame, $, $$, stepper, T } from './techno.js';

/* ======================= GRAPHE DE MONTAGE ======================= */
export const GRAPHES = {
  serrage: {
    rows: ['2', '1', '3', '4', '5', '6'], names: { 1: 'Socle', 2: 'Mors', 3: 'Vis de manœuvre', 4: 'Levier', 5: 'Axe', 6: 'Goupille' },
    groups: [{ id: 'SE', sup: '3', parts: ['4', '5'] }], e: { sup: '1', parts: ['SE', '2', '6'] }
  },
  ve: { rows: ['1', '3', '4', '2', '5', '6'], names: { 1: 'Corps', 2: 'Vis d\'entraînement', 3: 'Guide', 4: 'Vé de positionnement', 5: 'Vis sans tête', 6: 'Écrou' }, groups: [], e: { sup: '1', parts: ['3', '4', '2', '5', '6'] } },
  pied: { rows: ['1', '2', '4', '5', '6', '3'], names: { 1: 'Règle graduée', 2: 'Vernier', 3: 'Vis de blocage', 4: 'Cale', 5: 'Vis', 6: 'Vis' }, groups: [], e: { sup: '1', parts: ['2', '4', '5', '6', '3'] } }
};
function grapheOps(cfg) {
  const id = uid('gr'), rowH = 30, Y = (r) => 26 + cfg.rows.indexOf(r) * rowH;
  const ops = [], out = {};
  ops.push({ svg: `<defs>${arrowDef(id, 'var(--orange-d)')}</defs>` + cfg.rows.map((r) => `<g><rect x="4" y="${Y(r) - 11}" width="30" height="22" rx="4" class="gr-box"/><text x="19" y="${Y(r) + 5}" text-anchor="middle" class="w-t">${r}</text></g>`).join(''), cap: `Sur l'<b>ordonnée</b> : les <b>composants</b> (repères). Sur l'<b>abscisse</b> : l'<b>ordre</b> de montage, de gauche à droite.` });
  let x = 64;
  const line = (x1, y1, x2, y2, cls) => `<path class="${cls}" d="M${x1} ${y1} H${x2}${y2 !== y1 ? ` V${y2 + (y2 > y1 ? -3 : 3)}` : ''}"${cls.includes('arr') ? ` marker-end="url(#${id})"` : ''}/>`;
  const all = [...cfg.groups, { ...cfg.e, id: 'E', final: true }];
  for (const g of all) {
    const ys = Y(g.sup), endX = x + g.parts.length * 34 + 6;
    ops.push({ svg: line(34, ys, endX, ys, 'gr-sup'), cap: `${g.final ? 'Ensemble <b>E</b>' : 'Sous-ensemble <b>' + g.id + '</b>'} : on choisit <b>${g.sup}</b>${cfg.names ? ' (' + cfg.names[g.sup] + ')' : ''} comme <b>support</b> de montage (trait fort).` });
    g.parts.forEach((pt, j) => {
      const px = x + 20 + j * 34;
      const src = out[pt] ? out[pt] : { x: 34, y: Y(pt) };
      ops.push({ svg: line(src.x, src.y, px, ys, 'gr-l arr'), cap: out[pt] ? `Le sous-ensemble <b>${pt}</b> se monte sur <b>${g.sup}</b>.` : `On monte <b>${pt}</b>${cfg.names ? ' (' + cfg.names[pt] + ')' : ''} sur ${j ? 'l\'ensemble' : '<b>' + g.sup + '</b>'}.` });
    });
    const bxX = endX;
    ops[ops.length - 1].svg += `<g class="tw-pop"><rect x="${bxX}" y="${ys - 13}" width="34" height="26" rx="5" class="gr-se${g.final ? ' e' : ''}"/><text x="${bxX + 17}" y="${ys + 5}" text-anchor="middle" class="w-t">${g.id}</text></g>`;
    out[g.id] = { x: bxX + 34, y: ys };
    x = bxX + 40;
  }
  ops[ops.length - 1].cap += ' Le montage est terminé : c\'est l\'ensemble <b>E</b>.';
  return { ops, w: x + 10, h: 26 + cfg.rows.length * rowH };
}
function graphe(el, o = {}) {
  const { ops, w, h } = grapheOps(GRAPHES[o.g || 'serrage']);
  const frames = ops.map((_, i) => ({ svg: ops.slice(0, i + 1).map((x) => x.svg).join(''), cap: ops[i].cap }));
  const st = stepper(el, `0 0 ${Math.max(w, 240)} ${h}`, frames);
  return st;
}

/* tableau du graphe de démontage, rempli ligne par ligne */
export const DEMONTAGE = {
  serrage: { cols: ['1', '2', '3', '4', '5', '6'], rows: [['6', [0], 'Enlever', 'Pointeau + maillet'], ['(3,4,5)', [1], 'Manœuvrer (dévisser)', ''], ['5', [2], 'Enlever', 'Une pince'], ['4', [3], 'Enlever', ''], ['2', [4], 'Enlever', ''], ['1', [5], 'Il reste le socle', '']] },
  ve: { cols: ['1', '2', '3', '4', '5', '6'], rows: [['6', [0], 'Manœuvrer', 'Clé plate'], ['5', [1], 'Manœuvrer', 'Tournevis'], ['2', [2], 'Manœuvrer', ''], ['4', [3], 'Enlever', ''], ['3', [4], 'Enlever', ''], ['1', [5], 'Enlever (reste le corps)', '']] },
  pied: { cols: ['1', '2', '3', '4', '5', '6'], rows: [['3', [0], 'Manœuvrer (dévisser)', 'À la main'], ['5', [1], 'Manœuvrer', 'Tournevis'], ['6', [2], 'Manœuvrer', 'Tournevis'], ['2', [3], 'Enlever (translation)', ''], ['4', [4], 'Enlever', ''], ['1', [5], 'Il reste la règle', '']] }
};
function tableDem(el, o = {}) {
  const d = DEMONTAGE[o.g || 'serrage'];
  const w = frame(el, `<div class="tw-dem"><table><thead><tr><th>Ordre de démontage</th>${d.cols.map((c) => `<th>${c}</th>`).join('')}<th>Étapes</th><th>Matériels</th></tr></thead><tbody>${d.rows.map((r) => `<tr><td><b>${r[0]}</b></td>${d.cols.map((_, j) => `<td>${r[1].includes(j) ? '<i>✕</i>' : ''}</td>`).join('')}<td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table></div>
    <div class="w-row"><button type="button" class="w-btn" data-a="prev" aria-label="Ligne précédente">‹</button><div class="w-dots">${d.rows.map(() => '<span></span>').join('')}</div><button type="button" class="w-btn primary" data-a="next">Ligne suivante</button></div>`);
  const trs = $$('tbody tr', w), dots = $$('.w-dots span', w); let i = 0;
  const show = () => { trs.forEach((t, j) => t.classList.toggle('vis', j <= i)); dots.forEach((x, j) => x.classList.toggle('on', j === i)); };
  w.addEventListener('click', (e) => { const a = e.target.closest('button[data-a]'); if (!a) return; i = a.dataset.a === 'prev' ? Math.max(0, i - 1) : (i + 1) % d.rows.length; show(); });
  show();
  return () => {};
}

/* ======================= DESSIN DE DÉFINITION ======================= */
const fit = (svg, w, h, pad = 8, x0 = 0, y0 = 0) => `<svg class="w-svg" viewBox="${x0 - pad} ${y0 - pad} ${w + 2 * pad} ${h + 2 * pad}">${svg}</svg>`;
const isoFig = (p, o = {}) => { const r = isoSvg(p, { s: o.s || 15, ...o }); const b = r.box; return { svg: r.svg, box: b, P: r.P }; };
const eyeArrow = (P, p, vk) => {
  const c = [p.nx / 2, p.ny / 2, p.nz / 2], d = { F: [0, 0, 1], D: [1, 0, 0], G: [-1, 0, 0], H: [0, 1, 0] }[vk];
  const R = { F: p.nz / 2, D: p.nx / 2, G: p.nx / 2, H: p.ny / 2 }[vk];
  const a = P(c[0] + d[0] * (R + 3.2), c[1] + d[1] * (R + 3.2), c[2] + d[2] * (R + 3.2)), b = P(c[0] + d[0] * (R + 0.9), c[1] + d[1] * (R + 0.9), c[2] + d[2] * (R + 0.9));
  const col = { F: 'var(--primary)', D: 'var(--ok-d)', G: 'var(--purple)', H: 'var(--orange-d)' }[vk];
  return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="3.2" marker-end="url(#eye${vk})"/><circle cx="${a[0]}" cy="${a[1]}" r="11" fill="${col}"/><text x="${a[0]}" y="${a[1] + 5}" text-anchor="middle" fill="#fff" font-weight="900" font-size="14" font-family="var(--f-display)">${vk}</text>`;
};
const eyeDefs = () => ['F', 'D', 'G', 'H'].map((k) => arrowDef('eye' + k, { F: 'var(--primary)', D: 'var(--ok-d)', G: 'var(--purple)', H: 'var(--orange-d)' }[k])).join('');
const isoWithEyes = (p, eyes, s = 15) => {
  const r = isoFig(p, { s }), b = r.box, m = 3.4 * s;
  return `<svg class="w-svg tw-iso" viewBox="${b[0] - m} ${b[1] - m} ${b[2] + 2 * m} ${b[3] + 2 * m}"><defs>${eyeDefs()}</defs>${r.svg}${eyes.map((k) => eyeArrow(r.P, p, k)).join('')}</svg>`;
};

/* la boîte en verre (3D) */
function projCube(el, o = {}) {
  const keys = o.pieces || ['support', 'epaulement', 'equerre'];
  const CAP = [
    'On place la pièce dans une <b>boîte en verre</b>. On choisit la vue principale : la <b>vue de face F</b>. Fais tourner avec le doigt !',
    '<b>Vue de face F</b> : on regarde la pièce <b>de face</b>, perpendiculairement. Chaque arête se projette (flèches orange) sur le <b>fond</b> de la boîte.',
    '<b>Vue de droite D</b> : l\'œil est à <b>droite</b>… et la vue se projette sur la paroi <b>opposée</b>, celle de <b>gauche</b> !',
    '<b>Vue de dessus H</b> : l\'œil est <b>en haut</b>, la vue se projette sur le <b>sol</b>. Les arêtes cachées sont en traits interrompus.',
    'On <b>déplie</b> la boîte : la paroi de gauche tourne vers la gauche, le sol tourne vers le bas…',
    'Résultat (projection <b>européenne</b>) : <b>D à gauche de F</b>, <b>H sous F</b>. Les vues restent <b>alignées</b>.'
  ];
  const w = frame(el, `<div class="pc-stage"><p class="pc-wait">Montage de la boîte en verre…</p></div><div class="w-chips">${keys.map((k, i) => `<button type="button" data-k="${k}" class="${i ? '' : 'on'}">${PIECES[k].name}</button>`).join('')}</div><p class="w-cap"></p><div class="w-row"><button type="button" class="w-btn" data-a="prev" aria-label="Étape précédente">‹</button><div class="w-dots">${CAP.map(() => '<span></span>').join('')}</div><button type="button" class="w-btn primary" data-a="next">Étape suivante</button></div><div class="pc-flat"></div>`);
  const stage = $('.pc-stage', w), cap = $('.w-cap', w), dots = $$('.w-dots span', w), flat = $('.pc-flat', w);
  let api = null, i = 0, dead = false, key = keys[0];
  const show = () => {
    cap.innerHTML = CAP[i]; dots.forEach((d, j) => d.classList.toggle('on', j === i)); api && api.go(i);
    if (i === CAP.length - 1) { const L = layoutSvg(PIECES[key], { s: 16, rappel: true }); flat.innerHTML = `<p class="tw-note"><b>Le même dessin au propre</b>, avec les lignes de rappel :</p>` + fit(L.svg, L.w, L.h, 12, -12); } else flat.innerHTML = '';
  };
  import('../three/projCube.js').then((m) => {
    if (dead) return;
    try { api = m.createProjCube(stage); api.setPiece(PIECES[key]); $('.pc-wait', w)?.remove(); show(); } catch (e) { console.warn(e); $('.pc-wait', w).textContent = 'La 3D ne marche pas sur cet appareil : regarde les vues dessinées dans les étapes suivantes.'; }
  }).catch(() => { const x = $('.pc-wait', w); if (x) x.textContent = 'La 3D n\'a pas pu se charger.'; });
  w.addEventListener('click', (e) => {
    const c = e.target.closest('button[data-k]');
    if (c) { key = c.dataset.k; $$('button[data-k]', w).forEach((x) => x.classList.toggle('on', x === c)); if (api) { api.setPiece(PIECES[key]); } i = 0; show(); return; }
    const a = e.target.closest('button[data-a]'); if (!a) return;
    i = a.dataset.a === 'prev' ? Math.max(0, i - 1) : (i + 1) % CAP.length; show();
  });
  cap.innerHTML = CAP[0];
  return () => { dead = true; api && api.destroy(); };
}

/* la pièce + ses 3 vues, au choix */
function vues(el, o = {}) {
  const keys = o.pieces || ['equerre', 'marche', 'rainure', 'tenon', 'caché', 'support'];
  const w = frame(el, `<div class="w-chips">${keys.map((k, i) => `<button type="button" data-k="${k}" class="${i ? '' : 'on'}">${PIECES[k].name}</button>`).join('')}</div><div class="tw-pair"><div class="tw-isob"></div><div class="tw-lay"></div></div><div class="w-row"><button type="button" class="w-btn" data-a="rap">Lignes de rappel</button></div>`);
  let key = keys[0], rap = false;
  const show = () => {
    const p = PIECES[key];
    $('.tw-isob', w).innerHTML = isoWithEyes(p, ['F', 'D', 'H']);
    const L = layoutSvg(p, { s: 15, rappel: rap });
    $('.tw-lay', w).innerHTML = fit(L.svg, L.w, L.h, 12, -10);
    $('[data-a="rap"]', w).classList.toggle('on', rap);
  };
  w.addEventListener('click', (e) => {
    const c = e.target.closest('button[data-k]'); if (c) { key = c.dataset.k; $$('button[data-k]', w).forEach((x) => x.classList.toggle('on', x === c)); show(); }
    if (e.target.closest('[data-a="rap"]')) { rap = !rap; show(); }
  });
  show();
  return () => {};
}

/* les règles d'alignement, pas à pas */
function rappel(el, o = {}) {
  const p = PIECES[o.piece || 'support'], s = 15;
  const L = (show, R) => { const x = layoutSvg(p, { s, show, views: ['D', 'F', 'H'], rappel: R }); return x; };
  const base = L(['D', 'F', 'H']);
  const vb = `-14 -4 ${base.w + 28} ${base.h + 16}`;
  const f = (show, R, cap) => ({ svg: L(show, R).svg, cap });
  return stepper(el, vb, [
    f(['F'], {}, 'On commence par la <b>vue de face F</b> : elle montre le plus de détails.'),
    f(['F', 'H'], { h: 1 }, 'La <b>vue de dessus H</b> se place <b>sous</b> F. Les <b>lignes de rappel</b> verticales : F et H ont la même <b>longueur</b>.'),
    f(['D', 'F', 'H'], { h: 1, d: 1 }, 'La <b>vue de droite D</b> se place <b>à gauche</b> de F. Lignes de rappel horizontales : F et D ont la même <b>hauteur</b>.'),
    f(['D', 'F', 'H'], { h: 1, d: 1, d45: 1 }, 'D et H ont la même <b>profondeur</b> : on la reporte avec la <b>droite à 45°</b>.'),
    f(['D', 'F', 'H'], {}, 'Arêtes vues : <b>trait fort</b>. Arêtes cachées : <b>trait interrompu fin</b>. Axes : <b>trait mixte fin</b> (rouge ici).')
  ]);
}

/* types de traits */
function traits(el) {
  const R = [['vw-f', 'Trait continu fort', 'arêtes et contours vus'], ['vw-c', 'Trait interrompu fin', 'arêtes et contours cachés'], ['vw-a', 'Trait mixte fin', 'axes, plans de symétrie, traces de plan de coupe'], ['vw-r', 'Trait continu fin', 'hachures, lignes de rappel, lignes de cote, fond des filets']];
  frame(el, `<div class="tw-traits">${R.map(([c, t, u]) => `<div><svg viewBox="0 0 90 14"><line class="${c}" x1="4" y1="7" x2="86" y2="7"${c === 'vw-r' ? ' style="stroke:var(--ink);stroke-dasharray:none;opacity:1"' : ''}/></svg><b>${t}</b><small>${u}</small></div>`).join('')}</div>`);
  return () => {};
}

/* ---------- exercices ---------- */
const sig = (p, vk) => { const L = viewLines(p, vk); return JSON.stringify([L.U, L.W, L.segs.map((x) => x.k + x.a + x.b).sort(), L.circles.map((c) => c.k + c.c + c.r).sort()]); };
const POOL = ['equerre', 'marche', 'rainure', 'tenon', 'entaille', 'coin', 'caché', 'support', 'perce', 'epaulement', 'morsFixe'];
function trouveVue(el, o = {}) {
  const ROUNDS = o.rounds || 4, ask = o.ask || ['D', 'H', 'D', 'F', 'G', 'H'];
  const w = frame(el, `<p class="tw-q"></p><div class="tw-isob"></div><div class="tw-opts"></div><p class="w-cap"></p><div class="tw-prog"></div>`);
  let r = 0, mistakes = 0, lock = false;
  const used = shuffle(POOL);
  function round() {
    lock = false;
    const key = used[r % used.length], p = PIECES[key], vk = ask[r % ask.length];
    const good = sig(p, vk), cands = [{ p, vk, ok: true }];
    const seen = new Set([good]);
    const tries = shuffle([...['F', 'D', 'G', 'H'].filter((x) => x !== vk).map((x) => ({ p, vk: x })), ...shuffle(POOL.filter((x) => x !== key)).slice(0, 4).map((k) => ({ p: PIECES[k], vk }))]);
    for (const c of tries) { if (cands.length >= 4) break; const sgn = sig(c.p, c.vk); if (!seen.has(sgn)) { seen.add(sgn); cands.push(c); } }
    $('.tw-q', w).innerHTML = `Quelle est la <b>${VIEW_NAMES[vk].toLowerCase()}</b> (${vk}) de cette pièce ?`;
    $('.tw-isob', w).innerHTML = isoWithEyes(p, vk === 'F' ? ['F'] : ['F', vk]);
    const opts = shuffle(cands);
    $('.tw-opts', w).innerHTML = opts.map((c, i) => { const v = viewSvg(c.p, c.vk, { s: 12 }); return `<button type="button" class="tw-opt" data-i="${i}">${fit(v.svg, v.w, v.h, 8)}</button>`; }).join('');
    $('.w-cap', w).innerHTML = '';
    $('.tw-prog', w).innerHTML = Array.from({ length: ROUNDS }, (_, j) => `<span class="${j < r ? 'done' : j === r ? 'on' : ''}"></span>`).join('');
    $('.tw-opts', w).onclick = (e) => {
      const b = e.target.closest('.tw-opt'); if (!b || lock) return; lock = true;
      const c = opts[+b.dataset.i];
      if (c.ok) { b.classList.add('good'); o.onHit && o.onHit(true); $('.w-cap', w).innerHTML = '✅ Bravo !'; }
      else {
        mistakes++; o.onHit && o.onHit(false); b.classList.add('bad'); $$('.tw-opt', w)[opts.findIndex((x) => x.ok)].classList.add('good');
        $('.w-cap', w).innerHTML = c.p === p ? `❌ Ça, c'est la <b>${VIEW_NAMES[c.vk].toLowerCase()}</b>. ${(c.vk === 'G' && vk === 'D') || (c.vk === 'D' && vk === 'G') ? 'Piège : D et G sont <b>symétriques</b> !' : ''}` : '❌ Ce dessin ne correspond pas à cette pièce. Compare les contours et les traits cachés.';
      }
      setTimeout(() => { r++; if (r >= ROUNDS && o.quiz) { o.onDone && o.onDone(mistakes); $('.tw-prog', w).innerHTML = Array.from({ length: ROUNDS }, () => '<span class="done"></span>').join(''); return; } round(); }, c.ok ? 1100 : 2600);
    };
  }
  round();
  return () => { lock = true; };
}

function traitQuiz(el, o = {}) {
  const ROUNDS = o.rounds || 5;
  const pool = [];
  for (const k of POOL) for (const vk of ['F', 'D', 'H']) { const L = viewLines(PIECES[k], vk); const v = L.segs.filter((s) => s.k === 'v' && Math.hypot(s.a[0] - s.b[0], s.a[1] - s.b[1]) >= 1), h = L.segs.filter((s) => s.k === 'h' && Math.hypot(s.a[0] - s.b[0], s.a[1] - s.b[1]) >= 1); if (h.length) pool.push({ k, vk, v, h }); }
  const w = frame(el, `<p class="tw-q">Le trait <b class="tw-or">orange</b>, il se dessine comment ?</p><div class="tw-pair"><div class="tw-isob"></div><div class="tw-lay"></div></div><div class="tw-ans"><button type="button" class="w-btn" data-a="v">━━ Trait fort<small>arête vue</small></button><button type="button" class="w-btn" data-a="h">╍╍ Trait interrompu fin<small>arête cachée</small></button></div><p class="w-cap"></p><div class="tw-prog"></div>`);
  let r = 0, mistakes = 0, lock = false;
  const order = shuffle(pool);
  function round() {
    lock = false;
    const q = order[r % order.length], p = PIECES[q.k], want = Math.random() < 0.5 ? 'h' : 'v', seg = shuffle(want === 'h' ? q.h : q.v)[0];
    const s = 16, v = viewSvg(p, q.vk, { s, hidden: false }), H = v.h;
    const X = (u) => u * s, Y = (vv) => H - vv * s;
    const hi = `<line class="tw-hi" x1="${X(seg.a[0])}" y1="${Y(seg.a[1])}" x2="${X(seg.b[0])}" y2="${Y(seg.b[1])}"/>`;
    const others = viewSvg(p, q.vk, { s }).svg;
    $('.tw-isob', w).innerHTML = isoWithEyes(p, q.vk === 'F' ? ['F'] : ['F', q.vk], 13);
    $('.tw-lay', w).innerHTML = `<p class="tw-vn">${VIEW_NAMES[q.vk]}</p>` + fit(`<g class="tw-dim">${others}</g>${hi}`, v.w, v.h, 10);
    $('.w-cap', w).innerHTML = '';
    $('.tw-prog', w).innerHTML = Array.from({ length: ROUNDS }, (_, j) => `<span class="${j < r ? 'done' : j === r ? 'on' : ''}"></span>`).join('');
    $('.tw-ans', w).onclick = (e) => {
      const b = e.target.closest('button[data-a]'); if (!b || lock) return; lock = true;
      const ok = b.dataset.a === seg.k;
      if (!ok) mistakes++;
      o.onHit && o.onHit(ok);
      b.classList.add(ok ? 'good' : 'bad');
      $('.w-cap', w).innerHTML = seg.k === 'h' ? `${ok ? '✅' : '❌'} Cette arête est <b>cachée</b> par la matière : <b>trait interrompu fin</b>.` : `${ok ? '✅' : '❌'} On voit directement cette arête : <b>trait continu fort</b>.`;
      setTimeout(() => { b.classList.remove('good', 'bad'); r++; if (r >= ROUNDS && o.quiz) { o.onDone && o.onDone(mistakes); return; } round(); }, ok ? 1200 : 2400);
    };
  }
  round();
  return () => { lock = true; };
}

/* ---------- la coupe simple ---------- */
function coupe(el, o = {}) {
  const p = PIECES[o.piece || 'support'], cut = 3, s = 15, hid = uid('ih');
  const defs = `<defs><pattern id="${hid}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#FFE3E6"/><line x1="0" y1="0" x2="0" y2="6" stroke="#13214A" stroke-width="1.2"/></pattern></defs>`;
  const full = isoSvg(p, { s, from: 'fl' }), kept = isoSvg(p, { s, from: 'fl', cut, hatch: hid }), gone = isoSvg(p, { s, from: 'fl', cut, part: 'front' });
  const P = full.P, plane = [[cut, -0.6, -0.8], [cut, p.ny + 0.8, -0.8], [cut, p.ny + 0.8, p.nz + 0.8], [cut, -0.6, p.nz + 0.8]].map((q) => P(...q).join(',')).join(' ');
  const b = full.box, vbIso = [b[0] - 70, b[1] - 20, b[2] + 90, b[3] + 40];
  const isoFrame = (body) => `<svg class="w-svg" viewBox="${vbIso.join(' ')}">${defs}${body}</svg>`;
  const lay = (cutG) => {
    const L = layoutSvg(p, { s, views: ['F', 'G'], cut: cutG ? { G: cut } : {}, labelText: (k) => (cutG ? (k === 'G' ? 'A-A' : '') : k) });
    let trace = '';
    if (cutG) {
      const x = L.pos.F[0] + cut * s, y0 = L.pos.F[1] - 12, y1 = L.pos.F[1] + L.Hh.F + 12;
      trace = `<defs>${arrowDef('ca' + hid, 'var(--ink)')}</defs><line class="vw-a" x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" style="stroke:var(--ink)"/><path d="M${x} ${y0} v6 M${x} ${y1} v-6" stroke="var(--ink)" stroke-width="3.4"/><path d="M${x} ${y0 + 2} H${x + 14}" stroke="var(--ink)" stroke-width="1.6" marker-end="url(#ca${hid})"/><path d="M${x} ${y1 - 2} H${x + 14}" stroke="var(--ink)" stroke-width="1.6" marker-end="url(#ca${hid})"/><text x="${x + 20}" y="${y0 + 6}" class="w-t">A</text><text x="${x + 20}" y="${y1 + 2}" class="w-t">A</text>`;
    }
    return `<svg class="w-svg" viewBox="-10 -12 ${L.w + 34} ${L.h + 28}">${L.svg}${trace}</svg>`;
  };
  const frames = [
    { svg: isoFrame(full.svg), cap: 'Cette pièce a un <b>trou</b> et une <b>rainure</b>. Dans les vues normales, l\'intérieur est en traits cachés : pas facile à lire !' },
    { svg: isoFrame(full.svg + `<polygon points="${plane}" fill="rgba(47,107,255,.22)" stroke="var(--primary)" stroke-width="2" stroke-dasharray="10 3 2 3"/>` + `<text class="w-t" text-anchor="start" x="${vbIso[0] + 6}" y="${vbIso[1] + 16}">plan de coupe A-A</text>`), cap: 'On imagine un <b>plan de coupe</b> A-A qui traverse la pièce, ici au milieu du trou.' },
    { svg: isoFrame(`<g opacity=".28" transform="translate(-46 12)">${gone.svg}</g>` + kept.svg), cap: 'On <b>enlève</b> la partie située entre l\'observateur et le plan. La matière coupée est <b>hachurée</b>.' },
    { svg: lay(false), cap: 'Sans coupe : la vue de gauche G montre le trou en <b>traits interrompus</b> (cachés).' },
    { svg: lay(true), cap: 'Avec la <b>coupe A-A</b> : le trou apparaît en <b>traits forts</b>, la matière coupée est <b>hachurée</b> et on <b>ne dessine plus les traits cachés</b>. Le plan est indiqué sur la vue de face (trait mixte, flèches, lettres A).' }
  ];
  const w = frame(el, `<div class="tw-cpw"></div><p class="w-cap"></p><div class="w-row"><button type="button" class="w-btn" data-a="prev" aria-label="Étape précédente">‹</button><div class="w-dots">${frames.map(() => '<span></span>').join('')}</div><button type="button" class="w-btn primary" data-a="next">Étape suivante</button></div>`);
  let i = 0; const box = $('.tw-cpw', w), cap = $('.w-cap', w), dots = $$('.w-dots span', w);
  const show = () => { box.innerHTML = frames[i].svg; box.classList.remove('w-fade'); void box.offsetWidth; box.classList.add('w-fade'); cap.innerHTML = frames[i].cap; dots.forEach((d, j) => d.classList.toggle('on', j === i)); };
  w.addEventListener('click', (e) => { const a = e.target.closest('button[data-a]'); if (!a) return; i = a.dataset.a === 'prev' ? (i + frames.length - 1) % frames.length : (i + 1) % frames.length; show(); });
  show();
  return () => {};
}

/* ---------- filetage et taraudage ---------- */
function filetage(el) {
  const hid = uid('fh');
  const defs = `<defs><pattern id="${hid}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="var(--ink)" stroke-width="1.1"/></pattern></defs>`;
  const F = 'stroke="var(--ink)" stroke-width="2.6" fill="none" stroke-linecap="round"', f = 'stroke="var(--ink)" stroke-width="1.1" fill="none"', A = 'stroke="var(--red)" stroke-width="1" stroke-dasharray="10 3 2 3"';
  const real = `<path d="M30 70 H70 V40 H82 V100 H70 V70" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2"/>` + `<path d="M82 52 ${Array.from({ length: 14 }, (_, i) => `L${88 + i * 12} ${i % 2 ? 52 : 46}`).join(' ')} L250 52 V88 ${Array.from({ length: 14 }, (_, i) => `L${244 - i * 12} ${i % 2 ? 88 : 94}`).join(' ')} L82 88Z" fill="var(--cell)" stroke="var(--ink)" stroke-width="2"/>` + Array.from({ length: 13 }, (_, i) => `<line x1="${94 + i * 12}" y1="46" x2="${88 + i * 12}" y2="94" stroke="var(--ink-soft)" stroke-width="1"/>`).join('');
  const conv = (lbl) => `<path d="M30 40 H82 V100 H30Z" fill="var(--cell-2)" stroke="var(--ink)" stroke-width="2.6"/><line x1="82" y1="46" x2="250" y2="46" ${F}/><line x1="82" y1="94" x2="250" y2="94" ${F}/><line x1="250" y1="46" x2="250" y2="94" ${F}/><line x1="246" y1="46" x2="250" y2="50" ${F}/>
    <line x1="82" y1="51" x2="246" y2="51" ${f}/><line x1="82" y1="89" x2="246" y2="89" ${f}/><line x1="176" y1="46" x2="176" y2="94" ${F}/><line x1="20" y1="70" x2="262" y2="70" ${A}/>
    <circle cx="315" cy="70" r="24" ${F}/><path d="M315 49 A21 21 0 1 1 294 70" ${f}/><line x1="285" y1="70" x2="345" y2="70" ${A}/><line x1="315" y1="40" x2="315" y2="100" ${A}/>` + (lbl ? T(130, 30, 'sommet des filets : trait fort', 'w-t') + T(206, 120, 'fond : trait fin', 'w-t-r') + `<line class="lb-line" x1="200" y1="110" x2="200" y2="90"/>` + T(176, 136, 'limite du filetage', 'w-t') + T(315, 125, '¾ de cercle fin', 'w-t-r') : '');
  const nut = (borgne) => {
    if (!borgne) return `<rect x="60" y="30" width="110" height="80" fill="url(#${hid})" stroke="var(--ink)" stroke-width="2.6"/><rect x="60" y="54" width="110" height="32" fill="var(--paper)" stroke="none"/><line x1="60" y1="54" x2="170" y2="54" ${F}/><line x1="60" y1="86" x2="170" y2="86" ${F}/><line x1="60" y1="49" x2="170" y2="49" ${f}/><line x1="60" y1="91" x2="170" y2="91" ${f}/><line x1="50" y1="70" x2="180" y2="70" ${A}/>
      <rect x="236" y="30" width="80" height="80" fill="var(--cell)" stroke="var(--ink)" stroke-width="2.6"/><circle cx="276" cy="70" r="16" ${F}/><path d="M276 49 A21 21 0 1 1 255 70" ${f}/><line x1="246" y1="70" x2="306" y2="70" ${A}/><line x1="276" y1="40" x2="276" y2="100" ${A}/>` + T(115, 132, 'Taraudage débouchant (coupe)', 'w-t');
    return `<path d="M40 30 H190 V110 H40Z" fill="url(#${hid})" stroke="var(--ink)" stroke-width="2.6"/><path d="M40 54 H140 L156 70 L140 86 H40Z" fill="var(--paper)"/><path d="M40 54 H120 M40 86 H120 M120 54 V86" ${F}/><path d="M120 54 H140 L156 70 L140 86 H120" ${F}/><path d="M40 49 H120 M40 91 H120" ${f}/><line x1="30" y1="70" x2="170" y2="70" ${A}/>
      <rect x="236" y="30" width="80" height="80" fill="var(--cell)" stroke="var(--ink)" stroke-width="2.6"/><circle cx="276" cy="70" r="16" ${F}/><path d="M276 49 A21 21 0 1 1 255 70" ${f}/><line x1="246" y1="70" x2="306" y2="70" ${A}/><line x1="276" y1="40" x2="276" y2="100" ${A}/>` + T(115, 132, 'Taraudage borgne (coupe)', 'w-t') + T(176, 24, 'cône du foret', 'w-t-r');
  };
  return stepper(el, '0 0 360 145', [
    { svg: defs + real, cap: 'Une vraie <b>vis</b> : le filet s\'enroule en <b>hélice</b> sur la tige. Le dessiner tel quel serait beaucoup trop long…' },
    { svg: defs + conv(true), cap: '<b>Filetage</b> (représentation conventionnelle, normalisée <b>ISO</b>) : le <b>sommet</b> des filets en <b>trait fort</b>, le <b>fond</b> en <b>trait continu fin</b>. Vu de bout : cercle fort + <b>¾ de cercle fin</b>.' },
    { svg: defs + nut(false), cap: 'Le <b>taraudage</b> est un filetage <b>intérieur</b> (dans un écrou), souvent dessiné <b>en coupe</b>. Les hachures vont jusqu\'au <b>sommet</b> des filets (trait fort, à l\'intérieur) ; le fond est en trait fin. Ici, un <b>taraudage débouchant</b> : il traverse toute la pièce.' },
    { svg: defs + nut(true), cap: '<b>Taraudage borgne</b> : il ne traverse pas. Le trou percé est plus profond que le taraudage et finit par le <b>cône</b> du foret (120°).' }
  ]);
}

/* ---------- cotation d'encombrement ---------- */
function encombrement(el, o = {}) {
  const p = PIECES[o.piece || 'support'], s = 18, mm = 5;
  const L = layoutSvg(p, { s, views: ['D', 'F'], labels: true });
  const did = uid('dm');
  const dim = (x1, y1, x2, y2, txt, ext) => {
    const hor = y1 === y2, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `<g class="tw-pop">${ext}<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--red)" stroke-width="1.4" marker-start="url(#${did})" marker-end="url(#${did})"/><text x="${hor ? mx : mx - 8}" y="${hor ? my - 6 : my}" class="w-t-r" text-anchor="middle"${hor ? '' : ` transform="rotate(-90 ${mx - 8} ${my})"`}>${txt}</text></g>`;
  };
  const F = L.pos.F, D = L.pos.D, Wd = L.W.D, Hf = L.Hh.F, Wf = L.W.F;
  const ext = (pts) => pts.map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="var(--red)" stroke-width=".8"/>`).join('');
  const dL = dim(F[0], F[1] + Hf + 22, F[0] + Wf, F[1] + Hf + 22, `L = ${p.nx * mm}`, ext([[F[0], F[1] + Hf + 4, F[0], F[1] + Hf + 28], [F[0] + Wf, F[1] + Hf + 4, F[0] + Wf, F[1] + Hf + 28]]));
  const dH = dim(F[0] + Wf + 22, F[1], F[0] + Wf + 22, F[1] + Hf, `H = ${p.ny * mm}`, ext([[F[0] + Wf + 4, F[1], F[0] + Wf + 28, F[1]], [F[0] + Wf + 4, F[1] + Hf, F[0] + Wf + 28, F[1] + Hf]]));
  const dl = dim(D[0], D[1] + Hf + 22, D[0] + Wd, D[1] + Hf + 22, `l = ${p.nz * mm}`, ext([[D[0], D[1] + Hf + 4, D[0], D[1] + Hf + 28], [D[0] + Wd, D[1] + Hf + 4, D[0] + Wd, D[1] + Hf + 28]]));
  const head = `<defs><marker id="${did}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9z" fill="var(--red)"/></marker></defs>`;
  const vb = `-10 -4 ${L.w + 60} ${L.h + 50}`;
  return stepper(el, vb, [
    { svg: head + L.svg, cap: 'La <b>cotation d\'encombrement</b> donne les dimensions <b>maximales</b> (hors tout) de la pièce : <b>longueur × hauteur × largeur</b>.' },
    { svg: head + L.svg + dL, cap: '<b>Longueur L</b> : la plus grande dimension horizontale, sur la vue de face.' },
    { svg: head + L.svg + dL + dH, cap: '<b>Hauteur H</b> : la plus grande dimension verticale.' },
    { svg: head + L.svg + dL + dH + dl, cap: '<b>Largeur l</b> (profondeur) : elle se lit sur la vue de droite (ou de dessus). Ici : <b>' + p.nx * mm + ' × ' + p.ny * mm + ' × ' + p.nz * mm + ' mm</b>. Les cotes sont en mm, sans unité écrite.' }
  ]);
}

export const technoWidgets2 = { graphe, tableDem, projCube, vues, rappel, traits, trouveVue, traitQuiz, coupe, filetage, encombrement };
