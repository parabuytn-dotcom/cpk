/* Widgets d'Informatique (ESP32 / MicroPython) — vanilla JS. Chaque widget : (el, opts) => destroy() */
import { frame, $, $$, reduced } from './index.js';

/* ---------- la carte ESP32 à explorer ---------- */
const PARTS = [
  { id: 'mcu', x: 186, y: 50, t: 'Le microcontrôleur', d: "C'est le <b>cerveau</b> de la carte (et du robot) : il exécute ton programme, ligne après ligne, très très vite." },
  { id: 'wifi', x: 42, y: 70, t: "L'antenne WiFi", d: "Elle permet à l'ESP32 de communiquer <b>sans fil</b> (WiFi et Bluetooth) : envoyer des données sur un téléphone, par exemple." },
  { id: 'gpio', x: 150, y: 16, t: 'Les broches (pins / GPIO)', d: "Chaque petite patte a un <b>numéro</b>. On y branche des composants : une LED, un bouton… Dans le programme, on choisit la broche avec <b>Pin(numéro, …)</b>." },
  { id: 'led', x: 236, y: 92, t: 'La LED interne (pin 2)', d: "Une petite LED bleue déjà soudée sur la carte, reliée à la <b>broche 2</b>. Pratique pour tester sans rien brancher : <b>Pin(2, Pin.OUT)</b>." },
  { id: 'usb', x: 292, y: 64, t: 'Le port USB', d: "Il sert à <b>alimenter</b> la carte et à <b>envoyer ton programme</b> depuis l'ordinateur (avec Thonny)." },
  { id: 'pwr', x: 236, y: 44, t: "Le voyant d'alimentation", d: "Cette LED rouge s'allume quand la carte reçoit du courant." }
];
function esp32(el) {
  const w = frame(el, `<svg class="w-svg" viewBox="0 0 320 140"></svg><div class="esp-info"></div><p class="w-cap muted small">Touche les points orange.</p>`);
  const svg = $('svg', w), info = $('.esp-info', w);
  const seen = new Set();
  let h = `<rect x="2" y="10" width="316" height="120" rx="10" fill="#1E2230"/>`;
  for (let i = 0; i < 19; i++) h += `<circle cx="${22 + i * 15.4}" cy="19" r="3.2" fill="#C9A227"/><circle cx="${22 + i * 15.4}" cy="121" r="3.2" fill="#C9A227"/>`;
  h += `<path d="M20 44 h10 v20 h8 v-20 h8 v20 h8 v-20 h8 v20" fill="none" stroke="#C9A227" stroke-width="3"/>
    <rect x="90" y="36" width="110" height="68" rx="5" fill="#B8BFCC" stroke="#8A93A6" stroke-width="2"/>
    <text x="145" y="76" text-anchor="middle" style="font:700 17px var(--f-display);fill:#4A5266">ESP32</text>
    <rect x="270" y="50" width="44" height="36" rx="4" fill="#C3C8D3"/>
    <circle cx="236" cy="48" r="6" fill="#FF4D5E"/><circle cx="236" cy="92" r="6" fill="#4D9BFF"/>`;
  PARTS.forEach((p, i) => { h += `<g class="esp-hs" data-i="${i}" role="button" tabindex="0" style="cursor:pointer"><circle class="ring" cx="${p.x}" cy="${p.y}" r="13"/><circle class="core" cx="${p.x}" cy="${p.y}" r="8"/></g>`; });
  svg.innerHTML = h;
  const pick = (i) => {
    seen.add(i); const p = PARTS[i];
    $$('.esp-hs', svg).forEach((g) => g.classList.toggle('on', seen.has(+g.dataset.i)));
    info.innerHTML = `<b class="w-h">${p.t}</b><p>${p.d}</p><small>Vus : ${seen.size}/${PARTS.length}</small>`;
  };
  svg.addEventListener('pointerdown', (e) => { const g = e.target.closest('.esp-hs'); if (g) pick(+g.dataset.i); });
  pick(0);
  return () => {};
}

/* ---------- capteur / actionneur ---------- */
function entreeSortie(el) {
  const w = frame(el, `<div class="io-row">
      <div class="io-col in"><span class="io-ic">👂</span><b>ENTRÉE · Pin.IN</b><small>Un <b>capteur</b> : l'ESP32 <b>écoute</b>.</small><em>bouton poussoir, capteur de lumière, de température…</em></div>
      <div class="io-chip">ESP32<br><small>cerveau</small></div>
      <div class="io-col out"><span class="io-ic">💪</span><b>SORTIE · Pin.OUT</b><small>Un <b>actionneur</b> : l'ESP32 <b>agit</b>.</small><em>LED, moteur, buzzer…</em></div>
    </div><div class="io-flow"><i></i><i></i></div>`);
  return () => {};
}

/* ---------- comparateur ---------- */
function comparateur(el) {
  const w = frame(el, `<div class="cmp-vars">
      <label>a = <b data-v="a">5</b><input type="range" min="0" max="10" value="5" data-k="a" aria-label="Valeur de a"></label>
      <label>b = <b data-v="b">3</b><input type="range" min="0" max="10" value="3" data-k="b" aria-label="Valeur de b"></label>
    </div><div class="cmp-grid"></div>`);
  const grid = $('.cmp-grid', w);
  const OPS = [['>', 'plus grand que'], ['<', 'plus petit que'], ['>=', 'plus grand ou égal'], ['<=', 'plus petit ou égal'], ['==', 'égal à'], ['!=', 'différent de']];
  function draw() {
    const a = +$('[data-k=a]', w).value, b = +$('[data-k=b]', w).value;
    $('[data-v=a]', w).textContent = a; $('[data-v=b]', w).textContent = b;
    grid.innerHTML = OPS.map(([o, n]) => {
      const r = o === '>' ? a > b : o === '<' ? a < b : o === '>=' ? a >= b : o === '<=' ? a <= b : o === '==' ? a === b : a !== b;
      return `<div class="cmp-row ${r ? 't' : 'f'}"><code>a ${o} b</code><small>${n}</small><span>${r ? 'True' : 'False'}</span></div>`;
    }).join('');
  }
  w.addEventListener('input', draw);
  draw();
  return () => {};
}

/* ---------- si / sinon (TP2) ---------- */
function siSinon(el) {
  const w = frame(el, `<svg class="w-svg" viewBox="0 0 360 250"></svg>
    <div class="w-row"><button type="button" class="vb-btn big" aria-label="Bouton : maintiens appuyé"><span></span></button><span class="w-cap ss-cap"></span></div>`);
  const svg = $('svg', w), btn = $('.vb-btn', w), cap = $('.ss-cap', w);
  let pressed = false, t = 0, alive = true;
  function draw() {
    const yes = pressed;
    const c = (on) => (on ? 'var(--ok)' : 'var(--line)');
    svg.innerHTML = `
      <rect x="110" y="8" width="140" height="34" rx="10" fill="var(--primary)"/><text x="180" y="30" text-anchor="middle" style="fill:#fff;font:800 13px var(--f-body)">while True: (répète)</text>
      <path d="M180 42 V60" stroke="var(--ink-soft)" stroke-width="3"/>
      <path d="M180 60 L262 100 L180 140 L98 100 Z" fill="var(--surface)" stroke="var(--orange)" stroke-width="3"/>
      <text x="180" y="96" text-anchor="middle" style="fill:var(--ink);font:800 12.5px ui-monospace,monospace">Y.value() == 1</text>
      <text x="180" y="114" text-anchor="middle" style="fill:var(--orange-d);font:900 13px var(--f-body)">${yes ? 'True' : 'False'}</text>
      <path d="M98 100 H40 V170" stroke="${c(yes)}" stroke-width="${yes ? 5 : 3}" fill="none"/><text x="52" y="92" style="fill:var(--ok-d);font:900 12px var(--f-body)">VRAI (if)</text>
      <path d="M262 100 H320 V170" stroke="${c(!yes)}" stroke-width="${!yes ? 5 : 3}" fill="none"/><text x="268" y="92" style="fill:var(--bad-d);font:900 12px var(--f-body)">FAUX (else)</text>
      <rect x="0" y="170" width="120" height="34" rx="10" fill="${yes ? 'var(--ok)' : 'var(--surface)'}" stroke="var(--ok)" stroke-width="2"/><text x="60" y="192" text-anchor="middle" style="fill:${yes ? '#fff' : 'var(--ink)'};font:800 12.5px ui-monospace,monospace">X.value(1)</text>
      <rect x="240" y="170" width="120" height="34" rx="10" fill="${!yes ? 'var(--bad)' : 'var(--surface)'}" stroke="var(--bad)" stroke-width="2"/><text x="300" y="192" text-anchor="middle" style="fill:${!yes ? '#fff' : 'var(--ink)'};font:800 12.5px ui-monospace,monospace">X.value(0)</text>
      <path d="M60 204 V232 H300 V204 M180 232 V244" stroke="var(--ink-soft)" stroke-width="2" fill="none" stroke-dasharray="5 4"/>
      <g transform="translate(180 222)">${yes ? '<circle r="18" fill="#FFD43B" opacity=".45"/>' : ''}<circle r="10" fill="${yes ? '#FFD43B' : '#C9D2E6'}" stroke="rgba(0,0,0,.25)" stroke-width="2"/></g>
      <circle cx="${yes ? 40 + 0 : 320}" cy="${100 + ((t * 60) % 70)}" r="5" fill="var(--orange)"/>`;
    cap.innerHTML = yes ? 'Bouton <b>appuyé</b> : Y.value() vaut <b>1</b>, la condition est <b class="g">True</b> → on exécute le <b>if</b> : la LED s\'allume.' : 'Bouton <b>relâché</b> : Y.value() vaut <b>0</b>, la condition est <b class="r">False</b> → on exécute le <b>else</b> : la LED s\'éteint.';
  }
  const set = (v) => (e) => { e.preventDefault(); pressed = v; btn.classList.toggle('down', v); };
  btn.addEventListener('pointerdown', set(true)); btn.addEventListener('pointerup', set(false)); btn.addEventListener('pointerleave', set(false)); btn.addEventListener('pointercancel', set(false));
  let last = performance.now();
  (function loop(now) { if (!alive) return; t += reduced() ? 0 : Math.min(0.05, (now - last) / 1000); last = now; draw(); requestAnimationFrame(loop); })(last);
  return () => { alive = false; };
}

/* ---------- la boucle for ---------- */
function boucle(el) {
  const w = frame(el, `<div class="bc-head"><code>for i in range(<b data-n>5</b>):</code><input type="range" min="1" max="8" value="5" aria-label="Nombre de tours"></div>
    <div class="bc-chips"></div>
    <div class="w-row"><div class="bc-led"></div><span class="w-cap bc-cap"></span></div>
    <div class="w-row"><button type="button" class="w-btn primary">▶ Rejouer</button></div>`);
  const chips = $('.bc-chips', w), led = $('.bc-led', w), cap = $('.bc-cap', w), range = $('input', w);
  let timer = null, k = 0;
  function play() {
    clearInterval(timer); const n = +range.value; $('[data-n]', w).textContent = n; k = 0;
    chips.innerHTML = Array.from({ length: n }, (_, i) => `<span>i = ${i}</span>`).join('');
    const step = () => {
      const tour = Math.floor(k / 2), on = k % 2 === 0;
      if (tour >= n) { clearInterval(timer); led.classList.remove('on'); cap.innerHTML = `Fini : la boucle a fait <b>${n} tours</b> (i est allé de 0 à ${n - 1}).`; $$('span', chips).forEach((c) => c.classList.add('done')); return; }
      $$('span', chips).forEach((c, j) => { c.classList.toggle('cur', j === tour); c.classList.toggle('done', j < tour); });
      led.classList.toggle('on', on);
      cap.innerHTML = `Tour n°${tour + 1} (i = ${tour}) : ${on ? 'led.on()' : 'led.off()'}`;
      k++;
    };
    step(); timer = setInterval(step, reduced() ? 250 : 500);
  }
  range.addEventListener('input', play);
  $('.w-btn', w).addEventListener('click', play);
  play();
  return () => clearInterval(timer);
}

export const infoWidgets = { esp32, entreeSortie, comparateur, siSinon, boucle };
