import { useState } from 'preact/hooks';
import { Btn, Icon, Sheet, confetti } from './ui.jsx';
import { useStore, setState } from '../store.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { sfx } from '../sfx.js';

const REWARD = {
  gems: (n) => ({ icon: 'gem', cls: 'gem', big: `+${n}`, txt: `${n} gemmes` }),
  joker: () => ({ icon: 'half', cls: 'joker', big: '+1', txt: 'un Joker 50/50' }),
  ia: (n) => ({ icon: 'sparkle', cls: 'ia', big: `+${n}`, txt: `${n} questions à Pingo IA` })
};

/* coffre quotidien : une récompense gratuite par jour */
function Chest() {
  const s = useStore(); const p = s.player || {};
  const [open, setOpen] = useState(false);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const can = p.chest !== false;
  const go2 = async () => {
    setBusy(true); setErr('');
    try {
      const r = await api.chest(s.token);
      if (r.ok) { setRes(REWARD[r.kind](r.amount)); setState({ player: r.player }); sfx.done(); confetti(); }
      else if (r.error === 'already') { setErr('Tu as déjà ouvert le coffre aujourd\'hui. Reviens demain !'); setState((st) => ({ player: { ...st.player, chest: false } })); }
      else setErr('Impossible d\'ouvrir le coffre.');
    } catch { setErr('Pas de connexion internet.'); }
    setBusy(false);
  };
  return (
    <>
      <button type="button" class={'quick chest' + (can ? ' ready' : '')} onClick={() => { sfx.tap(); setRes(null); setErr(''); setOpen(true); }}>
        <span class="q-ic"><Icon name="chest" size={26} /></span>
        <b>Coffre</b><small>{can ? 'À ouvrir !' : 'Demain'}</small>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)}>
        {res ? (
          <>
            <span class={'chest-prize ' + res.cls}><Icon name={res.icon} size={46} /><b>{res.big}</b></span>
            <h2>Tu gagnes {res.txt} !</h2>
            <p class="muted">Reviens demain pour un nouveau coffre. Avec une série de 7 jours, il donne plus de gemmes.</p>
            <Btn kind="ok" class="wide" onClick={() => setOpen(false)}>Super !</Btn>
          </>
        ) : (
          <>
            <span class={'chest-big' + (busy ? ' shake' : '')}><Icon name="chest" size={70} stroke={1.6} /></span>
            <h2>Le coffre du jour</h2>
            <p class="muted">{can ? 'Un coffre gratuit chaque jour : des gemmes, un joker ou des questions à Pingo IA.' : 'Tu as déjà ouvert le coffre aujourd\'hui. Reviens demain !'}</p>
            {err && <p class="err">{err}</p>}
            {can && <Btn kind="gold" class="wide" disabled={busy} onClick={go2}>{busy ? 'Ouverture…' : 'Ouvrir le coffre'}</Btn>}
            <Btn kind="ghost" class="wide" onClick={() => setOpen(false)}>Fermer</Btn>
          </>
        )}
      </Sheet>
    </>
  );
}

export function QuickRow() {
  const s = useStore(); const p = s.player || {};
  const boost = p.boost && new Date(p.boost) > new Date();
  return (
    <div class="quick-row">
      <Chest />
      <button type="button" class="quick ia" onClick={() => go('ia')}>
        <span class="q-ic"><Icon name="sparkle" size={24} /></span>
        <b>Pingo IA</b><small>{p.ai ?? 0} question{(p.ai ?? 0) > 1 ? 's' : ''}</small>
      </button>
      <button type="button" class="quick duel" onClick={() => go('duels')}>
        <span class="q-ic"><Icon name="swords" size={24} /></span>
        <b>Duels</b><small>{s.duelInvites ? `${s.duelInvites} défi${s.duelInvites > 1 ? 's' : ''} !` : 'Défie un pote'}</small>
        {s.duelInvites > 0 && <span class="q-dot">{s.duelInvites}</span>}
      </button>
      {boost && <p class="boost-on"><Icon name="rocket" size={16} />Boost XP ×2 actif jusqu'à {new Date(p.boost).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>}
    </div>
  );
}
