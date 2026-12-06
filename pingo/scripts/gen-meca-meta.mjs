// Génère src/three/mecaMeta.js (métadonnées légères, sans three.js) à partir de mecaModels.js
import { writeFileSync } from 'node:fs';
import { MECA } from '../src/three/mecaModels.js';
const meta = MECA.map((m) => {
  const rows = [];
  for (const p of m.parts) if (!rows.some((r) => r[0] === p.rep)) rows.push([p.rep, m.parts.find((q) => q.rep === p.rep && q.nb)?.nb || 1, p.name, p.mat || '', p.color]);
  rows.sort((a, b) => +a[0] - +b[0]);
  return { id: m.id, name: m.name, full: m.full, fg: m.fg, desc: m.desc, echelle: m.echelle, cut: m.cut !== false, seq: !!m.demontage, support: m.support || null, noNomen: !!m.noNomen, nomen: rows,
    demontage: m.demontage ? m.demontage.map((s) => [s.t, s.m, s.tool]) : null };
});
writeFileSync(new URL('../src/three/mecaMeta.js', import.meta.url), '/* Généré par scripts/gen-meca-meta.mjs — ne pas modifier à la main */\nexport const MECA_META = ' + JSON.stringify(meta, null, 1) + ';\n');
console.log('ok', meta.map((m) => m.id + ':' + m.nomen.length).join(' '));
