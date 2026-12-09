import * as svtDc1 from './svt-dc1.js';
import * as pcDc1 from './pc-dc1.js';
import * as frDc1 from './fr-dc1.js';
import * as infoDs1 from './info-ds1.js';
import * as svtDs1 from './svt-ds1.js';
import * as technoDs1 from './techno-ds1.js';
import * as arDs1 from './ar-ds1.js';
import * as frDs1 from './fr-ds1.js';

export const subjects = [
  { id: 'svt', name: 'SVT', icon: 'leaf', color: '#1FBF75', dark: '#139A5C' },
  { id: 'maths', name: 'Maths', icon: 'pi', color: '#2F6BFF', dark: '#1E4FD6' },
  { id: 'physique', name: 'Physique-Chimie', icon: 'atom', color: '#8B5CF6', dark: '#6D3FE0' },
  { id: 'francais', name: 'Français', icon: 'book', color: '#FF4D5E', dark: '#D93445' },
  { id: 'arabe', name: 'Arabe', icon: 'pen', color: '#14B8C4', dark: '#0E939D' },
  { id: 'anglais', name: 'Anglais', icon: 'chat', color: '#FF8A1F', dark: '#E06D00' },
  { id: 'histgeo', name: 'Histoire-Géo', icon: 'globe', color: '#A0613A', dark: '#7E4A2A' },
  { id: 'info', name: 'Informatique', icon: 'cpu', color: '#3F4A6B', dark: '#2A3350' },
  { id: 'techno', name: 'Technologie', icon: 'gear', color: '#E8590C', dark: '#B8450A' }
];

export const exams = [
  { id: 'svt-dc1', updated: '2026-11-11T19:40', subject: 'svt', name: 'Devoir de contrôle 1', short: 'DC1', chapters: 'Les microbes · L\'immunité non spécifique', data: svtDc1 },
  { id: 'pc-dc1', updated: '2026-11-12T08:38', subject: 'physique', name: 'Devoir de contrôle 1', short: 'DC1', chapters: 'Électrisation · La matière · Le courant électrique', data: pcDc1 },
  { id: 'pc-ds1', subject: 'physique', name: 'Devoir de synthèse 1', short: 'DS1', soon: true },
  { id: 'fr-dc1', updated: '2026-11-15T11:40', subject: 'francais', name: 'Devoir de contrôle 1', short: 'DC1', chapters: 'Langue : subordonnées de temps · imparfait et passé simple', data: frDc1 },
  { id: 'fr-ds1', updated: '2026-12-09T18:00', subject: 'francais', name: 'Devoir de synthèse 1', short: 'DS1', chapters: 'Lecture (train de banlieue, Major Thompson, L\'alpage) · Expansions du nom · Nominalisation · Verbes attributifs · Description et rédaction', data: frDs1 },
  { id: 'info-ds1', updated: '2026-12-01T22:05', subject: 'info', name: 'Devoir de synthèse 1', short: 'DS1', chapters: 'ESP32 et MicroPython : LED, boucles, bouton, conditions', data: infoDs1 },
  { id: 'svt-ds1', updated: '2026-12-06T10:27', subject: 'svt', name: 'Devoir de synthèse 1', short: 'DS1', chapters: 'Tout le DC1 · Inflammation · Immunité spécifique · Vaccin et sérum · Géologie', data: svtDs1 },
  { id: 'techno-ds1', updated: '2026-12-06T13:31', subject: 'techno', name: 'Devoir de synthèse 1', short: 'DS1', chapters: 'Analyse fonctionnelle · Dessin d\'ensemble · Graphes de montage · Dessin de définition', data: technoDs1 },
  { id: 'ar-ds1', updated: '2026-12-07T16:20', subject: 'arabe', name: 'Devoir de synthèse 1', short: 'DS1', chapters: 'درس اللغة : التخاطب · الخبر والإنشاء · التأكيد · الأمر والنهي · أدوات الربط', data: arDs1 },
  { id: 'svt-dc2', subject: 'svt', name: 'Devoir de contrôle 2', short: 'DC2', soon: true },
  { id: 'svt-ds2', subject: 'svt', name: 'Devoir de synthèse 2', short: 'DS2', soon: true }
];

export const examsOf = (subject) => exams.filter((e) => e.subject === subject);

/* Date de la dernière mise à jour d'une matière (son devoir le plus récent). Mets à jour « updated » quand tu modifies un devoir. */
export const subjectUpdated = (id) => examsOf(id).filter((e) => e.data && e.updated).map((e) => e.updated).sort().pop() || '';
/* Matières triées : la plus récemment mise à jour en haut, celles à venir en bas */
export const subjectsByUpdate = () => subjects.map((s, i) => ({ s, i, u: subjectUpdated(s.id) }))
  .sort((a, b) => (b.u > a.u ? 1 : b.u < a.u ? -1 : a.i - b.i)).map((x) => x.s);
export const isFresh = (id, days = 4) => { const u = subjectUpdated(id); return !!u && Date.now() - new Date(u + ':00Z').getTime() < days * 864e5; };
export const getExam = (id) => exams.find((e) => e.id === id && e.data);
export const getSubject = (id) => subjects.find((s) => s.id === id);

export function allLessons(exam) {
  return exam.data.units.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u })));
}

export function findLesson(exam, id) {
  return allLessons(exam).find((l) => l.id === id);
}

/* Déblocage : dans chaque unité, une leçon s'ouvre quand la précédente est faite.
   Le grand défi s'ouvre quand les deux défis d'unité sont faits. */
export function lessonStates(exam, results) {
  const res = results[exam.id] || {};
  const out = {};
  let current = null;
  for (const u of exam.data.units) {
    let prevDone = true;
    for (const l of u.lessons) {
      const done = !!res[l.id];
      let open = prevDone || !!l.free;
      if (l.final) open = exam.data.units.filter((x) => x.id !== 'final').every((x) => x.lessons.filter((y) => y.boss).every((y) => res[y.id]));
      out[l.id] = { done, open, res: res[l.id] };
      if (!done && open && !current) current = l.id;
      prevDone = done;
    }
  }
  return { states: out, current };
}

export function examProgress(exam, results) {
  const ls = allLessons(exam).filter((l) => !l.bonus);
  const res = results[exam.id] || {};
  return Math.round(ls.filter((l) => res[l.id]).length / ls.length * 100);
}

const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Construit les étapes d'un défi à partir des questions des leçons + banque (+ QCM « devoir ») */
export function lessonSteps(exam, lesson) {
  if (lesson.exam) return [];
  if (!lesson.boss) return lesson.steps;
  const src = lesson.fromExam ? exams.find((e) => e.id === lesson.fromExam && e.data) : exam;
  const all = [...allLessons(exam), ...(src !== exam ? allLessons(src) : [])];
  const pool = [];
  for (const id of lesson.from) {
    const l = all.find((x) => x.id === id && x.steps);
    if (!l) continue;
    for (const s of l.steps) if (['qcm', 'tf', 'calc', 'fill', 'qcm2'].includes(s.t)) pool.push(s);
  }
  const bankTag = lesson.bank || lesson.tag;
  for (const item of src.data.bank || []) {
    if (!Array.isArray(item) || !Array.isArray(item[2])) continue;
    const [tag, q, a] = item;
    if (bankTag === 'all' || bankTag === tag) pool.push({ t: 'qcm', q, a });
  }
  for (const m of exam.data.qcmDS || []) if (lesson.tag === 'all' || lesson.tag === m.tag) pool.push({ t: 'qcm2', ...m });
  const seen = new Set();
  const uniq = shuffle(pool).filter((s) => { const k = s.t + (s.q || s.front); if (seen.has(k)) return false; seen.add(k); return true; });
  const picked = uniq.slice(0, lesson.n);
  if (lesson.sort && exam.data.sortGame) picked.splice(Math.floor(picked.length / 2), 0, { t: 'sort', ...exam.data.sortGame });
  return picked;
}

/* QCM du devoir : n items tirés en équilibrant les chapitres */
export function examItems(exam, n = 10) {
  const all = exam.data.qcmDS || [];
  const tags = [...new Set(all.map((m) => m.tag))];
  const by = Object.fromEntries(tags.map((t) => [t, shuffle(all.filter((m) => m.tag === t))]));
  const out = [];
  while (out.length < n && tags.some((t) => by[t].length)) for (const t of shuffle(tags)) { if (out.length < n && by[t].length) out.push(by[t].pop()); }
  return shuffle(out);
}
