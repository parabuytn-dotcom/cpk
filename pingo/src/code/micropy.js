/* Mini-interpréteur MicroPython pour le simulateur ESP32 de Pingo.
   Gère : import / from … import, variables, nombres, textes, listes, Pin (machine), time,
   while, for … in range(…), if / elif / else, and / or / not, comparaisons, print.
   Les erreurs sont en français, avec un conseil pour corriger.
   Le programme s'exécute pas à pas (générateur) : une boucle infinie ne bloque jamais la page. */

export class PyError extends Error {
  constructor(message, line, hint) { super(message); this.line = line || null; this.hint = hint || ''; this.py = true; }
}

const KEYWORDS = ['from', 'import', 'while', 'for', 'in', 'if', 'elif', 'else', 'True', 'False', 'None', 'and', 'or', 'not', 'pass', 'break', 'continue', 'def', 'return', 'class', 'try', 'except', 'lambda', 'global', 'is', 'as', 'with', 'del'];
const KW = new Set(KEYWORDS);
const CASE_KW = ['while', 'if', 'elif', 'else', 'for', 'from', 'import', 'in', 'pass', 'break', 'continue', 'and', 'or', 'not'];
const EX = { if: 'if Y.value() == 1:', elif: 'elif Y.value() == 0:', else: 'else:', while: 'while True:', for: 'for i in range(5):' };

function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function closest(name, list) {
  let best = null, bd = 99;
  for (const c of list) {
    if (c.toLowerCase() === name.toLowerCase()) return c;
    const dd = lev(name.toLowerCase(), c.toLowerCase());
    if (dd < bd && dd <= Math.max(1, Math.round(c.length / 3))) { bd = dd; best = c; }
  }
  return best;
}

/* ---------------- découpage en mots (tokens) ---------------- */
export function tokenize(src) {
  src = String(src).replace(/\r\n?/g, '\n').replace(/[“”„«»]/g, '"').replace(/[‘’‚]/g, "'").replace(/ /g, ' ');
  const lines = src.split('\n');
  const toks = [], indents = [0];
  const ERR = (ln, m, h) => new PyError(`Ligne ${ln} : ${m}`, ln, h);
  lines.forEach((raw, idx) => {
    const ln = idx + 1;
    let line = '', q = null;
    for (const c of raw) {
      if (q) { line += c; if (c === q) q = null; } else if (c === '"' || c === "'") { q = c; line += c; } else if (c === '#') break; else line += c;
    }
    if (!line.trim()) return;
    let ind = 0, i = 0;
    while (i < line.length && (line[i] === ' ' || line[i] === '\t')) { ind += line[i] === '\t' ? 4 : 1; i++; }
    if (ind > indents[indents.length - 1]) { indents.push(ind); toks.push({ t: 'INDENT', line: ln }); }
    else {
      while (ind < indents[indents.length - 1]) { indents.pop(); toks.push({ t: 'DEDENT', line: ln }); }
      if (ind !== indents[indents.length - 1]) throw ERR(ln, 'le décalage (les espaces au début de la ligne) ne correspond à aucun bloc.', 'Aligne cette ligne exactement sous une ligne au-dessus. On utilise 4 espaces par niveau.');
    }
    while (i < line.length) {
      const c = line[i];
      if (c === ' ' || c === '\t') { i++; continue; }
      const rest = line.slice(i);
      let m;
      if ((m = rest.match(/^\d+(\.\d+)?/)) || (m = rest.match(/^\.\d+/))) {
        if (/^\d+,\d/.test(rest) && !/\(/.test(line.slice(0, i))) throw ERR(ln, `« ${rest.match(/^\d+,\d+/)[0]} » : en Python, la virgule d'un nombre s'écrit avec un point.`, 'Exemple : 0.5 (et pas 0,5).');
        toks.push({ t: 'NUM', v: parseFloat(m[0]), line: ln }); i += m[0].length; continue;
      }
      if ((m = rest.match(/^[A-Za-z_À-ÿ][A-Za-z0-9_À-ÿ]*/))) { toks.push({ t: KW.has(m[0]) ? 'KW' : 'NAME', v: m[0], line: ln }); i += m[0].length; continue; }
      if (c === '"' || c === "'") {
        const end = line.indexOf(c, i + 1);
        if (end < 0) throw ERR(ln, 'un texte entre guillemets n\'est pas refermé.', `Ajoute ${c} à la fin du texte.`);
        toks.push({ t: 'STR', v: line.slice(i + 1, end), line: ln }); i = end + 1; continue;
      }
      if (rest.startsWith('=!')) throw ERR(ln, '« =! » n\'existe pas en Python.', '« différent de » s\'écrit != (le point d\'exclamation AVANT le signe égal).');
      if (rest.startsWith('=<') || rest.startsWith('=>')) throw ERR(ln, `« ${rest.slice(0, 2)} » n'existe pas en Python.`, 'On écrit <= ou >= (le signe = toujours en second).');
      if (c === '≠') throw ERR(ln, '« ≠ » ne s\'écrit pas comme ça en Python.', 'Écris != pour « différent de ».');
      if (c === '≤' || c === '≥') throw ERR(ln, `« ${c} » ne s'écrit pas comme ça en Python.`, c === '≤' ? 'Écris <=' : 'Écris >=');
      const OPS = ['==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '//', '**', '<', '>', '=', '+', '-', '*', '/', '%', '(', ')', ',', ':', '.', '[', ']'];
      const op = OPS.find((o) => rest.startsWith(o));
      if (op) { toks.push({ t: 'OP', v: op, line: ln }); i += op.length; continue; }
      if (c === ';') throw ERR(ln, 'en Python, on ne termine pas les lignes par « ; ».', 'Supprime le point-virgule : on va simplement à la ligne.');
      throw ERR(ln, `le caractère « ${c} » n'est pas compris.`, 'Vérifie que tu n\'as pas fait une faute de frappe.');
    }
    toks.push({ t: 'NL', line: ln });
  });
  while (indents.length > 1) { indents.pop(); toks.push({ t: 'DEDENT', line: lines.length }); }
  toks.push({ t: 'EOF', line: lines.length });
  return toks;
}

/* ---------------- analyse (arbre du programme) ---------------- */
export function parse(toks) {
  let p = 0;
  const cur = () => toks[p];
  const is = (t, v) => toks[p].t === t && (v === undefined || toks[p].v === v);
  const op = (v) => is('OP', v);
  const kw = (v) => is('KW', v);
  const next = () => toks[p++];
  const txt = (tk) => (tk.t === 'NL' ? 'la fin de la ligne' : tk.t === 'EOF' ? 'la fin du programme' : tk.t === 'STR' ? `"${tk.v}"` : tk.t === 'INDENT' || tk.t === 'DEDENT' ? 'le décalage' : String(tk.v));
  const err = (tk, m, h) => new PyError(`Ligne ${tk.line} : ${m}`, tk.line, h);

  function endLine() {
    if (is('NL')) { next(); return; }
    if (is('EOF') || is('DEDENT')) return;
    const tk = cur();
    if (tk.t === 'OP' && tk.v === ':') throw err(tk, 'les deux-points « : » ne sont pas à leur place.', 'On met « : » seulement à la fin d\'une ligne if, elif, else, while ou for.');
    if (tk.t === 'OP' && tk.v === ')') throw err(tk, 'il y a une parenthèse fermante « ) » en trop.', 'Chaque « ( » doit avoir sa « ) », pas plus.');
    if (tk.t === 'KW' && (tk.v === 'True' || tk.v === 'False')) throw err(tk, `je ne comprends pas « ${tk.v} » à cet endroit.`, 'Vérifie le début de la ligne : « while » et « if » s\'écrivent en minuscules.');
    throw err(tk, `je ne comprends pas « ${txt(tk)} » à cet endroit.`, 'Relis cette ligne : il manque peut-être un point, une parenthèse, une virgule ou un signe.');
  }
  function name(ctx) {
    if (is('NAME')) return next().v;
    const tk = cur();
    throw err(tk, `un nom était attendu ${ctx || ''}, pas « ${txt(tk)} ».`, 'Un nom de variable commence par une lettre, sans espace ni accent de préférence.');
  }
  function block(k, hdr) {
    if (!op(':')) {
      const tk = cur();
      if (tk.t === 'OP' && tk.v === '=') throw err(tk, 'un seul « = » sert à ranger une valeur, pas à comparer.', `Pour comparer, écris == (deux signes égal). Exemple : ${EX[k]}`);
      throw err(hdr, `il manque les deux-points « : » à la fin de la ligne ${k}.`, `Exemple : ${EX[k]}`);
    }
    next();
    if (is('NL')) {
      next();
      if (!is('INDENT')) {
        const tk = cur(); const l = tk.t === 'EOF' ? hdr.line : tk.line;
        throw new PyError(`Ligne ${l} : après « ${k} … : », les lignes suivantes doivent être décalées vers la droite.`, l, `Ajoute 4 espaces au début des lignes qui sont « dans » le ${k}.`);
      }
      next();
      const body = [];
      while (!is('DEDENT') && !is('EOF')) body.push(stmt());
      if (is('DEDENT')) next();
      return body;
    }
    if (is('EOF')) throw err(hdr, `après « ${k} … : », il faut au moins une ligne.`, 'Écris en dessous, décalé de 4 espaces, ce que le programme doit faire.');
    const s = simple(); endLine(); return [s];
  }
  function condition(k, hdr) {
    if (op(':') || is('NL') || is('EOF')) throw err(hdr, `il manque la condition après « ${k} ».`, `Exemple : ${EX[k]}`);
    const e = expr();
    if (op('=')) throw err(cur(), 'pour comparer, il faut écrire == (deux signes égal).', `Un seul = range une valeur dans une variable. Exemple : ${EX[k]}`);
    return e;
  }
  function stmt() {
    const tk = cur();
    if (tk.t === 'INDENT') throw err(tk, 'cette ligne est décalée vers la droite alors qu\'elle ne devrait pas l\'être.', 'Enlève les espaces au début de la ligne, ou vérifie que la ligne du dessus se termine par « : ».');
    if (tk.t === 'NAME' && CASE_KW.includes(tk.v.toLowerCase())) throw err(tk, `« ${tk.v} » doit s'écrire en minuscules : « ${tk.v.toLowerCase()} ».`, 'Python fait la différence entre les majuscules et les minuscules.');
    if (tk.t === 'KW') {
      const k = tk.v;
      if (k === 'import') {
        next(); const names = [name('après « import »')];
        while (op(',')) { next(); names.push(name()); }
        endLine(); return { type: 'import', names, line: tk.line };
      }
      if (k === 'from') {
        next(); const mod = name('après « from »');
        if (!kw('import')) throw err(cur(), 'il manque le mot « import ».', 'Exemple : from machine import Pin');
        next(); const names = []; let star = false;
        if (op('*')) { next(); star = true; } else { names.push(name('après « import »')); while (op(',')) { next(); names.push(name()); } }
        endLine(); return { type: 'from', mod, names, star, line: tk.line };
      }
      if (k === 'while') { next(); const cond = condition('while', tk); return { type: 'while', cond, body: block('while', tk), line: tk.line }; }
      if (k === 'for') {
        next(); const v = name('après « for »');
        if (!kw('in')) throw err(cur(), 'il manque le mot « in ».', `Exemple : ${EX.for}`);
        next(); const it = expr();
        return { type: 'for', v, it, body: block('for', tk), line: tk.line };
      }
      if (k === 'if') {
        next();
        const branches = [{ cond: condition('if', tk), body: block('if', tk), line: tk.line }];
        let orelse = null;
        while (kw('elif')) { const h = next(); branches.push({ cond: condition('elif', h), body: block('elif', h), line: h.line }); }
        if (kw('else')) {
          const h = next();
          if (!op(':') && !is('NL')) throw err(h, '« else » s\'écrit sans condition.', 'Écris simplement : else:');
          orelse = block('else', h);
        }
        return { type: 'if', branches, orelse, line: tk.line };
      }
      if (k === 'elif' || k === 'else') throw err(tk, `« ${k} » doit venir juste après un bloc « if », aligné avec lui.`, 'Place le else exactement sous le if (même nombre d\'espaces au début).');
      if (!['pass', 'break', 'continue', 'True', 'False', 'None', 'not'].includes(k)) throw err(tk, `« ${k} » n'est pas encore pris en charge par le simulateur de Pingo.`, 'Le simulateur comprend : import, variables, Pin, time, while, for, if / elif / else et print.');
    }
    const s = simple(); endLine(); return s;
  }
  function simple() {
    const tk = cur();
    if (kw('pass')) { next(); return { type: 'pass', line: tk.line }; }
    if (kw('break')) { next(); return { type: 'break', line: tk.line }; }
    if (kw('continue')) { next(); return { type: 'continue', line: tk.line }; }
    const e = expr();
    if (op('=')) {
      const eq = next();
      if (e.type !== 'name') throw err(eq, 'à gauche du « = », il faut un nom de variable.', e.type === 'call' || e.type === 'attr' ? 'Pour comparer, on écrit == à l\'intérieur d\'un if.' : 'Exemple : led = Pin(2, Pin.OUT)');
      if (is('NL') || is('EOF')) throw err(eq, 'il manque la valeur après « = ».', 'Exemple : led = Pin(2, Pin.OUT)');
      return { type: 'assign', name: e.id, value: expr(), line: tk.line };
    }
    for (const a of ['+=', '-=', '*=', '/=']) {
      if (op(a)) {
        const t2 = next();
        if (e.type !== 'name') throw err(t2, `à gauche de « ${a} », il faut un nom de variable.`, '');
        return { type: 'aug', op: a[0], name: e.id, value: expr(), line: tk.line };
      }
    }
    if (e.type === 'cmp' && e.ops.length === 1 && e.ops[0] === '==' && e.items[0].type === 'name')
      throw err(tk, '« == » compare deux valeurs : il ne range rien dans la variable.', `Pour ranger une valeur dans ${e.items[0].id}, utilise un seul = .`);
    return { type: 'expr', e, line: tk.line };
  }
  function expr() { return orE(); }
  function orE() { let a = andE(); while (kw('or')) { next(); a = { type: 'bool', op: 'or', a, b: andE() }; } return a; }
  function andE() { let a = notE(); while (kw('and')) { next(); a = { type: 'bool', op: 'and', a, b: notE() }; } return a; }
  function notE() { if (kw('not')) { next(); return { type: 'not', e: notE() }; } return cmpE(); }
  const CMP = ['==', '!=', '<', '>', '<=', '>='];
  function cmpE() {
    const items = [arith()], ops = [];
    while (is('OP') && CMP.includes(cur().v)) { ops.push(next().v); items.push(arith()); }
    return ops.length ? { type: 'cmp', ops, items } : items[0];
  }
  function arith() { let a = term(); while (op('+') || op('-')) { const o = next().v; a = { type: 'bin', op: o, a, b: term() }; } return a; }
  function term() { let a = unary(); while (op('*') || op('/') || op('//') || op('%')) { const o = next().v; a = { type: 'bin', op: o, a, b: unary() }; } return a; }
  function unary() { if (op('-')) { next(); return { type: 'neg', e: unary() }; } if (op('+')) { next(); return unary(); } return power(); }
  function power() { const a = postfix(); if (op('**')) { next(); return { type: 'bin', op: '**', a, b: unary() }; } return a; }
  function postfix() {
    let e = atom();
    for (;;) {
      if (op('(')) {
        const o = next(); const args = [], kwargs = {};
        while (!op(')')) {
          if (is('NL') || is('EOF')) throw err(o, 'il manque une parenthèse fermante « ) ».', 'Chaque « ( » doit avoir sa « ) ».');
          if (is('NAME') && toks[p + 1].t === 'OP' && toks[p + 1].v === '=') { const k = next().v; next(); kwargs[k] = expr(); } else args.push(expr());
          if (op(',')) next();
          else if (!op(')')) {
            const tk = cur();
            if (tk.t === 'NL' || tk.t === 'EOF') throw err(o, 'il manque une parenthèse fermante « ) ».', 'Chaque « ( » doit avoir sa « ) ».');
            throw err(tk, `je ne comprends pas « ${txt(tk)} » dans les parenthèses.`, 'Sépare les valeurs par des virgules. Exemple : Pin(2, Pin.OUT)');
          }
        }
        next(); e = { type: 'call', f: e, args, kwargs }; continue;
      }
      if (op('.')) {
        const d = next();
        if (!is('NAME') && !is('KW')) throw err(d, 'il manque un nom après le point.', 'Exemple : led.on()');
        e = { type: 'attr', obj: e, name: next().v }; continue;
      }
      if (op('[')) {
        const o = next(); const i = expr();
        if (!op(']')) throw err(o, 'il manque un crochet fermant « ] ».', '');
        next(); e = { type: 'index', obj: e, i }; continue;
      }
      return e;
    }
  }
  function atom() {
    const tk = cur();
    if (tk.t === 'NUM' || tk.t === 'STR') { next(); return { type: 'const', v: tk.v }; }
    if (tk.t === 'KW' && tk.v === 'True') { next(); return { type: 'const', v: true }; }
    if (tk.t === 'KW' && tk.v === 'False') { next(); return { type: 'const', v: false }; }
    if (tk.t === 'KW' && tk.v === 'None') { next(); return { type: 'const', v: null }; }
    if (tk.t === 'NAME') { next(); return { type: 'name', id: tk.v }; }
    if (op('(')) {
      next(); const e = expr();
      if (!op(')')) throw err(tk, 'il manque une parenthèse fermante « ) ».', 'Chaque « ( » doit avoir sa « ) ».');
      next(); return e;
    }
    if (op('[')) {
      next(); const items = [];
      while (!op(']')) { if (is('NL') || is('EOF')) throw err(tk, 'il manque un crochet fermant « ] ».', ''); items.push(expr()); if (op(',')) next(); }
      next(); return { type: 'list', items };
    }
    if (tk.t === 'NL' || tk.t === 'EOF') throw err(tk, 'la ligne s\'arrête trop tôt : il manque quelque chose à la fin.', 'Vérifie la fin de la ligne (une valeur, une parenthèse…).');
    if (tk.t === 'OP' && tk.v === '=') throw err(tk, '« = » n\'est pas à sa place.', 'Pour comparer, on écrit == (deux signes égal).');
    throw err(tk, `je ne comprends pas « ${txt(tk)} » à cet endroit.`, 'Relis cette ligne : il manque peut-être quelque chose avant.');
  }

  const body = [];
  while (!is('EOF')) { if (is('DEDENT')) { next(); continue; } body.push(stmt()); }
  return body;
}

export function compile(src) { return parse(tokenize(src)); }

/* ---------------- carte virtuelle ---------------- */
export class Board {
  constructor() { this.pins = new Map(); this.events = []; this.now = 0; this.out = []; this.inputs = new Map(); }
  setup(n, mode, pull) {
    const old = this.pins.get(n);
    const p = { n, mode, pull, value: old && old.mode === 'OUT' ? old.value : 0, label: old ? old.label : null };
    this.pins.set(n, p);
    if (mode === 'OUT') this.write(n, p.value, true);
    return p;
  }
  write(n, v, force) {
    const p = this.pins.get(n); v = v ? 1 : 0;
    if (force || p.value !== v) { p.value = v; this.events.push({ t: this.now, n, v }); }
  }
  read(n) {
    const p = this.pins.get(n);
    if (!p) return 0;
    if (p.mode === 'OUT') return p.value;
    const pressed = !!this.inputs.get(n);
    return p.pull === 'UP' ? (pressed ? 0 : 1) : (pressed ? 1 : 0);
  }
  print(s) { this.out.push({ t: this.now, s }); if (this.out.length > 300) this.out.shift(); }
}
export function valueAt(board, n, t) { let v = 0; for (const e of board.events) { if (e.t > t) break; if (e.n === n) v = e.v; } return v; }
export function pulses(board, n) {
  const out = []; let start = null;
  for (const e of board.events) if (e.n === n) {
    if (e.v === 1 && start === null) start = e.t;
    else if (e.v === 0 && start !== null) { out.push({ start, end: e.t }); start = null; }
  }
  if (start !== null) out.push({ start, end: Infinity });
  return out;
}

/* ---------------- exécution ---------------- */
const TICK = { tick: 1 };
const BRK = { brk: 1 }, CNT = { cnt: 1 };
const fn = (name, call, attrs) => ({ kind: 'fn', name, call, attrs });
const CONST = (name) => ({ kind: 'const', name });
const truthy = (v) => !(v === null || v === undefined || v === false || v === 0 || v === '' || (Array.isArray(v) && !v.length));
const num = (v) => (typeof v === 'boolean' ? +v : v);
const isNum = (v) => typeof v === 'number' || typeof v === 'boolean';
const typeName = (v) => (v === null ? 'None' : typeof v === 'boolean' ? 'booléen' : typeof v === 'number' ? 'nombre' : typeof v === 'string' ? 'texte' : Array.isArray(v) ? 'liste'
  : v.kind === 'pin' ? 'broche (Pin)' : v.kind === 'fn' ? 'fonction' : v.kind === 'mod' ? 'module' : v.kind === 'range' ? 'range' : 'constante');
export function pyStr(v) {
  if (v === null || v === undefined) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(+v.toPrecision(12));
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return '[' + v.map((x) => (typeof x === 'string' ? `'${x}'` : pyStr(x))).join(', ') + ']';
  if (v.kind === 'pin') return `Pin(${v.n})`;
  if (v.kind === 'const') return `Pin.${v.name}`;
  if (v.kind === 'range') return `range(${v.start}, ${v.stop})`;
  if (v.kind === 'fn') return `<fonction ${v.name}>`;
  if (v.kind === 'mod') return `<module '${v.name}'>`;
  return '?';
}
const exprText = (n) => (n.type === 'name' ? n.id : n.type === 'attr' ? `${exprText(n.obj)}.${n.name}` : n.type === 'call' ? `${exprText(n.f)}(…)` : n.type === 'const' ? pyStr(n.v) : '…');

export function* program(ast, board) {
  const vars = Object.create(null);
  const ctx = { line: 1 };
  const E = (m, h) => new PyError(`Ligne ${ctx.line} : ${m}`, ctx.line, h);

  /* --- modules machine et time --- */
  const OUT = CONST('OUT'), IN = CONST('IN'), PULL_UP = CONST('PULL_UP'), PULL_DOWN = CONST('PULL_DOWN');
  const BAD_PINS = [6, 7, 8, 9, 10, 11, 20, 24, 28, 29, 30, 31];
  const Pin = fn('Pin', (args, kwargs) => {
    if (!args.length) throw E('Pin(…) a besoin d\'un numéro de broche.', 'Exemple : Pin(2, Pin.OUT)');
    const n = args[0];
    if (typeof n !== 'number' || !Number.isInteger(n)) throw E('le numéro de broche doit être un nombre entier.', 'Exemple : Pin(2, Pin.OUT)');
    if (n < 0 || n > 39 || BAD_PINS.includes(n)) throw E(`la broche ${n} n'existe pas (ou n'est pas utilisable) sur l'ESP32.`, 'Utilise par exemple 2 (la LED interne), 13, 14 ou 23.');
    const mode = args.length > 1 ? args[1] : kwargs.mode;
    if (mode === undefined) throw E('il faut dire si la broche est une sortie ou une entrée.', 'Ajoute Pin.OUT (pour une LED) ou Pin.IN (pour un bouton). Exemple : Pin(2, Pin.OUT)');
    if (mode !== OUT && mode !== IN) throw E('le 2e paramètre doit être Pin.OUT ou Pin.IN.', typeof mode === 'string' ? 'Sans guillemets : Pin.OUT ou Pin.IN' : 'Exemple : Pin(2, Pin.OUT)');
    if (mode === OUT && n >= 34) throw E(`la broche ${n} ne peut être qu'une entrée.`, 'Les broches 34 à 39 servent seulement d\'entrées. Choisis une autre broche pour une LED.');
    const pull = args.length > 2 ? args[2] : kwargs.pull;
    board.setup(n, mode.name, pull === PULL_UP ? 'UP' : pull === PULL_DOWN ? 'DOWN' : null);
    if ('value' in kwargs && mode === OUT) board.write(n, truthy(kwargs.value));
    return { kind: 'pin', n };
  }, { OUT, IN, PULL_UP, PULL_DOWN });
  const sleepFn = (factor, nm) => fn(nm, (args) => {
    if (args.length === 2 && isNum(args[0]) && isNum(args[1])) throw E(`${nm}() a reçu deux nombres : as-tu écrit une virgule à la place d'un point ?`, `En Python, on écrit 0.5 (avec un point) et pas 0,5. Exemple : time.${nm}(0.5)`);
    if (args.length !== 1) throw E(`${nm}() attend une durée entre les parenthèses.`, 'Exemple : time.sleep(1) pour attendre 1 seconde.');
    const s = num(args[0]);
    if (typeof s !== 'number') throw E('la durée doit être un nombre.', 'Exemple : time.sleep(0.5) pour une demi-seconde.');
    if (s < 0) throw E('une durée ne peut pas être négative.', '');
    return { __sleep: s * factor };
  });
  const modules = {
    machine: { kind: 'mod', name: 'machine', attrs: { Pin } },
    time: { kind: 'mod', name: 'time', attrs: {
      sleep: sleepFn(1000, 'sleep'), sleep_ms: sleepFn(1, 'sleep_ms'), sleep_us: sleepFn(0.001, 'sleep_us'),
      ticks_ms: fn('ticks_ms', () => Math.floor(board.now)), ticks_diff: fn('ticks_diff', (a) => num(a[0]) - num(a[1]))
    } }
  };
  modules.utime = { ...modules.time, name: 'utime' };

  /* --- fonctions de base --- */
  const intArg = (v, f) => { if (typeof num(v) !== 'number' || !Number.isInteger(num(v))) throw E(`${f}() attend des nombres entiers.`, 'Exemple : range(5)'); return num(v); };
  const builtins = {
    print: fn('print', (args) => { board.print(args.map(pyStr).join(' ')); return null; }),
    range: fn('range', (a) => {
      if (!a.length || a.length > 3) throw E('range() attend 1 à 3 nombres.', 'Exemple : range(5) donne 0, 1, 2, 3, 4.');
      const [start, stop, step] = a.length === 1 ? [0, intArg(a[0], 'range'), 1] : [intArg(a[0], 'range'), intArg(a[1], 'range'), a.length > 2 ? intArg(a[2], 'range') : 1];
      if (step === 0) throw E('le pas de range() ne peut pas valoir 0.', '');
      return { kind: 'range', start, stop, step };
    }),
    int: fn('int', ([v]) => { if (typeof v === 'string') { const x = parseInt(v, 10); if (Number.isNaN(x)) throw E(`impossible de transformer « ${v} » en nombre.`, ''); return x; } return Math.trunc(num(v)); }),
    float: fn('float', ([v]) => { const x = parseFloat(v); if (Number.isNaN(x)) throw E(`impossible de transformer « ${pyStr(v)} » en nombre.`, ''); return x; }),
    str: fn('str', ([v]) => pyStr(v)),
    bool: fn('bool', ([v]) => truthy(v)),
    abs: fn('abs', ([v]) => Math.abs(num(v))),
    round: fn('round', ([v, d]) => (d ? +num(v).toFixed(d) : Math.round(num(v)))),
    len: fn('len', ([v]) => { if (typeof v === 'string' || Array.isArray(v)) return v.length; if (v && v.kind === 'range') return Math.max(0, Math.ceil((v.stop - v.start) / v.step)); throw E(`len() ne marche pas sur un ${typeName(v)}.`, ''); }),
    min: fn('min', (a) => Math.min(...(a.length === 1 && Array.isArray(a[0]) ? a[0] : a).map(num))),
    max: fn('max', (a) => Math.max(...(a.length === 1 && Array.isArray(a[0]) ? a[0] : a).map(num)))
  };

  function lookup(id) {
    if (id in vars) return vars[id];
    if (id in builtins) return builtins[id];
    if (id === 'Pin') throw E('« Pin » n\'est pas connu.', 'Ajoute tout en haut du programme : from machine import Pin');
    if (id === 'time') throw E('le module « time » n\'est pas importé.', 'Ajoute tout en haut du programme : import time');
    if (id === 'machine') throw E('le module « machine » n\'est pas importé.', 'Ajoute en haut : from machine import Pin');
    if (id === 'sleep') throw E('« sleep » n\'est pas connu tout seul.', 'Écris time.sleep(1), après avoir mis import time en haut du programme.');
    const low = id.toLowerCase();
    if (low === 'true' || low === 'false' || low === 'none') { const good = low[0].toUpperCase() + low.slice(1); throw E(`« ${id} » n'existe pas.`, `En Python, on écrit ${good} avec une majuscule au début.`); }
    const sug = closest(id, [...Object.keys(vars), 'print', 'range']);
    throw E(`« ${id} » n'existe pas : aucune variable ne porte ce nom.`, sug
      ? `Tu voulais écrire « ${sug} » ?${sug.toLowerCase() === low ? ' Python fait la différence entre majuscules et minuscules.' : ''}`
      : 'Vérifie l\'orthographe, ou crée la variable (avec =) avant de l\'utiliser.');
  }
  function pinMethod(pin, nm) {
    const p = () => board.pins.get(pin.n);
    const noIn = (what) => { if (p().mode === 'IN') throw E(`la broche ${pin.n} est une entrée (Pin.IN) : on ne peut pas ${what}.`, 'Une entrée sert à LIRE (un bouton, un capteur) : écris value() sans rien dans les parenthèses. Pour une LED, il faut Pin.OUT.'); };
    if (nm === 'value') return fn('value', (args) => {
      if (!args.length) return board.read(pin.n);
      if (args.length > 1) throw E('value() attend une seule valeur : 0 ou 1.', 'Exemple : led.value(1)');
      noIn('lui donner une valeur');
      if (!isNum(args[0])) throw E('value() attend 0 ou 1.', 'Exemple : led.value(1) pour allumer, led.value(0) pour éteindre.');
      board.write(pin.n, truthy(args[0])); return null;
    });
    if (nm === 'on' || nm === 'off') return fn(nm, (args) => {
      if (args.length) throw E(`${nm}() s'écrit sans rien entre les parenthèses.`, `Écris simplement .${nm}()`);
      noIn(nm === 'on' ? 'l\'allumer' : 'l\'éteindre');
      board.write(pin.n, nm === 'on' ? 1 : 0); return null;
    });
    return null;
  }
  function getattr(o, nm) {
    if (o && o.kind === 'mod') {
      if (nm in o.attrs) return o.attrs[nm];
      const s = closest(nm, Object.keys(o.attrs));
      throw E(`le module « ${o.name} » n'a pas de « ${nm} ».`, s ? `Tu voulais écrire ${o.name}.${s} ?` : `Il contient : ${Object.keys(o.attrs).join(', ')}`);
    }
    if (o && o.kind === 'fn' && o.attrs) {
      if (nm in o.attrs) return o.attrs[nm];
      const s = closest(nm, Object.keys(o.attrs));
      throw E(`« ${o.name}.${nm} » n'existe pas.`, s ? `Écris ${o.name}.${s}${s === s.toUpperCase() ? ' (en MAJUSCULES)' : ''}.` : '');
    }
    if (o && o.kind === 'pin') {
      const m = pinMethod(o, nm); if (m) return m;
      const s = closest(nm, ['value', 'on', 'off']);
      throw E(`une broche n'a pas de méthode « ${nm} ».`, s ? `Tu voulais écrire .${s}() ?` : 'Les méthodes possibles sont : value(), on(), off()');
    }
    throw E(`un ${typeName(o)} n'a pas de « .${nm} ».`, 'Vérifie le nom écrit avant le point.');
  }
  function noMethodCompare(v) { if (v && v.kind === 'fn') throw E(`« ${v.name} » est écrit sans parenthèses.`, `Pour lire la valeur, écris ${v.name}() avec les parenthèses. Exemple : if Y.value() == 1:`); }
  function compare(o, a, b) {
    noMethodCompare(a); noMethodCompare(b);
    if (o === '==' || o === '!=') {
      const eq = isNum(a) && isNum(b) ? num(a) === num(b) : a === b;
      return o === '==' ? eq : !eq;
    }
    if (!((isNum(a) && isNum(b)) || (typeof a === 'string' && typeof b === 'string'))) throw E(`on ne peut pas comparer un ${typeName(a)} et un ${typeName(b)} avec « ${o} ».`, 'Compare deux nombres, par exemple : x > 5');
    a = num(a); b = num(b);
    return o === '<' ? a < b : o === '>' ? a > b : o === '<=' ? a <= b : a >= b;
  }
  function binop(o, a, b) {
    noMethodCompare(a); noMethodCompare(b);
    if (o === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
    if (o === '*' && typeof a === 'string' && isNum(b)) return a.repeat(Math.max(0, num(b)));
    if (!isNum(a) || !isNum(b)) {
      if ((typeof a === 'string') !== (typeof b === 'string')) throw E(`on ne peut pas faire « ${o} » entre un texte et un nombre.`, 'Transforme le nombre en texte avec str(…). Exemple : "valeur : " + str(x)');
      throw E(`on ne peut pas faire « ${o} » avec un ${typeName(a)} et un ${typeName(b)}.`, '');
    }
    a = num(a); b = num(b);
    switch (o) {
      case '+': return a + b; case '-': return a - b; case '*': return a * b; case '**': return a ** b;
      case '/': if (b === 0) throw E('division par zéro : c\'est impossible.', ''); return a / b;
      case '//': if (b === 0) throw E('division par zéro : c\'est impossible.', ''); return Math.floor(a / b);
      case '%': if (b === 0) throw E('division par zéro : c\'est impossible.', ''); return ((a % b) + b) % b;
    }
  }
  function* iterate(v) {
    if (v && v.kind === 'range') { for (let i = v.start; v.step > 0 ? i < v.stop : i > v.stop; i += v.step) yield i; return; }
    if (Array.isArray(v) || typeof v === 'string') { yield* v; return; }
    throw E(`on ne peut pas parcourir un ${typeName(v)} avec for.`, 'Utilise range : for i in range(5):');
  }

  function* ev(n) {
    switch (n.type) {
      case 'const': return n.v;
      case 'name': return lookup(n.id);
      case 'list': { const out = []; for (const x of n.items) out.push(yield* ev(x)); return out; }
      case 'attr': return getattr(yield* ev(n.obj), n.name);
      case 'index': {
        const o = yield* ev(n.obj), i = num(yield* ev(n.i));
        if (!(typeof o === 'string' || Array.isArray(o))) throw E(`on ne peut pas utiliser [ ] sur un ${typeName(o)}.`, '');
        const k = i < 0 ? o.length + i : i;
        if (k < 0 || k >= o.length) throw E(`la position ${i} n'existe pas (il y a ${o.length} éléments, numérotés à partir de 0).`, '');
        return o[k];
      }
      case 'call': {
        const f = yield* ev(n.f);
        const args = []; for (const a of n.args) args.push(yield* ev(a));
        const kwargs = {}; for (const k in n.kwargs) kwargs[k] = yield* ev(n.kwargs[k]);
        if (!f || f.kind !== 'fn') throw E(`« ${exprText(n.f)} » n'est pas une action : on ne peut pas mettre de parenthèses après.`, f && f.kind === 'pin' ? 'Écris par exemple led.value(1) ou led.on()' : '');
        const r = f.call(args, kwargs);
        if (r && r.__sleep !== undefined) { yield { sleep: r.__sleep }; return null; }
        return r;
      }
      case 'neg': { const v = yield* ev(n.e); if (!isNum(v)) throw E(`on ne peut pas mettre « - » devant un ${typeName(v)}.`, ''); return -num(v); }
      case 'not': return !truthy(yield* ev(n.e));
      case 'bool': {
        const a = yield* ev(n.a);
        if (n.op === 'and') { if (!truthy(a)) return a; return yield* ev(n.b); }
        if (truthy(a)) return a; return yield* ev(n.b);
      }
      case 'bin': { const a = yield* ev(n.a); const b = yield* ev(n.b); return binop(n.op, a, b); }
      case 'cmp': {
        let left = yield* ev(n.items[0]);
        for (let i = 0; i < n.ops.length; i++) { const right = yield* ev(n.items[i + 1]); if (!compare(n.ops[i], left, right)) return false; left = right; }
        return true;
      }
    }
    throw E('expression inconnue.', '');
  }
  function* exec(body) { for (const s of body) yield* st(s); }
  function* loopBody(body) {
    try { yield* exec(body); } catch (e) { if (e === BRK) return 'break'; if (e === CNT) return 'continue'; throw e; }
    return null;
  }
  function* st(s) {
    ctx.line = s.line;
    switch (s.type) {
      case 'import':
        for (const m of s.names) {
          if (!(m in modules)) throw E(`le module « ${m} » n'existe pas dans le simulateur.`, 'Modules disponibles : machine (pour Pin) et time (pour sleep).');
          vars[m] = modules[m];
        }
        break;
      case 'from': {
        const mod = modules[s.mod];
        if (!mod) throw E(`le module « ${s.mod} » n'existe pas dans le simulateur.`, 'Modules disponibles : machine (pour Pin) et time (pour sleep).');
        if (s.star) Object.assign(vars, mod.attrs);
        else for (const x of s.names) {
          if (!(x in mod.attrs)) { const sg = closest(x, Object.keys(mod.attrs)); throw E(`le module « ${s.mod} » ne contient pas « ${x} ».`, sg ? `Tu voulais écrire « ${sg} » ? (attention aux majuscules)` : `Il contient : ${Object.keys(mod.attrs).join(', ')}`); }
          vars[x] = mod.attrs[x];
        }
        break;
      }
      case 'assign': {
        const v = yield* ev(s.value); ctx.line = s.line;
        vars[s.name] = v;
        if (v && v.kind === 'pin') { const p = board.pins.get(v.n); if (p && !p.label) p.label = s.name; }
        break;
      }
      case 'aug': {
        if (!(s.name in vars)) throw E(`« ${s.name} » n'existe pas encore.`, `Donne-lui d'abord une valeur, par exemple : ${s.name} = 0`);
        const v = yield* ev(s.value); vars[s.name] = binop(s.op, vars[s.name], v); break;
      }
      case 'expr': {
        const v = yield* ev(s.e);
        if (v && v.kind === 'fn' && s.e.type !== 'call') throw E(`il manque les parenthèses : ${exprText(s.e)}()`, 'Une action s\'écrit toujours avec des parenthèses, même vides. Exemple : led.on()');
        break;
      }
      case 'pass': break;
      case 'break': throw BRK;
      case 'continue': throw CNT;
      case 'while':
        for (;;) {
          ctx.line = s.line; yield TICK;
          if (!truthy(yield* ev(s.cond))) break;
          if ((yield* loopBody(s.body)) === 'break') break;
        }
        return;
      case 'for': {
        const it = yield* ev(s.it);
        for (const x of iterate(it)) {
          ctx.line = s.line; yield TICK;
          vars[s.v] = x;
          if ((yield* loopBody(s.body)) === 'break') break;
        }
        return;
      }
      case 'if': {
        for (const b of s.branches) { ctx.line = b.line; if (truthy(yield* ev(b.cond))) { yield TICK; yield* exec(b.body); return; } }
        yield TICK;
        if (s.orelse) yield* exec(s.orelse);
        return;
      }
    }
    yield TICK;
  }
  try { yield* exec(ast); } catch (e) {
    if (e === BRK || e === CNT) throw E(`« ${e === BRK ? 'break' : 'continue'} » ne s'utilise que dans une boucle while ou for.`, '');
    throw e;
  }
}

/* ---------------- exécution rapide (vérification) ---------------- */
export function simulate(src, { duration = 6000, script = [], maxSteps = 400000 } = {}) {
  const board = new Board();
  let ast;
  try { ast = compile(src); } catch (e) { return { board, error: e }; }
  const gen = program(ast, board);
  const sc = [...script].sort((a, b) => a.t - b.t); let si = 0, steps = 0;
  const apply = () => { while (si < sc.length && sc[si].t <= board.now) { board.inputs.set(sc[si].pin, sc[si].pressed); si++; } };
  apply();
  while (board.now < duration && steps < maxSteps) {
    let r;
    try { r = gen.next(); } catch (e) { return { board, error: e.py ? e : new PyError(String(e.message || e), null, '') }; }
    if (r.done) return { board, finished: true };
    steps++;
    board.now = r.value && r.value.sleep !== undefined ? board.now + r.value.sleep : board.now + 0.05;
    apply();
  }
  return { board, finished: false };
}

/* ---------------- exécution en direct (temps réel) ---------------- */
export function startLive(src, board, { onUpdate, onError, onEnd } = {}) {
  let ast;
  try { ast = compile(src); } catch (e) { onError && onError(e); return { stop() {} }; }
  const gen = program(ast, board);
  const t0 = performance.now();
  let wake = 0, stopped = false, raf = 0;
  function frame() {
    if (stopped) return;
    const now = performance.now() - t0;
    if (now >= wake) {
      board.now = Math.max(board.now, now);
      for (let steps = 0; steps < 4000; steps++) {
        let r;
        try { r = gen.next(); } catch (e) { stopped = true; onUpdate && onUpdate(); onError && onError(e.py ? e : new PyError(String(e.message || e), null, '')); return; }
        if (r.done) { stopped = true; onUpdate && onUpdate(); onEnd && onEnd(); return; }
        if (r.value && r.value.sleep !== undefined) { wake = board.now + r.value.sleep; board.now = wake; break; }
        board.now += 0.01;
      }
    }
    onUpdate && onUpdate();
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return { stop() { stopped = true; cancelAnimationFrame(raf); } };
}

/* ---------------- vérification d'un exercice ---------------- */
export function runCheck(step, code) {
  const r = simulate(code, step.sim || {});
  if (r.error) return { ok: false, error: r.error };
  const res = step.test(r.board, r);
  return res === true ? { ok: true } : { ok: false, msg: res || 'Ce n\'est pas encore ça : relis la consigne.' };
}
