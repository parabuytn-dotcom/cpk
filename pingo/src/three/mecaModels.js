/* Les systèmes techniques du cours, en 3D (unités : mm).
   Chaque pièce : id, rep (repère), nb, name, mat (matière), color, role, build(), ex (vue éclatée),
   axis + pivot (axe de rotation propre), nocut (pièce pleine non coupée : vis, axes, goupilles…).
   demontage : étapes { t (démontage), m (montage), tool, mv: {id: [dx,dy,dz]}, spin: {id: tours} }
   use : fonctionnement { dur, steps: [[t, texte]], extras(), pose(t, X) } */
import { THREE, bx, cyl, hex, thread, knurl, prism, slot, merge, sub, uni } from './mecaKit.js';

const sm = (x) => x * x * (3 - 2 * x);
/* interpolation douce entre des clés [[t, v], …] */
export function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i], [t0, v0] = keys[i - 1];
    if (t <= t1) return v0 + (v1 - v0) * sm((t - t0) / Math.max(1e-6, t1 - t0));
  }
  return keys[keys.length - 1][1];
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.15, ...o });
const TAU = Math.PI * 2;

/* pièce à usiner + foret (extras communs) */
function workpiece(g, color = '#E9C48C') { const m = new THREE.Mesh(g, mat(color, { roughness: 0.8 })); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), new THREE.LineBasicMaterial({ color: '#5a3d16', transparent: true, opacity: 0.5 }))); return m; }
function drill(r = 2.5, len = 40) {
  const g = new THREE.Group();
  const bit = new THREE.Mesh(merge(cyl(r, 0, len, 'y', [0, 0], 12), new THREE.ConeGeometry(r, r * 1.2, 12).rotateX(Math.PI).translate(0, -r * 0.6, 0)), mat('#C9D2DE', { metalness: 0.8, roughness: 0.25 }));
  const chuck = new THREE.Mesh(cyl(r * 3, len, len + 16, 'y', [0, 0], 24), mat('#4B5568', { metalness: 0.6, roughness: 0.35 }));
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(bx(-0.4, 0.4, 2, len - 2, r * 0.6, r * 1.02), mat('#8D99AB', { metalness: 0.8 })); f.rotation.y = i * Math.PI / 2; bit.add(f); }
  g.add(bit, chuck); g.userData.bit = bit;
  return g;
}

/* ============================ MINI-ÉTAU ============================ */
const miniEtau = {
  id: 'mini-etau', name: 'Mini-étau', full: 'Mini-étau (étau de modéliste)', echelle: '2 : 1',
  fg: 'Maintenir en position une ou plusieurs pièces (collage, perçage…)',
  desc: "Petit étau de modéliste : en tournant la tête (7), la tige filetée (6) fait avancer le mors mobile (3).",
  hatch: 1.6,
  parts: [
    { id: '1', rep: '1', nb: 1, name: 'Vis sans tête HC, M4-10', mat: 'Acier', color: '#3F4A6B', nocut: true, axis: 'z', pivot: [27, 8, 0], ex: [0, 0, 26],
      role: "Empêcher la translation de la tige (6) et de la tête (7) : elle entre dans une gorge de la tige. Se manœuvre avec une clé à six pans (HC = hexagonal creux).",
      build: () => sub(cyl(2, 3.2, 11, 'z', [27, 8], 20), hex(1.1, 9.4, 11.2, 'z', [27, 8])) },
    { id: '2', rep: '2', nb: 1, name: 'Mors fixe', mat: 'Acier', color: '#2F6BFF', ex: [0, 0, 0],
      role: "C'est le corps de l'étau : il porte toutes les autres pièces. Sa rainure en T guide le mors mobile (3). Support du montage.",
      build: () => sub(uni(bx(-32, 32, 0, 12, -11, 11), bx(22, 32, 11.9, 30, -11, 11)),
        bx(-33, 22, 3.9, 12.1, -4, 4), bx(-33, 22, -0.1, 4, -7.2, 7.2), cyl(3.2, 21, 33, 'x', [8, 0]), cyl(2.05, 3, 11.5, 'z', [27, 8])) },
    { id: '3', rep: '3', nb: 1, name: 'Mors mobile', mat: 'Acier', color: '#FF4D5E', ex: [-22, 26, 0],
      role: "Il serre la pièce contre le mors fixe (2). Il est taraudé : quand la tige (6) tourne, il se déplace en translation (système vis-écrou).",
      build: () => sub(uni(bx(-16, -4, 12, 30, -11, 11), bx(-16, -4, 4.3, 12.1, -3.7, 3.7)), cyl(3.05, -17, -3, 'x', [8, 0]), cyl(1.4, 3.5, 7.5, 'y', [-13, 0]), cyl(1.4, 3.5, 7.5, 'y', [-7, 0])) },
    { id: '4', rep: '4', nb: 1, name: 'Plaque', mat: 'Acier', color: '#1FBF75', ex: [-22, -14, 0],
      role: "Fixée sous le mors mobile (3) par les vis (5), elle glisse dans la rainure du mors fixe (2) : elle guide le mors mobile en translation et l'empêche de se soulever.",
      build: () => sub(bx(-17, -3, 1.7, 4, -6.8, 6.8), cyl(1.6, 1, 5, 'y', [-13, 0]), cyl(1.6, 1, 5, 'y', [-7, 0])) },
    { id: '5a', rep: '5', nb: 2, name: 'Vis à tête fendue, M3-10', mat: 'Acier', color: '#FFB020', nocut: true, axis: 'y', pivot: [-13, 0, 0], ex: [-22, -26, 0],
      role: "Fixer la plaque (4) sous le mors mobile (3). Tête fendue → elle se manœuvre avec un tournevis.",
      build: () => sub(merge(cyl(2.4, 0.2, 1.7, 'y', [-13, 0], 20), cyl(1.4, 1.7, 7, 'y', [-13, 0], 12)), bx(-15, -11, 0.1, 0.9, -0.35, 0.35)) },
    { id: '5b', rep: '5', name: 'Vis à tête fendue, M3-10', mat: 'Acier', color: '#FFB020', nocut: true, axis: 'y', pivot: [-7, 0, 0], ex: [-22, -26, 0],
      role: "Fixer la plaque (4) sous le mors mobile (3). Tête fendue → elle se manœuvre avec un tournevis.",
      build: () => sub(merge(cyl(2.4, 0.2, 1.7, 'y', [-7, 0], 20), cyl(1.4, 1.7, 7, 'y', [-7, 0], 12)), bx(-9, -5, 0.1, 0.9, -0.35, 0.35)) },
    { id: '6', rep: '6', nb: 1, name: 'Tige filetée M6', mat: 'Acier', color: '#9AA7B8', nocut: true, axis: 'x', pivot: [0, 8, 0], ex: [10, 0, 0],
      role: "Transformer la rotation de la tête (7) en translation du mors mobile (3) : c'est la vis du système vis-écrou.",
      build: () => thread(3, -30, 38, 'x', [8, 0], 1) },
    { id: '7', rep: '7', nb: 1, name: 'Tête de la vis', mat: 'Acier', color: '#8B5CF6', axis: 'x', pivot: [0, 8, 0], ex: [30, 0, 0],
      role: "C'est la molette que l'on tourne à la main : elle donne le mouvement d'entrée (rotation).",
      build: () => sub(knurl(8, 32, 44, 'x', [8, 0]), cyl(3.05, 31, 38.5, 'x', [8, 0]), cyl(1.05, -1, 17, 'y', [38, 0])) },
    { id: '8', rep: '8', nb: 1, name: 'Goupille 2×14', mat: 'Acier', color: '#14B8C4', nocut: true, axis: 'x', pivot: [0, 8, 0], ex: [30, 26, 0],
      role: "Lier la tête (7) et la tige (6) : elles tournent ensemble. Elle se monte et se démonte avec un chasse-goupille et un marteau.",
      build: () => cyl(1, 1, 15, 'y', [38, 0], 12) }
  ],
  demontage: [
    { t: 'Dévisser la vis sans tête (1)', m: 'Visser la vis sans tête (1)', tool: 'Clé à six pans', mv: { 1: [0, 0, 24] }, spin: { 1: 4 } },
    { t: 'Chasser la goupille (8)', m: 'Mettre la goupille (8)', tool: 'Chasse-goupille + marteau', mv: { 8: [0, 30, 0] } },
    { t: 'Retirer la tête (7)', m: 'Emmancher la tête (7) sur la tige (6)', tool: 'À la main', mv: { 7: [28, 0, 0] } },
    { t: 'Dévisser la tige filetée (6)', m: 'Visser la tige filetée (6) dans le mors mobile (3)', tool: 'À la main', mv: { 6: [74, 0, 0] }, spin: { 6: 8 } },
    { t: 'Dévisser les deux vis (5)', m: 'Visser les deux vis (5)', tool: 'Tournevis plat', mv: { '5a': [0, -18, 0], '5b': [0, -18, 0] }, spin: { '5a': -3, '5b': -3 } },
    { t: 'Retirer la plaque (4)', m: 'Placer la plaque (4) sous le mors mobile', tool: 'À la main', mv: { 4: [0, -26, 0] } },
    { t: 'Faire glisser le mors mobile (3) hors de la rainure', m: 'Engager le mors mobile (3) dans la rainure du mors fixe (2)', tool: 'À la main', mv: { 3: [-52, 0, 0] } }
  ],
  support: '2',
  use: {
    dur: 15,
    steps: [[0, 'Au repos'], [1.2, 'Ouverture : on tourne la tête (7) — la tige (6) tourne, le mors mobile (3) recule'], [3.2, 'Mise en place de la pièce'], [4.6, 'Serrage : on tourne dans l\'autre sens, le mors mobile avance'], [6.6, 'La pièce est maintenue en position : perçage'], [9.4, 'Desserrage'], [11, 'Retrait de la pièce'], [12.6, 'Retour au repos']],
    extras() { return { work: workpiece(bx(-7, 7, 0, 10, -7, 7)), drill: drill(1.6, 30) }; },
    pose(t, X) {
      const dx = kf(t, [[1.2, 10], [3.2, 0], [4.6, 0], [6.6, 12], [9.4, 12], [11, 4], [12.6, 4], [14.5, 10]]);
      const wy = kf(t, [[3.2, 60], [4.4, 12], [11, 12], [12.4, 60]]);
      X.work.position.set(15, wy, 0); X.work.visible = t > 3.2 && t < 12.4;
      const dd = kf(t, [[6.6, 75], [7.6, 33], [8.4, 18], [9.2, 75]]);
      X.drill.position.set(15, dd, 0); X.drill.visible = t > 6.6 && t < 9.3; X.drill.userData.bit.rotation.y = t * 40;
      const ang = -dx * TAU, m = { off: [dx, 0, 0] };
      return { 3: m, 4: m, '5a': m, '5b': m, 6: { ang }, 7: { ang }, 8: { ang }, info: `Ouverture : ${(26 - dx).toFixed(1).replace('.', ',')} mm · pas de la vis : 1 mm par tour` };
    }
  }
};

/* ============================ ÉTAU DE SERRAGE ============================ */
const etauSerrage = {
  id: 'etau-serrage', name: 'Étau de serrage', full: 'Étau de serrage (machine-outil)', echelle: '1 : 2',
  fg: "Maintenir les pièces afin de les usiner", desc: "Étau fixé sur la table d'une machine-outil : le levier (4) fait tourner la vis (3) qui pousse le mors (2).",
  hatch: 3,
  parts: [
    { id: '1', rep: '1', nb: 1, name: 'Socle', mat: 'Fonte', color: '#1FBF75', ex: [0, 0, 0],
      role: "Le corps de l'étau, avec le mors fixe et les rainures oblongues pour le brider sur la table de la machine. Support du montage de l'ensemble E.",
      build: () => sub(uni(bx(-60, 60, 0, 8, -45, 45), bx(-44, 44, 7.9, 14, -30, -24), bx(-44, 44, 7.9, 14, 24, 30), bx(-60, -44, 7.9, 40, -30, 30), bx(44, 56, 7.9, 40, -14, 14)),
        slot(-42, -22, 37, 4, -1, 9), slot(-42, -22, -37, 4, -1, 9), slot(22, 42, 37, 4, -1, 9), slot(22, 42, -37, 4, -1, 9), cyl(7.05, 43, 57, 'x', [26, 0])) },
    { id: '2', rep: '2', nb: 1, name: 'Mors', mat: 'Fonte', color: '#FF4D5E', ex: [0, 44, 0],
      role: "Le mors mobile : poussé par la vis (3), il serre la pièce contre le mors fixe du socle (1). Il glisse entre les deux glissières du socle.",
      build: () => sub(bx(-20, 0, 8, 40, -23.5, 23.5), cyl(5.05, -12.5, 1, 'x', [26, 0]), cyl(1.55, 7, 41, 'y', [-6, 5.6])) },
    { id: '3', rep: '3', nb: 1, name: 'Vis de manœuvre', mat: 'Acier', color: '#9AA7B8', nocut: true, axis: 'x', pivot: [0, 26, 0], ex: [46, 0, 0],
      role: "Elle tourne dans le taraudage du socle (1) : elle tourne et avance en même temps (rotation + translation) et pousse le mors (2).",
      build: () => merge(thread(7, -0.5, 58, 'x', [26, 0], 2), sub(cyl(5, -12, 0, 'x', [26, 0], 24), cyl(5.2, -7.6, -4.4, 'x', [26, 0], 24)), cyl(4, -7.7, -4.3, 'x', [26, 0], 20), sub(cyl(10, 58, 72, 'x', [26, 0]), cyl(4.15, -11, 11, 'z', [66, 26]), cyl(1.85, 15, 37, 'y', [66, 0]))) },
    { id: '4', rep: '4', nb: 1, name: 'Levier', mat: 'Acier', color: '#8B5CF6', nocut: true, axis: 'x', pivot: [0, 26, 0], ex: [46, 0, 40],
      role: "On le tourne à la main : il fait tourner la vis de manœuvre (3). C'est le mouvement d'entrée (rotation).",
      build: () => sub(merge(cyl(4, -46, 46, 'z', [66, 26]), cyl(6, 46, 54, 'z', [66, 26]), cyl(6, -54, -46, 'z', [66, 26])), cyl(1.85, 18, 34, 'y', [66, 0])) },
    { id: '5', rep: '5', nb: 1, name: 'Axe', mat: 'Acier', color: '#FFB020', nocut: true, axis: 'x', pivot: [0, 26, 0], ex: [46, 34, 0],
      role: "Il traverse la tête de la vis (3) et le levier (4) : il empêche le levier de sortir de la tête.",
      build: () => cyl(1.8, 15.5, 36.5, 'y', [66, 0], 12) },
    { id: '6', rep: '6', nb: 1, name: 'Goupille', mat: 'Acier', color: '#14B8C4', nocut: true, ex: [0, 64, 0],
      role: "Elle passe dans la gorge du bout de la vis (3) : elle lie le mors (2) à la vis en translation, tout en laissant la vis tourner (détail A).",
      build: () => cyl(1.5, 8.5, 39.5, 'y', [-6, 5.6], 12) }
  ],
  demontage: [
    { t: 'Chasser la goupille (6)', m: 'Mettre la goupille (6) : la vis est liée au mors', tool: 'Pointeau + maillet', mv: { 6: [0, 40, 0] } },
    { t: 'Dévisser la vis (3) avec le levier (4) et l\'axe (5) : le sous-ensemble SE sort', m: 'Visser le sous-ensemble SE (3, 4, 5) dans le socle (1)', tool: 'À la main (on manœuvre le levier)', mv: { 3: [80, 0, 0], 4: [80, 0, 0], 5: [80, 0, 0] }, spin: { 3: -10, 4: -10, 5: -10 } },
    { t: 'Retirer le mors (2)', m: 'Poser le mors (2) sur le socle (1)', tool: 'À la main', mv: { 2: [0, 46, 0] } },
    { t: 'Chasser l\'axe (5)', m: 'Mettre l\'axe (5) : le levier est retenu', tool: 'Une pince', mv: { 5: [0, 34, 0] } },
    { t: 'Retirer le levier (4) de la vis (3)', m: 'Passer le levier (4) dans la tête de la vis (3)', tool: 'À la main', mv: { 4: [0, 0, 70] } }
  ],
  support: '1', graph: { se: ['3', '4', '5'], seSupport: '3' },
  use: {
    dur: 15,
    steps: [[0, 'Au repos'], [1.2, 'Ouverture : on tourne le levier (4), la vis (3) recule et tire le mors (2)'], [3.2, 'Mise en place de la pièce'], [4.6, 'Serrage : la vis (3) tourne et avance, le mors (2) serre la pièce'], [6.6, 'Usinage (perçage) de la pièce maintenue'], [9.4, 'Desserrage'], [11, 'Retrait de la pièce'], [12.6, 'Retour']],
    extras() { return { work: workpiece(bx(-11, 11, 0, 22, -15, 15)), drill: drill(3, 40) }; },
    pose(t, X) {
      const dx = kf(t, [[1.2, -6], [3.2, 6], [4.6, 6], [6.6, -2], [9.4, -2], [11, 4], [12.6, 4], [14.5, -6]]);
      const wy = kf(t, [[3.2, 90], [4.4, 8], [11, 8], [12.4, 90]]);
      X.work.position.set(-33, wy, 0); X.work.visible = t > 3.2 && t < 12.4;
      X.drill.position.set(-33, kf(t, [[6.6, 100], [7.6, 33], [8.4, 18], [9.2, 100]]), 0); X.drill.visible = t > 6.6 && t < 9.3; X.drill.userData.bit.rotation.y = t * 40;
      const ang = -dx / 2 * TAU, s = { off: [dx, 0, 0], ang };
      return { 2: { off: [dx, 0, 0] }, 6: { off: [dx, 0, 0] }, 3: s, 4: s, 5: s, info: `Ouverture : ${(24 + dx).toFixed(1).replace('.', ',')} mm · pas : 2 mm par tour` };
    }
  }
};

/* ============================ ÉTAU DE BRICOLAGE ============================ */
const fraisee = (x0, x1, y, z, headLeft) => {
  const head = headLeft ? cyl(3.2, x0, x0 + 1.5, 'x', [y, z], 24, 1.5) : cyl(1.5, x1 - 1.5, x1, 'x', [y, z], 24, 3.2);
  const shank = headLeft ? cyl(1.4, x0 + 1.5, x1, 'x', [y, z], 12) : cyl(1.4, x0, x1 - 1.5, 'x', [y, z], 12);
  const fx = headLeft ? x0 : x1;
  return sub(merge(head, shank), bx(fx - 0.6, fx + 0.6, y - 0.35, y + 0.35, z - 3.4, z + 3.4));
};
const etauBricolage = {
  id: 'etau-bricolage', name: 'Étau de bricolage', full: 'Étau de bricolage (à mors parallèles)', echelle: '1 : 2',
  fg: 'Immobiliser des pièces entre ses deux mors', desc: "Il se fixe temporairement sur le bord d'une table grâce à la vis de fixation (11). Le levier (2) fait tourner la vis de manœuvre (1).",
  hatch: 3,
  parts: [
    { id: '1', rep: '1', nb: 1, name: 'Vis de manœuvre', mat: 'Acier C35', color: '#9AA7B8', nocut: true, axis: 'x', pivot: [0, 12, 0], ex: [70, 0, 0],
      role: "Elle tourne dans le taraudage du mors fixe (3) et entraîne le mors mobile (6) : rotation + translation.",
      build: () => merge(thread(5, -28, 34, 'x', [12, 0], 2), cyl(3.6, -40, -28, 'x', [12, 0], 20), sub(cyl(8, 34, 46, 'x', [12, 0]), cyl(3.15, -9, 9, 'z', [40, 12]))) },
    { id: '2', rep: '2', nb: 1, name: 'Levier de manœuvre', mat: 'Acier C30', color: '#8B5CF6', nocut: true, axis: 'x', pivot: [0, 12, 0], ex: [70, 0, 34],
      role: "On le tourne à la main pour faire tourner la vis de manœuvre (1) : mouvement d'entrée.",
      build: () => cyl(3, -38, 38, 'z', [40, 12], 20) },
    { id: '3', rep: '3', nb: 1, name: 'Mors fixe', mat: 'Fonte EN-GJL 250', color: '#2F6BFF', ex: [0, 0, 0],
      role: "Le corps de l'étau : il est taraudé pour la vis (1), il guide les tiges (7) et porte la bride qui accroche la table. Support du montage.",
      build: () => sub(uni(bx(0, 20, 0, 40, -26, 26), bx(8, 20, -58, 0.1, -12, 12), bx(-24, 20, -62, -52, -12, 12)),
        cyl(5.05, -1, 21, 'x', [12, 0]), cyl(3.1, -1, 21, 'x', [12, 18]), cyl(3.1, -1, 21, 'x', [12, -18]), cyl(1.5, -1, 7, 'x', [32, 15]), cyl(1.5, -1, 7, 'x', [32, -15]), cyl(4.05, -63, -51, 'y', [-12, 0])) },
    { id: '4a', rep: '4', nb: 4, name: 'Vis à tête fraisée', mat: 'Acier C35', color: '#FFB020', nocut: true, axis: 'x', pivot: [0, 32, 15], ex: [-40, 0, 0],
      role: "Encastrer (fixer) la plaquette de serrage (5) sur le mors. Tête fraisée et fendue → tournevis.",
      build: () => fraisee(-31, -21, 32, 15, false) },
    { id: '4b', rep: '4', name: 'Vis à tête fraisée', mat: 'Acier C35', color: '#FFB020', nocut: true, axis: 'x', pivot: [0, 32, -15], ex: [-40, 0, 0], role: "Encastrer la plaquette (5) sur le mors mobile (6).", build: () => fraisee(-31, -21, 32, -15, false) },
    { id: '4c', rep: '4', name: 'Vis à tête fraisée', mat: 'Acier C35', color: '#FFB020', nocut: true, axis: 'x', pivot: [0, 32, 15], ex: [-28, 0, 0], role: "Encastrer la plaquette (5) sur le mors fixe (3).", build: () => fraisee(-3, 6, 32, 15, true) },
    { id: '4d', rep: '4', name: 'Vis à tête fraisée', mat: 'Acier C35', color: '#FFB020', nocut: true, axis: 'x', pivot: [0, 32, -15], ex: [-28, 0, 0], role: "Encastrer la plaquette (5) sur le mors fixe (3).", build: () => fraisee(-3, 6, 32, -15, true) },
    { id: '5a', rep: '5', nb: 2, name: 'Plaquette de serrage', mat: 'Acier C55', color: '#FF6FB5', ex: [-26, 0, 0],
      role: "Plaquette dure et striée vissée sur chaque mors : c'est elle qui touche la pièce serrée.",
      build: () => sub(bx(-24, -21, 22, 40, -25, 25), cyl(1.5, -25, -22.4, 'x', [32, 15]), cyl(1.6, -22.5, -20.9, 'x', [32, 15], 24, 3.3), cyl(1.5, -25, -22.4, 'x', [32, -15]), cyl(1.6, -22.5, -20.9, 'x', [32, -15], 24, 3.3)) },
    { id: '5b', rep: '5', name: 'Plaquette de serrage', mat: 'Acier C55', color: '#FF6FB5', ex: [-16, 0, 0], role: "Plaquette vissée sur le mors fixe (3) : elle touche la pièce serrée.",
      build: () => sub(bx(-3, 0, 22, 40, -25, 25), cyl(3.3, -3.1, -1.5, 'x', [32, 15], 24, 1.6), cyl(1.5, -1.6, 1, 'x', [32, 15]), cyl(3.3, -3.1, -1.5, 'x', [32, -15], 24, 1.6), cyl(1.5, -1.6, 1, 'x', [32, -15])) },
    { id: '6', rep: '6', nb: 1, name: 'Mors mobile', mat: 'Fonte EN-GJL 250', color: '#FF4D5E', ex: [-48, 0, 0],
      role: "Il se déplace en translation, guidé par les deux tiges (7), et serre la pièce contre le mors fixe (3).",
      build: () => sub(bx(-40, -24, 0, 40, -26, 26), cyl(3.05, -41, -23, 'x', [12, 18]), cyl(3.05, -41, -23, 'x', [12, -18]), cyl(3.7, -41, -23, 'x', [12, 0]), cyl(6.1, -41, -36.5, 'x', [12, 0]), cyl(1.5, -31.5, -23, 'x', [32, 15]), cyl(1.5, -31.5, -23, 'x', [32, -15])) },
    { id: '7a', rep: '7', nb: 2, name: 'Tige de guidage', mat: 'Acier C50', color: '#C3CCD8', nocut: true, ex: [-86, 0, 0], role: "Guider le mors mobile (6) en translation, parallèlement au mors fixe.", build: () => cyl(3, -40, 26, 'x', [12, 18], 20) },
    { id: '7b', rep: '7', name: 'Tige de guidage', mat: 'Acier C50', color: '#C3CCD8', nocut: true, ex: [-86, 0, 0], role: "Guider le mors mobile (6) en translation.", build: () => cyl(3, -40, 26, 'x', [12, -18], 20) },
    { id: '8', rep: '8', nb: 1, name: 'Rondelle', mat: 'Acier S275', color: '#14B8C4', ex: [-74, 0, 0], role: "Rivée au bout de la vis (1) : elle lie la vis au mors mobile (6) en translation, la vis peut tourner.",
      build: () => sub(cyl(5.9, -39.6, -37.2, 'x', [12, 0], 28), cyl(3.65, -41, -36, 'x', [12, 0])) },
    { id: '9a', rep: '9', nb: 2, name: 'Embout', mat: 'Acier S275', color: '#FF8A1F', nocut: true, axis: 'x', pivot: [0, 12, 0], ex: [70, 0, 54], role: "Aux bouts du levier (2) : il l'empêche de glisser hors de la vis et protège la main.", build: () => cyl(5, 37, 45, 'z', [40, 12], 20) },
    { id: '9b', rep: '9', name: 'Embout', mat: 'Acier S275', color: '#FF8A1F', nocut: true, axis: 'x', pivot: [0, 12, 0], ex: [70, 0, -20], role: "Aux bouts du levier (2).", build: () => cyl(5, -45, -37, 'z', [40, 12], 20) },
    { id: '10', rep: '10', nb: 1, name: 'Cuvette', mat: 'Acier C50', color: '#1FBF75', ex: [0, -26, 0], role: "Elle appuie sous la table sans l'abîmer, poussée par la vis de fixation (11).",
      build: () => sub(cyl(9, -50, -45.2, 'y', [-12, 0], 28), cyl(2.2, -51, -48, 'y', [-12, 0], 12)) },
    { id: '11', rep: '11', nb: 1, name: 'Vis de fixation', mat: 'Acier C50', color: '#6B7A90', nocut: true, axis: 'y', pivot: [-12, 0, 0], ex: [0, -40, 0], role: "Fixer temporairement l'étau sur le bord de la table (elle serre la table entre la bride et la cuvette).",
      build: () => merge(thread(4, -96, -50, 'y', [-12, 0], 1.5), cyl(2, -50, -48.5, 'y', [-12, 0], 12)) },
    { id: '12', rep: '12', nb: 1, name: 'Tige de manœuvre', mat: 'Acier C30', color: '#8B5CF6', nocut: true, axis: 'y', pivot: [-12, 0, 0], ex: [0, -54, 0], role: "On la tourne à la main pour visser la vis de fixation (11).",
      build: () => merge(cyl(2.5, -24, 24, 'z', [-12, -92], 16), cyl(4, 22, 28, 'z', [-12, -92], 16), cyl(4, -28, -22, 'z', [-12, -92], 16)) }
  ],
  demontage: [
    { t: 'Dévisser la vis de fixation (11) avec la cuvette (10) et la tige (12)', m: 'Visser la vis de fixation (11) avec la cuvette (10) et la tige (12)', tool: 'À la main (tige 12)', mv: { 11: [0, -60, 0], 10: [0, -60, 0], 12: [0, -60, 0] }, spin: { 11: -6, 12: -6 } },
    { t: 'Enlever les embouts (9)', m: 'Mettre les embouts (9)', tool: 'Une pince', mv: { '9a': [0, 0, 24], '9b': [0, 0, -24] } },
    { t: 'Retirer le levier de manœuvre (2)', m: 'Passer le levier (2) dans la tête de la vis (1)', tool: 'À la main', mv: { 2: [0, 0, 80], '9a': [0, 0, 80] } },
    { t: 'Dévisser la vis (1) : le mors mobile (6) sort avec ses tiges (7)', m: 'Visser la vis (1) : le mors mobile (6) s\'approche', tool: 'À la main', mv: { 1: [-66, 0, 0], 6: [-66, 0, 0], '7a': [-66, 0, 0], '7b': [-66, 0, 0], 8: [-66, 0, 0], '5a': [-66, 0, 0], '4a': [-66, 0, 0], '4b': [-66, 0, 0] }, spin: { 1: 33 } },
    { t: 'Retirer la rondelle (8) et la vis (1)', m: 'Mettre la vis (1) dans le mors mobile et river la rondelle (8)', tool: 'Marteau', mv: { 8: [-22, 0, 0], 1: [40, 0, 0] } },
    { t: 'Chasser les tiges de guidage (7)', m: 'Emmancher les tiges de guidage (7) dans le mors mobile (6)', tool: 'Chasse-goupille + marteau', mv: { '7a': [70, 0, 0], '7b': [70, 0, 0] } },
    { t: 'Dévisser les vis à tête fraisée (4)', m: 'Visser les 4 vis à tête fraisée (4)', tool: 'Tournevis', mv: { '4a': [18, 0, 0], '4b': [18, 0, 0], '4c': [-18, 0, 0], '4d': [-18, 0, 0] }, spin: { '4a': 3, '4b': 3, '4c': -3, '4d': -3 } },
    { t: 'Retirer les plaquettes de serrage (5)', m: 'Placer les plaquettes de serrage (5) sur les mors', tool: 'À la main', mv: { '5a': [0, 34, 0], '5b': [0, 34, 0] } }
  ],
  support: '3',
  use: {
    dur: 15,
    steps: [[0, 'L\'étau est posé sur le bord de la table'], [1, 'Fixation : on tourne la tige (12), la vis (11) monte et la cuvette (10) serre la table'], [3, 'Ouverture : on tourne le levier (2), le mors mobile (6) recule'], [5, 'Mise en place de la pièce'], [6.4, 'Serrage : le mors mobile avance, guidé par les tiges (7)'], [8.4, 'La pièce est immobilisée entre les deux mors'], [9.6, 'Desserrage et retrait de la pièce'], [12.4, 'Retour']],
    extras() {
      const table = workpiece(bx(-120, 8, -45, 0, -70, 70), '#C89B6D'); table.material.color.set('#C9A27A');
      return { table, work: workpiece(bx(-11, 11, 0, 24, -18, 18)) };
    },
    pose(t, X) {
      const fy = kf(t, [[1, -9], [3, 0]]), dx = kf(t, [[3, 0], [5, -12], [6.4, -12], [8.4, -4], [9.6, -4], [11, -10], [12.4, -10], [14.5, 0]]);
      const wy = kf(t, [[5, 100], [6.2, 24], [11, 24], [12.2, 100]]);
      X.work.position.set(-14 + Math.min(0, dx + 4) * 0, wy, 0); X.work.visible = t > 5 && t < 12.2;
      const m = { off: [dx, 0, 0] }, r = { off: [dx, 0, 0], ang: dx / 2 * TAU }, f = { off: [0, fy, 0], ang: fy / 1.5 * TAU };
      return { 6: m, '7a': m, '7b': m, 8: m, '5a': m, '4a': m, '4b': m, 1: r, 2: r, '9a': r, '9b': r, 11: f, 12: f, 10: { off: [0, fy, 0] }, info: `Ouverture entre les plaquettes : ${(18 - dx).toFixed(1).replace('.', ',')} mm` };
    }
  }
};

/* ============================ VÉ RÉGLABLE ============================ */
const veReglable = {
  id: 've-reglable', name: 'Vé réglable', full: 'Vé réglable', echelle: '1 : 2',
  fg: 'Positionner un arbre cylindrique à une hauteur déterminée', desc: "Il se fixe sur la table d'une machine. En tournant la vis (2), le guide (3) glisse et fait monter ou descendre le vé (4).",
  hatch: 3,
  parts: [
    { id: '1', rep: '1', nb: 1, name: 'Corps', mat: 'S235', color: '#2F6BFF', ex: [0, 0, 0], role: "Le bâti : il porte et guide toutes les pièces. Support du montage.",
      build: () => sub(uni(bx(-40, 40, 0, 10, -18, 18), bx(-40, -32, 9.9, 50, -18, 18), bx(32, 40, 9.9, 50, -18, 18)), cyl(4.1, 31, 41, 'x', [15, 0]), cyl(2.05, 17, 50.5, 'y', [36, 0])) },
    { id: '2', rep: '2', nb: 1, name: 'Vis d\'entraînement', mat: 'S235', color: '#9AA7B8', nocut: true, axis: 'x', pivot: [0, 15, 0], ex: [60, 0, 0], role: "On la tourne à la main (molette) : elle tourne sans avancer et entraîne le guide (3), qui est taraudé.",
      build: () => merge(thread(4, -24, 32, 'x', [15, 0], 1.5), cyl(4, 32, 41, 'x', [15, 0], 20), knurl(9, 41, 54, 'x', [15, 0])) },
    { id: '3', rep: '3', nb: 1, name: 'Guide', mat: 'E295', color: '#FFB020', ex: [0, -2, 34], role: "Taraudé, il avance ou recule sur la vis (2). Sa face inclinée (le coin) soulève le vé (4).",
      build: () => sub(prism([[-15, 10], [15, 10], [15, 21], [-15, 33]], -12, 12, 'z'), cyl(4.05, -16, 16, 'x', [15, 0])) },
    { id: '4', rep: '4', nb: 1, name: 'Vé de positionnement', mat: 'S235', color: '#FF4D5E', ex: [0, 40, 0], role: "Il reçoit l'arbre cylindrique dans son V et se déplace verticalement entre les montants du corps (1).",
      build: () => prism([[-31.5, 39.6], [17, 20.2], [17, 22], [31.5, 22], [31.5, 70], [14, 70], [0, 56], [-14, 70], [-31.5, 70]], -16, 16, 'z') },
    { id: '5', rep: '5', nb: 1, name: 'Vis sans tête', mat: 'Acier', color: '#3F4A6B', nocut: true, axis: 'y', pivot: [36, 0, 0], ex: [0, 40, 0], role: "Elle entre dans une gorge de la vis (2) : elle empêche sa translation (la vis peut seulement tourner). Clé à six pans.",
      build: () => sub(cyl(2, 19.2, 30, 'y', [36, 0], 16), hex(1.05, 28.5, 30.2, 'y', [36, 0])) },
    { id: '6', rep: '6', nb: 1, name: 'Écrou', mat: 'Acier', color: '#14B8C4', nocut: true, axis: 'x', pivot: [0, 15, 0], ex: [-22, 0, 0], role: "Vissé au bout de la vis (2), il sert de butée : le guide (3) ne peut pas sortir de la vis.",
      build: () => sub(hex(6.5, -24, -19.5, 'x', [15, 0]), cyl(4.02, -25, -18, 'x', [15, 0])) }
  ],
  demontage: [
    { t: 'Dévisser l\'écrou (6)', m: 'Visser l\'écrou (6) au bout de la vis', tool: 'Clé plate', mv: { 6: [-6, 46, 0] }, spin: { 6: 3 } },
    { t: 'Dévisser la vis sans tête (5)', m: 'Visser la vis sans tête (5)', tool: 'Clé à six pans', mv: { 5: [0, 34, 0] }, spin: { 5: 4 } },
    { t: 'Dévisser et retirer la vis d\'entraînement (2)', m: 'Engager la vis (2) dans le corps et le guide', tool: 'À la main', mv: { 2: [64, 0, 0] }, spin: { 2: 12 } },
    { t: 'Retirer le vé (4)', m: 'Poser le vé (4) sur le guide', tool: 'À la main', mv: { 4: [0, 50, 0] } },
    { t: 'Retirer le guide (3)', m: 'Placer le guide (3) dans le corps', tool: 'À la main', mv: { 3: [0, 54, 0] } }
  ],
  support: '1',
  use: {
    dur: 11,
    steps: [[0, 'Au repos'], [1, 'On pose l\'arbre cylindrique dans le V'], [2.4, 'On tourne la vis (2) : le guide (3) avance, le vé (4) monte'], [5, 'L\'arbre est à la hauteur voulue'], [6, 'Dans l\'autre sens : le guide recule, le vé descend'], [8.6, 'Retour']],
    extras() { const a = workpiece(cyl(10, -34, 34, 'z', [0, 0], 40), '#C3CCD8'); a.material.metalness = 0.6; return { arbre: a }; },
    pose(t, X) {
      const dx = kf(t, [[2.4, 0], [5, 10], [6, 10], [8.6, -3], [10, 0]]), dy = 0.4 * dx;
      X.arbre.position.set(0, 70.1 + dy + kf(t, [[1, 80], [2.2, 0], [9.6, 0], [10.8, 80]]), 0); X.arbre.visible = t > 1 && t < 10.8;
      return { 3: { off: [dx, 0, 0] }, 4: { off: [0, dy, 0] }, 2: { ang: -dx / 1.5 * TAU }, info: `Hauteur de l'axe de l'arbre : ${(70.1 + dy).toFixed(1).replace('.', ',')} mm · entrée : rotation · sortie : translation` };
    }
  }
};

/* ============================ PIED À COULISSE ============================ */
function numbers(n, step, x0, y, h, z) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = '#16203a'; g.font = 'bold 40px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const len = n * step + 12, k = c.width / len;
  for (let i = 0; i <= n; i++) g.fillText(String(i), (6 + i * step) * k, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(len, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  m.position.set(x0 - 6 + len / 2, y, z); return m;
}
function ticks(list, z) { return merge(list.map(([x, y0, y1]) => bx(x - 0.14, x + 0.14, y0, y1, z - 0.05, z + 0.03))); }
const piedCoulisse = {
  id: 'pied-coulisse', name: 'Pied à coulisse', full: 'Pied à coulisse au 1/20', echelle: '1 : 1',
  fg: 'Mesurer des dimensions (cotes extérieures, diamètres, profondeurs)', desc: "Instrument de mesure : le vernier (2) glisse sur la règle graduée (1). On lit les millimètres sur la règle et les vingtièmes sur le vernier.",
  hatch: 1.2, cut: false, view: 'face',
  parts: [
    { id: '1', rep: '1', nb: 1, name: 'Règle graduée', mat: 'Acier inoxydable', color: '#C3CCD8', ex: [0, 0, 0], role: "Elle porte la graduation en millimètres et le bec fixe. Support du montage.",
      build: () => {
        const body = merge(bx(-10, 190, 0, 16, 0, 3), prism([[-10, 16], [0, 16], [0, -34], [-4, -42], [-10, -36]], 0, 3, 'z'), prism([[-7, 16], [0, 16], [0, 28], [-3, 31]], 0.6, 2.4, 'z'));
        const tk = []; for (let i = 0; i <= 150; i++) tk.push([4 + i, 7, 7 + (i % 10 === 0 ? 5 : i % 5 === 0 ? 3.6 : 2.4)]);
        const lines = new THREE.Mesh(ticks(tk, 3.04), mat('#16203a', { roughness: 0.9 }));
        return [body, lines, numbers(15, 10, 4, 14, 3.6, 3.07)];
      } },
    { id: '2', rep: '2', nb: 1, name: 'Vernier', mat: 'Acier inoxydable', color: '#2F6BFF', ex: [0, -30, 22], role: "Le coulisseau qui porte le bec mobile et la graduation du vernier (20 divisions sur 39 mm → précision 0,05 mm).",
      build: () => {
        const body = sub(uni(bx(0, 46, -3, 19.5, -1.5, 5), prism([[0, -2.9], [0, -34], [4, -42], [8, -36], [8, -2.9]], 0, 3, 'z'), prism([[0, 19.4], [7, 19.4], [3, 31], [0, 28]], 0.6, 2.4, 'z')),
          bx(-1, 47, -0.15, 17.6, -0.2, 3.25), bx(4, 44, 7, 17.7, 3, 5.2), cyl(2.05, 17, 20, 'y', [23, 1.5]), cyl(1.05, -2, 0, 'z', [9, 10]), cyl(1.05, -2, 0, 'z', [38, 10]));
        const tk = []; for (let i = 0; i <= 20; i++) tk.push([4 + i * 1.95, 7 - (i % 10 === 0 ? 4.5 : i % 2 === 0 ? 3.2 : 2.2), 7]);
        return [body, new THREE.Mesh(ticks(tk, 5.04), mat('#ffffff', { roughness: 0.9 }))];
      } },
    { id: '3', rep: '3', nb: 1, name: 'Vis de blocage', mat: 'Acier', color: '#FF4D5E', nocut: true, axis: 'y', pivot: [23, 0, 1.5], ex: [0, 22, 0], role: "On la serre pour bloquer le vernier (2) : elle appuie sur la cale (4) qui presse la règle. La mesure ne bouge plus.",
      build: () => merge(cyl(1.9, 17.4, 20, 'y', [23, 1.5], 12), knurl(4, 20, 26, 'y', [23, 1.5], 16)) },
    { id: '4', rep: '4', nb: 1, name: 'Cale', mat: 'Acier', color: '#1FBF75', ex: [0, 12, 16], role: "Fine lame entre la vis de blocage (3) et la règle : elle répartit l'effort de blocage sans abîmer la graduation.",
      build: () => bx(3, 43, 16.08, 17.45, 0.25, 2.75) },
    { id: '5', rep: '5', nb: 1, name: 'Vis', mat: 'Acier', color: '#FFB020', nocut: true, axis: 'z', pivot: [9, 10, 0], ex: [0, 0, -18], role: "Petite vis à l'arrière du vernier (côté gauche) : elle règle le jeu du vernier sur la règle.",
      build: () => sub(merge(cyl(2.2, -3.2, -1.5, 'z', [9, 10], 16), cyl(1, -1.5, -0.3, 'z', [9, 10], 10)), bx(6.5, 11.5, 9.7, 10.3, -3.4, -2.6)) },
    { id: '6', rep: '6', nb: 1, name: 'Vis', mat: 'Acier', color: '#FF8A1F', nocut: true, axis: 'z', pivot: [38, 10, 0], ex: [0, 0, -18], role: "Petite vis à l'arrière du vernier (côté droit) : elle règle le jeu du vernier sur la règle.",
      build: () => sub(merge(cyl(2.2, -3.2, -1.5, 'z', [38, 10], 16), cyl(1, -1.5, -0.3, 'z', [38, 10], 10)), bx(35.5, 40.5, 9.7, 10.3, -3.4, -2.6)) }
  ],
  demontage: [
    { t: 'Dévisser la vis de blocage (3)', m: 'Visser la vis de blocage (3)', tool: 'À la main', mv: { 3: [0, 24, 0] }, spin: { 3: 4 } },
    { t: 'Dévisser la vis (5)', m: 'Visser la vis (5)', tool: 'Petit tournevis', mv: { 5: [0, 0, -16] }, spin: { 5: -3 } },
    { t: 'Dévisser la vis (6)', m: 'Visser la vis (6)', tool: 'Petit tournevis', mv: { 6: [0, 0, -16] }, spin: { 6: -3 } },
    { t: 'Faire glisser le vernier (2) hors de la règle', m: 'Engager le vernier (2) (avec la cale 4) sur la règle (1)', tool: 'À la main', mv: { 2: [200, 0, 0], 4: [200, 0, 0] } },
    { t: 'Retirer la cale (4) du vernier', m: 'Mettre la cale (4) dans le vernier (2)', tool: 'À la main', mv: { 4: [0, 0, 26] } }
  ],
  support: '1',
  use: {
    dur: 13.5,
    steps: [[0, 'Pied à coulisse fermé : il affiche 0'], [1, 'On ouvre : le vernier (2) glisse sur la règle (1)'], [3, 'On place le cylindre entre les becs'], [4.2, 'On referme jusqu\'au contact'], [6, 'On bloque avec la vis de blocage (3)'], [7.6, 'Lecture : 24 mm sur la règle + 12 × 0,05 = 0,60 mm → 24,60 mm'], [10.4, 'On débloque, on ouvre et on retire la pièce'], [12.2, 'Fermeture']],
    extras() { const c = workpiece(cyl(12.3, -9, 9, 'z', [0, 0], 48), '#E9C48C'); return { work: c }; },
    pose(t, X) {
      const v = kf(t, [[1, 0], [3, 40], [4.2, 40], [6, 24.6], [10.4, 24.6], [11.4, 40], [12.2, 40], [13.4, 0]]);
      X.work.position.set(4 + 12.3, -22 + kf(t, [[3, 70], [4.1, 0], [11.4, 0], [12.2, 70]]), 1.5); X.work.visible = t > 3 && t < 12.2;
      const lock = kf(t, [[6, 0], [7.4, 1], [10.4, 1], [11, 0]]), m = { off: [v, 0, 0] };
      return { 2: m, 4: m, 5: m, 6: m, 3: { off: [v, -0.3 * lock, 0], ang: lock * 2.5 * TAU }, info: `Lecture : ${v.toFixed(2).replace('.', ',')} mm${lock > 0.9 ? ' · vernier bloqué' : ''}` };
    }
  }
};

/* ============================ DISPOSITIF DE SERRAGE ============================ */
/* angle de la bride (11) posée sur le galet (6) : on résout le contact */
const P10 = [-20, 38], RG = 6;
function brideAngle(d) {
  const G = [6 + d, 26];
  const dist = (th) => {
    const c = Math.cos(th), s = Math.sin(th), rot = ([x, y]) => [P10[0] + (x - P10[0]) * c - (y - P10[1]) * s, P10[1] + (x - P10[0]) * s + (y - P10[1]) * c];
    const A = rot([-4, 33.5]), B = rot([16, 29.5]), ux = B[0] - A[0], uy = B[1] - A[1], L = Math.hypot(ux, uy);
    return ((G[0] - A[0]) * (-uy / L) + (G[1] - A[1]) * (ux / L)) * -1; // distance sous la ligne
  };
  let lo = -0.3, hi = 0.4;
  for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (dist(mid) < RG) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
const dispositif = {
  id: 'dispositif-serrage', name: 'Dispositif de serrage', full: 'Dispositif de serrage (bride pivotante)', echelle: '1 : 1',
  fg: 'Bloquer une pièce afin de la percer', desc: "La rotation de la vis (4) par la manette (1) fait avancer le coulisseau (5) : le galet (6) soulève la bride (11) qui pivote autour de l'axe (10) et serre la pièce.",
  hatch: 3,
  parts: [
    { id: '1', rep: '1', nb: 1, name: 'Manette', mat: 'Acier', color: '#8B5CF6', nocut: true, axis: 'x', pivot: [0, 20, 0], ex: [40, 0, 0], role: "On la tourne à la main : elle fait tourner la vis de manœuvre (4). Mouvement d'entrée.",
      build: () => merge(cyl(7, 74, 84, 'x', [20, 0]), cyl(3, -34, 34, 'z', [79, 20], 16), cyl(5, 32, 40, 'z', [79, 20], 20), cyl(5, -40, -32, 'z', [79, 20], 20)) },
    { id: '2', rep: '2', nb: 1, name: 'Support', mat: 'Fonte', color: '#2F6BFF', ex: [0, 0, 0], role: "Le bâti : il reçoit la pièce, guide le coulisseau (5) entre ses glissières et porte la vis (4) et la chape (9). Support du montage.",
      build: () => sub(uni(bx(-100, 72, 0, 14, -30, 30), bx(54, 70, 13.9, 34, -14, 14), bx(-2, 52, 13.9, 20, 12.2, 17), bx(-2, 52, 13.9, 20, -17, -12.2)), cyl(4.1, 53, 71, 'x', [20, 0]), cyl(4.05, -1, 14.5, 'y', [-20, 0])) },
    { id: '3', rep: '3', nb: 1, name: 'Anneau élastique pour arbre 14×2', mat: 'Acier', color: '#FF6FB5', nocut: true, ex: [10, 30, 0], role: "Avec l'épaulement de la vis, il arrête la translation de la vis (4) dans le support : la vis peut seulement tourner. Pince à circlips.",
      build: () => sub(cyl(6.4, 70.1, 71.6, 'x', [20, 0], 28), cyl(4.02, 69, 73, 'x', [20, 0]), bx(70, 72, 24, 27, -1.4, 1.4)) },
    { id: '4', rep: '4', nb: 1, name: 'Vis de manœuvre', mat: 'Acier', color: '#9AA7B8', nocut: true, axis: 'x', pivot: [0, 20, 0], ex: [60, 0, 0], role: "Elle tourne sans avancer (elle est arrêtée par l'anneau 3) et fait avancer le coulisseau (5), qui est taraudé.",
      build: () => merge(thread(4, 30, 52, 'x', [20, 0], 1.5), cyl(6, 52, 53.9, 'x', [20, 0], 24), cyl(4, 53.9, 84, 'x', [20, 0], 20)) },
    { id: '5', rep: '5', nb: 1, name: 'Coulisseau', mat: 'Acier', color: '#FF4D5E', ex: [0, 36, 0], role: "Taraudé, il se déplace en translation dans les glissières du support quand la vis (4) tourne. Il porte le galet (6).",
      build: () => sub(uni(bx(12, 40, 14, 25, -12, 12), bx(0, 12.1, 14, 30, 5, 12), bx(0, 12.1, 14, 30, -12, -5)), cyl(4.02, 11, 41, 'x', [20, 0]), cyl(2.05, -13, 13, 'z', [6, 26])) },
    { id: '6', rep: '6', nb: 1, name: 'Galet', mat: 'Acier', color: '#FFB020', ex: [0, 60, 0], role: "Une roulette qui roule sous la bride (11) : en avançant, il la soulève sans frotter.",
      build: () => sub(cyl(6, -4.6, 4.6, 'z', [6, 26], 32), cyl(2.05, -5, 5, 'z', [6, 26])) },
    { id: '7', rep: '7', nb: 1, name: 'Axe', mat: 'Acier', color: '#C3CCD8', nocut: true, ex: [0, 60, 34], role: "L'axe du galet (6) : il le guide en rotation dans le coulisseau (5).", build: () => cyl(2, -13.4, 13.4, 'z', [6, 26], 14) },
    { id: '8', rep: '8', nb: 1, name: 'Rondelle', mat: 'Acier', color: '#14B8C4', ex: [-30, 18, 0], role: "Entre la chape (9) et le support (2) : elle répartit l'effort de serrage.",
      build: () => sub(cyl(7, 14, 16, 'y', [-20, 0], 28), cyl(4.1, 13, 17, 'y', [-20, 0])) },
    { id: '9', rep: '9', nb: 1, name: 'Chape', mat: 'Acier', color: '#1FBF75', axis: 'y', pivot: [-20, 0, 0], ex: [-30, 40, 0], role: "Vissée dans le support (2), elle porte l'axe (10) autour duquel pivote la bride (11).",
      build: () => sub(uni(bx(-28, -12, 16, 24, -10, 10), bx(-28, -12, 23.9, 46, 4.6, 10), bx(-28, -12, 23.9, 46, -10, -4.6), thread(4, 0.5, 16.1, 'y', [-20, 0], 1.5)), cyl(3.05, -11, 11, 'z', [-20, 38])) },
    { id: '10', rep: '10', nb: 1, name: 'Axe', mat: 'Acier', color: '#C3CCD8', nocut: true, ex: [-30, 70, 34], role: "Axe de pivotement de la bride (11) dans la chape (9).", build: () => cyl(3, -12.4, 12.4, 'z', [-20, 38], 16) },
    { id: '11', rep: '11', nb: 1, name: 'Bride', mat: 'Acier', color: '#FF8A1F', axis: 'z', pivot: [-20, 38, 0], ex: [-30, 70, 0], role: "Le levier qui serre la pièce : elle pivote autour de l'axe (10). Quand le galet soulève son extrémité droite, son nez gauche descend sur la pièce.",
      build: () => sub(prism([[-62, 26], [-52, 26], [-50, 33.5], [-4, 33.5], [16, 29.5], [16, 43], [-62, 43]], -4.5, 4.5, 'z'), cyl(3.05, -6, 6, 'z', [-20, 38])) },
    { id: '12', rep: '12', nb: 1, name: 'Anneau élastique pour arbre 10×1', mat: 'Acier', color: '#FF6FB5', nocut: true, ex: [-30, 70, 52], role: "Il arrête l'axe (10) en translation.", build: () => sub(cyl(4.4, 10.3, 11.3, 'z', [-20, 38], 24), cyl(3, 10, 12, 'z', [-20, 38])) },
    { id: '13', rep: '13', nb: 1, name: 'Anneau élastique pour arbre 10×1', mat: 'Acier', color: '#FF6FB5', nocut: true, ex: [0, 60, 50], role: "Il arrête l'axe (7) du galet en translation.", build: () => sub(cyl(3.4, 12.2, 13.2, 'z', [6, 26], 24), cyl(2, 12, 14, 'z', [6, 26])) }
  ],
  demontage: [
    { t: 'Enlever l\'anneau élastique (12)', m: 'Mettre l\'anneau élastique (12)', tool: 'Pince à circlips', mv: { 12: [0, 0, 22] } },
    { t: 'Chasser l\'axe (10)', m: 'Mettre l\'axe (10) : la bride pivote dans la chape', tool: 'Chasse-goupille + marteau', mv: { 10: [0, 0, 44] } },
    { t: 'Retirer la bride (11)', m: 'Placer la bride (11) dans la chape (9)', tool: 'À la main', mv: { 11: [0, 46, 0] } },
    { t: 'Dévisser la chape (9) et enlever la rondelle (8)', m: 'Mettre la rondelle (8) et visser la chape (9)', tool: 'Clé plate', mv: { 9: [0, 54, 0], 8: [0, 30, 0] }, spin: { 9: 6 } },
    { t: 'Enlever l\'anneau élastique (3)', m: 'Mettre l\'anneau élastique (3) sur la vis', tool: 'Pince à circlips', mv: { 3: [0, 24, 0] } },
    { t: 'Dévisser la vis (4) avec la manette (1)', m: 'Engager la vis (4) dans le support et la visser dans le coulisseau', tool: 'À la main (manette)', mv: { 4: [76, 0, 0], 1: [76, 0, 0] }, spin: { 4: 12, 1: 12 } },
    { t: 'Sortir le coulisseau (5) avec le galet (6)', m: 'Placer le coulisseau (5) équipé entre les glissières', tool: 'À la main', mv: { 5: [0, 36, 0], 6: [0, 36, 0], 7: [0, 36, 0], 13: [0, 36, 0] } },
    { t: 'Enlever l\'anneau (13) et chasser l\'axe (7)', m: 'Mettre l\'axe (7) et l\'anneau (13)', tool: 'Pince à circlips + chasse-goupille', mv: { 13: [0, 0, 20], 7: [0, 0, 42] } },
    { t: 'Retirer le galet (6)', m: 'Placer le galet (6) dans le coulisseau', tool: 'À la main', mv: { 6: [0, 22, 0] } }
  ],
  support: '2',
  use: {
    dur: 12,
    steps: [[0, 'Au repos'], [1, 'Mise en place de la pièce à percer'], [2.4, 'On tourne la manette (1) : la vis (4) tourne, le coulisseau (5) avance'], [4.8, 'Le galet (6) soulève la bride (11), qui pivote autour de l\'axe (10) : la pièce est serrée'], [5.6, 'Perçage'], [8, 'Desserrage'], [9.4, 'Retrait de la pièce']],
    extras() {
      const top = 26 - Math.sin(brideAngle(10)) * 42 - 0.2;
      return { work: workpiece(bx(-26, 22, 14, top, -18, 18)), drill: drill(3.2, 44) };
    },
    pose(t, X) {
      const d = kf(t, [[2.4, 0], [4.8, 10], [8, 10], [9.4, 0]]), th = brideAngle(d);
      X.work.position.set(-72, kf(t, [[1, 80], [2.2, 0], [9.4, 0], [10.6, 80]]), 0); X.work.visible = t > 1 && t < 10.6;
      X.drill.position.set(-84, kf(t, [[5.6, 110], [6.4, 40], [7.2, 16], [8, 110]]), 0); X.drill.visible = t > 5.6 && t < 8.1; X.drill.userData.bit.rotation.y = t * 40;
      const c = { off: [d, 0, 0] }, r = { ang: d / 1.5 * TAU };
      return { 5: c, 6: { off: [d, 0, 0], ang: -d / 6 }, 7: c, 13: c, 4: r, 1: r, 11: { ang: th }, info: `Avance du coulisseau : ${d.toFixed(1).replace('.', ',')} mm · rotation de la bride : ${(th * 180 / Math.PI).toFixed(1).replace('.', ',')}°` };
    }
  }
};

/* ============================ RÉTROPROJECTEUR ============================ */
function screenTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d'); g.fillStyle = '#fffef6'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#2F6BFF'; g.font = 'bold 120px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('Pingo', 256, 200);
  g.fillStyle = '#FF4D5E'; g.font = 'bold 48px system-ui, sans-serif'; g.fillText('Techno 1re', 256, 290);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const retro = {
  id: 'retroprojecteur', name: 'Rétroprojecteur', full: 'Rétroprojecteur', echelle: '—',
  fg: 'Projeter et agrandir les informations sur écran', desc: "Un ensemble d'éléments bien organisés : la lampe, la lentille, le miroir et le bouton travaillent ensemble pour projeter et agrandir l'information du transparent.",
  cut: false, noNomen: true,
  parts: [
    { id: '1', rep: '1', nb: 1, name: 'Boîte de lumière', color: '#3F4A6B', ex: [0, -30, 0], role: "Le boîtier qui contient la lampe et le ventilateur. Son dessus est un plateau vitré où l'on pose le transparent.",
      build: () => sub(bx(-45, 45, 0, 26, -45, 45), bx(-36, 36, 18, 27, -36, 36)) },
    { id: '2', rep: '2', nb: 1, name: 'Lampe', color: '#FFD45C', ex: [0, -30, 50], role: "Elle produit la lumière qui traverse le transparent.",
      build: () => merge(cyl(5, 6, 16, 'y', [0, 0], 24), new THREE.SphereGeometry(7, 24, 16).translate(0, 18, 0)) },
    { id: '3', rep: '3', nb: 1, name: 'Plateau vitré (lentille de Fresnel)', color: '#9FD9FF', ex: [0, 10, 0], role: "On y pose le transparent : il concentre la lumière vers la tête de projection.",
      build: () => bx(-36, 36, 22, 24, -36, 36) },
    { id: '4', rep: '4', nb: 1, name: 'Bras (support de la tête)', color: '#6B7A90', ex: [30, 0, 0], role: "Il tient la tête de projection au-dessus du plateau.",
      build: () => merge(bx(42, 50, 0, 150, -5, 5), bx(-2, 50, 142, 150, -5, 5)) },
    { id: '5', rep: '5', nb: 1, name: 'Bouton de réglage', color: '#1FBF75', ex: [44, 0, 0], role: "Il fait monter ou descendre la tête de projection : on règle la netteté de l'image (réglage).",
      build: () => knurl(7, 50, 58, 'x', [110, 0]) },
    { id: '6', rep: '6', nb: 1, name: 'Tête de projection : lentille', color: '#2F6BFF', ex: [0, 26, 0], role: "La lentille agrandit l'image du transparent.",
      build: () => merge(sub(cyl(16, 116, 132, 'y', [0, 0], 40), cyl(13, 115, 133, 'y', [0, 0], 40)), cyl(13, 122, 126, 'y', [0, 0], 40)) },
    { id: '7', rep: '7', nb: 1, name: 'Tête de projection : miroir', color: '#C3E3FF', ex: [0, 50, -10], role: "Le miroir incliné renvoie l'image vers l'écran.",
      build: () => new THREE.BoxGeometry(34, 2, 44).rotateX(Math.PI / 4).translate(0, 146, 0) },
    { id: '8', rep: '8', nb: 1, name: 'Bouton de mise en marche', color: '#FF4D5E', ex: [0, 0, 30], role: "L'opérateur l'appuie pour allumer la lampe (donnée de contrôle E : exploitation).",
      build: () => bx(-38, -26, 8, 16, 45, 49) },
    { id: '9', rep: '9', nb: 1, name: 'Cordon d\'alimentation', color: '#16203a', ex: [-20, 0, 0], role: "Il amène l'énergie électrique (We).",
      build: () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-45, 8, 20), new THREE.Vector3(-70, 4, 30), new THREE.Vector3(-90, 1.5, 60), new THREE.Vector3(-120, 1.5, 40)]), 40, 1.6, 8) }
  ],
  demontage: null,
  use: {
    dur: 11,
    steps: [[0, 'Le rétroprojecteur est éteint. On pose le transparent sur le plateau'], [1.4, 'L\'opérateur appuie sur le bouton de mise en marche (énergie électrique We)'], [2.6, 'La lampe éclaire le transparent ; la lumière monte vers la lentille'], [4, 'Le miroir renvoie l\'image vers l\'écran : elle est projetée et agrandie'], [6, 'Réglage : on tourne le bouton (5), la tête monte, l\'image devient nette'], [8.4, 'Sorties secondaires : bruit (ventilateur) et chaleur']],
    extras() {
      const tr = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: screenTex(), transparent: true, opacity: 0.85 }));
      tr.position.set(0, 24.3, 0);
      const beamMat = new THREE.MeshBasicMaterial({ color: '#FFE48A', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      const up = new THREE.Mesh(new THREE.CylinderGeometry(13, 36, 122, 32, 1, true).translate(0, 85, 0), beamMat);
      const out = new THREE.Mesh(new THREE.CylinderGeometry(90, 12, 300, 32, 1, true).translate(0, 150, 0).rotateX(-Math.PI / 2).translate(0, 146, 0), beamMat.clone());
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(200, 150), new THREE.MeshBasicMaterial({ map: screenTex(), transparent: true }));
      scr.position.set(0, 146, -305);
      const frame = new THREE.Mesh(new THREE.PlaneGeometry(212, 162), new THREE.MeshBasicMaterial({ color: '#dfe6f2' })); frame.position.set(0, 146, -306);
      const glow = new THREE.PointLight('#FFD45C', 0, 160); glow.position.set(0, 30, 0);
      return { tr, up, out, scr, frame, glow };
    },
    pose(t, X) {
      const on = t > 1.6, lift = kf(t, [[6, 0], [8, 6]]), sharp = kf(t, [[6, 0.35], [8, 1]]);
      X.glow.intensity = on ? 2.5 : 0;
      X.up.visible = t > 2.6; X.up.material.opacity = 0.22 * kf(t, [[2.6, 0], [3.4, 1]]);
      X.out.visible = t > 4; X.out.material.opacity = 0.16 * kf(t, [[4, 0], [4.8, 1]]); X.out.position.y = lift;
      X.scr.material.opacity = t > 4 ? kf(t, [[4, 0], [5, 0.55]]) + 0.45 * sharp * (t > 5 ? 1 : 0) : 0;
      X.scr.position.y = 146 + lift; X.scr.scale.setScalar(on && t > 4 ? 1 : 0.001);
      const head = { off: [0, lift, 0] };
      return { 2: { emi: on ? 1 : 0 }, 6: head, 7: head, 5: { ang: -lift / 6 * TAU * 2 }, 8: { off: [0, 0, t > 1.4 && t < 1.8 ? -2 : 0] }, info: t < 1.6 ? 'Matière d\'œuvre : l\'information sur le transparent' : t < 6 ? 'MOE : information sur transparent → MOS : information projetée et agrandie sur écran' : t < 8.4 ? 'Réglage (R) de la position de la tête : netteté' : 'Bruit et chaleur : pas de valeur ajoutée' };
    }
  }
};

export const MECA = [miniEtau, etauSerrage, etauBricolage, veReglable, piedCoulisse, dispositif, retro];
export const mecaById = (id) => MECA.find((m) => m.id === id);
