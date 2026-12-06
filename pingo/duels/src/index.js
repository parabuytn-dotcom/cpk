// Serveur des duels Pingo — Cloudflare Workers + Durable Objects.
//  - DuelRoom (un par duel) : questions, chrono côté serveur, scores, websockets des deux joueurs.
//  - PlayerHub (un par joueur) : la liste de ses duels et sa websocket « invitations en direct ».
// Les comptes et les gemmes restent sur Supabase : le joueur prouve son identité avec un ticket signé
// (HMAC, vérifié ici sans appel réseau) et les mises / gains passent par des fonctions Supabase protégées par DUEL_SECRET.
// Supabase ne garde que l'empreinte SHA-256 de DUEL_SECRET ; la clé des tickets est lue une fois auprès de Supabase
// (fonction pingo_duel_key, qui exige DUEL_SECRET) puis gardée en mémoire. En local : DEV_TICKET_KEY dans .dev.vars.
import { DurableObject } from 'cloudflare:workers';
import QUESTIONS from './data/questions.json';
import THEMES from './data/themes.json';

const N = 8;                       // questions par duel
const Q_TIME = 15000;              // temps par question (ms)
const GRACE = 2500;                // tolérance réseau
const STAKES = [0, 10, 25, 50, 100];
const PENDING_TTL = 24 * 3600e3;   // une invitation expire au bout de 24 h
const PLAY_TTL = 24 * 3600e3;      // après acceptation, 24 h pour jouer

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

/* ---------- ticket signé par Supabase ---------- */
const enc = new TextEncoder();
let keyCache = null;   // { raw, key, at }
async function ticketKey(env) {
  if (keyCache && Date.now() - keyCache.at < 3600e3) return keyCache.key;
  let raw = env.DEV_TICKET_KEY;
  if (!raw) { const r = await sbRpc(env, 'pingo_duel_key', {}).catch(() => null); raw = r && r.key; }
  if (!raw) return keyCache ? keyCache.key : null;
  if (!keyCache || keyCache.raw !== raw) keyCache = { raw, key: await crypto.subtle.importKey('raw', enc.encode(raw), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']) };
  keyCache.at = Date.now();
  return keyCache.key;
}
async function verifyTicket(ticket, env) {
  if (!env.DUEL_SECRET || env.DUEL_SECRET.length < 32 || typeof ticket !== 'string' || ticket.length > 4000) return null;
  const [body, sig] = ticket.split('.');
  if (!body || !sig || !/^[0-9a-f]{64}$/.test(sig)) return null;
  const bytes = new Uint8Array(sig.match(/../g).map((h) => parseInt(h, 16)));
  const key = await ticketKey(env);
  if (!key || !(await crypto.subtle.verify('HMAC', key, bytes, enc.encode(body)))) return null;
  try {
    const p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0))));
    if (!p.id || p.exp * 1000 < Date.now()) return null;
    return { id: p.id, name: p.name, avatar: p.avatar || {}, level: p.level || 1 };
  } catch { return null; }
}

/* ---------- Supabase (gemmes, notifications) ---------- */
async function sbRpc(env, fn, args) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: { apikey: env.SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_secret: env.DUEL_SECRET, ...args })
  });
  if (!r.ok) throw new Error('supabase ' + r.status);
  return r.json();
}

/* ---------- questions ---------- */
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function pickQuestions(exam, unit) {
  const pool = QUESTIONS.filter((q) => q.exam === exam && (!unit || q.unit === unit));
  return shuffle(pool).slice(0, N).map((q) => {
    const order = q.o.length === 2 ? [0, 1] : shuffle(q.o.map((_, i) => i));
    return { q: q.q, o: order.map((i) => q.o[i]), ok: order.indexOf(q.ok), e: q.e };
  });
}
function themeTitle(exam, unit) {
  const t = THEMES[exam]; if (!t) return null;
  if (!unit) return t.title;
  const u = t.units.find((x) => x.id === unit);
  return u ? `${t.title} · ${u.title}` : null;
}

/* =================================================================== */
export class DuelRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.d = null;
    ctx.blockConcurrencyWhile(async () => { this.d = (await ctx.storage.get('d')) || null; });
  }
  async save() { await this.ctx.storage.put('d', this.d); }

  view(forId) {
    const d = this.d;
    const pub = (p) => ({ id: p.id, name: p.name, avatar: p.avatar, level: p.level });
    const prog = (id) => { const s = d.play[id]; return { i: s.i, score: s.score, right: s.right, done: s.done }; };
    return {
      id: d.id, status: d.status, exam: d.exam, unit: d.unit, theme: d.theme, stake: d.stake, n: d.qs.length,
      a: pub(d.a), b: pub(d.b), created: d.created, accepted: d.accepted, deadline: d.deadline,
      progress: { [d.a.id]: prog(d.a.id), [d.b.id]: prog(d.b.id) },
      result: d.result || null, me: forId || null,
      online: this.ctx.getWebSockets().map((w) => w.deserializeAttachment()?.id).filter(Boolean)
    };
  }
  summary() { const v = this.view(); delete v.online; return v; }

  async notifyHubs() {
    const s = this.summary();
    await Promise.all([this.d.a.id, this.d.b.id].map((id) => this.env.HUB.get(this.env.HUB.idFromName(id)).upsert(s).catch(() => {})));
  }
  broadcast(msg, exceptId) {
    for (const ws of this.ctx.getWebSockets()) {
      const who = ws.deserializeAttachment()?.id;
      if (who && who !== exceptId) try { ws.send(JSON.stringify(typeof msg === 'function' ? msg(who) : msg)); } catch { /* fermée */ }
    }
  }

  /* ----- appels du worker (RPC) ----- */
  async create(init) {
    if (this.d) return { error: 'exists' };
    const empty = () => ({ i: 0, score: 0, right: 0, ms: 0, qAt: 0, done: false, log: [] });
    this.d = { ...init, status: 'pending', created: Date.now(), accepted: null, deadline: Date.now() + PENDING_TTL,
      play: { [init.a.id]: empty(), [init.b.id]: empty() }, result: null };
    await this.save();
    await this.ctx.storage.setAlarm(this.d.deadline);
    await this.notifyHubs();
    return { ok: true, duel: this.summary() };
  }

  async respond(me, accept) {
    const d = this.d;
    if (!d) return { error: 'not_found' };
    if (d.status !== 'pending') return { error: 'not_pending', duel: this.summary() };
    if (me.id !== d.b.id) return { error: 'forbidden' };
    if (!accept) return this.close('declined');
    if (d.stake > 0) {
      const r = await sbRpc(this.env, 'pingo_duel_stake', { p_duel: d.id, p_player: d.b.id, p_amount: d.stake });
      if (r.error) return { error: r.error, gems: r.gems };
    }
    Object.assign(d.b, { name: me.name, avatar: me.avatar, level: me.level });
    d.status = 'active'; d.accepted = Date.now(); d.deadline = Date.now() + PLAY_TTL;
    await this.save();
    await this.ctx.storage.setAlarm(d.deadline);
    await this.notifyHubs();
    this.broadcast((who) => ({ t: 'state', duel: this.view(who) }));
    this.ctx.waitUntil(sbRpc(this.env, 'pingo_duel_notify', { p_player: d.a.id, p_title: `${d.b.name} a accepté ton duel !`, p_body: `${d.theme} · ${d.stake ? `${d.stake} gemmes en jeu` : 'duel amical'}. À toi de jouer !` }).catch(() => {}));
    return { ok: true, duel: this.summary() };
  }

  async cancel(me) {
    const d = this.d;
    if (!d) return { error: 'not_found' };
    if (d.status !== 'pending' || me.id !== d.a.id) return { error: 'forbidden' };
    return this.close('cancelled');
  }

  async get(me) {
    if (!this.d) return { error: 'not_found' };
    if (me && me.id !== this.d.a.id && me.id !== this.d.b.id) return { error: 'forbidden' };
    return { ok: true, duel: this.view(me && me.id) };
  }

  /* refus, annulation, expiration : la mise du joueur A lui est rendue */
  async close(status) {
    const d = this.d;
    d.status = status; d.result = { winner: null, reason: status };
    await this.save();
    if (d.stake > 0) {
      await sbRpc(this.env, 'pingo_duel_settle', { p_duel: d.id, p_items: [{ player: d.a.id, kind: 'refund', amount: d.stake,
        title: status === 'declined' ? `${d.b.name} a refusé ton duel` : 'Duel annulé', body: `Tes ${d.stake} gemmes t'ont été rendues.` }] }).catch(() => {});
    }
    await this.ctx.storage.deleteAlarm();
    await this.notifyHubs();
    this.broadcast((who) => ({ t: 'state', duel: this.view(who) }));
    return { ok: true, duel: this.summary() };
  }

  /* ----- websocket de jeu ----- */
  async fetch(req) {
    const me = JSON.parse(req.headers.get('x-player'));
    const d = this.d;
    if (!d) return new Response('not found', { status: 404 });
    if (me.id !== d.a.id && me.id !== d.b.id) return new Response('forbidden', { status: 403 });
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({ id: me.id });
    pair[1].send(JSON.stringify({ t: 'state', duel: this.view(me.id) }));
    this.broadcast({ t: 'presence', online: this.view().online });
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  async webSocketMessage(ws, raw) {
    const who = ws.deserializeAttachment()?.id;
    let m; try { m = JSON.parse(raw); } catch { return; }
    const d = this.d;
    if (!who || !d) return;
    if (m.t === 'ping') return ws.send('{"t":"pong"}');
    if (d.status !== 'active') return ws.send(JSON.stringify({ t: 'state', duel: this.view(who) }));
    const s = d.play[who];
    if (m.t === 'ready') {
      if (s.done) return ws.send(JSON.stringify({ t: 'state', duel: this.view(who) }));
      if (s.qAt && Date.now() - s.qAt > Q_TIME + GRACE) await this.answer(who, s.i, -1);  // question ratée pendant la déconnexion
      return this.serve(ws, who);
    }
    if (m.t === 'ans') {
      const res = await this.answer(who, m.i, typeof m.c === 'number' ? m.c : -1);
      if (!res) return;
      ws.send(JSON.stringify(res));   // la question suivante part quand le joueur envoie « ready » (après l'animation)
    }
  }
  async webSocketClose() { this.broadcast({ t: 'presence', online: this.view().online }); }
  async webSocketError() { this.broadcast({ t: 'presence', online: this.view().online }); }

  serve(ws, who) {
    const d = this.d, s = d.play[who];
    if (s.i >= d.qs.length) return;
    if (!s.qAt) { s.qAt = Date.now(); this.save(); }
    const q = d.qs[s.i];
    ws.send(JSON.stringify({ t: 'q', i: s.i, n: d.qs.length, q: q.q, o: q.o, left: Math.max(0, Q_TIME - (Date.now() - s.qAt)), limit: Q_TIME }));
  }

  async answer(who, i, c) {
    const d = this.d, s = d.play[who];
    if (s.done || i !== s.i || !s.qAt) return null;
    const q = d.qs[i];
    const ms = Date.now() - s.qAt;
    const ok = c === q.ok && ms <= Q_TIME + GRACE;
    const pts = ok ? 100 + Math.round(50 * Math.max(0, 1 - ms / Q_TIME)) : 0;
    s.score += pts; s.right += ok ? 1 : 0; s.ms += Math.min(ms, Q_TIME); s.log.push(ok ? 1 : 0);
    s.i += 1; s.qAt = 0;
    if (s.i >= d.qs.length) s.done = true;
    await this.save();
    this.broadcast({ t: 'opp', id: who, i: s.i, score: s.score, right: s.right, done: s.done, last: ok }, who);
    if (d.play[d.a.id].done && d.play[d.b.id].done) this.ctx.waitUntil(this.finish('done'));
    else if (s.done) this.ctx.waitUntil(this.notifyHubs());
    return { t: 'res', i, ok, right: q.ok, e: q.e, pts, score: s.score, ms, done: s.done };
  }

  async finish(reason) {
    const d = this.d;
    if (d.status !== 'active') return;
    const A = d.play[d.a.id], B = d.play[d.b.id];
    let winner = null;
    if (reason === 'timeout') {
      if (A.done && !B.done) winner = d.a.id;
      else if (B.done && !A.done) winner = d.b.id;
    } else if (A.score !== B.score) winner = A.score > B.score ? d.a.id : d.b.id;
    d.status = 'done';
    d.result = { winner, reason, scores: { [d.a.id]: A.score, [d.b.id]: B.score }, right: { [d.a.id]: A.right, [d.b.id]: B.right } };
    await this.save();
    await this.ctx.storage.deleteAlarm();
    const name = (id) => (id === d.a.id ? d.a.name : d.b.name);
    const other = (id) => (id === d.a.id ? d.b.id : d.a.id);
    const items = [d.a.id, d.b.id].map((id) => {
      const me = d.play[id], won = winner === id, draw = !winner;
      const played = me.i > 0;
      return {
        player: id, kind: won ? 'payout' : 'refund', amount: won ? d.stake * 2 : draw ? d.stake : 0,
        xp: me.right * 5 + (won ? 15 : 0), won, played,
        title: won ? `Tu as gagné le duel contre ${name(other(id))} !` : draw ? `Égalité contre ${name(other(id))}` : `${name(other(id))} a gagné le duel`,
        body: won ? `${me.score} points contre ${d.play[other(id)].score}.${d.stake ? ` Tu remportes ${d.stake * 2} gemmes !` : ''}`
          : draw ? (d.stake ? `Personne ne gagne : tes ${d.stake} gemmes t'ont été rendues.` : 'Personne ne gagne cette fois.')
          : `${me.score} points contre ${d.play[other(id)].score}. Prends ta revanche !`
      };
    });
    await sbRpc(this.env, 'pingo_duel_settle', { p_duel: d.id, p_items: items }).catch(() => {});
    await this.notifyHubs();
    this.broadcast((who) => ({ t: 'end', duel: this.view(who) }));
  }

  async alarm() {
    const d = this.d;
    if (!d) return;
    if (d.status === 'pending') await this.close('expired');
    else if (d.status === 'active') await this.finish('timeout');
  }
}

/* =================================================================== */
export class PlayerHub extends DurableObject {
  async list() { return (await this.ctx.storage.get('list')) || []; }
  async upsert(summary) {
    const list = (await this.list()).filter((x) => x.id !== summary.id);
    list.unshift(summary);
    list.sort((x, y) => (y.accepted || y.created) - (x.accepted || x.created));
    await this.ctx.storage.put('list', list.slice(0, 60));
    for (const ws of this.ctx.getWebSockets()) try { ws.send(JSON.stringify({ t: 'duel', duel: summary })); } catch { /* fermée */ }
    return true;
  }
  async fetch(req) {
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].send(JSON.stringify({ t: 'list', duels: await this.list() }));
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  async webSocketMessage(ws, raw) { if (raw === 'ping' || raw === '{"t":"ping"}') ws.send('{"t":"pong"}'); }
}

/* =================================================================== */
export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);
    const path = url.pathname;
    if (path === '/' || path === '/health') return json({ ok: true, service: 'pingo-duels', questions: QUESTIONS.length, ready: !!(env.DUEL_SECRET && env.DUEL_SECRET.length >= 32 && (await ticketKey(env))) });

    // websockets : ?ticket=…
    if (req.headers.get('Upgrade') === 'websocket') {
      const me = await verifyTicket(url.searchParams.get('ticket'), env);
      if (!me) return new Response('bad ticket', { status: 401 });
      if (path === '/hub') return env.HUB.get(env.HUB.idFromName(me.id)).fetch(req);
      const m = /^\/duel\/([0-9a-f-]{36})$/.exec(path);
      if (m) {
        const h = new Headers(req.headers); h.set('x-player', JSON.stringify(me));
        return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(new Request(req, { headers: h }));
      }
      return new Response('not found', { status: 404 });
    }

    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    const body = await req.json().catch(() => null);
    if (!body) return json({ error: 'bad_input' }, 400);
    const me = await verifyTicket(body.ticket, env);
    if (!me) return json({ error: 'bad_ticket' }, 401);
    const room = (id) => env.ROOM.get(env.ROOM.idFromName(id));
    if (path !== '/api/create' && path !== '/api/list' && !/^[0-9a-f-]{36}$/.test(String(body.duel))) return json({ error: 'bad_input' }, 400);

    try {
      if (path === '/api/list') return json({ ok: true, duels: await env.HUB.get(env.HUB.idFromName(me.id)).list() });

      if (path === '/api/create') {
        const o = body.opponent || {};
        const stake = Number(body.stake);
        const unit = body.unit || null;
        const theme = themeTitle(body.exam, unit);
        if (!o.id || o.id === me.id || !/^[0-9a-f-]{36}$/.test(o.id)) return json({ error: 'bad_opponent' });
        if (!theme) return json({ error: 'bad_theme' });
        if (!STAKES.includes(stake)) return json({ error: 'bad_stake' });
        const mine = await env.HUB.get(env.HUB.idFromName(me.id)).list();
        if (mine.filter((x) => x.status === 'pending' && x.a.id === me.id).length >= 10) return json({ error: 'too_many' });
        const qs = pickQuestions(body.exam, unit);
        if (qs.length < N) return json({ error: 'bad_theme' });
        const id = crypto.randomUUID();
        if (stake > 0) {
          const r = await sbRpc(env, 'pingo_duel_stake', { p_duel: id, p_player: me.id, p_amount: stake });
          if (r.error) return json({ error: r.error, gems: r.gems });
        }
        const out = await room(id).create({ id, a: me, b: { id: o.id, name: String(o.name || 'Joueur').slice(0, 24), avatar: o.avatar || {}, level: o.level || 1 }, exam: body.exam, unit, theme, stake, qs });
        ctx.waitUntil(sbRpc(env, 'pingo_duel_notify', { p_player: o.id, p_title: `${me.name} te défie en duel !`, p_body: `${theme} · ${stake ? `${stake} gemmes en jeu` : 'duel amical'}. Accepte le défi dans Pingo !` }).catch(() => {}));
        return json(out);
      }
      if (path === '/api/respond') return json(await room(body.duel).respond(me, !!body.accept));
      if (path === '/api/cancel') return json(await room(body.duel).cancel(me));
      if (path === '/api/get') return json(await room(body.duel).get(me));
    } catch (e) {
      return json({ error: 'server', message: String(e && e.message || e) }, 500);
    }
    return json({ error: 'not_found' }, 404);
  }
};
