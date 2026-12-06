/* Atelier 3D des systèmes techniques : vue éclatée, démontage / montage pas à pas,
   fonctionnement animé, coupe hachurée (les pièces pleines ne sont pas coupées), repères. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';
import { merge, creases } from './mecaKit.js';
import { mecaById } from './mecaModels.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const AXES = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) };
const VIEWS = { iso: V(1, 0.72, 1.3), face: V(0, 0, 1), dessus: V(0, 1, 0.0001), gauche: V(-1, 0, 0), droite: V(1, 0, 0), dessous: V(0, -1, 0.0001) };
const STEP_T = 1.5, HOLD_T = 0.55;
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

const csg = new Evaluator(); csg.useGroups = true; csg.attributes = ['position', 'uv', 'normal'];

function hatchTex(color) {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.55).getStyle(); g.fillRect(0, 0, 32, 32);
  g.strokeStyle = '#141a2c'; g.lineWidth = 3.2;
  g.beginPath(); g.moveTo(-4, 36); g.lineTo(36, -4); g.moveTo(-20, 20); g.lineTo(20, -20); g.moveTo(12, 52); g.lineTo(52, 12); g.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createMeca(container, { onSelect, onTick } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'v-canvas';
  container.appendChild(renderer.domElement);
  const labelsEl = document.createElement('div'); labelsEl.className = 'm-reps'; container.appendChild(labelsEl);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight('#ffffff', '#3a4466', 0.7));
  const key = new THREE.DirectionalLight('#ffffff', 1.4); key.position.set(3, 6, 5); scene.add(key);
  const fill = new THREE.DirectionalLight('#9cc0ff', 0.6); fill.position.set(-5, 2, -3); scene.add(fill);

  const camera = new THREE.PerspectiveCamera(30, 1, 1, 5000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.enablePan = true; controls.screenSpacePanning = true;

  const root = new THREE.Group(); scene.add(root);
  const edgeMat = () => new THREE.LineBasicMaterial({ color: '#0f1526', transparent: true, opacity: 0.42 });

  let def = null, parts = [], X = {}, extrasGroup = null, grid = null;
  let mode = 'free', explode = 0, explodeTo = 0, seq = { i: 0, k: 0, hold: 0 }, useT = 0, playing = false, auto = false;
  let cut = false, selected = null, showLabels = true, radius = 100, center = V(), tween = null, lastEmit = '';
  let raf = 0, alive = true, last = performance.now();

  /* ---------- construction ---------- */
  function dispose() {
    for (const o of [root, extrasGroup, grid]) if (o) o.traverse((m) => { if (m.geometry) m.geometry.dispose(); const mm = m.material; if (mm) (Array.isArray(mm) ? mm : [mm]).forEach((x) => { x.map && x.map.dispose(); x.dispose(); }); });
    root.clear(); if (extrasGroup) scene.remove(extrasGroup); if (grid) scene.remove(grid);
    labelsEl.innerHTML = ''; parts = []; X = {};
  }

  function buildPart(pd) {
    const g0 = new THREE.Group(), g1 = new THREE.Group(), g2 = new THREE.Group();
    g0.add(g1); g1.add(g2); root.add(g0);
    const out = pd.build(), items = Array.isArray(out) ? out : [out];
    const geoms = items.filter((i) => i && i.isBufferGeometry), objs = items.filter((i) => i && i.isObject3D);
    const mat = new THREE.MeshStandardMaterial({ color: pd.color, roughness: 0.48, metalness: 0.18, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const p = { def: pd, g0, g1, g2, mat, pivot: V(...(pd.pivot || [0, 0, 0])), axis: AXES[pd.axis || 'x'], extra: objs };
    if (geoms.length) {
      p.geom = geoms.length > 1 ? merge(geoms) : geoms[0];
      p.mesh = new THREE.Mesh(p.geom, mat); p.mesh.userData.part = p;
      p.edges = new THREE.LineSegments(creases(p.geom), edgeMat());
      g2.add(p.mesh, p.edges);
      p.geom.computeBoundingBox(); p.anchor = p.geom.boundingBox.getCenter(V());
    }
    for (const o of objs) { g2.add(o); o.traverse((m) => { if (m.isMesh) m.userData.part = p; }); }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'm-rep'; b.textContent = pd.rep;
    b.style.setProperty('--c', pd.color);
    b.addEventListener('click', (e) => { e.stopPropagation(); select(selected === pd.rep ? null : pd.rep); });
    labelsEl.appendChild(b); p.btn = b;
    return p;
  }

  function setModel(id) {
    dispose();
    def = mecaById(id); if (!def) return;
    mode = 'free'; explode = explodeTo = 0; seq = { i: 0, k: 0, hold: 0 }; useT = 0; playing = false; auto = false; cut = false; selected = null;
    parts = def.parts.map(buildPart);
    extrasGroup = new THREE.Group(); scene.add(extrasGroup);
    if (def.use && def.use.extras) { X = def.use.extras(); for (const o of Object.values(X)) { o.visible = false; extrasGroup.add(o); } }
    applyPose({});
    const box = new THREE.Box3();
    if (def.fit) box.set(V(...def.fit[0]), V(...def.fit[1])); else box.setFromObject(root);
    box.getCenter(center); radius = box.getSize(V()).length() / 2;
    grid = new THREE.GridHelper(radius * 5, 30, '#5d6f9c', '#2c3756');
    grid.material.transparent = true; grid.material.opacity = 0.35; grid.position.set(center.x, box.min.y - 0.6, center.z); scene.add(grid);
    camera.near = radius / 50; camera.far = radius * 40; camera.updateProjectionMatrix();
    controls.minDistance = radius * 0.6; controls.maxDistance = radius * 8;
    setView(def.view || 'iso', false);
    emit(true);
  }

  /* ---------- poses ---------- */
  const zero = V();
  function applyPose(pose) {
    for (const p of parts) {
      const o = pose[p.def.id] || {};
      const off = V(...(p.def.ex || [0, 0, 0])).multiplyScalar(explode);
      if (o.off) off.add(V(...o.off));
      p.g0.position.copy(off);
      p.g1.position.copy(p.pivot); p.g1.quaternion.setFromAxisAngle(p.axis, o.ang || 0); p.g2.position.copy(p.pivot).negate();
      p.mat.emissive.set(o.emi ? '#ffcf4a' : selected && p.def.rep === selected ? '#22336a' : '#000000'); p.mat.emissiveIntensity = o.emi ? 1.4 : 1;
    }
  }
  function seqFactors() {
    const n = def.demontage.length, f = new Array(n).fill(0), k = ease(Math.min(1, seq.k));
    if (mode === 'demontage') for (let d = 0; d < n; d++) f[d] = d < seq.i ? 1 : d === seq.i ? k : 0;
    else { const dd = n - 1 - seq.i; for (let d = 0; d < n; d++) f[d] = d < dd ? 1 : d === dd ? 1 - k : 0; }
    return f;
  }
  function seqPose() {
    const pose = {}, f = seqFactors();
    def.demontage.forEach((s, d) => {
      for (const [id, v] of Object.entries(s.mv || {})) { const o = (pose[id] ||= { off: [0, 0, 0], ang: 0 }); o.off = o.off.map((x, j) => x + v[j] * f[d]); }
      for (const [id, turns] of Object.entries(s.spin || {})) { const o = (pose[id] ||= { off: [0, 0, 0], ang: 0 }); o.ang += turns * Math.PI * 2 * f[d]; }
    });
    return pose;
  }
  let lastInfo = '';
  function currentPose() {
    if (mode === 'demontage' || mode === 'montage') return seqPose();
    if (mode === 'use' && def.use) { const r = def.use.pose(useT, X); lastInfo = r.info || ''; return r; }
    return {};
  }

  /* ---------- coupe ---------- */
  function buildCut(p) {
    if (p.cutGeom !== undefined) return;
    p.cutGeom = null;
    if (!p.mesh || p.def.nocut || def.cut === false) return;
    const S = 2000, cutter = new Brush(new THREE.BoxGeometry(2 * S, 2 * S, S), p.hatch);
    const rel = p.mesh.matrixWorld.clone().invert().multiply(new THREE.Matrix4().makeTranslation(0, 0, S / 2));
    cutter.matrixAutoUpdate = false; cutter.matrix.copy(rel); cutter.matrixWorld.copy(rel);
    const a = new Brush(p.geom, p.mat); a.updateMatrixWorld();
    try {
      const r = csg.evaluate(a, cutter, SUBTRACTION);
      p.cutGeom = r.geometry; p.cutMats = r.material; p.cutEdges = creases(r.geometry);
    } catch { p.cutGeom = null; }
  }
  function setCut(on) {
    if (!def || def.cut === false) return;
    cut = !!on;
    if (cut) {
      if (mode === 'demontage' || mode === 'montage') setMode('free');
      explode = explodeTo = 0;
      const saved = currentPose(); applyPose({}); root.updateMatrixWorld(true);
      for (const p of parts) {
        if (!p.hatch) { const t = hatchTex(p.def.color); const rep = 4000 / ((def.hatch || 3) * 2.2); t.repeat.set(rep, rep); p.hatch = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); }
        buildCut(p);
      }
      applyPose(saved);
    }
    for (const p of parts) {
      if (!p.mesh) continue;
      const c = cut && p.cutGeom;
      p.mesh.geometry = c ? p.cutGeom : p.geom;
      p.mesh.material = c ? p.cutMats.map((m) => (m === p.mat ? p.mat : p.hatch)) : p.mat;
      p.edges.geometry = c ? p.cutEdges : creases(p.geom);
    }
    ghost(); emit(true);
  }

  /* ---------- sélection ---------- */
  function ghost() {
    for (const p of parts) {
      const dim = selected && p.def.rep !== selected;
      const mats = [p.mat, p.hatch].filter(Boolean);
      p.g2.traverse((m) => { if (m.isMesh && m.material && m !== p.mesh) mats.push(...[].concat(m.material)); });
      for (const m of mats) { if (m.userData.op === undefined) m.userData.op = m.opacity; m.opacity = dim ? 0.12 : m.userData.op; m.transparent = dim || m.userData.op < 1; m.depthWrite = !dim; m.needsUpdate = true; }
      if (p.edges) p.edges.material.opacity = dim ? 0.05 : 0.42;
      p.btn.classList.toggle('on', p.def.rep === selected); p.btn.classList.toggle('dim', !!dim);
    }
  }
  function select(rep) {
    selected = rep; ghost();
    const p = rep && parts.find((x) => x.def.rep === rep);
    onSelect && onSelect(p ? { rep: p.def.rep, name: p.def.name, mat: p.def.mat, nb: def.parts.find((x) => x.rep === rep && x.nb)?.nb || 1, role: p.def.role, color: p.def.color } : null);
  }

  /* ---------- caméra ---------- */
  function setView(name, anim = true) {
    const dir = (VIEWS[name] || VIEWS.iso).clone().normalize();
    const dist = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.aspect < 1 ? 1.25 / Math.max(0.55, camera.aspect) : 1.05);
    const toP = center.clone().add(dir.multiplyScalar(dist)), toT = center.clone();
    if (anim) tween = { fp: camera.position.clone(), ft: controls.target.clone(), tp: toP, tt: toT, s: performance.now() };
    else { camera.position.copy(toP); controls.target.copy(toT); }
  }

  /* ---------- modes & lecture ---------- */
  function setMode(m) {
    if (!def) return;
    if ((m === 'demontage' || m === 'montage') && !def.demontage) return;
    if (m === 'use' && !def.use) return;
    if ((m === 'demontage' || m === 'montage') && cut) setCut(false);
    mode = m; playing = false; auto = false; seq = { i: 0, k: m === 'free' ? 0 : 0, hold: 0 }; useT = 0;
    explodeTo = 0; if (m !== 'free') explode = 0;
    for (const o of Object.values(X)) o.visible = false;
    emit(true);
  }
  const nSteps = () => (def && def.demontage ? def.demontage.length : 0);
  function play() {
    if (mode === 'free') return;
    if (mode === 'use') { if (useT >= def.use.dur) useT = 0; playing = true; auto = true; }
    else { if (seq.i >= nSteps()) { seq = { i: 0, k: 0, hold: 0 }; } if (seq.k >= 1) { seq.i++; seq.k = 0; } if (seq.i >= nSteps()) seq = { i: 0, k: 0, hold: 0 }; playing = true; auto = true; }
    emit(true);
  }
  function pause() { playing = false; auto = false; emit(true); }
  function gotoStep(i) {
    if (mode === 'use') { useT = def.use.steps[Math.max(0, Math.min(def.use.steps.length - 1, i))][0] + 0.01; playing = true; auto = false; emit(true); return; }
    if (mode !== 'demontage' && mode !== 'montage') return;
    i = Math.max(0, Math.min(nSteps() - 1, i));
    seq = { i, k: 0, hold: 0 }; playing = true; auto = false; emit(true);
  }
  function step(delta) {
    if (mode === 'use') { const st = def.use.steps; let cur = 0; st.forEach((s, j) => { if (useT >= s[0]) cur = j; }); gotoStep(cur + delta); return; }
    if (delta > 0) gotoStep(seq.k >= 1 ? seq.i + 1 : seq.i);
    else gotoStep(seq.k > 0 ? seq.i - (seq.k >= 1 ? 0 : 1) : seq.i - 1);
  }
  function setExplode(on) { if (mode !== 'free') setMode('free'); if (cut && on) setCut(false); explodeTo = on ? 1 : 0; emit(true); }

  function status() {
    const base = { model: def && def.id, mode, playing, cut, explode: explodeTo > 0, n: nSteps() };
    if (!def) return base;
    if (mode === 'demontage' || mode === 'montage') {
      const d = mode === 'demontage' ? seq.i : nSteps() - 1 - seq.i, s = def.demontage[Math.min(d, nSteps() - 1)];
      const done = seq.k >= 1 && seq.i === nSteps() - 1;
      return { ...base, i: seq.i, k: seq.k, label: mode === 'demontage' ? s.t : s.m, tool: s.tool, done };
    }
    if (mode === 'use') {
      const st = def.use.steps; let cur = 0; st.forEach((s, j) => { if (useT >= s[0]) cur = j; });
      return { ...base, i: cur, n: st.length, label: st[cur][1], t: useT, dur: def.use.dur, info: lastInfo };
    }
    return base;
  }
  function emit(force) {
    const s = status(), key = JSON.stringify([s.mode, s.i, s.playing, s.cut, s.explode, s.info, s.done, s.model]);
    if (!force && key === lastEmit) return;
    lastEmit = key; onTick && onTick(s);
  }

  /* ---------- interaction ---------- */
  const ray = new THREE.Raycaster(); let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; tween = null; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const hits = ray.intersectObject(root, true).filter((h) => h.object.isMesh && h.object.userData.part);
    const order = selected ? hits.sort((a, b) => (a.object.userData.part.def.rep === selected) - (b.object.userData.part.def.rep === selected)) : hits;
    const h = order.find((x) => !selected || x.object.userData.part.def.rep !== selected) || order[0];
    select(h ? (h.object.userData.part.def.rep === selected ? null : h.object.userData.part.def.rep) : null);
  });

  function resize() {
    const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    if (w < h) camera.setViewOffset(w, h, 0, h * 0.17, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  const tmp = V();
  function loop() {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (tween) {
      const k = Math.min(1, (now - tween.s) / 650), e = ease(k);
      camera.position.lerpVectors(tween.fp, tween.tp, e); controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (k >= 1) tween = null;
    }
    controls.update();
    if (def) {
      if (explode !== explodeTo) { explode += Math.sign(explodeTo - explode) * dt / 0.9; if (Math.abs(explode - explodeTo) < dt / 0.9) explode = explodeTo; }
      if (playing && (mode === 'demontage' || mode === 'montage')) {
        if (seq.k < 1) seq.k = Math.min(1, seq.k + dt / STEP_T);
        else if (!auto) playing = false;
        else if ((seq.hold += dt) > HOLD_T) { if (seq.i < nSteps() - 1) seq = { i: seq.i + 1, k: 0, hold: 0 }; else { playing = false; auto = false; } }
      }
      if (playing && mode === 'use') {
        const st = def.use.steps; let cur = 0; st.forEach((s, j) => { if (useT >= s[0]) cur = j; });
        const next = cur + 1 < st.length ? st[cur + 1][0] : def.use.dur;
        useT += dt;
        if (!auto && useT >= next) { useT = next - 0.001; playing = false; }
        if (useT >= def.use.dur) { useT = def.use.dur; playing = false; auto = false; }
      }
      applyPose(currentPose());
      emit(false);
      // repères
      const w = container.clientWidth, h = container.clientHeight;
      for (const p of parts) {
        if (!showLabels || !p.anchor) { p.btn.style.display = 'none'; continue; }
        p.g2.updateWorldMatrix(true, false);
        tmp.copy(p.anchor).applyMatrix4(p.g2.matrixWorld).project(camera);
        const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
        p.btn.style.display = vis ? '' : 'none';
        if (vis) p.btn.style.transform = `translate(${((tmp.x + 1) / 2 * w).toFixed(1)}px, ${((1 - tmp.y) / 2 * h).toFixed(1)}px) translate(-50%, -50%)`;
      }
    }
    renderer.render(scene, camera);
  }
  loop();

  return {
    setModel, setMode, play, pause, gotoStep, step, setExplode, setCut, setView, select,
    setLabels(v) { showLabels = !!v; },
    status,
    destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); dispose(); controls.dispose(); renderer.dispose(); pmrem.dispose(); renderer.domElement.remove(); labelsEl.remove(); }
  };
}
