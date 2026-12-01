import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Board, startLive } from '../code/micropy.js';
import { Icon } from './ui.jsx';
import { sfx } from '../sfx.js';

/* ---------------- coloration ---------------- */
const KWS = new Set(['from', 'import', 'while', 'for', 'in', 'if', 'elif', 'else', 'and', 'or', 'not', 'pass', 'break', 'continue']);
const CONSTS = new Set(['True', 'False', 'None']);
const BUILT = new Set(['print', 'range', 'int', 'str', 'len', 'abs', 'Pin', 'time', 'machine']);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function hlLine(line) {
  let out = '', i = 0, prevDot = false;
  while (i < line.length) {
    const rest = line.slice(i); let m;
    if (rest[0] === '#') { out += `<i class="c-com">${esc(rest)}</i>`; break; }
    if ((m = rest.match(/^("[^"]*"?|'[^']*'?)/))) { out += `<i class="c-str">${esc(m[0])}</i>`; i += m[0].length; prevDot = false; continue; }
    if ((m = rest.match(/^\d+(\.\d+)?/))) { out += `<i class="c-num">${m[0]}</i>`; i += m[0].length; prevDot = false; continue; }
    if ((m = rest.match(/^[A-Za-z_À-ÿ][\wÀ-ÿ]*/))) {
      const w = m[0];
      const cls = prevDot ? (w === w.toUpperCase() && w.length > 1 ? 'c-const' : 'c-meth') : KWS.has(w) ? 'c-kw' : CONSTS.has(w) ? 'c-const' : BUILT.has(w) ? 'c-built' : 'c-var';
      out += `<i class="${cls}">${w}</i>`; i += w.length; prevDot = false; continue;
    }
    if ((m = rest.match(/^(==|!=|<=|>=|[=<>+\-*/%])/))) { out += `<i class="c-op">${esc(m[0])}</i>`; i += m[0].length; prevDot = false; continue; }
    prevDot = rest[0] === '.';
    out += esc(rest[0]); i++;
  }
  return out;
}

export function CodeView({ code, mark }) {
  return (
    <pre class="code-view">{code.replace(/\n$/, '').split('\n').map((l, i) => (
      <span class={'cl' + (mark && mark.includes(i + 1) ? ' mark' : '')} data-n={i + 1} dangerouslySetInnerHTML={{ __html: hlLine(l) || '​' }} />
    ))}</pre>
  );
}

/* ---------------- éditeur ---------------- */
const KEYS = [
  ['⇥', '    ', 'Décaler (4 espaces)'], [':', ':'], ['(', '('], [')', ')'], ['=', ' = '], ['==', ' == '], ['.', '.'], ['"', '"'],
  ['Pin.OUT', 'Pin.OUT'], ['Pin.IN', 'Pin.IN'], ['.value()', '.value()'], ['.on()', '.on()'], ['.off()', '.off()'], ['time.sleep(1)', 'time.sleep(1)'], ['while True:', 'while True:'], ['if', 'if '], ['else:', 'else:']
];
const fixQuotes = (s) => s.replace(/[“”„«»]/g, '"').replace(/[‘’‚]/g, "'").replace(/ /g, ' ');

export function CodeEditor({ value, onChange, errorLine, readOnly }) {
  const ta = useRef(null), hl = useRef(null), caret = useRef(null);
  const lines = value.split('\n');
  useLayoutEffect(() => {
    if (hl.current && ta.current) ta.current.style.height = hl.current.offsetHeight + 'px';
    if (caret.current !== null && ta.current) { ta.current.setSelectionRange(caret.current, caret.current); caret.current = null; }
  });
  const insert = (text, del = 0) => {
    const el = ta.current; const s = el.selectionStart - del, e = el.selectionEnd;
    const v = value.slice(0, s) + text + value.slice(e);
    caret.current = s + text.length; onChange(v);
  };
  const newline = () => {
    const el = ta.current; const before = value.slice(0, el.selectionStart);
    const cur = before.slice(before.lastIndexOf('\n') + 1);
    let ind = cur.match(/^ */)[0];
    if (/:\s*$/.test(cur)) ind += '    ';
    insert('\n' + ind);
  };
  const onKeyDown = (e) => {
    if (e.key === 'Tab') { e.preventDefault(); insert('    '); }
    else if (e.key === 'Enter') { e.preventDefault(); newline(); }
    else if (e.key === 'Backspace') {
      const el = ta.current; if (el.selectionStart !== el.selectionEnd) return;
      const before = value.slice(0, el.selectionStart); const cur = before.slice(before.lastIndexOf('\n') + 1);
      if (cur.length >= 4 && /^ +$/.test(cur) && cur.length % 4 === 0) { e.preventDefault(); insert('', 4); }
    }
  };
  const onBeforeInput = (e) => { if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') { e.preventDefault(); newline(); } };
  const key = (k) => (e) => { e.preventDefault(); if (readOnly) return; sfx.tap(); insert(k); ta.current && ta.current.focus(); };
  return (
    <div class="ce-wrap">
      <div class={'ce' + (readOnly ? ' ro' : '')}>
        <pre class="ce-hl" ref={hl} aria-hidden="true">{lines.map((l, i) => (
          <span class={'cl' + (errorLine === i + 1 ? ' err' : '')} data-n={i + 1} dangerouslySetInnerHTML={{ __html: hlLine(l) || '​' }} />
        ))}</pre>
        <textarea ref={ta} class="ce-ta" value={value} readOnly={readOnly} spellcheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off" wrap="soft"
          aria-label="Ton code Python" onKeyDown={onKeyDown} onBeforeInput={onBeforeInput}
          onInput={(e) => { const el = e.currentTarget; const v = fixQuotes(el.value); const pos = el.selectionStart; caret.current = pos; onChange(v); }} />
      </div>
      {!readOnly && (
        <div class="ce-keys scroll-x" role="toolbar" aria-label="Touches de code">
          {KEYS.map(([label, text, aria]) => <button type="button" aria-label={aria || label} onMouseDown={(e) => e.preventDefault()} onClick={key(text)}>{label}</button>)}
        </div>
      )}
    </div>
  );
}

/* ---------------- carte ESP32 virtuelle ---------------- */
const LED_COLORS = ['#FFD43B', '#FF4D5E', '#3DDC84', '#4D9BFF', '#FF8A1F'];
function LedCard({ p, i }) {
  const on = p.value === 1, c = p.n === 2 ? '#4D9BFF' : LED_COLORS[i % LED_COLORS.length];
  return (
    <div class={'vb-card' + (on ? ' on' : '')} style={{ '--led': c }}>
      <svg viewBox="0 0 60 80" width="46" height="62" aria-hidden="true">
        {on && <circle cx="30" cy="26" r="28" fill={c} opacity=".35" />}
        <path d="M14 46 V24 a16 16 0 0 1 32 0 V46 z" fill={on ? c : '#C9D2E6'} stroke="rgba(0,0,0,.25)" stroke-width="2" />
        {on && <ellipse cx="24" cy="22" rx="5" ry="8" fill="#fff" opacity=".7" />}
        <rect x="10" y="44" width="40" height="6" rx="2" fill={on ? c : '#B5C0D8'} />
        <path d="M22 50 V76 M38 50 V70" stroke="#8A94AD" stroke-width="3" />
      </svg>
      <b>{p.label || 'LED'}</b>
      <small>{p.n === 2 ? 'LED interne · pin 2' : `LED · pin ${p.n}`}</small>
      <span class={'vb-state' + (on ? ' on' : '')}>{on ? 'allumée · 1' : 'éteinte · 0'}</span>
    </div>
  );
}
function ButtonCard({ p, board }) {
  const [, set] = useState(0);
  const press = (v) => (e) => { e.preventDefault(); board.inputs.set(p.n, v); if (v) sfx.tap(); set((x) => x + 1); };
  const val = board.read(p.n), down = !!board.inputs.get(p.n);
  return (
    <div class="vb-card">
      <button type="button" class={'vb-btn' + (down ? ' down' : '')} aria-label={`Bouton du pin ${p.n} : maintiens appuyé`}
        onPointerDown={press(true)} onPointerUp={press(false)} onPointerLeave={press(false)} onPointerCancel={press(false)}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') press(true)(e); }} onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') press(false)(e); }}>
        <span />
      </button>
      <b>{p.label || 'bouton'}</b>
      <small>Bouton · pin {p.n}</small>
      <span class={'vb-state' + (val ? ' on' : '')}>{down ? 'appuyé' : 'relâché'} · {val}</span>
    </div>
  );
}

export function VirtualBoard({ board, status }) {
  const pins = [...board.pins.values()];
  const led2 = board.pins.get(2);
  const blue = led2 && led2.mode === 'OUT' && led2.value === 1;
  const running = status === 'run';
  return (
    <div class="vb">
      <div class="vb-top">
        <svg class="vb-esp" viewBox="0 0 320 128" aria-label="Carte ESP32">
          <rect x="2" y="8" width="316" height="112" rx="10" fill="#1E2230" />
          {Array.from({ length: 19 }, (_, i) => <g><circle cx={22 + i * 15.4} cy="17" r="3.2" fill="#C9A227" /><circle cx={22 + i * 15.4} cy="111" r="3.2" fill="#C9A227" /></g>)}
          <path d="M20 38 h10 v20 h8 v-20 h8 v20 h8 v-20 h8 v20" fill="none" stroke="#C9A227" stroke-width="3" />
          <rect x="88" y="30" width="110" height="68" rx="5" fill="#B8BFCC" stroke="#8A93A6" stroke-width="2" />
          <text x="143" y="70" text-anchor="middle" style="font:700 17px var(--f-display);fill:#4A5266">ESP32</text>
          <rect x="268" y="46" width="44" height="36" rx="4" fill="#C3C8D3" />
          <circle cx="232" cy="44" r="6" fill={running ? '#FF4D5E' : '#5A2A30'} />
          {blue && <circle cx="232" cy="80" r="16" fill="#4D9BFF" opacity=".4" />}
          <circle cx="232" cy="80" r="6" fill={blue ? '#9CC8FF' : '#2B3550'} />
          <text x="216" y="104" style="font:700 10px var(--f-body);fill:#9AA8D6">pin 2</text>
          <text x="20" y="80" style="font:700 10px var(--f-body);fill:#9AA8D6">WiFi</text>
        </svg>
        <span class={'vb-status ' + (status || 'idle')}>{status === 'run' ? 'En marche' : status === 'end' ? 'Programme terminé' : status === 'err' ? 'Erreur' : 'À l\'arrêt'}</span>
      </div>
      {pins.length ? (
        <div class="vb-parts">
          {pins.map((p, i) => (p.mode === 'OUT' ? <LedCard p={p} i={i} /> : <ButtonCard p={p} board={board} />))}
        </div>
      ) : (
        <p class="vb-empty">Ici apparaîtront tes composants : une LED pour chaque <code>Pin(…, Pin.OUT)</code>, un bouton pour chaque <code>Pin(…, Pin.IN)</code>.</p>
      )}
      {pins.some((p) => p.mode === 'IN') && <p class="vb-tip">Maintiens le bouton bleu appuyé avec ton doigt.</p>}
      <div class="vb-console" aria-live="polite">
        <span class="vb-c-title">Console (print)</span>
        {board.out.length ? board.out.slice(-40).map((o) => <div>{o.s}</div>) : <div class="vb-c-empty">Rien d'affiché pour l'instant.</div>}
      </div>
    </div>
  );
}

/* ---------------- erreur expliquée ---------------- */
export function ErrorBox({ error }) {
  if (!error) return null;
  const m = String(error.message).replace(/^Ligne \d+ : /, '');
  return (
    <div class="code-err pop" role="alert">
      <b><Icon name="x" size={18} stroke={3} /> Oups{error.line ? `, ligne ${error.line}` : ''} !</b>
      <p>{m.charAt(0).toUpperCase() + m.slice(1)}</p>
      {error.hint && <p class="hint"><Icon name="sparkle" size={16} /> {error.hint}</p>}
    </div>
  );
}

/* ---------------- terrain de jeu : éditeur + carte ---------------- */
export function CodePlayground({ code, setCode, children }) {
  const [board, setBoard] = useState(() => new Board());
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [, setTick] = useState(0);
  const live = useRef(null);
  const stop = () => { if (live.current) { live.current.stop(); live.current = null; } };
  useEffect(() => stop, []);
  const run = () => {
    stop(); sfx.tap();
    const b = new Board(); setBoard(b); setError(null); setStatus('run');
    live.current = startLive(code, b, {
      onUpdate: () => setTick((x) => x + 1),
      onError: (e) => { setError(e); setStatus('err'); sfx.bad(); },
      onEnd: () => setStatus('end')
    });
  };
  const halt = () => { stop(); setStatus('idle'); };
  const edit = (v) => { if (live.current) { stop(); setStatus('idle'); } setError(null); setCode(v); };
  return (
    <div class="pg">
      <CodeEditor value={code} onChange={edit} errorLine={error && error.line} />
      <div class="pg-run">
        {status === 'run'
          ? <button type="button" class="btn bad" onClick={halt}><Icon name="x" size={18} stroke={3} />Arrêter</button>
          : <button type="button" class="btn ok" onClick={run}><Icon name="play" size={18} />Lancer</button>}
        {children}
      </div>
      <ErrorBox error={error} />
      <VirtualBoard board={board} status={status} />
    </div>
  );
}
