import { useEffect, useRef, useState } from 'preact/hooks';
import { Btn, Icon, Sheet, confetti } from '../components/ui.jsx';
import { Penguin } from '../components/Penguin.jsx';
import { Avatar, TitlePill } from '../components/Avatar.jsx';
import { getSubject, getExam } from '../content/catalog.js';
import { useStore, setState, refresh } from '../store.js';
import { api } from '../api.js';
import { go, back } from '../router.js';
import { sfx } from '../sfx.js';
import { duelApi, openRoom, loadThemes, connectHub, duelsReady, STAKES } from '../duels.js';
import { DUELS_URL } from '../config.js';

const OFF0 = DUELS_URL.includes('REPLACE');
const ERR = {
  not_enough: 'Tu n\'as pas assez de gemmes pour cette mise.', bad_theme: 'Ce thème n\'a pas assez de questions.',
  too_many: 'Tu as déjà 10 défis en attente. Attends qu\'on te réponde !', bad_opponent: 'Choisis un adversaire.',
  not_pending: 'Ce duel n\'est plus en attente.', forbidden: 'Action impossible.', bad_ticket: 'Reconnecte-toi.', server: 'Le serveur des duels ne répond pas.'
};
const errMsg = (e) => ERR[e] || 'Pas de connexion internet.';
const other = (d, me) => (d.a.id === me ? d.b : d.a);
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'à l\'instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`; };
const left = (t) => { const m = Math.max(0, Math.round((t - Date.now()) / 60000)); return m < 60 ? `${m} min` : `${Math.round(m / 60)} h`; };

function Pot({ stake }) {
  return stake ? <span class="pot"><Icon name="gem" size={14} />{stake * 2} en jeu</span> : <span class="pot friendly">Amical</span>;
}

/* ---------------- liste des duels ---------------- */
export function Duels() {
  const s = useStore(); const p = s.player || {}; const me = p.id;
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [OFF, setOff] = useState(false);
  useEffect(() => { duelsReady().then((ok) => setOff(!ok)); }, []);
  useEffect(() => { connectHub(); if (!OFF0) duelsReady().then((ok) => ok && duelApi('list').then((r) => r.duels && setState({ duels: r.duels }))).catch(() => {}); }, []);
  const list = s.duels || [];
  const invites = list.filter((d) => d.status === 'pending' && d.b.id === me);
  const toPlay = list.filter((d) => d.status === 'active' && !d.progress[me].done);
  const waiting = list.filter((d) => (d.status === 'pending' && d.a.id === me) || (d.status === 'active' && d.progress[me].done));
  const done = list.filter((d) => !['pending', 'active'].includes(d.status)).slice(0, 20);
  const act = async (d, path, body) => {
    setBusy(d.id + path); setErr('');
    try {
      const r = await duelApi(path, { duel: d.id, ...body });
      if (r.error) setErr(errMsg(r.error)); else { refresh(); if (path === 'respond' && body.accept) { sfx.ok(); go('duel/' + d.id); } }
    } catch { setErr(errMsg()); }
    setBusy('');
  };
  const won = (p.duels && p.duels.won) || 0, played = (p.duels && p.duels.played) || 0;
  return (
    <div class="screen duels">
      <header class="page-head"><button type="button" class="icon-btn" onClick={() => back('')} aria-label="Retour"><Icon name="back" /></button><h1>Duels</h1><span class="stat-chip gem"><Icon name="gem" size={16} />{p.gems || 0}</span></header>
      <section class="duel-hero">
        <div class="duel-hero-vs"><Avatar av={p.avatar} size={64} /><span class="vs">VS</span><span class="duel-q">?</span></div>
        <div>
          <b>Défie tes potes</b>
          <p>8 questions sur un cours, 15 secondes chacune. Le plus rapide et le plus juste gagne la mise de l'autre.</p>
        </div>
        <Btn kind="primary" class="wide" disabled={OFF} onClick={() => go('duel-new')}><Icon name="swords" size={18} />Nouveau duel</Btn>
        {played > 0 && <small class="duel-stats">{won} victoire{won > 1 ? 's' : ''} sur {played} duel{played > 1 ? 's' : ''}</small>}
      </section>
      {OFF && <p class="note">Les duels arrivent très bientôt !</p>}
      {err && <p class="err">{err}</p>}

      {invites.length > 0 && <h3 class="sec-title">Invitations</h3>}
      {invites.map((d) => {
        const o = d.a, short = d.stake > (p.gems || 0);
        return (
          <div class="duel-card invite">
            <Avatar av={o.avatar} size={48} />
            <div class="dc-txt"><b>{o.name} te défie !</b><small>{d.theme}</small><small>Expire dans {left(d.deadline)}</small></div>
            <Pot stake={d.stake} />
            <div class="dc-actions">
              <Btn kind="ghost" class="sm" disabled={!!busy} onClick={() => act(d, 'respond', { accept: false })}>Refuser</Btn>
              <Btn kind="ok" class="sm" disabled={!!busy || short} onClick={() => act(d, 'respond', { accept: true })}>{short ? `Il te faut ${d.stake}` : d.stake ? `Accepter · ${d.stake}` : 'Accepter'}{d.stake > 0 && !short && <Icon name="gem" size={14} />}</Btn>
            </div>
          </div>
        );
      })}

      {toPlay.length > 0 && <h3 class="sec-title">À toi de jouer</h3>}
      {toPlay.map((d) => {
        const o = other(d, me), op = d.progress[o.id];
        return (
          <button type="button" class="duel-card play" onClick={() => go('duel/' + d.id)}>
            <Avatar av={o.avatar} size={48} />
            <div class="dc-txt"><b>Contre {o.name}</b><small>{d.theme}</small><small>{op.done ? `${o.name} a fini : ${op.score} pts` : op.i ? `${o.name} en est à ${op.i}/${d.n}` : `Il reste ${left(d.deadline)}`}</small></div>
            <Pot stake={d.stake} />
            <span class="dc-go"><Icon name="play" size={18} />Jouer</span>
          </button>
        );
      })}

      {waiting.length > 0 && <h3 class="sec-title">En attente</h3>}
      {waiting.map((d) => {
        const o = other(d, me);
        return (
          <div class="duel-card wait" onClick={() => d.status === 'active' && go('duel/' + d.id)}>
            <Avatar av={o.avatar} size={44} />
            <div class="dc-txt"><b>{d.status === 'pending' ? `${o.name} n'a pas encore répondu` : `${o.name} n'a pas fini`}</b><small>{d.theme}</small><small>{d.status === 'pending' ? `Envoyé ${ago(d.created)}` : `Ton score : ${d.progress[me].score} pts`}</small></div>
            <Pot stake={d.stake} />
            {d.status === 'pending' && <Btn kind="ghost-bad" class="sm" disabled={!!busy} onClick={(e) => { e.stopPropagation(); act(d, 'cancel'); }}>Annuler</Btn>}
          </div>
        );
      })}

      {done.length > 0 && <h3 class="sec-title">Terminés</h3>}
      {done.map((d) => {
        const o = other(d, me), r = d.result || {};
        const kind = d.status !== 'done' ? 'off' : r.winner === me ? 'win' : r.winner ? 'lose' : 'draw';
        const lab = { win: 'Victoire', lose: 'Défaite', draw: 'Égalité', off: { declined: 'Refusé', cancelled: 'Annulé', expired: 'Expiré' }[d.status] }[kind];
        return (
          <button type="button" class={'duel-card past ' + kind} onClick={() => d.status === 'done' && go('duel/' + d.id)}>
            <Avatar av={o.avatar} size={40} />
            <div class="dc-txt"><b>{lab} contre {o.name}</b><small>{d.theme}</small>{r.scores && <small>{r.scores[me]} – {r.scores[o.id]} pts</small>}</div>
            {kind === 'win' && d.stake > 0 && <span class="pot win"><Icon name="gem" size={14} />+{d.stake * 2}</span>}
            {kind === 'lose' && d.stake > 0 && <span class="pot lose"><Icon name="gem" size={14} />−{d.stake}</span>}
          </button>
        );
      })}
      {!list.length && !OFF && <div class="empty"><Penguin mood="wave" size={90} /><p>Aucun duel pour l'instant. Lance le premier défi !</p></div>}
    </div>
  );
}

/* ---------------- nouveau duel ---------------- */
export function NewDuel({ opponent: oid }) {
  const s = useStore(); const p = s.player || {};
  const [step, setStep] = useState(oid ? 1 : 0);
  const [q, setQ] = useState('');
  const [players, setPlayers] = useState(null);
  const [opp, setOpp] = useState(null);
  const [themes, setThemes] = useState(null);
  const [exam, setExam] = useState(s.lastExam || '');
  const [unit, setUnit] = useState(null);
  const [stake, setStake] = useState(10);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { loadThemes().then((t) => { setThemes(t); if (!t[exam]) setExam(Object.keys(t)[0] || ''); }); }, []);
  useEffect(() => {
    const t = setTimeout(() => api.duelPlayers(s.token, q).then((r) => {
      if (!Array.isArray(r)) return;
      setPlayers(r);
      if (oid && !opp) { const f = r.find((x) => x.id === oid); if (f) setOpp(f); }
    }).catch(() => setPlayers([])), q ? 250 : 0);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => { if (oid && !opp) api.player(s.token, oid).then((r) => r.player && setOpp(r.player)).catch(() => {}); }, [oid]);
  useEffect(() => { if (stake > (p.gems || 0)) setStake(0); }, []);

  const send = async () => {
    setBusy(true); setErr('');
    try {
      const r = await duelApi('create', { opponent: { id: opp.id, name: opp.name, avatar: opp.avatar, level: opp.level }, exam, unit, stake });
      if (r.error) setErr(errMsg(r.error));
      else { sfx.ok(); refresh(); go('duel/' + r.duel.id, true); }
    } catch { setErr(errMsg()); }
    setBusy(false);
  };
  const th = themes && themes[exam];
  return (
    <div class="screen duels">
      <header class="page-head"><button type="button" class="icon-btn" onClick={() => (step ? setStep(step - 1) : back('duels'))} aria-label="Retour"><Icon name="back" /></button><h1>Nouveau duel</h1><span class="icon-btn ghost" /></header>
      <div class="steps-dots">{[0, 1, 2].map((i) => <i class={i <= step ? 'on' : ''} />)}</div>
      {step === 0 && (
        <>
          <h2 class="nd-h">Qui veux-tu défier ?</h2>
          <input class="field" placeholder="Chercher un prénom…" value={q} onInput={(e) => setQ(e.currentTarget.value)} aria-label="Chercher un joueur" />
          {!players && <p class="muted center">Chargement…</p>}
          {players && !players.length && <p class="muted center">Personne trouvé.</p>}
          <div class="pl-list">
            {(players || []).map((o) => (
              <button type="button" class={'pl-row' + (opp && opp.id === o.id ? ' on' : '')} onClick={() => { sfx.tap(); setOpp(o); setStep(1); }}>
                <span class="pl-av"><Avatar av={o.avatar} size={44} />{o.online && <i class="online-dot" />}</span>
                <span class="pl-txt"><b>{o.name}</b><small>Niveau {o.level}{o.duels && o.duels.played ? ` · ${o.duels.won}/${o.duels.played} duels gagnés` : ''}</small></span>
                {o.online ? <span class="pl-on">En ligne</span> : <Icon name="play" size={16} />}
              </button>
            ))}
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <h2 class="nd-h">Sur quel cours ?</h2>
          {!themes && <p class="muted center">Chargement…</p>}
          <div class="nd-exams">
            {themes && Object.entries(themes).map(([id, t]) => {
              const e = getExam(id), sub = e && getSubject(e.subject);
              return <button type="button" class={'chip-tab' + (exam === id ? ' on' : '')} style={sub ? { '--c': sub.color } : {}} onClick={() => { setExam(id); setUnit(null); }}>{sub ? `${sub.name} · ${e.short}` : t.title}</button>;
            })}
          </div>
          {th && (
            <div class="nd-units">
              <button type="button" class={'nd-unit' + (!unit ? ' on' : '')} onClick={() => setUnit(null)}><b>Tout le devoir</b><small>{th.n} questions possibles</small></button>
              {th.units.map((u) => <button type="button" class={'nd-unit' + (unit === u.id ? ' on' : '')} onClick={() => setUnit(u.id)}><b>{u.title}</b><small>{u.n} questions possibles</small></button>)}
            </div>
          )}
          <Btn kind="primary" class="wide" disabled={!th} onClick={() => setStep(2)}>Continuer</Btn>
        </>
      )}
      {step === 2 && opp && th && (
        <>
          <h2 class="nd-h">Combien tu mises ?</h2>
          <p class="muted center small">{opp.name} devra miser pareil pour accepter. Le gagnant remporte tout.</p>
          <div class="stakes">
            {STAKES.map((v) => (
              <button type="button" class={'stake' + (stake === v ? ' on' : '')} disabled={v > (p.gems || 0)} onClick={() => { sfx.tap(); setStake(v); }}>
                {v ? <><Icon name="gem" size={18} /><b>{v}</b></> : <b>Amical</b>}
              </button>
            ))}
          </div>
          <div class="nd-sum">
            <div class="nd-vs"><span><Avatar av={p.avatar} size={64} /><b>{p.name}</b></span><span class="vs">VS</span><span><Avatar av={opp.avatar} size={64} /><b>{opp.name}</b></span></div>
            <p><Icon name="book" size={16} />{unit ? `${th.title} · ${th.units.find((u) => u.id === unit).title}` : `${th.title} (tout le devoir)`}</p>
            <p><Icon name="target" size={16} />8 questions · 15 s chacune</p>
            <p><Icon name="gem" size={16} />{stake ? `${stake * 2} gemmes pour le gagnant` : 'Duel amical, sans mise'}</p>
          </div>
          {err && <p class="err">{err}</p>}
          <Btn kind="primary" class="wide" disabled={busy} onClick={send}><Icon name="swords" size={18} />{busy ? 'Envoi…' : 'Envoyer le défi'}</Btn>
        </>
      )}
      {step === 2 && !opp && <Btn onClick={() => setStep(0)}>Choisir un adversaire</Btn>}
    </div>
  );
}

/* ---------------- partie ---------------- */
export function DuelPlay({ id }) {
  const s = useStore(); const me = s.player && s.player.id;
  const [d, setD] = useState(null);
  const [q, setQ] = useState(null);
  const [res, setRes] = useState(null);
  const [pick, setPick] = useState(null);
  const [opp, setOpp] = useState(null);
  const [online, setOnline] = useState([]);
  const [count, setCount] = useState(0);
  const [conn, setConn] = useState('…');
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const room = useRef(null);
  const qRef = useRef(null);

  useEffect(() => {
    let alive = true;
    openRoom(id, (m) => {
      if (!alive) return;
      if (m.t === 'open') setConn('ok');
      if (m.t === 'closed') setConn('lost');
      if (m.t === 'state' || m.t === 'end') {
        setD(m.duel); setOnline(m.duel.online || []);
        if (m.t === 'end') { setTimeout(() => { qRef.current = null; setQ(null); }, 1400); refresh(); const w = m.duel.result && m.duel.result.winner; if (w === me) { sfx.done(); confetti(); } else if (w) sfx.bad(); }
        if (m.t === 'state' && m.duel.status === 'active' && qRef.current && !m.duel.progress[me].done) room.current && room.current.send({ t: 'ready' });
      }
      if (m.t === 'presence') setOnline(m.online);
      if (m.t === 'q') { const qq = { ...m, until: Date.now() + m.left }; qRef.current = qq; setQ(qq); setRes(null); setPick(null); }
      if (m.t === 'res') {
        setRes(m); (m.ok ? sfx.ok : sfx.bad)();
        setD((x) => x && { ...x, progress: { ...x.progress, [me]: { ...x.progress[me], i: m.i + 1, score: m.score, done: m.done } } });
        setTimeout(() => { if (!m.done) room.current && room.current.send({ t: 'ready' }); else { qRef.current = null; setQ(null); } }, 1300);
      }
      if (m.t === 'opp') { setOpp(m); setD((x) => x && { ...x, progress: { ...x.progress, [m.id]: { i: m.i, score: m.score, right: m.right, done: m.done } } }); }
    }).then((r) => { room.current = r; if (!alive) r.close(); }).catch(() => setConn('lost'));
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => { alive = false; clearInterval(t); room.current && room.current.close(); };
  }, [id]);

  // fin du temps : réponse vide
  useEffect(() => {
    if (q && !res && pick === null && now >= q.until) { setPick(-1); room.current && room.current.send({ t: 'ans', i: q.i, c: -1 }); }
  }, [now]);

  useEffect(() => {
    if (count <= 0) return;
    const t = setTimeout(() => { if (count === 1) { qRef.current = {}; room.current && room.current.send({ t: 'ready' }); } else sfx.tap(); setCount(count - 1); }, 750);
    return () => clearTimeout(t);
  }, [count]);

  const answer = (c) => { if (pick !== null || res) return; sfx.tap(); setPick(c); room.current && room.current.send({ t: 'ans', i: q.i, c }); };
  const respond = async (accept) => {
    setBusy(true); setErr('');
    try { const r = await duelApi('respond', { duel: id, accept }); if (r.error) setErr(errMsg(r.error)); else if (!accept) back('duels'); refresh(); } catch { setErr(errMsg()); }
    setBusy(false);
  };
  const revanche = () => {
    const o = other(d, me);
    go(`duel-new/${o.id}`);
  };

  if (!d) return <div class="screen center-col"><Penguin mood="think" size={90} /><p>{conn === 'lost' ? 'Connexion au serveur des duels impossible.' : 'Connexion au duel…'}</p><Btn kind="ghost" onClick={() => back('duels')}>Retour</Btn></div>;
  const o = other(d, me), mine = d.progress[me], theirs = d.progress[o.id];
  const oOnline = online.includes(o.id);
  const head = (
    <header class="dp-head">
      <button type="button" class="icon-btn" onClick={() => back('duels')} aria-label="Quitter"><Icon name="x" /></button>
      <div class="dp-score me"><Avatar av={s.player.avatar} size={36} /><b>{mine.score}</b></div>
      <span class="dp-vs">{d.stake ? <><Icon name="gem" size={14} />{d.stake * 2}</> : 'VS'}</span>
      <div class={'dp-score them' + (opp && opp.last !== undefined ? (opp.last ? ' hit' : ' miss') : '')} key={theirs.i}><b>{theirs.score}</b><span class="pl-av"><Avatar av={o.avatar} size={36} />{oOnline && <i class="online-dot" />}</span></div>
    </header>
  );
  const bars = (
    <div class="dp-bars">
      <div class="dp-bar me"><i style={{ width: (mine.i / d.n) * 100 + '%' }} /></div>
      <div class="dp-bar them"><i style={{ width: (theirs.i / d.n) * 100 + '%' }} /></div>
    </div>
  );

  // invitation
  if (d.status === 'pending') {
    const iAmB = d.b.id === me, short = d.stake > ((s.player && s.player.gems) || 0);
    return (
      <div class="screen duels center-col">
        <div class="nd-vs big"><span><Avatar av={d.a.avatar} size={84} /><b>{d.a.name}</b></span><span class="vs">VS</span><span><Avatar av={d.b.avatar} size={84} /><b>{d.b.name}</b></span></div>
        <h2>{iAmB ? `${d.a.name} te défie !` : `En attente de ${d.b.name}…`}</h2>
        <p class="muted">{d.theme}</p>
        <Pot stake={d.stake} />
        {err && <p class="err">{err}</p>}
        {iAmB ? (
          <>
            <Btn kind="ok" class="wide" disabled={busy || short} onClick={() => respond(true)}>{short ? `Il te faut ${d.stake} gemmes` : d.stake ? `Accepter et miser ${d.stake} gemmes` : 'Accepter le défi'}</Btn>
            <Btn kind="ghost" class="wide" disabled={busy} onClick={() => respond(false)}>Refuser</Btn>
          </>
        ) : <p class="muted small">{oOnline ? `${d.b.name} est en ligne !` : `On lui a envoyé une notification. L'invitation expire dans ${left(d.deadline)}.`}</p>}
        <Btn kind="ghost" class="wide" onClick={() => back('duels')}>Retour</Btn>
      </div>
    );
  }

  // fin
  if (d.status !== 'active' && !(d.status === 'done' && q)) {
    const r = d.result || {};
    if (d.status !== 'done') return <div class="screen duels center-col"><Penguin mood="sad" size={90} /><h2>{{ declined: 'Duel refusé', cancelled: 'Duel annulé', expired: 'Invitation expirée' }[d.status]}</h2>{d.stake > 0 && <p class="muted">Les gemmes misées ont été rendues.</p>}<Btn onClick={() => back('duels')}>Retour</Btn></div>;
    const win = r.winner === me, draw = !r.winner;
    return (
      <div class={'screen duels center-col dp-end ' + (win ? 'win' : draw ? 'draw' : 'lose')}>
        <Penguin mood={win ? 'happy' : draw ? 'idle' : 'sad'} size={110} class={win ? 'jump' : ''} />
        <h1>{win ? 'Victoire !' : draw ? 'Égalité !' : 'Défaite…'}</h1>
        {r.reason === 'timeout' && <p class="muted small">{win ? `${o.name} n'a pas fini à temps.` : 'Le temps pour jouer est écoulé.'}</p>}
        <div class="nd-vs big">
          <span class={r.winner === me ? 'crown' : ''}><Avatar av={s.player.avatar} size={76} /><b>{r.scores[me]} pts</b><small>{r.right[me]}/{d.n} justes</small></span>
          <span class="vs">VS</span>
          <span class={r.winner === o.id ? 'crown' : ''}><Avatar av={o.avatar} size={76} /><b>{r.scores[o.id]} pts</b><small>{r.right[o.id]}/{d.n} justes</small></span>
        </div>
        {d.stake > 0 && <p class={'gem-earned ' + (win ? '' : 'off')}><Icon name="gem" size={20} />{win ? `+${d.stake * 2} gemmes` : draw ? `${d.stake} gemmes rendues` : `−${d.stake} gemmes`}</p>}
        <Btn kind="primary" class="wide" onClick={revanche}><Icon name="swords" size={18} />{win ? 'Rejouer' : 'Revanche !'}</Btn>
        <Btn kind="ghost" class="wide" onClick={() => back('duels')}>Mes duels</Btn>
      </div>
    );
  }

  // j'ai fini, j'attends l'autre
  if (mine.done && !q) {
    return (
      <div class="screen duels dp">
        {head}{bars}
        <div class="center-col dp-wait">
          <Penguin mood="think" size={100} />
          <h2>Tu as fini avec {mine.score} points !</h2>
          <p class="muted">{theirs.i ? `${o.name} en est à la question ${Math.min(theirs.i + 1, d.n)}/${d.n}…` : oOnline ? `${o.name} va commencer…` : `${o.name} n'a pas encore joué. Tu recevras le résultat dès qu'il aura fini (il a jusqu'à ${new Date(d.deadline).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}).`}</p>
          <Btn kind="ghost" class="wide" onClick={() => back('duels')}>Revenir plus tard</Btn>
        </div>
      </div>
    );
  }

  // avant de commencer
  if (!q) {
    return (
      <div class="screen duels center-col dp-start">
        <div class="nd-vs big"><span><Avatar av={s.player.avatar} size={84} /><b>{s.player.name}</b><TitlePill av={s.player.avatar} /></span><span class="vs">VS</span><span><span class="pl-av"><Avatar av={o.avatar} size={84} />{oOnline && <i class="online-dot" />}</span><b>{o.name}</b><TitlePill av={o.avatar} /></span></div>
        <p class="muted">{d.theme}</p>
        <Pot stake={d.stake} />
        <p class="small muted">{oOnline ? `${o.name} est là : c'est un duel en direct !` : theirs.done ? `${o.name} a déjà fini avec ${theirs.score} points. À toi de faire mieux !` : `${o.name} n'est pas connecté : vous jouez chacun quand vous voulez.`}</p>
        {count > 0 ? <div class="countdown" key={count}>{count}</div> : (
          <>
            <ul class="dp-rules"><li>8 questions, 15 secondes chacune</li><li>Bonne réponse : 100 points + jusqu'à 50 points de rapidité</li><li>Une fois lancé, ne quitte pas : le temps continue !</li></ul>
            <Btn kind="primary" class="wide" disabled={conn !== 'ok'} onClick={() => { sfx.tap(); setCount(3); }}>{conn === 'ok' ? 'C\'est parti !' : 'Connexion…'}</Btn>
          </>
        )}
      </div>
    );
  }

  // question
  const remain = Math.max(0, q.until - now);
  return (
    <div class="screen duels dp">
      {head}{bars}
      <div class="dp-timer"><i style={{ width: (remain / q.limit) * 100 + '%' }} class={remain < 4000 ? 'low' : ''} /></div>
      <p class="dp-n">Question {q.i + 1}/{q.n} · {Math.ceil(remain / 1000)} s</p>
      <h2 class="dp-q">{q.q}</h2>
      <div class="opts">
        {q.o.map((o2, i) => {
          let cls = pick === i ? ' sel' : '';
          if (res) cls = i === res.right ? ' good' : pick === i ? ' badc' : ' dim';
          return <button type="button" class={'opt-btn' + cls} disabled={pick !== null} onClick={() => answer(i)}><span class="opt-key">{String.fromCharCode(65 + i)}</span>{o2}</button>;
        })}
      </div>
      {res && <p class={'dp-fb ' + (res.ok ? 'ok' : 'bad')}>{res.ok ? `+${res.pts} points` : pick === -1 ? 'Temps écoulé !' : 'Raté !'}{res.e && <small>{res.e}</small>}</p>}
      {conn === 'lost' && <p class="note">Connexion perdue, on se reconnecte…</p>}
    </div>
  );
}

/* bandeau d'invitation en direct (affiché partout) */
export function DuelToast() {
  const s = useStore();
  const t = s.duelToast;
  const [hide, setHide] = useState(null);
  useEffect(() => { if (t) { const k = setTimeout(() => setHide(t.at), 9000); return () => clearTimeout(k); } }, [t && t.at]);
  if (!t || hide === t.at || Date.now() - t.at > 60000) return null;
  const d = t.duel;
  const close = () => { setHide(t.at); setState({ duelToast: null }); };
  return (
    <button type="button" class="duel-toast" onClick={() => { close(); go(t.kind === 'invite' ? 'duels' : 'duel/' + d.id); }}>
      <Avatar av={(t.kind === 'invite' ? d.a : d.b).avatar} size={40} />
      <span><b>{t.kind === 'invite' ? `${d.a.name} te défie !` : `${d.b.name} a accepté ton duel !`}</b><small>{d.theme}{d.stake ? ` · ${d.stake * 2} gemmes en jeu` : ''}</small></span>
      <Icon name="swords" />
    </button>
  );
}
