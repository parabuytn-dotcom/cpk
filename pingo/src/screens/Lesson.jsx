import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { Btn, Bar, Icon, Sheet, Stars, starsFor, confetti } from '../components/ui.jsx';
import { Pingo, Penguin } from '../components/Penguin.jsx';
import { allWidgets as widgets } from '../widgets/all.js';
import { getExam, findLesson, lessonSteps, lessonStates } from '../content/catalog.js';
import { recordResult, useStore, markSeen, setState } from '../store.js';
import { api } from '../api.js';
import { IaChat } from './Ia.jsx';
import { go, back } from '../router.js';
import { sfx } from '../sfx.js';
import { Viewer3D } from './Viewer3D.jsx';
import { Meca3D } from './Meca3D.jsx';
import { MECA_META } from '../three/mecaMeta.js';
import { MODELS } from '../three/meta.js';
import { CodePlayground, CodeView, ErrorBox } from '../components/Code.jsx';
import { runCheck } from '../code/micropy.js';
import { ExamQcm, grade2 } from './ExamQcm.jsx';
import { StoryStep } from '../stories/StoryPlayer.jsx';

const SCORED = ['qcm', 'qcm2', 'tf', 'order', 'pairs', 'sort', 'labels', 'calc', 'fill', 'code'];
const normTxt = (x) => String(x || '').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').replace(/\s*'\s*/g, "'").trim();
const noAccent = (x) => normTxt(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const SUP = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
export const fmtSci = ([m, e]) => (e >= -2 && e <= 3 ? String(+(m * 10 ** e).toPrecision(6)) : `${m} × 10${SUP(e)}`).replace('.', ',');
const calcValue = (v) => { if (!v) return NaN; const m = parseFloat(String(v.m).replace(',', '.').replace(/\s/g, '')); const e = parseInt(v.e || '0', 10) || 0; return m * 10 ** (v.neg ? -e : e); };
const AUTO = ['pairs', 'sort', 'labels', 'code'];
const codeNorm = (x) => String(x || '').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const PRAISE = ['Bravo !', 'Parfait !', 'Excellent !', 'Trop fort !', 'Exact !', 'Bien joué !'];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function WidgetHost({ name, opts }) {
  const ref = useRef(null);
  useEffect(() => { const w = widgets[name]; if (!w || !ref.current) return; const stop = w(ref.current, opts || {}); return () => { stop && stop(); }; }, [name]);
  return <div class="widget" ref={ref} />;
}

function Learn({ step, openModel }) {
  return (
    <div class="step learn">
      <h2 class="step-title">{step.title}</h2>
      {step.html && <div class="prose" dangerouslySetInnerHTML={{ __html: step.html }} />}
      {step.w && <WidgetHost name={step.w} opts={step.wo} />}
      {step.t === 'model' && (
        <button type="button" class="model-card" onClick={() => openModel(step.model)}>
          <span class="model-orb"><Icon name="cube" size={44} stroke={1.8} /></span>
          <span><b>Ouvrir le labo 3D</b><small>{MODELS.find((m) => m.id === step.model).full} · plein écran</small></span>
          <Icon name="play" />
        </button>
      )}
      {step.t === 'meca' && (
        <button type="button" class="model-card meca" onClick={() => openModel({ meca: step.model, start: step.start })}>
          <span class="model-orb"><Icon name="cube" size={44} stroke={1.8} /></span>
          <span><b>{step.cta || 'Ouvrir l\'atelier 3D'}</b><small>{MECA_META.find((m) => m.id === step.model).full} · {step.start === 'demontage' ? 'démontage pas à pas' : step.start === 'montage' ? 'montage pas à pas' : step.start === 'use' ? 'fonctionnement animé' : 'éclaté, démontage, fonctionnement'}</small></span>
          <Icon name="play" />
        </button>
      )}
      {step.pingo && <Pingo say={step.pingo} mood="wave" size={64} />}
    </div>
  );
}

function Qcm({ step, value, setValue, fb, cut, ar }) {
  const opts = useMemo(() => shuffle(step.a), [step]);
  return (
    <div class="step">
      <span class="step-kind">{ar ? 'اختر الإجابة الصحيحة' : t('Choisis la bonne réponse')}</span>
      <h2 class="step-title">{step.q}</h2>
      {step.code && <CodeView code={step.code} />}
      <div class={'opts' + (step.mono ? ' mono' : '')}>
        {opts.map((o, i) => {
          let cls = value === o ? ' sel' : '';
          if (fb) cls = o === step.a[0] ? ' good' : (value === o ? ' badc' : ' dim');
          if (cut && cut.includes(o)) return <button type="button" class="opt-btn cut" disabled aria-hidden="true"><span class="opt-key">{String.fromCharCode(65 + i)}</span>{o}</button>;
          return <button type="button" class={'opt-btn' + cls} disabled={!!fb} onClick={() => { sfx.tap(); setValue(o); }}><span class="opt-key">{String.fromCharCode(65 + i)}</span>{o}</button>;
        })}
      </div>
    </div>
  );
}

function Qcm2({ step, value, setValue, fb, ar }) {
  const order = useMemo(() => shuffle(step.o.map((_, i) => i)), [step]);
  const sel = value || [];
  const toggle = (i) => { sfx.tap(); setValue(sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i]); };
  return (
    <div class="step">
      <span class="step-kind">{ar ? 'سؤال الفرض · إجابة أو إجابتان صحيحتان' : t('QCM du devoir · une ou deux réponses exactes')}</span>
      <h2 class="step-title">{step.q}</h2>
      <div class="opts">
        {order.map((i, k) => {
          const good = step.ok.includes(i), on = sel.includes(i);
          let cls = on ? ' sel' : '';
          if (fb) cls = good ? (on ? ' good' : ' missed') : (on ? ' badc' : ' dim');
          return <button type="button" class={'opt-btn multi' + cls} disabled={!!fb} aria-pressed={on} onClick={() => toggle(i)}><span class="opt-key">{on || (fb && good) ? '✓' : 'abcd'[k]}</span>{step.o[i]}</button>;
        })}
      </div>
      {!fb && <p class="muted center small">{ar ? (sel.length ? `اخترت ${sel.length === 1 ? 'إجابة واحدة' : 'إجابتين'}` : 'اختر إجابة أو إجابتين.') : sel.length ? `${sel.length} réponse${sel.length > 1 ? 's' : ''} cochée${sel.length > 1 ? 's' : ''}` : 'Coche une ou deux propositions.'}</p>}
    </div>
  );
}

function Tf({ step, value, setValue, fb, ar }) {
  return (
    <div class="step">
      <span class="step-kind">{ar ? 'صواب أم خطأ؟' : t('Vrai ou faux ?')}</span>
      <div class="tf-card"><p>{step.q}</p>{step.code && <CodeView code={step.code} />}</div>
      <div class="tf-row">
        {[true, false].map((v) => {
          let cls = value === v ? ' sel' : '';
          if (fb) cls = v === step.ok ? ' good' : (value === v ? ' badc' : ' dim');
          return <button type="button" class={'tf-btn ' + (v ? 'yes' : 'no') + cls} disabled={!!fb} onClick={() => { sfx.tap(); setValue(v); }}><Icon name={v ? 'check' : 'x'} size={28} stroke={3} />{ar ? (v ? 'صواب' : 'خطأ') : v ? 'Vrai' : 'Faux'}</button>;
        })}
      </div>
    </div>
  );
}

function Order({ step, value, setValue, fb, ar }) {
  const pool = useMemo(() => shuffle(step.items), [step]);
  const chosen = value || [];
  return (
    <div class="step">
      <span class="step-kind">{ar ? 'رتّب' : t('Remets dans l\'ordre')}</span>
      <h2 class="step-title">{step.q}</h2>
      <div class={'order-slots' + (step.mono ? ' mono' : '')}>
        {step.items.map((_, i) => {
          const it = chosen[i];
          const cls = fb ? (it === step.items[i] ? ' good' : ' badc') : '';
          return <button type="button" class={'slot' + (it ? ' full' : '') + cls} disabled={!it || !!fb} onClick={() => { sfx.tap(); setValue(chosen.filter((x) => x !== it)); }}><span class="slot-n">{i + 1}</span>{it || ''}</button>;
        })}
      </div>
      {!fb && <div class={'pool' + (step.mono ? ' mono' : '')}>{pool.filter((x) => !chosen.includes(x)).map((x) => <button type="button" class="chip-btn" onClick={() => { sfx.tap(); setValue([...chosen, x]); }}>{x}</button>)}</div>}
      {fb && !fb.ok && <ol class="correct-list">{step.items.map((x) => <li>{x}</li>)}</ol>}
    </div>
  );
}

function Fill({ step, value, setValue, fb }) {
  const parts = step.q.split('___');
  return (
    <div class="step">
      <span class="step-kind">{t('Écris la bonne forme')}</span>
      {step.hint && <p class="fill-hint">{step.hint}</p>}
      <p class={'fill-q' + (step.code ? ' mono' : '')}>{parts[0]}<span class={'fill-blank' + (fb ? (fb.ok ? ' good' : ' badc') : '')}>{value || '…'}</span>{parts[1]}</p>
      <input class={'field fill-in' + (fb ? (fb.ok ? ' good' : ' badc') : '')} value={value || ''} disabled={!!fb} autoFocus autoCapitalize="none" autoCorrect="off" spellcheck={false}
        placeholder="Tape ta réponse" onInput={(e) => setValue(e.currentTarget.value)} aria-label="Ta réponse" />
      {!fb && <div class="accents">{(step.code ? [':', '(', ')', '.', '=', '_', '"'] : ['é', 'è', 'ê', 'â', 'î', 'û', 'ç', 'ï']).map((c) => <button type="button" onClick={() => setValue((value || '') + c)}>{c}</button>)}</div>}
    </div>
  );
}

function Flash({ step, ar }) {
  const [open, setOpen] = useState(false);
  return (
    <div class="step">
      <span class="step-kind">{ar ? 'بطاقة للحفظ · المسها لتقلبها' : t('Carte mémo · touche pour retourner')}</span>
      <button type="button" class={'flashcard' + (open ? ' open' : '')} onClick={() => { sfx.tap(); setOpen(!open); }}>
        <span class="fc-in">
          <span class="fc-face fc-front"><span class="fc-txt" dangerouslySetInnerHTML={{ __html: step.front }} /></span>
          <span class="fc-face fc-back"><span class="fc-txt" dangerouslySetInnerHTML={{ __html: step.back }} /></span>
        </span>
      </button>
      <p class="muted center small">{ar ? (open ? 'أعدها في ذهنك ثم واصل.' : 'حاول أن تجيب قبل أن تقلب البطاقة.') : open ? t('Redis-le dans ta tête, puis continue.') : t('Essaie de répondre de tête avant de retourner la carte.')}</p>
    </div>
  );
}

function Explain({ step }) {
  const [sel, setSel] = useState(0);
  const [seen, setSeen] = useState(() => new Set([0]));
  const pick = (i) => { sfx.tap(); setSel(i); setSeen((x) => new Set([...x, i])); };
  const [line, text] = step.lines[sel];
  return (
    <div class="step">
      <span class="step-kind">Ligne par ligne · touche chaque ligne</span>
      <h2 class="step-title">{step.title}</h2>
      {step.html && <div class="prose" dangerouslySetInnerHTML={{ __html: step.html }} />}
      <div class="xp-code" role="list">
        {step.lines.map(([l], i) => (
          <button type="button" role="listitem" class={'xp-line' + (i === sel ? ' on' : '') + (seen.has(i) ? ' seen' : '')} onClick={() => pick(i)}>
            <span class="xp-n">{i + 1}</span><CodeView code={l} />
          </button>
        ))}
      </div>
      <div class="xp-bubble pop" key={sel}>
        <span class="xp-tag">Ligne {sel + 1}</span>
        <CodeView code={line} />
        <p dangerouslySetInnerHTML={{ __html: text }} />
        <div class="row-btns">
          {sel > 0 && <button type="button" class="btn ghost sm" onClick={() => pick(sel - 1)}>‹ Précédente</button>}
          {sel < step.lines.length - 1 && <button type="button" class="btn primary sm" onClick={() => pick(sel + 1)}>Ligne suivante ›</button>}
        </div>
      </div>
      <p class="muted center small">{seen.size}/{step.lines.length} lignes vues</p>
    </div>
  );
}

function CodeStep({ step, onComplete, fb }) {
  const [code, setCode] = useState(step.start);
  const [tries, setTries] = useState(0);
  const [res, setRes] = useState(null);
  const verify = () => {
    const r = runCheck(step, code);
    setRes(r);
    if (r.ok) onComplete(true);
    else { sfx.bad(); setTries((t) => t + 1); }
  };
  const solution = () => { setCode(step.solution); setRes(null); onComplete(false); };
  return (
    <div class="step">
      <span class="step-kind">À toi de coder</span>
      <h2 class="step-title">{step.title}</h2>
      {step.html && <div class="prose" dangerouslySetInnerHTML={{ __html: step.html }} />}
      <CodePlayground code={code} setCode={(v) => { setCode(v); setRes(null); }}>
        {!fb && <button type="button" class="btn primary" onClick={verify}><Icon name="check" size={18} stroke={3} />Vérifier</button>}
      </CodePlayground>
      {res && !res.ok && !fb && (
        res.error ? <ErrorBox error={res.error} /> : <div class="code-err pop"><b>Pas encore…</b><p>{res.msg}</p></div>
      )}
      {!fb && tries >= 1 && step.hint && <p class="note"><b>Indice :</b> {step.hint}</p>}
      {!fb && tries >= 2 && <button type="button" class="btn ghost-bad wide" onClick={solution}>Voir la solution</button>}
      {fb && !fb.ok && <div class="sol"><b>Une solution :</b><CodeView code={step.solution} /></div>}
    </div>
  );
}

function Calc({ step, value, setValue, fb }) {
  const v = value || { m: '', e: '', neg: false };
  const set = (k, x) => setValue({ ...v, [k]: x });
  return (
    <div class="step">
      <span class="step-kind">Calcule</span>
      <h2 class="step-title">{step.q}</h2>
      {step.hint && !fb && <p class="note">Indice : {step.hint}</p>}
      <div class={'calc' + (fb ? (fb.ok ? ' good' : ' badc') : '')}>
        <input class="calc-m" inputMode="decimal" placeholder="4" value={v.m} disabled={!!fb} onInput={(e) => set('m', e.currentTarget.value.replace(/[^0-9.,]/g, ''))} aria-label="Nombre" />
        <span class="calc-x">× 10</span>
        <span class="calc-exp">
          <button type="button" class={'calc-sign' + (v.neg ? ' on' : '')} disabled={!!fb} onClick={() => { sfx.tap(); set('neg', !v.neg); }} aria-label={v.neg ? 'Exposant négatif' : 'Exposant positif'}>{v.neg ? '−' : '+'}</button>
          <input class="calc-e" inputMode="numeric" placeholder="0" value={v.e} disabled={!!fb} onInput={(e) => set('e', e.currentTarget.value.replace(/\D/g, '').slice(0, 2))} aria-label="Exposant" />
        </span>
        <span class="calc-unit">{step.unit}</span>
      </div>
      {!fb && <p class="muted small">Ex : 4 × 10¹³ → tape 4 puis 13. Pour 0,25 → tape 0,25 et laisse 0. Le bouton ± change le signe de l'exposant.</p>}
      {fb && <div class="correction"><b>Correction</b>{step.steps.map((l) => <p>{l}</p>)}</div>}
    </div>
  );
}

function Pairs({ step, onComplete, fb, ar }) {
  const L = useMemo(() => shuffle(step.pairs.map((p, i) => [p[0], i])), [step]);
  const R = useMemo(() => shuffle(step.pairs.map((p, i) => [p[1], i])), [step]);
  const [sel, setSel] = useState(null), [done, setDone] = useState([]), [shake, setShake] = useState(null), [miss, setMiss] = useState(0);
  const tapR = (i) => {
    if (sel === null) { setShake('r' + i); setTimeout(() => setShake(null), 400); return; }
    if (sel === i) { sfx.ok(); const d = [...done, i]; setDone(d); setSel(null); if (d.length === step.pairs.length) onComplete(miss === 0); }
    else { sfx.bad(); setMiss(miss + 1); setShake('r' + i); setTimeout(() => setShake(null), 400); }
  };
  return (
    <div class="step">
      <span class="step-kind">{ar ? 'اربط كل عنصر بما يناسبه' : t('Associe les paires')}</span>
      <h2 class="step-title">{step.q}</h2>
      <div class="pairs">
        <div class="col">{L.map(([t, i]) => <button type="button" class={'pair' + (done.includes(i) ? ' done' : '') + (sel === i ? ' sel' : '')} disabled={done.includes(i) || !!fb} onClick={() => { sfx.tap(); setSel(i); }}>{t}</button>)}</div>
        <div class="col">{R.map(([t, i]) => <button type="button" class={'pair' + (done.includes(i) ? ' done' : '') + (shake === 'r' + i ? ' shake' : '')} disabled={done.includes(i) || !!fb} onClick={() => tapR(i)}>{t}</button>)}</div>
      </div>
      {miss > 0 && !fb && <p class="muted center">{ar ? 'الأخطاء' : 'Erreurs'} : {miss}</p>}
    </div>
  );
}

function Sort({ step, onComplete, fb, ar }) {
  const items = useMemo(() => shuffle(step.items), [step]);
  const [sel, setSel] = useState(null), [placed, setPlaced] = useState({}), [shake, setShake] = useState(null), [miss, setMiss] = useState(0);
  const drop = (g) => {
    if (!sel) { setShake(g); setTimeout(() => setShake(null), 400); return; }
    if (sel[1] === g) { sfx.ok(); const p = { ...placed, [sel[0]]: g }; setPlaced(p); setSel(null); if (Object.keys(p).length === items.length) onComplete(miss <= 1); }
    else { sfx.bad(); setMiss(miss + 1); setShake(g); setTimeout(() => setShake(null), 400); }
  };
  return (
    <div class="step">
      <span class="step-kind">{ar ? 'صنّف' : t('Trie')}</span>
      <h2 class="step-title">{step.q}</h2>
      <div class="pool">{items.filter(([n]) => !placed[n]).map((it) => <button type="button" class={'chip-btn' + (sel && sel[0] === it[0] ? ' sel' : '')} disabled={!!fb} onClick={() => { sfx.tap(); setSel(it); }}>{it[0]}</button>)}</div>
      <div class="bins">
        {Object.entries(step.groups).map(([k, n]) => (
          <button type="button" class={'bin' + (shake === k ? ' shake' : '')} onClick={() => drop(k)} disabled={!!fb}>
            <b>{n}</b>
            <span class="got">{items.filter(([x]) => placed[x] === k).map(([x]) => <i>{x}</i>)}</span>
          </button>
        ))}
      </div>
      {miss > 0 && !fb && <p class="muted center">{ar ? 'الأخطاء' : 'Erreurs'} : {miss}</p>}
    </div>
  );
}

function Labels({ step, onComplete }) {
  return (
    <div class="step">
      <span class="step-kind">{step.kind || 'Légende le schéma'}</span>
      <h2 class="step-title">{step.q}</h2>
      <p class="muted" dangerouslySetInnerHTML={{ __html: step.hint || 'Touche un mot, puis le <b>?</b> qui correspond.' }} />
      <WidgetHost name={step.w} opts={{ ...step.wo, quiz: true, onDone: (m) => onComplete(m <= (step.tol ?? 1)), onHit: (ok) => (ok ? sfx.ok() : sfx.bad()) }} />
    </div>
  );
}

function Results({ res, lesson, onAgain, onExit }) {
  const n = starsFor(res.score, res.max);
  const title = n === 3 ? 'Parfait !' : n === 2 ? 'Très bien !' : 'Leçon terminée !';
  return (
    <div class="results">
      <Penguin mood="happy" size={130} class="jump" />
      <h1>{title}</h1>
      <div class="big-stars"><Stars n={n} size={46} /></div>
      <div class="res-grid">
        <div class="res-card gold"><small>XP gagnés</small><b>{res.gain === undefined ? '…' : '+' + res.gain}</b></div>
        <div class="res-card ok"><small>Score</small><b>{res.score}/{res.max}</b></div>
        <div class="res-card blue"><small>Précision</small><b>{Math.round(res.score / res.max * 100)} %</b></div>
      </div>
      {res.gems > 0 && <p class="gem-earned"><Icon name="gem" size={20} />+{res.gems} gemmes</p>}
      {res.synced === false && <p class="muted center">Pas de connexion : tes XP seront envoyés automatiquement plus tard.</p>}
      {lesson.boss && n < 3 && <p class="muted center">Refais le défi pour viser les 3 étoiles : les questions changent à chaque fois !</p>}
      <div class="res-actions">
        <Btn kind="ok" class="wide" onClick={onExit}>Continuer</Btn>
        <Btn kind="ghost" class="wide" onClick={onAgain}><Icon name="refresh" size={18} />Refaire la leçon</Btn>
      </div>
    </div>
  );
}

export function Lesson({ examId, lessonId }) {
  const exam = getExam(examId);
  const lesson = exam && findLesson(exam, lessonId);
  const s = useStore();
  const [run, setRun] = useState(0);
  const build = () => (lesson ? lessonSteps(exam, lesson).map((st, i) => ({ ...st, key: i })) : []);
  const [queue, setQueue] = useState(build);
  const [idx, setIdx] = useState(0);
  const [value, setValue] = useState(null);
  const [fb, setFb] = useState(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [res, setRes] = useState(null);
  const [viewer, setViewer] = useState(null);
  const [quit, setQuit] = useState(false);
  const [cut, setCut] = useState(null);
  const [askIa, setAskIa] = useState(null);
  const [jokerBusy, setJokerBusy] = useState(false);
  const max = useMemo(() => queue.filter((x) => SCORED.includes(x.t) && !x.retry).length, [run, queue.length === 0]);

  if (lesson && lesson.exam) return <ExamQcm exam={exam} lesson={lesson} />;
  if (!lesson) return <div class="screen center-col"><Penguin mood="sad" /><p>Leçon introuvable.</p><Btn onClick={() => go('', true)}>Accueil</Btn></div>;
  const { states } = lessonStates(exam, s.results);
  if (states[lesson.id] && !states[lesson.id].open) return <div class="screen center-col"><Penguin mood="think" /><p>Termine d'abord les leçons précédentes.</p><Btn onClick={() => go('e/' + exam.id, true)}>Retour au parcours</Btn></div>;

  const step = queue[idx];
  const scored = step && SCORED.includes(step.t);
  const auto = step && AUTO.includes(step.t);

  const feedback = (ok, note) => {
    if (ok) { sfx.ok(); const c = combo + 1; setCombo(c); if (c >= 3 && c % 3 === 0) setTimeout(sfx.combo, 250); if (!step.retry) setScore((x) => x + 1); }
    else { sfx.bad(); setCombo(0); if (!step.retry && !auto) setQueue((q) => [...q, { ...step, retry: true, key: q.length + 100 }]); }
    setFb({ ok, note, praise: PRAISE[Math.floor(Math.random() * PRAISE.length)] });
  };
  const check = () => {
    if (step.t === 'qcm') return feedback(value === step.a[0]);
    if (step.t === 'tf') return feedback(value === step.ok);
    if (step.t === 'qcm2') { const g = grade2(step.ok, value || []); return feedback(g === 1, g === 0.5 ? 'half' : null); }
    if (step.t === 'fill' && step.code) {
      const v = codeNorm(value), ok = step.a.some((a) => codeNorm(a) === v);
      return feedback(ok, !ok && step.a.some((a) => codeNorm(a).toLowerCase() === v.toLowerCase()) ? 'case' : null);
    }
    if (step.t === 'fill') {
      const v = normTxt(value), ok = step.a.some((a) => normTxt(a) === v);
      const near = !ok && step.a.some((a) => noAccent(a) === noAccent(value));
      return feedback(ok, near ? 'accent' : null);
    }
    if (step.t === 'calc') { const x = calcValue(value), a = step.a[0] * 10 ** step.a[1]; return feedback(Math.abs(x - a) <= Math.abs(a) * 0.02); }
    if (step.t === 'order') return feedback(value && value.every((x, i) => x === step.items[i]) && value.length === step.items.length);
  };
  const finish = () => {
    const r = { score, max: Math.max(1, max) };
    if (max === 0) r.score = 1;
    setRes(r); sfx.done(); confetti();
    recordResult(exam.id, lesson.id, r.score, r.max).then((x) => setRes((p) => p && { ...p, gain: x ? x.gain : 0, gems: x ? x.gems : 0, synced: x ? x.synced : false }));
  };
  const next = () => {
    if (idx + 1 < queue.length) { setIdx(idx + 1); setValue(null); setFb(null); setCut(null); window.scrollTo(0, 0); }
    else finish();
  };
  const again = () => { const q = build(); setQueue(q); setIdx(0); setValue(null); setFb(null); setScore(0); setCombo(0); setRes(null); setRun(run + 1); };
  const exit = () => back('e/' + exam.id);

  if (res) return <div class="lesson"><Results res={res} lesson={lesson} onAgain={again} onExit={exit} /></div>;

  const ready = step.t === 'fill' ? normTxt(value).length > 0 : step.t === 'calc' ? !Number.isNaN(calcValue(value)) : step.t === 'qcm' || step.t === 'tf' ? value !== null : step.t === 'qcm2' ? !!(value && value.length) : step.t === 'order' ? value && value.length === step.items.length : false;
  let body;
  const ar = !!exam.data.rtl;
  const common = { step, value, setValue, fb, cut, ar, onComplete: feedback, openModel: setViewer };
  const jokers = (s.player && s.player.jokers) || 0;
  const canJoker = step.t === 'qcm' && !fb && !cut && step.a.length >= 3 && jokers > 0;
  const useJoker = async () => {
    setJokerBusy(true);
    try {
      const r = await api.joker(s.token);
      if (r.ok) {
        setState({ player: r.player }); sfx.tap();
        const wrong = shuffle(step.a.slice(1)).slice(0, step.a.length >= 4 ? 2 : 1);
        setCut(wrong); if (wrong.includes(value)) setValue(null);
      }
    } catch { /* hors ligne */ }
    setJokerBusy(false);
  };
  const iaPrompt = () => {
    if (step.t === 'qcm') return `Je ne comprends pas cette question : « ${step.q} ». La bonne réponse est « ${step.a[0]} ». Tu peux m'expliquer pourquoi ?`;
    if (step.t === 'tf') return `Pourquoi « ${step.q} » est ${step.ok ? 'vrai' : 'faux'} ?`;
    if (step.t === 'qcm2') return `Explique-moi cette question : « ${step.q} ». Les bonnes réponses sont : ${step.ok.map((i) => step.o[i]).join(' + ')}.`;
    if (step.q) return `Explique-moi cette question : « ${typeof step.q === 'string' ? step.q.replace(/<[^>]+>/g, '') : ''} »`;
    if (step.title) return `Explique-moi plus simplement : « ${step.title} »`;
    return '';
  };
  if (step.t === 'learn' || step.t === 'model' || step.t === 'meca') body = <Learn {...common} />;
  else if (step.t === 'qcm') body = <Qcm {...common} />;
  else if (step.t === 'qcm2') body = <Qcm2 {...common} />;
  else if (step.t === 'story') body = <StoryStep {...common} key={step.key} done={value === 'done'} onEnd={() => setValue('done')} />;
  else if (step.t === 'tf') body = <Tf {...common} />;
  else if (step.t === 'order') body = <Order {...common} />;
  else if (step.t === 'pairs') body = <Pairs {...common} />;
  else if (step.t === 'sort') body = <Sort {...common} />;
  else if (step.t === 'labels') body = <Labels {...common} />;
  else if (step.t === 'calc') body = <Calc {...common} />;
  else if (step.t === 'fill') body = <Fill {...common} />;
  else if (step.t === 'flash') body = <Flash {...common} key={step.key} />;
  else if (step.t === 'explain') body = <Explain {...common} key={step.key} />;
  else if (step.t === 'code') body = <CodeStep {...common} key={step.key} />;

  return (
    <div class="lesson">
      <header class="l-top">
        <button type="button" class="icon-btn" onClick={() => setQuit(true)} aria-label="Quitter la leçon"><Icon name="x" /></button>
        <Bar value={(idx + (fb ? 1 : 0)) / queue.length * 100} color={lesson.unit.color} />
        <span class={'combo' + (combo >= 3 ? ' on' : '')}><Icon name="flame" size={18} />{combo}</span>
        <button type="button" class="icon-btn ia-btn" onClick={() => setAskIa(iaPrompt())} aria-label="Demander à Pingo IA"><Icon name="sparkle" size={20} /></button>
      </header>
      {canJoker && <button type="button" class="joker-btn" disabled={jokerBusy} onClick={useJoker}><Icon name="half" size={16} />Joker 50/50 <small>×{jokers}</small></button>}
      {step.retry && <p class="retry-tag">{t('On réessaie celle-là !')}</p>}
      <main class={'l-body slide-in' + (ar ? ' ar' : '')} dir={ar ? 'rtl' : undefined} key={step.key + '-' + idx}>{body}</main>
      <footer class={'l-foot' + (fb ? (fb.ok ? ' ok' : ' bad') : '')}>
        {fb && (
          <div class="fb pop">
            <span class="fb-ic"><Icon name={fb.ok ? 'check' : 'x'} size={26} stroke={3} /></span>
            <div>
              <b>{fb.ok ? t(fb.praise) : t('Pas tout à fait…')}</b>
              {!fb.ok && step.t === 'qcm' && <p>{t('Bonne réponse : ')}<b>{step.a[0]}</b></p>}
              {!fb.ok && step.t === 'qcm2' && <p>{fb.note === 'half' ? 'Presque ! Il y avait deux réponses exactes : ' : 'Réponse(s) exacte(s) : '}<b>{step.ok.map((i) => step.o[i]).join(' + ')}</b></p>}
              {!fb.ok && step.t === 'tf' && <p>{t('C\'était')} <b>{step.ok ? t('VRAI') : t('FAUX')}</b>.</p>}
              {!fb.ok && step.t === 'calc' && <p>Bonne réponse : <b>{fmtSci(step.a)} {step.unit}</b></p>}
              {!fb.ok && step.t === 'fill' && <p>{fb.note === 'accent' ? 'Presque ! Attention à l\'accent : ' : fb.note === 'case' ? 'Presque ! Python fait la différence entre majuscules et minuscules : ' : 'Bonne réponse : '}<b>{step.a[0]}</b></p>}
              {step.e && <p dir="auto">{step.e}</p>}
              {!fb.ok && !auto && !step.retry && <p class="small">{t('Cette question reviendra à la fin.')}</p>}
              {!fb.ok && <button type="button" class="fb-ia" onClick={() => setAskIa(iaPrompt())}><Icon name="sparkle" size={14} />{t('Pas compris ? Demande à Pingo IA')}</button>}
            </div>
          </div>
        )}
        {step.t === 'story' && value !== 'done' ? (
          <Btn kind="ghost" class="wide" onClick={next}>{t('Passer l\'histoire')}</Btn>
        ) : fb || !scored ? (
          <Btn kind={fb ? (fb.ok ? 'ok' : 'bad') : 'primary'} class="wide" onClick={next}>{idx + 1 < queue.length ? t('Continuer') : t('Terminer')}</Btn>
        ) : auto ? (
          <Btn kind="primary" class="wide" disabled>{step.t === 'code' ? 'Écris ton code, puis appuie sur Vérifier' : t('Termine l\'exercice')}</Btn>
        ) : (
          <Btn kind="primary" class="wide" disabled={!ready} onClick={check}>{t('Vérifier')}</Btn>
        )}
      </footer>
      {!s.seen['tour-lesson'] && idx === 0 && (
        <div class="coach"><div class="coach-in">
          <Pingo say={t('Lis chaque carte, manipule les animations, puis appuie sur Continuer. Si tu te trompes, la question revient à la fin !')} mood="wave" size={70} />
          <Btn class="sm" onClick={() => markSeen('tour-lesson')}>{t('C\'est parti !')}</Btn>
        </div></div>
      )}
      {askIa !== null && <div class="ia-overlay"><IaChat exam={exam.id} prefill={askIa} embedded onClose={() => setAskIa(null)} /></div>}
      <Sheet open={quit} onClose={() => setQuit(false)}>
        <Penguin mood="sad" size={80} />
        <h2>{t('Tu pars déjà ?')}</h2>
        <p class="muted">{t('Ta progression dans cette leçon sera perdue.')}</p>
        <Btn kind="primary" class="wide" onClick={() => setQuit(false)}>{t('Continuer la leçon')}</Btn>
        <Btn kind="ghost-bad" class="wide" onClick={exit}>{t('Quitter')}</Btn>
      </Sheet>
      {viewer && (viewer.meca ? <Meca3D model={viewer.meca} start={viewer.start} lockModel onClose={() => setViewer(null)} /> : <Viewer3D model={viewer} lockModel onClose={() => setViewer(null)} />)}
    </div>
  );
}
