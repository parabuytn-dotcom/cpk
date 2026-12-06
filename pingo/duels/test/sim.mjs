// Simulation d'un duel complet contre le serveur local (wrangler dev) : node test/sim.mjs [url]
// Fabrique des tickets avec le secret de .dev.vars (jamais le vrai), joue deux joueurs en même temps.
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';

const BASE = process.argv[2] || 'http://localhost:8787';
const SECRET = /DEV_TICKET_KEY="([^"]+)"/.exec(readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8'))[1];
const ticket = (p) => {
  const body = Buffer.from(JSON.stringify({ ...p, exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64');
  return body + '.' + createHmac('sha256', SECRET).update(body).digest('hex');
};
const A = { id: '11111111-1111-4111-8111-111111111111', name: 'Amine', avatar: { s: 'lion' }, level: 4 };
const B = { id: '22222222-2222-4222-8222-222222222222', name: 'Sarra', avatar: { s: 'panda' }, level: 6 };
const tA = ticket(A), tB = ticket(B);
const post = async (path, body) => (await fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
const ws = (path, t) => new Promise((res, rej) => {
  const w = new WebSocket(BASE.replace('http', 'ws') + path + '?ticket=' + encodeURIComponent(t));
  w.msgs = []; w.onmessage = (e) => { const m = JSON.parse(e.data); w.msgs.push(m); w.on && w.on(m); };
  w.onopen = () => res(w); w.onerror = (e) => rej(e);
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (cond, msg) => { if (!cond) { console.error('ÉCHEC :', msg); process.exitCode = 1; } else console.log('ok :', msg); };

const hubB = await ws('/hub', tB);
await sleep(200);
ok(hubB.msgs[0]?.t === 'list', 'hub B reçoit sa liste');

// mauvais ticket
const bad = await post('/api/list', { ticket: tA.slice(0, -2) + '00' });
ok(bad.error === 'bad_ticket', 'ticket falsifié refusé');

const c = await post('/api/create', { ticket: tA, opponent: { id: B.id, name: B.name, avatar: B.avatar }, exam: 'svt-dc1', unit: 'microbes', stake: 0 });
ok(c.ok && c.duel.status === 'pending' && c.duel.n === 8, 'duel créé (8 questions)');
const id = c.duel.id;
await sleep(300);
ok(hubB.msgs.some((m) => m.t === 'duel' && m.duel.id === id), 'invitation reçue en direct par B');

const bad2 = await post('/api/respond', { ticket: tA, duel: id, accept: true });
ok(bad2.error === 'forbidden', 'A ne peut pas accepter son propre duel');
const acc = await post('/api/respond', { ticket: tB, duel: id, accept: true });
ok(acc.ok && acc.duel.status === 'active', 'B accepte');

// les deux joueurs jouent en même temps ; A répond toujours 0, B toujours la bonne réponse (qu'il ne connaît pas : il essaie 0 aussi)
const play = async (t, name, pick) => {
  const w = await ws('/duel/' + id, t);
  const times = [];
  await new Promise((done) => {
    w.on = (m) => {
      if (m.t === 'state' && m.duel.status === 'active') w.send(JSON.stringify({ t: 'ready' }));
      if (m.t === 'q') { m.sent = Date.now(); w.lastQ = m; setTimeout(() => w.send(JSON.stringify({ t: 'ans', i: m.i, c: pick(m) })), 150 + Math.random() * 200); }
      if (m.t === 'res') { times.push(m.ms); if (!m.done) setTimeout(() => w.send(JSON.stringify({ t: 'ready' })), 300); }
      if (m.t === 'end') done();
    };
  });
  const end = w.msgs.find((m) => m.t === 'end');
  const opp = w.msgs.filter((m) => m.t === 'opp').length;
  console.log(`${name} : ${times.length} réponses, temps serveur moyen ${Math.round(times.reduce((a, b) => a + b, 0) / times.length)} ms, ${opp} mises à jour de l'adversaire en direct`);
  w.close();
  return end.duel;
};
const t0 = Date.now();
const [ea, eb] = await Promise.all([play(tA, 'A', () => 0), play(tB, 'B', (m) => m.o.length - 1)]);
ok(ea.status === 'done' && eb.status === 'done', `duel terminé en ${Date.now() - t0} ms`);
console.log('résultat :', JSON.stringify(ea.result));
const list = await post('/api/list', { ticket: tB });
ok(list.duels[0].id === id && list.duels[0].status === 'done', 'liste de B à jour');

// refus
const c2 = await post('/api/create', { ticket: A ? tA : '', opponent: { id: B.id, name: B.name }, exam: 'pc-dc1', stake: 0 });
const dec = await post('/api/respond', { ticket: tB, duel: c2.duel.id, accept: false });
ok(dec.ok && dec.duel.status === 'declined', 'refus d\'un duel');
const bt = await post('/api/create', { ticket: tA, opponent: { id: B.id }, exam: 'svt-ds1', unit: 'geologie', stake: 0 });
ok(bt.error === 'bad_theme', 'thème trop petit refusé');
const bs = await post('/api/create', { ticket: tA, opponent: { id: B.id }, exam: 'svt-dc1', stake: 7 });
ok(bs.error === 'bad_stake', 'mise invalide refusée');
hubB.close();
setTimeout(() => process.exit(), 300);
