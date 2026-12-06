import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Btn, Icon, Stars, confetti } from '../components/ui.jsx';
import { Penguin } from '../components/Penguin.jsx';
import { sfx } from '../sfx.js';
import { STORIES } from './sero.js';

/* ---------- la voix : fichier ElevenLabs → voix du téléphone → sous-titres seuls ---------- */
const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/';
let frVoices = null;
function pickVoice(who) {
  try {
    if (!frVoices) frVoices = speechSynthesis.getVoices().filter((v) => /^fr/i.test(v.lang));
    if (!frVoices.length) { frVoices = null; return null; }
    const female = /amélie|amelie|audrey|marie|aurélie|julie|céline|virginie|google français|denise|hortense/i, male = /thomas|daniel|nicolas|paul|henri|claude|jacques|guillaume/i;
    const want = who === 'n' ? female : male;
    return frVoices.find((v) => want.test(v.name) && /fr-FR/i.test(v.lang)) || frVoices.find((v) => want.test(v.name)) || frVoices.find((v) => /fr-FR/i.test(v.lang)) || frVoices[0];
  } catch { return null; }
}
try { speechSynthesis.addEventListener('voiceschanged', () => { frVoices = null; }); } catch { /* */ }

function useVoice() {
  const cur = useRef(null);
  const stop = () => { if (cur.current) cur.current(); cur.current = null; };
  useEffect(() => stop, []);
  const play = (story, line, muted, onProg, onEnd) => {
    stop();
    let done = false;
    const finish = () => { if (done) return; done = true; onProg(1); onEnd(); };
    const timer = () => {
      const dur = Math.max(2.4, line.text.length / 15) * 1000, t0 = performance.now();
      const iv = setInterval(() => { const p = (performance.now() - t0) / dur; onProg(Math.min(1, p)); if (p >= 1) { clearInterval(iv); finish(); } }, 80);
      cur.current = () => { done = true; clearInterval(iv); };
    };
    const tts = () => {
      if (done) return;
      const ss = window.speechSynthesis;
      if (!ss || typeof SpeechSynthesisUtterance === 'undefined') return timer();
      const u = new SpeechSynthesisUtterance(line.text);
      u.lang = 'fr-FR'; const v = pickVoice(line.who); if (v) u.voice = v;
      u.pitch = line.who === 'n' ? 1.15 : line.who === 'b' ? 0.7 : 0.85; u.rate = 1.02;
      let started = false;
      u.onstart = () => { started = true; };
      u.onboundary = (e) => onProg(e.charIndex / line.text.length);
      u.onend = finish;
      u.onerror = () => { if (!done) timer(); };
      ss.cancel(); ss.speak(u);
      const wd = setTimeout(() => { if (!started && !done) { ss.cancel(); timer(); } }, 2000);
      cur.current = () => { done = true; clearTimeout(wd); ss.cancel(); };
    };
    if (muted) return timer();
    const a = new Audio(`${BASE}audio/${story}/${line.id}.mp3`);
    let fell = false;
    const fall = () => { if (fell || done) return; fell = true; a.pause(); tts(); };
    a.addEventListener('timeupdate', () => { if (a.duration) onProg(a.currentTime / a.duration); });
    a.addEventListener('ended', finish);
    a.addEventListener('error', fall);
    a.play().catch(fall);
    cur.current = () => { done = true; a.pause(); a.removeAttribute('src'); };
  };
  return { play, stop };
}

/* ---------- sous-titres karaoké ---------- */
function Subtitle({ line, who, p }) {
  const words = useMemo(() => { let pos = 0; return line.text.split(' ').map((w) => { const s = pos; pos += w.length + 1; return [w, s]; }); }, [line]);
  const lim = p * line.text.length;
  return (
    <div class={'st-sub who-' + line.who} aria-live="polite">
      <span class="st-who">{who}</span>
      <p>{words.map(([w, s]) => <span class={s < lim ? 'said' : ''}>{w} </span>)}</p>
    </div>
  );
}

/* ---------- interactions ---------- */
function Quiz({ it, onDone }) {
  const opts = useMemo(() => it.a.map((x, i) => [x, i]).sort(() => Math.random() - 0.5), [it]);
  const [wrong, setWrong] = useState([]), [ok, setOk] = useState(false);
  const pick = (i) => {
    if (ok) return;
    if (i === 0) { sfx.ok(); setOk(true); onDone(wrong.length === 0, false); }
    else { sfx.bad(); setWrong([...wrong, i]); }
  };
  return (
    <div class="st-panel pop">
      <span class="step-kind">Question</span>
      <b class="st-pq">{it.q}</b>
      <div class="st-opts">{opts.map(([x, i]) => <button type="button" class={'st-opt' + (ok && i === 0 ? ' good' : '') + (wrong.includes(i) ? ' badc shake' : '')} disabled={ok || wrong.includes(i)} onClick={() => pick(i)}>{x}</button>)}</div>
      {(ok || wrong.length > 0) && it.e && <p class="st-e">{ok ? '✅ ' : '💡 '}{it.e}</p>}
      {ok && <Btn kind="ok" class="wide" onClick={() => onDone(wrong.length === 0, true)}>Suite de l'histoire</Btn>}
    </div>
  );
}

function Doses({ game, setGame, onDone }) {
  const order = useMemo(() => [1, 2, 3, 4].sort(() => Math.random() - 0.5), []);
  const [msg, setMsg] = useState('Injecte au cheval des doses CROISSANTES de toxine : de la plus petite à la plus grande.');
  const tap = (d) => {
    if (game.done >= 4 || game.used.includes(d)) return;
    if (d === game.done + 1) {
      sfx.ok();
      const g = { ...game, done: game.done + 1, used: [...game.used, d], oops: false };
      setGame(g);
      setMsg(g.done === 4 ? 'Bravo ! Le cheval a reçu des doses croissantes et répétées : il est hyper-immunisé.' : ['', 'Le cheval fabrique ses premiers anticorps…', 'Encore plus d\'anticorps !', 'Presque : une dernière dose, la plus forte.'][g.done]);
      if (g.done === 4) { sfx.done(); }
    } else {
      sfx.bad(); setGame({ ...game, oops: true, miss: game.miss + 1 });
      setMsg('Trop fort d\'un coup ! Il faut toujours une dose un peu plus forte que la précédente.');
      setTimeout(() => setGame((x) => ({ ...x, oops: false })), 1200);
    }
  };
  return (
    <div class="st-panel pop">
      <span class="step-kind">Mini-jeu · {game.done}/4 injections</span>
      <b class="st-pq">{msg}</b>
      <div class="st-doses">
        {order.map((d) => (
          <button type="button" class={'st-dose' + (game.used.includes(d) ? ' used' : '')} disabled={game.used.includes(d) || game.done >= 4} onClick={() => tap(d)} aria-label={'Dose ' + ['très faible', 'faible', 'forte', 'très forte'][d - 1]}>
            <svg viewBox="0 0 60 40"><rect x="6" y="14" width={10 + d * 9} height="12" rx="3" fill="#fff" stroke="#2A2440" stroke-width="2" /><rect x="9" y="17" width={4 + d * 9} height="6" fill="#8B5CF6" /><path d={`M${16 + d * 9} 20 h${42 - (16 + d * 9) > 4 ? 42 - (16 + d * 9) : 4}`} stroke="#2A2440" stroke-width="2" /></svg>
            <small>{['×1', '×2', '×4', '×8'][d - 1]}</small>
          </button>
        ))}
      </div>
      {game.done >= 4 && <Btn kind="ok" class="wide" onClick={() => onDone(game.miss === 0, true)}>Suite de l'histoire</Btn>}
    </div>
  );
}

function TapPanel({ it, tap, onDone }) {
  return (
    <div class="st-panel pop">
      <span class="step-kind">Touche le dessin</span>
      <b class="st-pq">{tap === 'serum' ? 'Exact ! Le sérum (liquide jaune clair) contient les anticorps.' : tap === 'caillot' ? it.bad : it.q}</b>
      {tap === 'serum' && <Btn kind="ok" class="wide" onClick={() => onDone(true, true)}>Suite de l'histoire</Btn>}
    </div>
  );
}

/* ---------- le lecteur ---------- */
export function StoryPlayer({ storyId = 'sero', onEnd }) {
  const story = STORIES[storyId];
  const voice = useVoice();
  const [mode, setMode] = useState('title'); // title | play | interact | end
  const [si, setSi] = useState(0);
  const [li, setLi] = useState(0);
  const [p, setP] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cc, setCc] = useState(true);
  const [full, setFull] = useState(false);
  const [game, setGame] = useState({ done: 0, used: [], oops: false, miss: 0 });
  const [tap, setTap] = useState(null);
  const [score, setScore] = useState({ ok: 0, n: 0, answered: {} });
  const timer = useRef(0);
  const scene = story.scenes[si], line = scene.lines[li];

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { document.body.classList.toggle('no-scroll', full); return () => document.body.classList.remove('no-scroll'); }, [full]);

  const say = (s, l, m = muted) => {
    const ln = story.scenes[s].lines[l];
    setP(0); setPlaying(true);
    voice.play(story.id, ln, m, setP, () => {
      timer.current = setTimeout(() => {
        if (l + 1 < story.scenes[s].lines.length) { setLi(l + 1); say(s, l + 1, m); }
        else if (story.scenes[s].interact) { setPlaying(false); setMode('interact'); }
        else goScene(s + 1, m);
      }, 450);
    });
  };
  const goScene = (s, m = muted) => {
    clearTimeout(timer.current); voice.stop();
    if (s >= story.scenes.length) { setMode('end'); setPlaying(false); sfx.done(); confetti(); onEnd && onEnd(); return; }
    setSi(s); setLi(0); setTap(null); setGame({ done: 0, used: [], oops: false, miss: 0 }); setMode('play');
    say(s, 0, m);
  };
  const start = () => { sfx.tap(); setScore({ ok: 0, n: 0, answered: {} }); goScene(0); };
  const toggle = () => {
    if (mode !== 'play') return;
    if (playing) { clearTimeout(timer.current); voice.stop(); setPlaying(false); }
    else say(si, li);
  };
  const replay = () => { if (mode === 'interact') { setMode('play'); setLi(0); say(si, 0); } else if (mode === 'play') { clearTimeout(timer.current); say(si, li); } };
  const toggleMute = () => { const m = !muted; setMuted(m); if (mode === 'play' && playing) { clearTimeout(timer.current); say(si, li, m); } };
  const answered = (first, next) => {
    if (!score.answered[scene.id]) setScore((x) => ({ ok: x.ok + (first ? 1 : 0), n: x.n + 1, answered: { ...x.answered, [scene.id]: true } }));
    if (next) goScene(si + 1);
  };
  const onStageClick = (e) => {
    if (mode !== 'interact' || scene.interact.type !== 'tap' || tap === 'serum') return;
    const h = e.target.closest && e.target.closest('[data-hit]');
    if (!h) return;
    const v = h.getAttribute('data-hit');
    if (v === scene.interact.ok) { sfx.ok(); setTap(v); if (!score.answered[scene.id]) setScore((x) => ({ ok: x.ok + (tap ? 0 : 1), n: x.n + 1, answered: { ...x.answered, [scene.id]: true } })); }
    else { sfx.bad(); setTap(v); }
  };

  const svg = useMemo(() => (mode === 'title' || mode === 'end' ? '' : scene.draw({ k: li, mode, game, tap })), [mode, si, li, game, tap]);

  return (
    <div class={'story' + (full ? ' st-full' : '')}>
      <div class={'st-stage' + (mode === 'play' && !playing ? ' paused' : '')} onClick={onStageClick}>
        {mode === 'title' && (
          <div class="st-title">
            <div class="st-title-bg" aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 360 220">${story.scenes[4].draw({ k: 1, mode: 'play' })}</svg>` }} />
            <div class="st-title-in">
              <small>Un dessin animé Pingo</small>
              <h2>{story.title}</h2>
              <button type="button" class="st-bigplay" onClick={start} aria-label="Lancer l'histoire"><Icon name="play" size={34} /></button>
              <span class="st-hint">🎧 Monte le son · 8 scènes · 6 questions</span>
            </div>
          </div>
        )}
        {mode === 'end' && (
          <div class="st-title st-endc">
            <div class="st-title-in">
              <Penguin mood="happy" size={54} class="jump" />
              <h2>Fin !</h2>
              <Stars n={score.ok >= score.n ? 3 : score.ok >= score.n - 2 ? 2 : 1} size={30} />
              <p>{score.ok}/{score.n} réponses justes du premier coup</p>
              <button type="button" class="btn ghost sm" onClick={start}><Icon name="refresh" size={16} />Revoir l'histoire</button>
            </div>
          </div>
        )}
        {(mode === 'play' || mode === 'interact') && (
          <>
            <svg class="st-svg" viewBox="0 0 360 220" key={scene.id + li + (mode === 'interact' ? 'i' : '')} dangerouslySetInnerHTML={{ __html: svg }} />
            <span class="st-place" key={scene.id}>{scene.place}</span>
            <span class="st-scene-n">{si + 1}/{story.scenes.length}</span>
          </>
        )}
        <button type="button" class="st-fs" onClick={(e) => { e.stopPropagation(); setFull(!full); }} aria-label={full ? 'Réduire' : 'Plein écran'}><Icon name={full ? 'x' : 'expand'} size={18} /></button>
      </div>

      {(mode === 'play' || mode === 'interact') && (
        <div class="st-under">
          <div class="st-dots">{story.scenes.map((sc, i) => <span class={i < si ? 'done' : i === si ? 'on' : ''} title={sc.title} />)}</div>
          {mode === 'play' && cc && <Subtitle line={line} who={story.who[line.who]} p={p} />}
          {mode === 'interact' && scene.interact.type === 'quiz' && <Quiz it={scene.interact} key={scene.id} onDone={answered} />}
          {mode === 'interact' && scene.interact.type === 'doses' && <Doses game={game} setGame={setGame} onDone={answered} />}
          {mode === 'interact' && scene.interact.type === 'tap' && <TapPanel it={scene.interact} tap={tap} onDone={answered} />}
          <div class="st-ctrl">
            <button type="button" class="icon-btn" onClick={() => goScene(Math.max(0, si - 1))} aria-label="Scène précédente" disabled={si === 0}><Icon name="back" size={20} /></button>
            <button type="button" class="icon-btn" onClick={replay} aria-label="Réécouter"><Icon name="refresh" size={20} /></button>
            <button type="button" class="st-play" onClick={toggle} disabled={mode !== 'play'} aria-label={playing ? 'Pause' : 'Lecture'}>{playing ? <span class="st-pause" /> : <Icon name="play" size={26} />}</button>
            <button type="button" class={'icon-btn' + (cc ? ' on' : '')} onClick={() => setCc(!cc)} aria-label="Sous-titres"><b class="st-cc">CC</b></button>
            <button type="button" class="icon-btn" onClick={toggleMute} aria-label={muted ? 'Activer la voix' : 'Couper la voix'}><Icon name={muted ? 'mute' : 'sound'} size={20} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export function StoryStep({ step, done, onEnd }) {
  return (
    <div class="step">
      <span class="step-kind">Dessin animé · réponds aux questions pendant l'histoire</span>
      <h2 class="step-title">{step.title}</h2>
      <StoryPlayer storyId={step.story} onEnd={onEnd} />
      {done && <p class="muted center small">Bravo, tu as vu toute l'histoire ! Appuie sur Continuer.</p>}
    </div>
  );
}
