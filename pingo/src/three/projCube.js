/* La boîte en verre : la pièce est projetée sur le fond (F), la paroi de gauche (D) et le sol (H),
   puis la boîte se déplie → disposition européenne (D à gauche de F, H en dessous). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { sub, cyl, creases } from './mecaKit.js';
import { viewLines } from '../widgets/views.js';

const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const G = 1.6; /* écart pièce / parois */

function pieceGeometry(p) {
  const pos = [], nor = [];
  const quad = (a, b, c, d, n) => { for (const v of [a, b, c, a, c, d]) pos.push(...v); for (let i = 0; i < 6; i++) nor.push(...n); };
  for (let i = 0; i < p.nx; i++) for (let j = 0; j < p.ny; j++) for (let k = 0; k < p.nz; k++) {
    if (!p.has(i, j, k)) continue;
    const x0 = i, x1 = i + 1, y0 = j, y1 = j + 1, z0 = k, z1 = k + 1;
    if (!p.has(i + 1, j, k)) quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]);
    if (!p.has(i - 1, j, k)) quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    if (!p.has(i, j + 1, k)) quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0]);
    if (!p.has(i, j - 1, k)) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    if (!p.has(i, j, k + 1)) quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    if (!p.has(i, j, k - 1)) quad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [0, 0, -1]);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  const cuts = [];
  for (const h of p.holes) {
    const c = h.a === 'x' ? [h.c[0], h.c[1]] : h.a === 'y' ? [h.c[0], h.c[1]] : [h.c[0], h.c[1]];
    cuts.push(cyl(h.r, h.s[0] - 0.01, h.s[1] + 0.01, h.a, c, 40));
    if (h.cb) { const top = h.s[1]; cuts.push(cyl(h.cb.r, top - h.cb.d, top + 0.01, h.a, c, 40)); }
  }
  if (cuts.length) g = sub(g, cuts);
  g.computeVertexNormals();
  return g;
}

/* dessine une vue (lignes) sur un canvas 2D ; toPx(u, v) → [px, py] */
function drawView(ctx, L, toPx, ppu, label, lp) {
  const ln = (a, b) => { const A = toPx(...a), B = toPx(...b); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); };
  ctx.lineCap = 'round';
  const ink = (getComputedStyle(document.documentElement).getPropertyValue('--vw-ink') || '').trim() || '#13214A';
  ctx.strokeStyle = ink;
  ctx.setLineDash([ppu * 0.22, ppu * 0.13]); ctx.lineWidth = ppu * 0.045;
  L.segs.filter((s) => s.k === 'h').forEach((s) => ln(s.a, s.b));
  L.circles.filter((c) => c.k === 'h').forEach((c) => { const P = toPx(...c.c); ctx.beginPath(); ctx.arc(P[0], P[1], c.r * ppu, 0, 7); ctx.stroke(); });
  ctx.strokeStyle = '#E5394B'; ctx.lineWidth = ppu * 0.03; ctx.setLineDash([ppu * 0.35, ppu * 0.1, ppu * 0.06, ppu * 0.1]);
  L.axes.forEach((s) => ln(s.a, s.b));
  ctx.setLineDash([]); ctx.strokeStyle = ink; ctx.lineWidth = ppu * 0.09;
  L.segs.filter((s) => s.k === 'v').forEach((s) => ln(s.a, s.b));
  L.circles.filter((c) => c.k === 'v').forEach((c) => { const P = toPx(...c.c); ctx.beginPath(); ctx.arc(P[0], P[1], c.r * ppu, 0, 7); ctx.stroke(); });
  ctx.fillStyle = '#2F6BFF'; ctx.font = `800 ${ppu * 0.8}px "Fredoka Variable", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, lp[0], lp[1]);
}

function wallTex(w, h, ppu, paint) {
  const c = document.createElement('canvas'); c.width = Math.round(w * ppu); c.height = Math.round(h * ppu);
  const ctx = c.getContext('2d'); paint(ctx);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function letterSprite(txt, color) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = color; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '800 76px "Fredoka Variable", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.renderOrder = 10;
  return s;
}

export function createProjCube(container, { onState } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.domElement.className = 'pc-canvas';
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#55608a', 1.6));
  const key = new THREE.DirectionalLight('#ffffff', 1.6); key.position.set(4, 8, 6); scene.add(key);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 500);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 8; controls.maxDistance = 60;

  let active = null, root = null, P = null, st = { F: 0, D: 0, H: 0, unfold: 0, piece: 1 }, goal = { ...st }, camGoal = null, rays = {}, walls = {}, alive = true, raf = 0, vis = true, sprites = [];
  const tmp = new THREE.Vector3();

  function dispose() {
    if (!root) return;
    root.traverse((m) => { if (m.geometry) m.geometry.dispose(); const mm = m.material; if (mm) (Array.isArray(mm) ? mm : [mm]).forEach((x) => { x.map && x.map.dispose(); x.dispose(); }); });
    scene.remove(root);
  }

  function setPiece(p) {
    dispose(); P = p; root = new THREE.Group(); scene.add(root);
    const { nx, ny, nz } = p, ppu = 64;
    /* la pièce */
    const pg = new THREE.Group(); root.add(pg); pg.name = 'piece';
    const geo = pieceGeometry(p);
    const mat = new THREE.MeshStandardMaterial({ color: '#8FAEFF', roughness: 0.55, metalness: 0.05, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    pg.add(new THREE.Mesh(geo, mat));
    const em = new THREE.LineBasicMaterial({ color: '#13214A', transparent: true });
    pg.add(new THREE.LineSegments(creases(geo, 30), em));
    /* parois */
    const glass = () => new THREE.MeshBasicMaterial({ color: '#BFD3FF', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
    const ink = (t) => new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const wx = nx + 1 + G, wy = ny + 1 + G, wz = nz + 1 + G;
    const edge = (w, h) => new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h)), new THREE.LineBasicMaterial({ color: '#2F6BFF', transparent: true, opacity: 0.55 }));
    /* fond : vue de face */
    {
      const LF = viewLines(p, 'F');
      const t = wallTex(wx, wy, ppu, (ctx) => drawView(ctx, LF, (u, v) => [(u + G) * ppu, (ny + 1 - v) * ppu], ppu, 'F', [ppu * 0.6, ppu * 0.6]));
      const g = new THREE.Group(); g.position.set(-G + wx / 2, -G + wy / 2, -G);
      g.add(new THREE.Mesh(new THREE.PlaneGeometry(wx, wy), glass()));
      const d = new THREE.Mesh(new THREE.PlaneGeometry(wx, wy), ink(t)); d.position.z = 0.01; g.add(d); g.add(edge(wx, wy));
      root.add(g); walls.F = { g, d };
    }
    /* paroi de gauche : vue de droite */
    {
      const LD = viewLines(p, 'D');
      const t = wallTex(wz, wy, ppu, (ctx) => drawView(ctx, LD, (u, v) => [(u + 1) * ppu, (ny + 1 - v) * ppu], ppu, 'D', [(wz - 0.6) * ppu, ppu * 0.6]));
      const pivot = new THREE.Group(); pivot.position.set(-G, 0, -G);
      const g = new THREE.Group(); g.rotation.y = Math.PI / 2; g.position.set(0, -G + wy / 2, wz / 2); pivot.add(g);
      g.add(new THREE.Mesh(new THREE.PlaneGeometry(wz, wy), glass()));
      const d = new THREE.Mesh(new THREE.PlaneGeometry(wz, wy), ink(t)); d.position.z = 0.01; g.add(d); g.add(edge(wz, wy));
      root.add(pivot); walls.D = { g: pivot, d };
    }
    /* sol : vue de dessus */
    {
      const LH = viewLines(p, 'H');
      const t = wallTex(wx, wz, ppu, (ctx) => drawView(ctx, LH, (u, v) => [(u + G) * ppu, (G + nz - v) * ppu], ppu, 'H', [ppu * 0.6, (wz - 0.6) * ppu]));
      const pivot = new THREE.Group(); pivot.position.set(0, -G, -G);
      const g = new THREE.Group(); g.rotation.x = -Math.PI / 2; g.position.set(-G + wx / 2, 0, wz / 2); pivot.add(g);
      g.add(new THREE.Mesh(new THREE.PlaneGeometry(wx, wz), glass()));
      const d = new THREE.Mesh(new THREE.PlaneGeometry(wx, wz), ink(t)); d.position.z = 0.01; g.add(d); g.add(edge(wx, wz));
      root.add(pivot); walls.H = { g: pivot, d };
    }
    /* rayons de projection (perpendiculaires aux parois) */
    const mkRays = (vk, to) => {
      const L = viewLines(p, vk), pts = new Map();
      L.segs.filter((s) => s.k === 'v').forEach((s) => [s.a, s.b].forEach((q) => pts.set(q.join(','), q)));
      const pairs = [];
      for (const [u, v] of pts.values()) pairs.push(to(u, v));
      const pos = new Float32Array(pairs.length * 6);
      const geo2 = new THREE.BufferGeometry(); geo2.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const line = new THREE.LineSegments(geo2, new THREE.LineBasicMaterial({ color: '#FF8A1F', transparent: true, opacity: 0.85 }));
      root.add(line);
      rays[vk] = { line, pairs };
    };
    /* point de départ : le cube visible le plus proche dans la direction d'observation */
    const firstHit = (axis, a, b, fromMax) => {
      const n = { x: nx, y: ny, z: nz }[axis];
      for (let t = 0; t < n; t++) {
        const k = fromMax ? n - 1 - t : t;
        const c = axis === 'z' ? [a, b, k] : axis === 'x' ? [k, b, a] : [a, k, b];
        const ok = [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([da, db]) => { const q = c.slice(); if (axis === 'z') { q[0] += da; q[1] += db; } else if (axis === 'x') { q[2] += da; q[1] += db; } else { q[0] += da; q[2] += db; } return p.has(...q); });
        if (ok) return fromMax ? k + 1 : k;
      }
      return fromMax ? n : 0;
    };
    mkRays('F', (u, v) => [[u, v, firstHit('z', u, v, true)], [u, v, -G]]);
    mkRays('D', (u, v) => { const z = nz - u; return [[firstHit('x', z, v, true), v, z], [-G, v, z]]; });
    mkRays('H', (u, v) => { const z = nz - v; return [[u, firstHit('y', u, z, true), z], [u, -G, z]]; });
    /* yeux de l'observateur */
    sprites = [];
    const c = new THREE.Vector3(nx / 2, ny / 2, nz / 2);
    const eye = (txt, dir, col) => {
      const s = letterSprite(txt, col); s.scale.set(1.1, 1.1, 1);
      const len = 2.2, start = c.clone().add(dir.clone().multiplyScalar(Math.max(nx, ny, nz) * 0.5 + 3.6));
      const arrow = new THREE.ArrowHelper(dir.clone().negate(), start, len, col, 0.6, 0.38);
      s.position.copy(start).add(dir.clone().multiplyScalar(0.8));
      root.add(arrow); root.add(s); sprites.push({ s, arrow, key: txt });
    };
    eye('F', new THREE.Vector3(0, 0, 1), '#2F6BFF');
    eye('D', new THREE.Vector3(1, 0, 0), '#1FBF75');
    eye('H', new THREE.Vector3(0, 1, 0), '#FF8A1F');
    st = { F: 0, D: 0, H: 0, unfold: 0, piece: 1 }; goal = { ...st };
    apply();
    camTo('iso', false);
  }

  function apply() {
    if (!root) return;
    const { nx, ny, nz } = P;
    for (const k of ['F', 'D', 'H']) {
      walls[k].d.material.opacity = Math.min(1, st[k] * 1.6 - 0.3 > 0 ? st[k] * 1.6 - 0.3 : 0);
      const r = rays[k], a = r.line.geometry.attributes.position, ray = Math.max(0, Math.min(1, st[k] * 1.4)) * (1 - st.unfold);
      r.pairs.forEach(([s, e], i) => { a.setXYZ(i * 2, ...s); a.setXYZ(i * 2 + 1, s[0] + (e[0] - s[0]) * ray, s[1] + (e[1] - s[1]) * ray, s[2] + (e[2] - s[2]) * ray); });
      a.needsUpdate = true; r.line.visible = k === active && ray > 0.01;
    }
    const u = ease(st.unfold);
    walls.D.g.rotation.y = -Math.PI / 2 * u;
    walls.H.g.rotation.x = Math.PI / 2 * u;
    const pg = root.getObjectByName('piece');
    pg.children.forEach((m) => { m.material.opacity = st.piece; m.visible = st.piece > 0.02; });
    sprites.forEach(({ s, arrow }) => { const o = Math.max(0, 1 - st.unfold * 3) * st.piece; s.material.opacity = o; s.visible = arrow.visible = o > 0.02; });
    void nx; void ny; void nz;
  }

  function camTo(mode, anim = true) {
    if (!P) return;
    const { nx, ny, nz } = P, R = Math.max(nx, ny, nz);
    let target, pos;
    if (mode === 'flat') {
      const minX = -2 * G - nz - 1, maxX = nx + 1, minY = -2 * G - nz - 1, maxY = ny + 1;
      target = new THREE.Vector3((minX + maxX) / 2, (minY + maxY) / 2, -G);
      const span = Math.max(maxX - minX, (maxY - minY) * (camera.aspect || 1));
      pos = target.clone().add(new THREE.Vector3(0, 0, span / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / Math.min(1, camera.aspect || 1) * 1.08));
    } else {
      target = new THREE.Vector3(nx / 2 - G / 2, ny / 2 - G / 2, nz / 2 - G / 2);
      pos = target.clone().add(new THREE.Vector3(1.05, 0.8, 1.25).normalize().multiplyScalar(R * 3.4 + 9));
    }
    if (!anim) { camera.position.copy(pos); controls.target.copy(target); camGoal = null; controls.update(); return; }
    camGoal = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target, k: 0 };
  }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight || w;
    if (!w) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(container); resize();
  const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) loop(performance.now()); }); io.observe(container);

  let last = performance.now();
  function loop(now) {
    cancelAnimationFrame(raf);
    if (!alive || !vis) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let moving = false;
    for (const k of Object.keys(goal)) {
      const d = goal[k] - st[k];
      if (Math.abs(d) > 1e-3) { st[k] += Math.sign(d) * Math.min(Math.abs(d), dt / (k === 'unfold' ? 1.8 : 1.1)); moving = true; } else st[k] = goal[k];
    }
    if (moving) apply();
    if (camGoal) {
      camGoal.k = Math.min(1, camGoal.k + dt / 1.6); const e = ease(camGoal.k);
      camera.position.lerpVectors(camGoal.p0, camGoal.p1, e); controls.target.lerpVectors(camGoal.t0, camGoal.t1, e);
      if (camGoal.k >= 1) camGoal = null;
    }
    controls.update();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  void tmp;

  const STATES = [
    { F: 0, D: 0, H: 0, unfold: 0, piece: 1, cam: 'iso' },
    { F: 1, D: 0, H: 0, unfold: 0, piece: 1, cam: 'iso', ray: 'F' },
    { F: 1, D: 1, H: 0, unfold: 0, piece: 1, cam: 'iso', ray: 'D' },
    { F: 1, D: 1, H: 1, unfold: 0, piece: 1, cam: 'iso', ray: 'H' },
    { F: 1, D: 1, H: 1, unfold: 1, piece: 0.25, cam: 'iso' },
    { F: 1, D: 1, H: 1, unfold: 1, piece: 0, cam: 'flat' }
  ];
  let cur = 0;
  return {
    setPiece,
    go(i) {
      cur = i; const s = STATES[i]; active = s.ray || null;
      goal = { F: s.F, D: s.D, H: s.H, unfold: s.unfold, piece: s.piece };
      camTo(s.cam);
      controls.enableRotate = s.cam !== 'flat'; apply();
      onState && onState(i);
    },
    get step() { return cur; },
    destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); dispose(); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); }
  };
}
