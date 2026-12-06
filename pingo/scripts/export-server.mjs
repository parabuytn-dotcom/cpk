// Exporte le contenu des cours pour les serveurs (lancé à chaque build) :
//  - public/data/courses.json : le texte des cours, lu par Pingo IA (fonction Supabase pingo-ia)
//  - public/data/duel-themes.json : les thèmes de duel (sans les réponses), pour l'appli
//  - duels/src/data/*.json : les questions des duels, embarquées dans le serveur Cloudflare
// Ces fichiers ne contiennent rien de secret : le même contenu est déjà dans l'appli.
import { writeFileSync, mkdirSync } from 'node:fs';
import { exams, subjects, allLessons } from '../src/content/catalog.js';

const root = new URL('../', import.meta.url).pathname;
const strip = (h) => String(h ?? '')
  .replace(/<li>/g, '\n- ').replace(/<\/(p|h\d|div|tr)>/g, '\n').replace(/<br\s*\/?>/g, '\n')
  .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();

function stepText(s) {
  const out = [];
  const add = (label, v) => { const t = strip(v); if (t) out.push(label ? `${label} ${t}` : t); };
  switch (s.t) {
    case 'learn': case 'model': add(`### ${strip(s.title)}\n`, s.html); if (s.pingo) add('Astuce :', s.pingo); break;
    case 'qcm': add('Question :', s.q); add('Réponse :', s.a[0]); if (s.e) add('Explication :', s.e); break;
    case 'qcm2': add('Question :', s.q); add('Réponses exactes :', s.ok.map((i) => s.o[i]).join(' ; ')); if (s.e) add('Explication :', s.e); break;
    case 'tf': add('Vrai ou faux :', s.q); add('Réponse :', s.ok ? 'vrai' : 'faux'); if (s.e) add('Explication :', s.e); break;
    case 'flash': add('Fiche :', `${strip(s.front)} → ${strip(s.back)}`); break;
    case 'pairs': add('Associations :', `${strip(s.q)} : ${s.pairs.map(([a, b]) => `${strip(a)} = ${strip(b)}`).join(' ; ')}`); break;
    case 'order': add('Dans l\'ordre :', `${strip(s.q)} : ${s.items.map(strip).join(' → ')}`); break;
    case 'sort': if (s.groups) add('Classement :', `${strip(s.q)} : ${Object.entries(s.groups).map(([g, xs]) => `${g} = ${[].concat(xs).map(strip).join(', ')}`).join(' ; ')}`); break;
    case 'fill': add('À compléter :', s.q); add('Réponse :', [].concat(s.a)[0]); break;
    case 'calc': add('Calcul :', s.q); if (s.steps) add('Solution :', s.steps.join(' ; ')); break;
    case 'explain': case 'code': add('', s.q || s.title); if (s.e) add('Explication :', s.e); break;
    case 'story': add('Récit :', s.title); break;
    default: if (s.q) add('', s.q); if (s.html) add('', s.html);
  }
  return out.join('\n');
}

const courses = {};
const questions = [];
const seen = new Set();
const pushQ = (exam, unit, q, opts, ok, e) => {
  q = strip(q); opts = opts.map(strip);
  if (!q || opts.some((o) => !o) || q.length > 260 || opts.some((o) => o.length > 90)) return;
  const key = exam + '|' + q;
  if (seen.has(key)) return;
  seen.add(key);
  questions.push({ exam, unit, q, o: opts, ok, e: e ? strip(e) : null });
};

for (const exam of exams.filter((x) => x.data)) {
  const d = exam.data;
  const subj = subjects.find((s) => s.id === exam.subject);
  const parts = [`# ${subj.name} · ${exam.name} (${exam.short})`, `Chapitres : ${exam.chapters}`];
  const bankUnit = {};
  for (const u of d.units) {
    parts.push(`\n## ${strip(u.title)}${u.sub ? ' — ' + strip(u.sub) : ''}`);
    for (const l of u.lessons) {
      if (l.bank) bankUnit[l.bank] = u.id;
      if (!l.steps) continue;
      parts.push(`\n### Leçon : ${strip(l.title)}${l.desc ? ' — ' + strip(l.desc) : ''}`);
      for (const s of l.steps) {
        const t = stepText(s); if (t) parts.push(t);
        if (s.t === 'qcm' && Array.isArray(s.a) && s.a.length >= 2) pushQ(exam.id, u.id, s.q, s.a, 0, s.e);
        if (s.t === 'tf') pushQ(exam.id, u.id, s.q, ['Vrai', 'Faux'], s.ok ? 0 : 1, s.e);
        if (s.t === 'qcm2' && s.ok.length === 1) pushQ(exam.id, u.id, s.q, s.o, s.ok[0], s.e);
      }
    }
  }
  for (const b of d.bank || []) {
    const unit = bankUnit[b[0]] || d.units[0].id;
    pushQ(exam.id, unit, b[1], b[2], 0, b[3]);
  }
  if (d.qcmDS) {
    parts.push('\n## QCM type devoir');
    for (const m of d.qcmDS) {
      parts.push(stepText({ t: 'qcm2', ...m }));
      if (m.ok.length === 1) pushQ(exam.id, null, m.q, m.o, m.ok[0], m.e);
    }
  }
  courses[exam.id] = { title: `${subj.name} · ${exam.name}`, units: d.units.map((u) => ({ id: u.id, title: strip(u.title) })), text: parts.join('\n') };
}

mkdirSync(root + 'public/data', { recursive: true });
writeFileSync(root + 'public/data/courses.json', JSON.stringify(courses));
// thèmes de duel (sans les réponses) : un thème = une partie d'un devoir avec au moins 8 questions, ou tout le devoir
const duelThemes = Object.fromEntries(Object.entries(courses).map(([id, c]) => {
  const n = questions.filter((q) => q.exam === id).length;
  return [id, { title: c.title, n, units: c.units.map((u) => ({ id: u.id, title: u.title, n: questions.filter((q) => q.exam === id && q.unit === u.id).length })).filter((u) => u.n >= 8) }];
}).filter(([, t]) => t.n >= 8));
writeFileSync(root + 'public/data/duel-themes.json', JSON.stringify(duelThemes));
mkdirSync(root + 'duels/src/data', { recursive: true });
writeFileSync(root + 'duels/src/data/questions.json', JSON.stringify(questions));
writeFileSync(root + 'duels/src/data/themes.json', JSON.stringify(duelThemes));
const themes = Object.fromEntries(Object.entries(courses).map(([id, c]) => [id, c.units.map((u) => ({ ...u, n: questions.filter((q) => q.exam === id && (q.unit === u.id)).length }))]));
console.log(Object.entries(courses).map(([id, c]) => `${id}: ${c.text.length} car., ${questions.filter((q) => q.exam === id).length} questions`).join('\n'));
if (process.argv.includes('-v')) console.log(JSON.stringify(themes));
