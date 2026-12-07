import { useEffect, useMemo, useState } from 'preact/hooks';
import { Btn, Icon, Sheet, Stars, starsFor, confetti } from '../components/ui.jsx';
import { Pingo, Penguin } from '../components/Penguin.jsx';
import { examItems, getSubject } from '../content/catalog.js';
import { recordResult } from '../store.js';
import { back } from '../router.js';
import { sfx } from '../sfx.js';

/* Barème du devoir : réponse complète = 1 ; une seule des deux bonnes réponses = 0,5 ; une réponse fausse annule l'item */
export function grade2(ok, sel) {
  if (!sel.length || sel.some((i) => !ok.includes(i))) return 0;
  return sel.length === ok.length ? 1 : 0.5;
}
const LET = 'abcd';
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtNote = (x) => String(x).replace('.', ',');
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function newPaper(exam, n) {
  return examItems(exam, n).map((m) => {
    const order = shuffle([0, 1, 2, 3].slice(0, m.o.length));
    return { ...m, o: order.map((i) => m.o[i]), ok: order.map((i, k) => (m.ok.includes(i) ? k : -1)).filter((k) => k >= 0) };
  });
}

export function ExamQcm({ exam, lesson }) {
  const n = lesson.n || 10, total = (lesson.minutes || 15) * 60;
  const [phase, setPhase] = useState('intro');
  const [paper, setPaper] = useState(() => newPaper(exam, n));
  const [ans, setAns] = useState({});
  const [cur, setCur] = useState(0);
  const [left, setLeft] = useState(total);
  const [confirm, setConfirm] = useState(false);
  const [quit, setQuit] = useState(false);
  const [res, setRes] = useState(null);
  const [openItem, setOpenItem] = useState(null);

  useEffect(() => {
    if (phase !== 'run') return;
    const t = setInterval(() => setLeft((x) => x - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => { if (phase === 'run' && left <= 0) submit(); if (phase === 'run' && left === 60) sfx.bad(); }, [left]);

  const marks = useMemo(() => paper.map((m, i) => grade2(m.ok, ans[i] || [])), [paper, ans, phase]);
  const answered = paper.filter((_, i) => (ans[i] || []).length).length;

  function start() { sfx.tap(); setPhase('run'); setLeft(total); window.scrollTo(0, 0); }
  function toggle(k) {
    sfx.tap();
    const a = ans[cur] || [];
    setAns({ ...ans, [cur]: a.includes(k) ? a.filter((x) => x !== k) : [...a, k].sort() });
  }
  function submit() {
    setConfirm(false);
    const score = paper.reduce((s, m, i) => s + grade2(m.ok, ans[i] || []), 0);
    const r = { score, used: total - Math.max(0, left) };
    setRes(r); setPhase('done'); window.scrollTo(0, 0);
    sfx.done(); if (score >= 7) confetti();
    recordResult(exam.id, lesson.id, Math.round(score * 2), n * 2).then((x) => setRes((p) => p && { ...p, gain: x ? x.gain : 0, gems: x ? x.gems : 0, synced: x ? x.synced : false }));
  }
  function again() { setPaper(newPaper(exam, n)); setAns({}); setCur(0); setRes(null); setOpenItem(null); setPhase('intro'); window.scrollTo(0, 0); }
  const exit = () => back('e/' + exam.id);

  if (phase === 'intro') {
    return (
      <div class="lesson exam-qcm">
        <header class="l-top"><button type="button" class="icon-btn" onClick={exit} aria-label="Retour"><Icon name="x" /></button><span class="exq-title">Épreuve blanche</span><span /></header>
        <main class="l-body exq-intro slide-in">
          <div class="exq-paper">
            <p class="exq-head"><span>{exam.name.replace(/ (\d)$/, ' n°$1')}</span><span>{(getSubject(exam.subject) || {}).name}</span></p>
            <h1>Exercice 1 <small>(10 points)</small></h1>
            <p class="exq-consigne">Pour chacun des items suivants (de 1 à {n}), il peut y avoir <b>une ou deux réponses exactes</b>. Reporte sur la grille la (ou les) lettre(s) correspondant à la (ou aux) réponse(s) exacte(s).</p>
            <p class="exq-nb"><b>NB :</b> toute réponse fausse annule la note attribuée à l'item.</p>
            <ul class="exq-rules">
              <li><span class="exq-pill ok">1 pt</span>toutes les bonnes réponses</li>
              <li><span class="exq-pill half">0,5 pt</span>une seule des deux bonnes réponses</li>
              <li><span class="exq-pill bad">0 pt</span>une réponse fausse cochée</li>
            </ul>
          </div>
          <div class="exq-meta"><span><Icon name="pen" size={18} />{n} items</span><span><Icon name="bolt" size={18} />{lesson.minutes || 15} min</span><span><Icon name="refresh" size={18} />nouveau sujet à chaque fois</span></div>
          <Pingo say="Comme au vrai devoir : lis TOUTES les propositions avant de cocher. Parfois il y en a deux !" mood="wave" size={66} />
        </main>
        <footer class="l-foot"><Btn kind="primary" class="wide" onClick={start}>Commencer l'épreuve</Btn></footer>
      </div>
    );
  }

  if (phase === 'done' && res) {
    const stars = starsFor(res.score * 2, n * 2);
    const mention = res.score >= 9 ? 'Excellent !' : res.score >= 7 ? 'Très bien !' : res.score >= 5 ? 'C\'est la moyenne, continue !' : 'On révise et on recommence !';
    return (
      <div class="lesson exam-qcm">
        <div class="results exq-res">
          <Penguin mood={res.score >= 5 ? 'happy' : 'sad'} size={110} class={res.score >= 5 ? 'jump' : ''} />
          <h1>{mention}</h1>
          <div class="exq-score"><b>{fmtNote(res.score)}</b><span>/ {n}</span></div>
          <div class="big-stars"><Stars n={stars} size={40} /></div>
          <div class="res-grid">
            <div class="res-card gold"><small>XP gagnés</small><b>{res.gain === undefined ? '…' : '+' + res.gain}</b></div>
            <div class="res-card ok"><small>Sur 20</small><b>{fmtNote(res.score * 2)}</b></div>
            <div class="res-card blue"><small>Temps</small><b>{mmss(res.used)}</b></div>
          </div>
          {res.gems > 0 && <p class="gem-earned"><Icon name="gem" size={20} />+{res.gems} gemmes</p>}
          <h2 class="exq-h2">Ta grille de réponses</h2>
          <div class="exq-grid-wrap">
            <table class="exq-grid">
              <tr><th>Item</th>{paper.map((_, i) => <th>{i + 1}</th>)}</tr>
              <tr><th>Toi</th>{paper.map((_, i) => <td class={'m' + String(marks[i]).replace('.', '')}>{(ans[i] || []).map((k) => LET[k]).join('') || '–'}</td>)}</tr>
              <tr><th>Corrigé</th>{paper.map((m) => <td>{m.ok.map((k) => LET[k]).join('')}</td>)}</tr>
            </table>
          </div>
          <h2 class="exq-h2">Correction détaillée</h2>
          <div class="exq-corr">
            {paper.map((m, i) => (
              <button type="button" class={'exq-ci m' + String(marks[i]).replace('.', '') + (openItem === i ? ' open' : '')} onClick={() => setOpenItem(openItem === i ? null : i)}>
                <span class="exq-ci-top"><b>{i + 1}.</b> {m.q}<span class="exq-pts">{fmtNote(marks[i])} pt</span></span>
                {openItem === i && (
                  <span class="exq-ci-body">
                    {m.o.map((o, k) => <span class={'exq-o' + (m.ok.includes(k) ? ' good' : '') + ((ans[i] || []).includes(k) && !m.ok.includes(k) ? ' badc' : '')}><i>{LET[k]}</i>{o}{(ans[i] || []).includes(k) && <em> ← ton choix</em>}</span>)}
                    {m.e && <span class="exq-e">{m.e}</span>}
                  </span>
                )}
              </button>
            ))}
          </div>
          {res.synced === false && <p class="muted center">Pas de connexion : tes XP seront envoyés plus tard.</p>}
          <div class="res-actions">
            <Btn kind="ok" class="wide" onClick={exit}>Continuer</Btn>
            <Btn kind="ghost" class="wide" onClick={again}><Icon name="refresh" size={18} />Nouveau sujet</Btn>
          </div>
        </div>
      </div>
    );
  }

  const m = paper[cur], sel = ans[cur] || [];
  return (
    <div class="lesson exam-qcm">
      <header class="l-top">
        <button type="button" class="icon-btn" onClick={() => setQuit(true)} aria-label="Quitter l'épreuve"><Icon name="x" /></button>
        <span class="exq-title">Item {cur + 1}/{n}</span>
        <span class={'exq-timer' + (left <= 60 ? ' hurry' : '')} role="timer" aria-label="Temps restant"><Icon name="bolt" size={16} />{mmss(Math.max(0, left))}</span>
      </header>
      <main class="l-body slide-in" key={cur}>
        <div class="step">
          <span class="step-kind">Item {cur + 1} · une ou deux réponses exactes</span>
          <h2 class="step-title">{m.q}</h2>
          <div class="opts">
            {m.o.map((o, k) => <button type="button" class={'opt-btn multi' + (sel.includes(k) ? ' sel' : '')} aria-pressed={sel.includes(k)} onClick={() => toggle(k)}><span class="opt-key">{sel.includes(k) ? '✓' : LET[k]}</span>{o}</button>)}
          </div>
        </div>
        <div class="exq-sheet" aria-label="Grille de réponses">
          {paper.map((_, i) => <button type="button" class={'exq-cell' + (i === cur ? ' on' : '') + ((ans[i] || []).length ? ' full' : '')} onClick={() => { sfx.tap(); setCur(i); }}><small>{i + 1}</small><b>{(ans[i] || []).map((k) => LET[k]).join('') || '·'}</b></button>)}
        </div>
      </main>
      <footer class="l-foot exq-foot">
        <Btn kind="ghost" disabled={cur === 0} onClick={() => setCur(cur - 1)} aria-label="Item précédent">‹</Btn>
        {cur < n - 1
          ? <Btn kind="primary" class="wide" onClick={() => setCur(cur + 1)}>Item suivant</Btn>
          : <Btn kind="ok" class="wide" onClick={() => setConfirm(true)}>Rendre ma copie</Btn>}
        {cur < n - 1 && <Btn kind="ghost" onClick={() => setConfirm(true)} aria-label="Rendre ma copie"><Icon name="check" size={18} stroke={3} /></Btn>}
      </footer>
      <Sheet open={confirm} onClose={() => setConfirm(false)}>
        <Penguin mood="think" size={80} />
        <h2>Rendre ta copie ?</h2>
        <p class="muted">{answered < n ? `Attention : ${n - answered} item${n - answered > 1 ? 's' : ''} sans réponse.` : 'Tous les items ont une réponse. Tu as bien relu ?'}</p>
        <Btn kind="ok" class="wide" onClick={submit}>Oui, je rends ma copie</Btn>
        <Btn kind="ghost" class="wide" onClick={() => setConfirm(false)}>Je relis encore</Btn>
      </Sheet>
      <Sheet open={quit} onClose={() => setQuit(false)}>
        <Penguin mood="sad" size={80} />
        <h2>Tu quittes l'épreuve ?</h2>
        <p class="muted">Ta copie ne sera pas notée.</p>
        <Btn kind="primary" class="wide" onClick={() => setQuit(false)}>Continuer l'épreuve</Btn>
        <Btn kind="ghost-bad" class="wide" onClick={exit}>Quitter</Btn>
      </Sheet>
    </div>
  );
}
