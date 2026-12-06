import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '../components/ui.jsx';
import { Penguin } from '../components/Penguin.jsx';
import { MECA_META } from '../three/mecaMeta.js';
import { useStore, markSeen } from '../store.js';
import { sfx } from '../sfx.js';

const MODES = [
  ['free', 'Pièces'], ['eclate', 'Éclaté'], ['demontage', 'Démontage'], ['montage', 'Montage'], ['use', 'Fonctionnement']
];
const VIEWS = [['iso', '3D'], ['face', 'Face'], ['dessus', 'Dessus'], ['gauche', 'Gauche']];

export function Meca3D({ model = 'mini-etau', onClose, lockModel = false, start }) {
  const box = useRef(null), api = useRef(null);
  const [cur, setCur] = useState(MECA_META.some((m) => m.id === model) ? model : 'mini-etau');
  const [st, setSt] = useState({ mode: 'free' });
  const [sel, setSel] = useState(null);
  const [view, setView] = useState('iso');
  const [labels, setLabels] = useState(true);
  const [nomen, setNomen] = useState(false);
  const [state, setState] = useState('loading');
  const s = useStore();
  const meta = MECA_META.find((m) => m.id === cur);

  useEffect(() => {
    let v, dead = false;
    import('../three/meca.js').then((m) => {
      if (dead) return;
      try {
        v = m.createMeca(box.current, { onSelect: setSel, onTick: setSt });
        api.current = v; v.setModel(cur); setState('ok');
        if (start) setTimeout(() => go(start), 300);
      } catch (e) { console.warn(e); setState('error'); }
    }).catch(() => setState('error'));
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => { dead = true; removeEventListener('keydown', onKey); document.body.classList.remove('no-scroll'); v && v.destroy(); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); };
  }, []);

  const A = () => api.current;
  const pick = (id) => { sfx.tap(); setCur(id); setSel(null); setView('iso'); A() && A().setModel(id); };
  function go(m) {
    sfx.tap(); const a = A(); if (!a) return;
    if (m === 'eclate') { a.setExplode(!(st.mode === 'free' && st.explode)); return; }
    a.setMode(m);
    if (m !== 'free') setTimeout(() => a.play(), 250);
  }
  const fullscreen = () => { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  const playing = st.playing;
  const seqMode = st.mode === 'demontage' || st.mode === 'montage' || st.mode === 'use';
  const hasSeq = meta.seq;
  const supportName = meta.support ? meta.nomen.find((r) => r[0] === meta.support) : null;

  return (
    <div class="viewer meca" role="dialog" aria-label={'Modèle 3D : ' + meta.full}>
      <div class="v-stage" ref={box} />
      <div class="v-top">
        <button type="button" class="v-round" onClick={onClose} aria-label="Fermer"><Icon name="x" /></button>
        <div class="v-title"><b>{meta.full}</b><small>{meta.fg}</small></div>
        {document.documentElement.requestFullscreen ? <button type="button" class="v-round" onClick={fullscreen} aria-label="Plein écran"><Icon name="expand" /></button> : <span class="v-round ghost" />}
      </div>
      <div class="m-side">
        {VIEWS.map(([k, l]) => <button type="button" class={'m-chip' + (view === k ? ' on' : '')} onClick={() => { sfx.tap(); setView(k); A() && A().setView(k); }}>{l}</button>)}
        <button type="button" class={'m-chip' + (labels ? ' on' : '')} onClick={() => { sfx.tap(); setLabels(!labels); A() && A().setLabels(!labels); }} aria-label="Afficher les repères">①②</button>
        {meta.cut && <button type="button" class={'m-chip cut' + (st.cut ? ' on' : '')} onClick={() => { sfx.tap(); A() && A().setCut(!st.cut); }}><Icon name="cut" size={16} />Coupe</button>}
      </div>
      {state === 'loading' && <div class="v-center"><Penguin mood="think" size={90} /><p>Montage de l'atelier 3D…</p></div>}
      {state === 'error' && <div class="v-center"><Penguin mood="sad" size={90} /><p>La 3D ne marche pas sur cet appareil. Les animations des leçons marchent quand même.</p></div>}
      <div class="v-bottom">
        {seqMode ? (
          <div class="v-info m-step pop" key={st.mode}>
            <div class="m-step-h">
              <span class="m-badge">{st.mode === 'use' ? 'Fonctionnement' : st.mode === 'demontage' ? 'Démontage' : 'Montage'} · {Math.min((st.i || 0) + 1, st.n || 1)}/{st.n}</span>
              {st.tool && <span class="m-tool">🔧 {st.tool}</span>}
            </div>
            <p class="m-step-t">{st.label}</p>
            {st.mode === 'use' && st.info && <p class="m-step-i">{st.info}</p>}
            {st.done && supportName && <p class="m-step-i">Il reste le support : <b>{supportName[2]} ({supportName[0]})</b>. {st.mode === 'montage' ? 'Le montage se fait dans l\'ordre inverse du démontage.' : ''}</p>}
            {st.mode === 'use' && <div class="m-prog"><i style={{ width: `${Math.min(100, (st.t / st.dur) * 100)}%` }} /></div>}
            <div class="m-ctl">
              <button type="button" class="m-btn" onClick={() => { sfx.tap(); A() && A().step(-1); }} aria-label="Étape précédente"><Icon name="back" /></button>
              <button type="button" class="m-btn main" onClick={() => { sfx.tap(); A() && (playing ? A().pause() : A().play()); }} aria-label={playing ? 'Pause' : 'Lecture'}>{playing ? <b>❚❚</b> : <Icon name="play" />}</button>
              <button type="button" class="m-btn flip" onClick={() => { sfx.tap(); A() && A().step(1); }} aria-label="Étape suivante"><Icon name="back" /></button>
            </div>
          </div>
        ) : sel ? (
          <div class="v-info pop" key={sel.rep}>
            <div class="v-info-h"><span class="m-repb" style={{ '--c': sel.color }}>{sel.rep}</span><b>{sel.name}</b><button type="button" class="v-x" onClick={() => A() && A().select(null)} aria-label="Fermer l'info"><Icon name="x" size={18} /></button></div>
            {!meta.noNomen && <small class="m-mat">Nombre : {sel.nb} · Matière : {sel.mat}</small>}
            <p>{sel.role}</p>
          </div>
        ) : (
          <p class="v-hint">{meta.desc} <b>Touche une pièce ou un repère.</b></p>
        )}
        <div class="m-modes">
          {MODES.filter(([k]) => (k !== 'demontage' && k !== 'montage') || hasSeq).map(([k, l]) => {
            const on = k === 'eclate' ? st.mode === 'free' && st.explode : k === 'free' ? st.mode === 'free' && !st.explode : st.mode === k;
            return <button type="button" class={'m-mode' + (on ? ' on' : '')} onClick={() => (k === 'free' ? (A() && (A().setMode('free'), A().setExplode(false))) : go(k))}>{l}</button>;
          })}
          {!meta.noNomen && <button type="button" class="m-mode nomen" onClick={() => { sfx.tap(); setNomen(true); }}>Nomenclature</button>}
        </div>
        {!lockModel && (
          <div class="v-models">
            {MECA_META.map((m) => <button type="button" class={'v-model' + (m.id === cur ? ' on' : '')} onClick={() => pick(m.id)}>{m.name}</button>)}
          </div>
        )}
      </div>
      {nomen && (
        <div class="m-sheet" onClick={() => setNomen(false)}>
          <div class="m-sheet-in pop" onClick={(e) => e.stopPropagation()}>
            <div class="m-sheet-h"><b>Nomenclature · {meta.name}</b><button type="button" class="v-x" onClick={() => setNomen(false)} aria-label="Fermer"><Icon name="x" size={18} /></button></div>
            <table class="m-nomen">
              <tbody>
                {meta.nomen.slice().reverse().map((r) => (
                  <tr class={sel && sel.rep === r[0] ? 'on' : ''} onClick={() => { sfx.tap(); A() && A().select(r[0]); setNomen(false); }}>
                    <td><span class="m-repb" style={{ '--c': r[4] }}>{r[0]}</span></td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><th>Rep</th><th>Nb</th><th>Désignation</th><th>Matière</th></tr></tfoot>
            </table>
            <div class="m-cart"><span>Échelle {meta.echelle}</span><b>{meta.name.toUpperCase()}</b><span>A4</span></div>
            <p class="m-note">La nomenclature se lit <b>de bas en haut</b> : le repère 1 est juste au-dessus du cartouche.</p>
          </div>
        </div>
      )}
      {!s.seen['tour-meca'] && state === 'ok' && (
        <div class="v-tip pop" onClick={() => markSeen('tour-meca')}>
          <Penguin mood="wave" size={60} />
          <p><b>Glisse</b> pour tourner, <b>pince</b> pour zoomer. Essaie <b>Démontage</b>, <b>Montage</b> et <b>Fonctionnement</b> !</p>
          <button type="button" class="btn primary sm">OK</button>
        </div>
      )}
    </div>
  );
}
