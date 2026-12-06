/* Boîte à outils géométrique pour les mécanismes (unités : mm).
   Axes : x = axe principal (vis), y = vertical, z = profondeur (vers l'observateur). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Brush, Evaluator, SUBTRACTION, ADDITION } from 'three-bvh-csg';

const ev = new Evaluator();
ev.useGroups = false;
ev.attributes = ['position', 'uv', 'normal'];

const clean = (g) => {
  g = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  g.clearGroups();
  return g;
};

/* Oriente une géométrie construite le long de y vers l'axe voulu.
   c = coordonnées des deux autres axes : x → [y, z] ; y → [x, z] ; z → [x, y] */
function orient(g, axis, c = [0, 0]) {
  if (axis === 'y') return g.translate(c[0], 0, c[1]);
  if (axis === 'x') { g.rotateZ(-Math.PI / 2); return g.translate(0, c[0], c[1]); }
  g.rotateX(Math.PI / 2); return g.translate(c[0], c[1], 0);
}

/* pavé par ses bornes */
export const bx = (x0, x1, y0, y1, z0, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);

/* cylindre le long d'un axe, de a0 à a1 */
export function cyl(r, a0, a1, axis = 'x', c = [0, 0], seg = 32, rTop) {
  const g = new THREE.CylinderGeometry(rTop ?? r, r, a1 - a0, seg);
  g.translate(0, (a0 + a1) / 2, 0);
  return orient(g, axis, c);
}

/* prisme hexagonal (tête de vis, écrou) */
export const hex = (r, a0, a1, axis = 'x', c = [0, 0]) => { const g = new THREE.CylinderGeometry(r, r, a1 - a0, 6); g.translate(0, (a0 + a1) / 2, 0); return orient(g, axis, c); };

/* tige filetée : profil en dents de scie tourné */
export function thread(r, a0, a1, axis = 'x', c = [0, 0], pitch = 1.5) {
  const d = Math.min(0.6 * pitch, r * 0.25), pts = [new THREE.Vector2(0.001, a0), new THREE.Vector2(r - d, a0)];
  for (let y = a0 + pitch * 0.25; y < a1 - pitch * 0.25; y += pitch / 2) pts.push(new THREE.Vector2(((y - a0) / (pitch / 2)) % 2 < 1 ? r : r - d, y));
  pts.push(new THREE.Vector2(r - d, a1), new THREE.Vector2(0.001, a1));
  return orient(new THREE.LatheGeometry(pts, 28), axis, c);
}

/* molette moletée */
export function knurl(r, a0, a1, axis = 'x', c = [0, 0], n = 28) {
  const g = new THREE.CylinderGeometry(r, r, a1 - a0, n * 2, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), rr = Math.hypot(x, z);
    if (rr > r * 0.9) { const a = Math.atan2(z, x), k = Math.round(a / (Math.PI / n)) % 2 ? 0.93 : 1; p.setXYZ(i, x * k, p.getY(i), z * k); }
  }
  g.computeVertexNormals();
  g.translate(0, (a0 + a1) / 2, 0);
  return orient(g, axis, c);
}

/* prisme extrudé : pts 2D dans le plan perpendiculaire à l'axe
   axe z → (x, y) ; axe y → (x, z) ; axe x → (z, y) */
export function prism(pts, a0, a1, axis = 'z', holes = []) {
  const map = axis === 'z' ? (p) => [p[0], p[1]] : axis === 'y' ? (p) => [p[0], -p[1]] : (p) => [-p[0], p[1]];
  const shape = new THREE.Shape(pts.map((p) => new THREE.Vector2(...map(p))));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(...map(p)))));
  const g = new THREE.ExtrudeGeometry(shape, { depth: a1 - a0, bevelEnabled: false, curveSegments: 24 });
  g.translate(0, 0, a0);
  if (axis === 'y') g.rotateX(-Math.PI / 2);
  if (axis === 'x') g.rotateY(Math.PI / 2);
  return g;
}

/* trou oblong (boutonnière) dans le plan xz, traversant en y */
export const slot = (x0, x1, z, r, y0, y1) => merge(bx(x0, x1, y0, y1, z - r, z + r), cyl(r, y0, y1, 'y', [x0, z]), cyl(r, y0, y1, 'y', [x1, z]));

export const merge = (...gs) => mergeGeometries(gs.flat().filter(Boolean).map(clean));

function brush(g) { const b = new Brush(clean(g)); b.updateMatrixWorld(); return b; }
/* a moins b, c, … (CSG) */
export function sub(a, ...bs) {
  let r = brush(a);
  for (const b of bs.flat().filter(Boolean)) r = ev.evaluate(r, brush(b), SUBTRACTION);
  return r.geometry;
}
/* réunion propre (CSG) */
export function uni(a, ...bs) {
  let r = brush(a);
  for (const b of bs.flat().filter(Boolean)) r = ev.evaluate(r, brush(b), ADDITION);
  return r.geometry;
}

/* texture de graduations (pied à coulisse) */
export function scaleTex(len, { major = 10, minor = 1, labels = true, h = 64, vernier = false } = {}) {
  const pxmm = 12, c = document.createElement('canvas');
  c.width = Math.min(4096, Math.round(len * pxmm)); c.height = h;
  const k = c.width / len, x = c.getContext('2d');
  x.fillStyle = '#e9edf3'; x.fillRect(0, 0, c.width, h);
  x.fillStyle = '#1a2233'; x.font = `bold ${h * 0.34}px system-ui, sans-serif`; x.textAlign = 'center';
  const step = vernier ? 0.9 : minor, n = vernier ? 10 : Math.floor(len / minor);
  for (let i = 0; i <= n; i++) {
    const px = (vernier ? 2 + i * step : i * step) * k, big = vernier ? i % 5 === 0 : i % (major / minor) === 0, mid = !vernier && i % 5 === 0;
    x.fillRect(px - 1, 0, 2, h * (big ? 0.5 : mid ? 0.36 : 0.24));
    if (labels && big) x.fillText(vernier ? String(i) : String(i / (major / minor)), px, h * 0.9);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export { THREE };

/* Arêtes vives robustes aux « jonctions en T » laissées par le CSG :
   on regroupe les côtés de triangles par droite support, on découpe chaque droite en intervalles
   et on ne trace un intervalle que si les faces qui le bordent font un angle > seuil (ou s'il est un bord libre). */
export function creases(geom, thr = 28) {
  const g = geom.index ? geom.toNonIndexed() : geom, P = g.attributes.position, cosT = Math.cos(thr * Math.PI / 180);
  const lines = new Map(), q = (v, s) => Math.round(v / s);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), E1 = new THREE.Vector3(), E2 = new THREE.Vector3();
  for (let i = 0; i < P.count; i += 3) {
    A.fromBufferAttribute(P, i); B.fromBufferAttribute(P, i + 1); C.fromBufferAttribute(P, i + 2);
    N.crossVectors(E1.subVectors(B, A), E2.subVectors(C, A)); const area = N.length(); if (area < 1e-8) continue; N.divideScalar(area);
    const n = [N.x, N.y, N.z];
    for (const [p, r] of [[A, B], [B, C], [C, A]]) {
      let ux = r.x - p.x, uy = r.y - p.y, uz = r.z - p.z; const L = Math.hypot(ux, uy, uz); if (L < 1e-5) continue;
      ux /= L; uy /= L; uz /= L;
      if (ux < -1e-7 || (Math.abs(ux) <= 1e-7 && (uy < -1e-7 || (Math.abs(uy) <= 1e-7 && uz < 0)))) { ux = -ux; uy = -uy; uz = -uz; }
      const tp = p.x * ux + p.y * uy + p.z * uz, tr = r.x * ux + r.y * uy + r.z * uz;
      const ox = p.x - ux * tp, oy = p.y - uy * tp, oz = p.z - uz * tp;
      const key = [q(ux, 2e-3), q(uy, 2e-3), q(uz, 2e-3), q(ox, 2e-2), q(oy, 2e-2), q(oz, 2e-2)].join(',');
      let l = lines.get(key); if (!l) lines.set(key, (l = { u: [ux, uy, uz], o: [ox, oy, oz], segs: [] }));
      l.segs.push([Math.min(tp, tr), Math.max(tp, tr), n]);
    }
  }
  const out = [];
  for (const l of lines.values()) {
    const ts = [...new Set(l.segs.flatMap((s) => [s[0], s[1]]).map((t) => Math.round(t * 1e3) / 1e3))].sort((a, b) => a - b);
    let run = null;
    for (let k = 0; k + 1 < ts.length; k++) {
      const m = (ts[k] + ts[k + 1]) / 2, ns = l.segs.filter((s) => s[0] < m && s[1] > m).map((s) => s[2]);
      let draw = ns.length === 1;
      for (let a = 0; !draw && a < ns.length; a++) for (let b = a + 1; b < ns.length; b++) if (ns[a][0] * ns[b][0] + ns[a][1] * ns[b][1] + ns[a][2] * ns[b][2] < cosT) { draw = true; break; }
      if (draw) { if (run && Math.abs(run[1] - ts[k]) < 1e-6) run[1] = ts[k + 1]; else { if (run) out.push(run); run = [ts[k], ts[k + 1], l]; } }
    }
    if (run) out.push(run);
  }
  const arr = new Float32Array(out.length * 6);
  out.forEach(([s0, s1, l], i) => { const [ux, uy, uz] = l.u, [ox, oy, oz] = l.o; arr.set([ox + ux * s0, oy + uy * s0, oz + uz * s0, ox + ux * s1, oy + uy * s1, oz + uz * s1], i * 6); });
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  return eg;
}
