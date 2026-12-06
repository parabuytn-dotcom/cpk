/* Dessin technique automatique d'une pièce « en cubes » (1 unité = 1 cube) :
   - vues en projection orthogonale européenne (F, D, G, H) avec arêtes vues (trait fort) et cachées (trait interrompu fin),
   - perçages (cercles + traits d'axe), lamages,
   - coupe simple (hachures, plus de traits cachés),
   - perspective isométrique (avec partie coupée écartée).
   Axes : x vers la droite, y vers le haut, z vers l'observateur (l'avant de la pièce). */

/* ---------- la pièce ---------- */
export function makePiece({ name, n: [nx, ny, nz], add = [], sub = [], holes = [] }) {
  const occ = new Uint8Array(nx * ny * nz);
  const set = (b, v) => { for (let i = b[0]; i < b[1]; i++) for (let j = b[2]; j < b[3]; j++) for (let k = b[4]; k < b[5]; k++) if (i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz) occ[(i * ny + j) * nz + k] = v; };
  add.forEach((b) => set(b, 1)); sub.forEach((b) => set(b, 0));
  const has = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz && occ[(i * ny + j) * nz + k] === 1;
  return { name, nx, ny, nz, occ, has, holes };
}

/* Chaque vue : (u, v) = coordonnées du dessin (v vers le haut), d = profondeur depuis l'observateur. */
const VIEWS = {
  F: { name: 'Vue de face', U: (p) => p.nx, V: (p) => p.ny, D: (p) => p.nz, map: (p, x, y, z) => [x, y, p.nz - z], ax: { x: 'u', y: 'v', z: 'd' } },
  H: { name: 'Vue de dessus', U: (p) => p.nx, V: (p) => p.nz, D: (p) => p.ny, map: (p, x, y, z) => [x, p.nz - z, p.ny - y], ax: { x: 'u', z: 'v', y: 'd' } },
  D: { name: 'Vue de droite', U: (p) => p.nz, V: (p) => p.ny, D: (p) => p.nx, map: (p, x, y, z) => [p.nz - z, y, p.nx - x], ax: { z: 'u', y: 'v', x: 'd' } },
  G: { name: 'Vue de gauche', U: (p) => p.nz, V: (p) => p.ny, D: (p) => p.nx, map: (p, x, y, z) => [z, y, x], ax: { z: 'u', y: 'v', x: 'd' } }
};
export const VIEW_NAMES = { F: 'Vue de face', H: 'Vue de dessus', D: 'Vue de droite', G: 'Vue de gauche' };

/* colonne de cubes vue à travers la cellule (u, v), du plus proche au plus loin */
function columns(p, vk) {
  const V = VIEWS[vk], U = V.U(p), W = V.V(p), Dn = V.D(p);
  const cols = Array.from({ length: U * W }, () => new Uint8Array(Dn));
  for (let i = 0; i < p.nx; i++) for (let j = 0; j < p.ny; j++) for (let k = 0; k < p.nz; k++) {
    if (!p.has(i, j, k)) continue;
    const [u, v, d] = V.map(p, i + 0.5, j + 0.5, k + 0.5);
    cols[Math.floor(u) * W + Math.floor(v)][Math.floor(d)] = 1;
  }
  return { cols, U, W, Dn };
}

/* Arêtes d'une vue. cut = profondeur du plan de coupe (on enlève tout ce qui est devant). */
export function viewLines(p, vk, { cut = null } = {}) {
  const { cols, U, W, Dn } = columns(p, vk), p0 = cut ?? 0;
  const empty = new Uint8Array(Dn);
  const col = (u, v) => (u < 0 || v < 0 || u >= U || v >= W ? empty : cols[u * W + v]);
  const kind = (a, b) => {
    for (let d = p0; d < Dn; d++) if (a[d] !== b[d]) {
      for (let e = p0; e < d; e++) if (a[e]) return 'h';
      return 'v';
    }
    return null;
  };
  const segs = [];
  const run = (fixed, len, f, mk) => {
    let cur = null, s = 0;
    for (let t = 0; t <= len; t++) {
      const k = t < len ? f(t) : null;
      if (k !== cur) { if (cur) segs.push(mk(s, t, cur)); cur = k; s = t; }
    }
  };
  for (let u = 0; u <= U; u++) run(u, W, (v) => kind(col(u - 1, v), col(u, v)), (a, b, k) => ({ k, a: [u, a], b: [u, b] }));
  for (let v = 0; v <= W; v++) run(v, U, (u) => kind(col(u, v - 1), col(u, v)), (a, b, k) => ({ k, a: [a, v], b: [b, v] }));
  const cutCells = [];
  if (cut != null) for (let u = 0; u < U; u++) for (let v = 0; v < W; v++) if (col(u, v)[p0]) cutCells.push([u, v]);
  /* perçages */
  const V = VIEWS[vk], extra = [], axes = [], circles = [], voids = [];
  for (const h of p.holes) {
    const role = V.ax[h.a];
    const ends = [h.s[0], h.s[1]].map((s) => { const q = { x: 0, y: 0, z: 0 }; q[h.a] = s; const o = ['x', 'y', 'z'].filter((a) => a !== h.a); q[o[0]] = h.c[0]; q[o[1]] = h.c[1]; return V.map(p, q.x, q.y, q.z); });
    const [cu, cv] = ends[0];
    if (role === 'd') {
      const dn = Math.min(ends[0][2], ends[1][2]);
      const c = col(Math.min(U - 1, Math.floor(cu)), Math.min(W - 1, Math.floor(cv)));
      let first = Dn; for (let d = p0; d < Dn; d++) if (c[d]) { first = d; break; }
      const vis = dn <= first + 1e-6 || (cut != null && dn < p0 && Math.max(ends[0][2], ends[1][2]) > p0);
      if (cut != null && !vis) continue;
      circles.push({ c: [cu, cv], r: h.r, k: vis ? 'v' : 'h' });
      if (h.cb) circles.push({ c: [cu, cv], r: h.cb.r, k: vis && h.cb.top !== false ? 'v' : 'h' });
      const e = Math.max(h.r, h.cb ? h.cb.r : 0) + 0.45;
      axes.push({ a: [cu - e, cv], b: [cu + e, cv] }, { a: [cu, cv - e], b: [cu, cv + e] });
    } else {
      const along = role === 'u' ? 0 : 1, dc = (() => { const q = { x: 0, y: 0, z: 0 }; const o = ['x', 'y', 'z'].filter((a) => a !== h.a); q[o[0]] = h.c[0]; q[o[1]] = h.c[1]; q[h.a] = h.s[0]; return V.map(p, q.x, q.y, q.z)[2]; })();
      let k = 'h';
      if (cut != null) { if (Math.abs(dc - p0) < h.r - 1e-6) k = 'v'; else continue; }
      const lo = Math.min(ends[0][along], ends[1][along]), hi = Math.max(ends[0][along], ends[1][along]);
      const across = ends[0][1 - along];
      const P = (a, b) => (along === 0 ? [a, b] : [b, a]);
      const parts = [];
      if (h.cb) {
        const top = ends[1][along] > ends[0][along] ? hi : lo, sg = top === hi ? -1 : 1, mid = top + sg * h.cb.d;
        parts.push([top, mid, h.cb.r], [mid, top === hi ? lo : hi, h.r]);
        extra.push({ k, a: P(mid, across - h.cb.r), b: P(mid, across - h.r) }, { k, a: P(mid, across + h.r), b: P(mid, across + h.cb.r) });
      } else parts.push([lo, hi, h.r]);
      for (const [s0, s1, r] of parts) {
        extra.push({ k, a: P(s0, across - r), b: P(s1, across - r) }, { k, a: P(s0, across + r), b: P(s1, across + r) });
        if (k === 'v') voids.push({ a: P(Math.min(s0, s1), across - r), b: P(Math.max(s0, s1), across + r) });
      }
      axes.push({ a: P(lo - 0.45, across), b: P(hi + 0.45, across) });
    }
  }
  if (cut != null) {
    /* en coupe, les arêtes masquées par le trou deviennent les bords du trou : on retire les traits qui traversent le vide */
    for (const s of segs) if (s.k === 'v') {
      for (const vd of voids) {
        const x0 = Math.min(vd.a[0], vd.b[0]), x1 = Math.max(vd.a[0], vd.b[0]), y0 = Math.min(vd.a[1], vd.b[1]), y1 = Math.max(vd.a[1], vd.b[1]);
        if (s.a[0] === s.b[0] && s.a[0] >= x0 - 1e-6 && s.a[0] <= x1 + 1e-6 && Math.min(s.a[1], s.b[1]) < y1 && Math.max(s.a[1], s.b[1]) > y0) s.cutBy = [y0, y1];
        if (s.a[1] === s.b[1] && s.a[1] >= y0 - 1e-6 && s.a[1] <= y1 + 1e-6 && Math.min(s.a[0], s.b[0]) < x1 && Math.max(s.a[0], s.b[0]) > x0) s.cutBy = [x0, x1];
      }
    }
  }
  return { U, W, segs: segs.concat(extra), axes, circles, cutCells, voids, hidden: cut == null };
}

/* ---------- rendu SVG d'une vue ---------- */
let uid = 0;
export function viewSvg(p, vk, o = {}) {
  const s = o.s || 18, L = viewLines(p, vk, { cut: o.cut });
  const H = L.W * s, X = (u) => (o.x || 0) + u * s, Y = (v) => (o.y || 0) + H - v * s;
  const id = 'h' + (++uid);
  let g = '';
  if (L.cutCells.length) {
    g += `<defs><pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" class="vw-hl"/></pattern></defs>`;
    g += L.cutCells.map(([u, v]) => `<rect x="${X(u) - 0.3}" y="${Y(v + 1) - 0.3}" width="${s + 0.6}" height="${s + 0.6}" fill="url(#${id})"/>`).join('');
    g += L.voids.map((vd) => `<rect x="${X(Math.min(vd.a[0], vd.b[0]))}" y="${Y(Math.max(vd.a[1], vd.b[1]))}" width="${Math.abs(vd.b[0] - vd.a[0]) * s}" height="${Math.abs(vd.b[1] - vd.a[1]) * s}" class="vw-void"/>`).join('');
  }
  const line = (sg, cls) => {
    if (sg.cutBy) {
      const vert = sg.a[0] === sg.b[0], i = vert ? 1 : 0, lo = Math.min(sg.a[i], sg.b[i]), hi = Math.max(sg.a[i], sg.b[i]), out = [];
      if (sg.cutBy[0] > lo) out.push([lo, Math.min(hi, sg.cutBy[0])]);
      if (sg.cutBy[1] < hi) out.push([Math.max(lo, sg.cutBy[1]), hi]);
      return out.map(([a, b]) => line({ a: vert ? [sg.a[0], a] : [a, sg.a[1]], b: vert ? [sg.a[0], b] : [b, sg.a[1]] }, cls)).join('');
    }
    return `<line class="${cls}" x1="${X(sg.a[0])}" y1="${Y(sg.a[1])}" x2="${X(sg.b[0])}" y2="${Y(sg.b[1])}"${sg.tag ? ` data-e="${sg.tag}"` : ''}/>`;
  };
  if (o.hidden !== false) g += L.segs.filter((x) => x.k === 'h').map((x) => line(x, 'vw-c')).join('') + L.circles.filter((c) => c.k === 'h').map((c) => `<circle class="vw-c" cx="${X(c.c[0])}" cy="${Y(c.c[1])}" r="${c.r * s}"/>`).join('');
  if (o.axes !== false) g += L.axes.map((x) => line(x, 'vw-a')).join('');
  g += L.segs.filter((x) => x.k === 'v').map((x) => line(x, 'vw-f')).join('');
  g += L.circles.filter((c) => c.k === 'v').map((c) => `<circle class="vw-f" cx="${X(c.c[0])}" cy="${Y(c.c[1])}" r="${c.r * s}"/>`).join('');
  return { svg: `<g class="vw">${g}</g>`, w: L.U * s, h: H, L };
}

/* ---------- mise en page européenne : D à gauche de F, G à droite, H en dessous ---------- */
export function layoutSvg(p, o = {}) {
  const s = o.s || 18, gap = o.gap || 2.2 * s, views = o.views || ['D', 'F', 'H'], cut = o.cut || {};
  const Fv = viewSvg(p, 'F', { s, cut: cut.F }), W = { F: Fv.w, D: p.nz * s, G: p.nz * s, H: Fv.w }, Hh = { F: Fv.h, D: Fv.h, G: Fv.h, H: p.nz * s };
  const left = views.includes('D') ? W.D + gap : 0, top = 30;
  const pos = { F: [left, top], D: [0, top], G: [left + W.F + gap, top], H: [left, top + Hh.F + gap] };
  let g = '', lab = '';
  const shown = o.show || views, R = o.rappel === true ? { h: 1, d: 1, d45: 1 } : (o.rappel || {});
  for (const k of shown) {
    const v = viewSvg(p, k, { s, x: pos[k][0], y: pos[k][1], cut: cut[k], hidden: o.hidden });
    g += `<g data-v="${k}">${v.svg}</g>`;
    if (o.labels !== false) lab += `<text class="vw-lab" x="${pos[k][0] + W[k] / 2}" y="${pos[k][1] - 10}" text-anchor="middle">${o.labelText ? o.labelText(k) : k}</text>`;
  }
  let rap = '';
  if (R.h || R.d || R.d45) {
    const corners = (k) => { const Lk = viewLines(p, k); const pts = new Set(); Lk.segs.forEach((x) => { pts.add(x.a.join(',')); pts.add(x.b.join(',')); }); return [...pts].map((t) => t.split(',').map(Number)); };
    const fpts = corners('F');
    if (R.h && shown.includes('H')) { const xs = [...new Set(fpts.map((q) => q[0]))]; rap += xs.map((u) => `<line class="vw-r" x1="${pos.F[0] + u * s}" y1="${pos.F[1] + Hh.F}" x2="${pos.F[0] + u * s}" y2="${pos.H[1]}"/>`).join(''); }
    if (R.d && shown.includes('D')) { const ys = [...new Set(fpts.map((q) => q[1]))]; rap += ys.map((v) => `<line class="vw-r" x1="${W.D}" y1="${pos.F[1] + Hh.F - v * s}" x2="${pos.F[0]}" y2="${pos.F[1] + Hh.F - v * s}"/>`).join(''); }
    if (R.d45 && shown.includes('D') && shown.includes('H')) {
      const W0 = W.D, H1 = pos.H[1], m = gap * 0.35;
      rap += `<line class="vw-45" x1="${W0 + m}" y1="${H1 - m}" x2="${-m}" y2="${H1 + W0 + m}"/>`;
      const us = [...new Set(viewLines(p, 'D').segs.flatMap((x) => [x.a[0], x.b[0]]))];
      for (const u of us) { const z = p.nz - u; rap += `<path class="vw-r" d="M${u * s} ${pos.D[1] + Hh.D} V${H1 + z * s} H${pos.H[0]}"/>`; }
    }
  }
  const w = (views.includes('G') ? pos.G[0] + W.G : left + W.F), h = views.includes('H') ? pos.H[1] + Hh.H : top + Hh.F;
  return { svg: `${rap}${g}${lab}`, w: w + 2, h: h + 4, pos, W, Hh };
}

/* ---------- perspective isométrique ---------- */
const C30 = Math.cos(Math.PI / 6);
export function isoSvg(p, o = {}) {
  const s = o.s || 16, fl = o.from === 'fl';
  const N = { nx: p.nx, ny: p.ny, nz: p.nz };
  const X = (i) => (fl ? p.nx - i : i);
  const cutX = o.cut != null ? o.cut : null; /* plan x = cut, on garde x >= cut */
  const keep = (i, j, k) => p.has(i, j, k) && (cutX == null || (o.part === 'front' ? i < cutX : i >= cutX));
  const has = (i, j, k) => keep(fl ? p.nx - 1 - i : i, j, k);
  const P = (x, y, z) => [(x - z) * C30 * s, (x + z) * 0.5 * s - y * s];
  const vox = [];
  for (let i = 0; i < N.nx; i++) for (let j = 0; j < N.ny; j++) for (let k = 0; k < N.nz; k++) if (has(i, j, k)) vox.push([i, j, k]);
  vox.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  const faces = [
    { n: [0, 1, 0], cls: 'iso-t', q: (i, j, k) => [[i, j + 1, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]] },
    { n: [0, 0, 1], cls: 'iso-f', q: (i, j, k) => [[i, j, k + 1], [i + 1, j, k + 1], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]] },
    { n: [1, 0, 0], cls: 'iso-r', q: (i, j, k) => [[i + 1, j, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i + 1, j, k + 1]] }
  ];
  const exposed = (i, j, k, n) => has(i, j, k) && !has(i + n[0], j + n[1], k + n[2]);
  const hadOrig = (i, j, k) => p.has(fl ? p.nx - 1 - i : i, j, k);
  let out = '';
  const pts = (arr) => arr.map((q) => P(...q).map((v) => v.toFixed(1)).join(',')).join(' ');
  for (const [i, j, k] of vox) {
    for (const f of faces) {
      if (!exposed(i, j, k, f.n)) continue;
      const q = f.q(i, j, k);
      const cut = cutX != null && hadOrig(i + f.n[0], j + f.n[1], k + f.n[2]);
      out += `<polygon class="${cut ? 'iso-c' : f.cls}" points="${pts(q)}"${cut && o.hatch ? ` fill="url(#${o.hatch})"` : ''}/>`;
      /* arêtes : bord de la zone plane */
      const t = [[0, 1], [1, 2], [2, 3], [3, 0]];
      for (const [a, b] of t) {
        const A = q[a], B = q[b], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
        /* direction perpendiculaire à l'arête, dans le plan de la face, vers l'extérieur */
        const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
        const c = [i + 0.5, j + 0.5, k + 0.5], fc = c.map((v, ax) => v + f.n[ax] * 0.5);
        const out3 = mid.map((v, ax) => Math.sign(Math.round((v - fc[ax]) * 2)) * (d[ax] === 0 ? 1 : 0));
        const ni = i + out3[0], nj = j + out3[1], nk = k + out3[2];
        if (exposed(ni, nj, nk, f.n)) continue;
        out += `<line class="iso-e" x1="${P(...A)[0].toFixed(1)}" y1="${P(...A)[1].toFixed(1)}" x2="${P(...B)[0].toFixed(1)}" y2="${P(...B)[1].toFixed(1)}"/>`;
      }
    }
  }
  /* trous qui débouchent sur une face visible */
  for (const h0 of p.holes) {
    const h = { ...h0, c: h0.c.slice(), s: h0.s.slice() };
    if (fl) { if (h.a === 'x') h.s = [p.nx - h0.s[1], p.nx - h0.s[0]]; else if (h.a === 'y') h.c[0] = p.nx - h0.c[0]; else h.c[0] = p.nx - h0.c[0]; }
    const o3 = ['x', 'y', 'z'].filter((a) => a !== h.a), ax = { x: 0, y: 1, z: 2 }[h.a];
    const end = h.s[1], q = [0, 0, 0]; q[ax] = end; q[{ x: 0, y: 1, z: 2 }[o3[0]]] = h.c[0]; q[{ x: 0, y: 1, z: 2 }[o3[1]]] = h.c[1];
    const ci = q.map((v, a) => (a === ax ? Math.floor(v) - 1 : Math.min(Math.floor(v), [N.nx, N.ny, N.nz][a] - 1)));
    const co = ci.slice(); co[ax] += 1;
    if (!has(...ci) || has(...co)) continue;
    for (const r of h.cb ? [h.cb.r, h.r] : [h.r]) {
      const ring = [];
      for (let t = 0; t < 28; t++) { const a = t / 28 * Math.PI * 2, w = q.slice(); w[{ x: 0, y: 1, z: 2 }[o3[0]]] += Math.cos(a) * r; w[{ x: 0, y: 1, z: 2 }[o3[1]]] += Math.sin(a) * r; ring.push(w); }
      out += `<polygon class="iso-h" points="${pts(ring)}"/>`;
    }
  }
  /* trou coupé par le plan : demi-cylindre visible sur la face coupée */
  if (cutX != null && o.part !== 'front') for (const h of p.holes) {
    if (h.a === 'x') continue;
    const o3 = ['x', 'y', 'z'].filter((a) => a !== h.a), xc = o3[0] === 'x' ? h.c[0] : h.c[1];
    const dd = Math.abs(xc - cutX); if (dd >= h.r) continue;
    const half = Math.sqrt(h.r * h.r - dd * dd), xs = fl ? p.nx - cutX : cutX;
    const other = o3[0] === 'x' ? h.c[1] : h.c[0], ax = h.a;
    const corner = (sv, ov) => { const w = { x: xs, y: 0, z: 0 }; w[ax] = sv; w[ax === 'y' ? 'z' : 'y'] = ov; return [w.x, w.y, w.z]; };
    const quad = [corner(h.s[0], other - half), corner(h.s[1], other - half), corner(h.s[1], other + half), corner(h.s[0], other + half)];
    out += `<polygon class="iso-hole-cut" points="${pts(quad)}"/>`;
    out += quad.map((A, n) => (n % 2 === 0 ? `<line class="iso-e" x1="${P(...A)[0].toFixed(1)}" y1="${P(...A)[1].toFixed(1)}" x2="${P(...quad[n + 1])[0].toFixed(1)}" y2="${P(...quad[n + 1])[1].toFixed(1)}"/>` : '')).join('');
  }
  /* boîte englobante */
  const all = [];
  for (const x of [0, N.nx]) for (const y of [0, N.ny]) for (const z of [0, N.nz]) all.push(P(x, y, z));
  const minX = Math.min(...all.map((a) => a[0])), maxX = Math.max(...all.map((a) => a[0])), minY = Math.min(...all.map((a) => a[1])), maxY = Math.max(...all.map((a) => a[1]));
  const body = fl ? `<g transform="scale(-1 1)">${out}</g>` : out;
  return { svg: body, box: fl ? [-maxX, minY, maxX - minX, maxY - minY] : [minX, minY, maxX - minX, maxY - minY], P: (x, y, z) => { const r = P(fl ? p.nx - x : x, y, z); return fl ? [-r[0], r[1]] : r; } };
}

/* ---------- la bibliothèque de pièces ---------- */
export const PIECES = {
  equerre: makePiece({ name: 'Équerre', n: [6, 4, 4], add: [[0, 6, 0, 1, 0, 4], [0, 2, 1, 4, 0, 4]] }),
  marche: makePiece({ name: 'Escalier', n: [6, 4, 4], add: [[0, 6, 0, 1, 0, 4], [0, 4, 1, 2, 0, 4], [0, 2, 2, 4, 0, 4]] }),
  rainure: makePiece({ name: 'Bloc à rainure', n: [6, 3, 4], add: [[0, 6, 0, 3, 0, 4]], sub: [[2, 4, 1, 3, 0, 4]] }),
  tenon: makePiece({ name: 'Tenon', n: [6, 3, 4], add: [[0, 6, 0, 1, 0, 4], [2, 4, 1, 3, 0, 4]] }),
  entaille: makePiece({ name: 'Bloc entaillé', n: [6, 3, 4], add: [[0, 6, 0, 3, 0, 4]], sub: [[4, 6, 2, 3, 0, 4], [0, 2, 0, 3, 2, 4]] }),
  coin: makePiece({ name: 'Bloc à coin coupé', n: [5, 4, 4], add: [[0, 5, 0, 4, 0, 4]], sub: [[3, 5, 2, 4, 2, 4]] }),
  caché: makePiece({ name: 'Bloc à rainure arrière', n: [6, 3, 4], add: [[0, 6, 0, 3, 0, 4]], sub: [[2, 4, 0, 3, 0, 2]] }),
  epaulement: makePiece({
    name: 'Bloc à épaulement', n: [8, 3, 4], add: [[0, 8, 0, 2, 0, 4], [1, 7, 2, 3, 0, 4]],
    holes: [{ a: 'y', c: [2.5, 2], r: 0.4, s: [0, 3], cb: { r: 0.75, d: 1 } }, { a: 'y', c: [5.5, 2], r: 0.4, s: [0, 3], cb: { r: 0.75, d: 1 } }]
  }),
  support: makePiece({
    name: 'Support à rainure', n: [6, 6, 5], add: [[0, 6, 0, 2, 0, 5], [0, 6, 2, 6, 0, 2]], sub: [[2, 4, 0, 1, 0, 5]],
    holes: [{ a: 'z', c: [3, 4], r: 0.75, s: [0, 2] }]
  }),
  perce: makePiece({
    name: 'Plaque percée', n: [6, 2, 4], add: [[0, 6, 0, 2, 0, 4]],
    holes: [{ a: 'y', c: [3, 2], r: 0.8, s: [0, 2] }]
  }),
  morsFixe: makePiece({
    name: 'Mors fixe (mini-étau)', n: [8, 5, 4], add: [[0, 8, 0, 1, 0, 4], [0, 8, 1, 5, 0, 2]], sub: [[3, 5, 0, 1, 0, 4]],
    holes: [{ a: 'z', c: [4, 2.5], r: 0.6, s: [0, 2] }]
  })
};
