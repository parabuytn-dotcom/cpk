import { useState } from 'preact/hooks';
import { Icon, Sheet, Btn } from '../components/ui.jsx';
import { CodePlayground } from '../components/Code.jsx';
import { back } from '../router.js';
import { sfx } from '../sfx.js';

export const EXAMPLES = [
  ['Allumer la LED', 'from machine import Pin\nled = Pin(2, Pin.OUT)\nled.value(1)\n'],
  ['Allumer 2 s', 'import time\nfrom machine import Pin\nled = Pin(2, Pin.OUT)\nled.value(1)\ntime.sleep(2)\nled.value(0)\n'],
  ['Clignoter 5 fois', 'import time\nfrom machine import Pin\nled = Pin(23, Pin.OUT)\nfor i in range(5):\n    led.on()\n    time.sleep(1)\n    led.off()\n    time.sleep(1)\n'],
  ['Deux LEDs', 'import time\nfrom machine import Pin\nled1 = Pin(2, Pin.OUT)\nled2 = Pin(23, Pin.OUT)\nwhile True:\n    led1.on()\n    led2.off()\n    time.sleep(1)\n    led1.off()\n    led2.on()\n    time.sleep(1)\n'],
  ['Bouton (TP2)', 'from machine import Pin\nX = Pin(13, Pin.OUT)\nY = Pin(14, Pin.IN)\nwhile True:\n    if Y.value() == 1:\n        X.value(1)\n    else:\n        X.value(0)\n'],
  ['Compteur', 'import time\nfrom machine import Pin\nY = Pin(14, Pin.IN)\nn = 0\nwhile True:\n    if Y.value() == 1:\n        n = n + 1\n        print("Appuis :", n)\n        time.sleep(0.3)\n']
];
const KEY = 'pingo:code-draft';
const load = () => { try { return localStorage.getItem(KEY) || EXAMPLES[0][1]; } catch { return EXAMPLES[0][1]; } };

const MEMO = [
  ['from machine import Pin', 'Importer Pin (toujours en haut)'], ['import time', 'Pouvoir attendre'],
  ['led = Pin(2, Pin.OUT)', 'Broche 2 en sortie (LED)'], ['Y = Pin(14, Pin.IN)', 'Broche 14 en entrée (bouton)'],
  ['led.value(1) / led.on()', 'Allumer'], ['led.value(0) / led.off()', 'Éteindre'], ['Y.value()', 'Lire le bouton : 1 ou 0'],
  ['time.sleep(1)', 'Attendre 1 seconde'], ['for i in range(5):', 'Répéter 5 fois'], ['while True:', 'Répéter pour toujours'],
  ['if … : / else:', 'Si… / sinon…'], ['== != < > <= >=', 'Comparer (True ou False)'], ['print("texte")', 'Afficher dans la console']
];

export function CodeLab() {
  const [code, setCode] = useState(load);
  const [help, setHelp] = useState(false);
  const save = (v) => { setCode(v); try { localStorage.setItem(KEY, v); } catch { /* */ } };
  return (
    <div class="screen code-lab">
      <header class="page-head">
        <button type="button" class="icon-btn" onClick={() => back('')} aria-label="Retour"><Icon name="back" /></button>
        <h1>Labo de code</h1>
        <button type="button" class="icon-btn" onClick={() => setHelp(true)} aria-label="Aide-mémoire"><Icon name="book" /></button>
      </header>
      <p class="muted center small">Écris du MicroPython, appuie sur <b>Lancer</b> : la carte ESP32 virtuelle exécute ton programme.</p>
      <div class="chips scroll-x">{EXAMPLES.map(([n, c]) => <button type="button" class="chip-tab" onClick={() => { sfx.tap(); save(c); }}>{n}</button>)}</div>
      <CodePlayground code={code} setCode={save} />
      <Sheet open={help} onClose={() => setHelp(false)}>
        <h2>Aide-mémoire MicroPython</h2>
        <div class="memo-list">{MEMO.map(([c, d]) => <div><code>{c}</code><span>{d}</span></div>)}</div>
        <Btn class="wide" onClick={() => setHelp(false)}>Compris</Btn>
      </Sheet>
    </div>
  );
}
