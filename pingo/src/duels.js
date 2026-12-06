// Client des duels : ticket signé (Supabase) + serveur temps réel (Cloudflare).
import { DUELS_URL } from './config.js';
import { api } from './api.js';
import { getState, setState } from './store.js';
import { sfx } from './sfx.js';

const WS = DUELS_URL.replace(/^http/, 'ws');
let ticketP = null;

export async function ticket(force) {
  const t = getState().duelTicket;
  if (!force && t && t.exp - Date.now() > 3600e3) return t.ticket;
  if (!ticketP) {
    ticketP = api.duelTicket(getState().token).then((r) => {
      if (!r.ticket) throw new Error(r.error || 'ticket');
      setState({ duelTicket: { ticket: r.ticket, exp: Date.now() + 11 * 3600e3 } });
      return r.ticket;
    }).finally(() => { ticketP = null; });
  }
  return ticketP;
}

export async function duelApi(path, body = {}) {
  const send = async (t) => {
    const r = await fetch(`${DUELS_URL}/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, ticket: t }) });
    return r.json();
  };
  let out = await send(await ticket());
  if (out.error === 'bad_ticket') out = await send(await ticket(true));
  if (out.duel) upsert(out.duel);
  return out;
}

export function pendingFor(list, me) {
  return (list || []).filter((d) => d.status === 'pending' && d.b.id === me).length;
}

function upsert(d) {
  setState((s) => {
    const list = [d, ...(s.duels || []).filter((x) => x.id !== d.id)].sort((x, y) => (y.accepted || y.created) - (x.accepted || x.created));
    return { duels: list, duelInvites: pendingFor(list, s.player && s.player.id) };
  });
}

/* le serveur est-il configuré (secret partagé avec Supabase) ? */
let readyP = null;
export function duelsReady() {
  if (DUELS_URL.includes('REPLACE')) return Promise.resolve(false);
  if (!readyP) readyP = fetch(`${DUELS_URL}/health`).then((r) => r.json()).then((j) => !!j.ready).catch(() => { readyP = null; return false; });
  return readyP;
}

/* websocket « hub » : invitations et mises à jour en direct, reconnexion automatique */
let hub = null, retry = 0, beat = null, stopped = false;
export function connectHub() {
  stopped = false;
  if (hub || !getState().token || DUELS_URL.includes('REPLACE')) return;
  duelsReady().then((ok) => (ok ? ticket() : Promise.reject(new Error('off')))).then((t) => {
    if (hub || stopped) return;
    const w = new WebSocket(`${WS}/hub?ticket=${encodeURIComponent(t)}`);
    hub = w;
    w.onopen = () => { retry = 0; clearInterval(beat); beat = setInterval(() => { try { w.send('{"t":"ping"}'); } catch { /* */ } }, 30000); };
    w.onmessage = (e) => {
      const m = JSON.parse(e.data);
      const me = getState().player && getState().player.id;
      if (m.t === 'list') setState({ duels: m.duels, duelInvites: pendingFor(m.duels, me) });
      if (m.t === 'duel') {
        const old = (getState().duels || []).find((x) => x.id === m.duel.id);
        upsert(m.duel);
        const d = m.duel;
        if (!old && d.status === 'pending' && d.b.id === me) { setState({ duelToast: { kind: 'invite', duel: d, at: Date.now() } }); sfx.combo && sfx.combo(); }
        if (old && old.status === 'pending' && d.status === 'active' && d.a.id === me) setState({ duelToast: { kind: 'accepted', duel: d, at: Date.now() } });
      }
    };
    w.onclose = () => {
      hub = null; clearInterval(beat);
      if (stopped || !getState().token) return;
      retry = Math.min(retry + 1, 6);
      setTimeout(connectHub, 1000 * 2 ** retry);
    };
  }).catch(() => { setTimeout(connectHub, 15000); });
}
export function disconnectHub() { stopped = true; if (hub) hub.close(); hub = null; }

/* websocket d'un duel */
export async function openRoom(id, onMsg) {
  let w = null, closed = false, tries = 0, beatR = null;
  const connect = async () => {
    const t = await ticket();
    w = new WebSocket(`${WS}/duel/${id}?ticket=${encodeURIComponent(t)}`);
    w.onopen = () => { tries = 0; onMsg({ t: 'open' }); beatR = setInterval(() => { try { w.send('{"t":"ping"}'); } catch { /* */ } }, 25000); };
    w.onmessage = (e) => { const m = JSON.parse(e.data); if (m.t !== 'pong') onMsg(m); };
    w.onclose = () => {
      clearInterval(beatR);
      if (closed) return;
      onMsg({ t: 'closed' });
      tries++; setTimeout(() => !closed && connect().catch(() => {}), Math.min(8000, 500 * 2 ** tries));
    };
  };
  await connect();
  return {
    send: (m) => { if (w && w.readyState === 1) { w.send(JSON.stringify(m)); return true; } return false; },
    close: () => { closed = true; clearInterval(beatR); if (w) w.close(); }
  };
}

let themesP = null;
export function loadThemes() {
  if (!themesP) themesP = fetch('/data/duel-themes.json').then((r) => r.json()).catch(() => { themesP = null; return {}; });
  return themesP;
}

export const STAKES = [0, 10, 25, 50, 100];
