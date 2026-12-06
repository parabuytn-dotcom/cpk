// Vérifie le contenu de tous les devoirs : npm run check
import { exams, allLessons, lessonSteps, examItems } from '../src/content/catalog.js';
import { runCheck, compile } from '../src/code/micropy.js';

const errors = [];
const err = (where, msg) => errors.push(`${where} : ${msg}`);
const KINDS = ['learn', 'model', 'qcm', 'tf', 'order', 'pairs', 'sort', 'labels', 'calc', 'fill', 'flash', 'explain', 'code', 'qcm2', 'story', 'meca'];

for (const exam of exams.filter((e) => e.data)) {
  const d = exam.data, ids = new Set();
  for (const [i, b] of (d.bank || []).entries()) {
    if (!Array.isArray(b) || typeof b[1] !== 'string' || !Array.isArray(b[2]) || b[2].length < 2) err(`${exam.id} banque n°${i}`, `entrée invalide (virgule manquante ?) : ${JSON.stringify(b)}`);
  }
  for (const l of allLessons(exam)) {
    const w = `${exam.id}/${l.id}`;
    if (ids.has(l.id)) err(w, 'identifiant de leçon en double');
    ids.add(l.id);
    if (l.exam) {
      const items = examItems(exam, l.n || 10);
      if (items.length !== (l.n || 10)) err(w, `épreuve : seulement ${items.length} items disponibles`);
      continue;
    }
    if (l.boss) {
      const src = l.fromExam ? exams.find((e) => e.id === l.fromExam && e.data) : exam;
      if (!src) err(w, `devoir source introuvable : ${l.fromExam}`);
      for (const id of l.from || []) if (!allLessons(src || exam).some((x) => x.id === id && x.steps)) err(w, `leçon source introuvable : ${id}`);
      for (let k = 0; k < 20; k++) {
        const steps = lessonSteps(exam, l);
        if (!steps.length) { err(w, 'défi vide'); break; }
      }
      continue;
    }
    for (const [i, s] of (l.steps || []).entries()) {
      const ws = `${w} étape ${i + 1}`;
      if (!s || !KINDS.includes(s.t)) { err(ws, `type inconnu : ${s && s.t}`); continue; }
      if (s.t === 'qcm' && (!Array.isArray(s.a) || s.a.length < 2 || new Set(s.a).size !== s.a.length)) err(ws, 'QCM : réponses manquantes ou en double');
      if (s.t === 'tf' && typeof s.ok !== 'boolean') err(ws, 'vrai/faux : « ok » doit valoir true ou false');
      if (s.t === 'order' && (!Array.isArray(s.items) || s.items.length < 2)) err(ws, 'ordre : items manquants');
      if (s.t === 'pairs' && (!Array.isArray(s.pairs) || s.pairs.some((p) => !Array.isArray(p) || p.length !== 2))) err(ws, 'paires invalides');
      if (s.t === 'sort' && (!s.groups || s.items.some(([, g]) => !s.groups[g]))) err(ws, 'tri : groupe inconnu');
      if (s.t === 'fill' && (typeof s.q !== 'string' || !s.q.includes('___') || !Array.isArray(s.a) || !s.a.length || s.a.some((x) => typeof x !== 'string' || !x.trim()))) err(ws, 'texte à trous : « ___ » ou réponses manquants');
      if (s.t === 'explain') { if (!Array.isArray(s.lines) || !s.lines.length) err(ws, 'explication : lignes manquantes'); }
      if (s.t === 'code') {
        if (typeof s.start !== 'string' || typeof s.solution !== 'string' || typeof s.test !== 'function') err(ws, 'code : start, solution ou test manquant');
        else {
          const sol = runCheck(s, s.solution);
          if (!sol.ok) err(ws, `la solution ne passe pas sa propre vérification : ${sol.error ? sol.error.message : sol.msg}`);
          try { compile(s.start); } catch (e) { err(ws, `le code de départ ne compile pas : ${e.message}`); }
          if (runCheck(s, s.start).ok) err(ws, 'le code de départ réussit déjà l\'exercice');
        }
      }
      for (const field of ['code']) if (s.t !== 'code' && typeof s[field] === 'string') { try { compile(s[field]); } catch (e) { if (!/il manque les deux-points/.test(e.message)) err(ws, `exemple de code invalide : ${e.message}`); } }
      if (s.t === 'qcm2' && (!Array.isArray(s.o) || s.o.length !== 4 || new Set(s.o).size !== 4 || !Array.isArray(s.ok) || s.ok.length < 1 || s.ok.length > 2)) err(ws, 'QCM devoir : 4 propositions et 1 ou 2 réponses exactes');
      if (s.t === 'story' && !s.story) err(ws, 'histoire : identifiant manquant');
      if (s.t === 'flash' && (!s.front || !s.back)) err(ws, 'carte mémo : recto ou verso manquant');
      if (s.t === 'calc' && (!Array.isArray(s.a) || s.a.length !== 2 || !Number.isFinite(s.a[0] * 10 ** s.a[1]) || !Array.isArray(s.steps))) err(ws, 'calcul : réponse [mantisse, exposant] ou correction invalide');
    }
  }
}

for (const exam of exams.filter((e) => e.data && e.data.qcmDS)) {
  const ids = new Set();
  for (const m of exam.data.qcmDS) {
    if (ids.has(m.id)) err(`${exam.id}/${m.id}`, 'item en double'); ids.add(m.id);
    if (m.o.length !== 4 || m.ok.length < 1 || m.ok.length > 2 || new Set(m.o).size !== 4) err(`${exam.id}/${m.id}`, 'item : 4 propositions et 1 ou 2 réponses exactes');
  }
}

if (errors.length) { console.error(`✗ ${errors.length} problème(s) :\n- ` + errors.join('\n- ')); process.exit(1); }
console.log(`✓ Contenu valide (${exams.filter((e) => e.data).length} devoirs).`);
