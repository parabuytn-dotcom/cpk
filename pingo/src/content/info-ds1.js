/* Informatique · Devoir de synthèse 1 — ESP32 et MicroPython (TP1 : la LED, TP2 : le bouton poussoir).
   Étapes spéciales : explain (ligne par ligne), code (écrire et tester sur la carte virtuelle). */
import { valueAt, pulses } from '../code/micropy.js';

const L = (title, html, extra = {}) => ({ t: 'learn', title, html, ...extra });
const Q = (q, a, e, extra = {}) => ({ t: 'qcm', q, a, e, ...extra });
const TF = (q, ok, e, extra = {}) => ({ t: 'tf', q, ok, e, ...extra });
const F = (q, a, hint, e) => ({ t: 'fill', q, a: Array.isArray(a) ? a : [a], hint, e, code: true });
const CARD = (front, back) => ({ t: 'flash', front, back });

const outPin = (b, n) => { const p = b.pins.get(n); if (!p) return `Le pin ${n} n'est pas créé : écris par exemple led = Pin(${n}, Pin.OUT).`; if (p.mode !== 'OUT') return `Le pin ${n} doit être une sortie : Pin(${n}, Pin.OUT).`; return null; };
const inPin = (b, n) => { const p = b.pins.get(n); if (!p) return `Le bouton (pin ${n}) n'est pas créé : écris Y = Pin(${n}, Pin.IN).`; if (p.mode !== 'IN') return `Le pin ${n} du bouton doit être une entrée : Pin(${n}, Pin.IN).`; return null; };

export const lab = 'code';

export const units = [
  {
    id: 'carte', title: 'La carte ESP32', sub: 'Systèmes embarqués · présentation', color: '#3F4A6B', dark: '#2A3350',
    lessons: [
      {
        id: 'n1', title: 'Découvrir la carte', icon: 'cpu', desc: 'Microcontrôleur, broches, capteurs et actionneurs.',
        steps: [
          L("Un petit ordinateur", "<p>L'<b class=\"r\">ESP32</b> est une carte électronique qu'on <b>programme</b> pour qu'elle commande des objets : allumer une LED, lire un bouton, piloter un robot…</p><p>On lui écrit des programmes en <b class=\"r\">MicroPython</b> (du Python pour les petites cartes), avec le logiciel <b>Thonny</b> sur l'ordinateur. En classe, on peut aussi la simuler sur l'ordinateur.</p>", { pingo: 'Bonne nouvelle : tu peux aussi coder directement dans Pingo, une carte virtuelle t\'attend !' }),
          L('Explore la carte', '<p>Touche chaque point pour découvrir à quoi il sert.</p>', { w: 'esp32' }),
          L('Écouter ou agir ?', "<p>Ce qu'on branche sur une broche est soit un <b>capteur</b>, soit un <b>actionneur</b> :</p>", { w: 'entreeSortie' }),
          CARD('<b>Pin.OUT</b> ?', '<b>Sortie</b> → pour un <b>actionneur</b><br>(LED, moteur, buzzer)<br><small>l\'ESP32 agit</small>'),
          CARD('<b>Pin.IN</b> ?', '<b>Entrée</b> → pour un <b>capteur</b><br>(bouton poussoir, capteur de lumière)<br><small>l\'ESP32 écoute</small>'),
          { t: 'sort', q: 'Capteur ou actionneur ?', groups: { cap: 'Capteur · entrée (Pin.IN)', act: 'Actionneur · sortie (Pin.OUT)' }, items: [['Bouton poussoir', 'cap'], ['Capteur de température', 'cap'], ['Capteur de lumière', 'cap'], ['Capteur de distance', 'cap'], ['LED', 'act'], ['Moteur', 'act'], ['Buzzer', 'act'], ['Afficheur', 'act']] },
          Q('Quel est le « cerveau » de la carte ESP32 ?', ['Le microcontrôleur', "L'antenne WiFi", 'Le port USB', 'La LED interne'], 'Il exécute le programme.'),
          Q('Une LED se branche sur une broche configurée en…', ['Pin.OUT (sortie)', 'Pin.IN (entrée)', 'Pin.LED', 'Pin.WIFI'], "La LED est un actionneur : l'ESP32 lui envoie un ordre."),
          Q('La LED interne de la carte est reliée à la broche…', ['2', '13', '14', '23'], 'Pin(2, Pin.OUT) pour l\'utiliser.'),
          TF('Un bouton poussoir est un actionneur.', false, "C'est un capteur : l'ESP32 lit son état (entrée, Pin.IN).")
        ]
      }
    ]
  },
  {
    id: 'led', title: 'TP1 · Commander une LED', sub: 'Sortie, temps et boucles', color: '#FF8A1F', dark: '#E06D00',
    lessons: [
      {
        id: 'n2', title: 'Allumer une LED', icon: 'bolt', desc: 'Ton tout premier programme.',
        steps: [
          { t: 'explain', title: 'Le programme « led.py »', html: '<p>Voici le programme du TP1. Touche chaque ligne pour comprendre ce qu\'elle fait.</p>', lines: [
            ['from machine import Pin', "On <b>importe</b> l'outil <b>Pin</b> depuis la bibliothèque <b>machine</b>. Sans cette ligne, Python ne connaît pas Pin. <b>Elle se met toujours en haut.</b>"],
            ['led = Pin(2, Pin.OUT)', "On crée une <b>variable</b> appelée <b>led</b> : c'est la broche <b>2</b>, réglée en <b>sortie</b> (Pin.OUT), car on veut lui envoyer un ordre."],
            ['led.value(1)', "On donne la valeur <b>1</b> à la broche : le courant passe, la LED <b>s'allume</b>. (0 l'éteint.)"]
          ] },
          L('Une variable, c\'est une boîte', "<p>Une <b class=\"r\">variable</b> est une boîte avec une étiquette, dans laquelle on range quelque chose.</p><p class=\"code-inline\"><b>led</b> = Pin(2, Pin.OUT)</p><ul><li>À gauche du <b>=</b> : le <b>nom</b> de la boîte (tu le choisis : led, X, Y, L, B, a, b…).</li><li>À droite : ce qu'on range dedans.</li><li>Attention : Python fait la différence entre <b>majuscules et minuscules</b> : <b>X</b> et <b>x</b> sont deux boîtes différentes !</li></ul>", { pingo: 'Le = range une valeur. Le == compare : on le verra dans le TP2.' }),
          { t: 'order', mono: true, q: 'Remets le programme dans le bon ordre', items: ['from machine import Pin', 'led = Pin(2, Pin.OUT)', 'led.value(1)'], e: "On importe d'abord, on crée la broche, puis on l'allume." },
          F('led = Pin(2, Pin.___)', 'OUT', 'La LED est une sortie', 'Pin.OUT en MAJUSCULES.'),
          F('from machine import ___', 'Pin', 'Ce qu\'on importe', 'Pin avec un P majuscule.'),
          { t: 'code', title: 'Allume la LED interne', html: '<p>Complète le programme pour <b>allumer la LED du pin 2</b>. Appuie sur <b>Lancer</b> pour voir la carte, puis sur <b>Vérifier</b>.</p>',
            start: 'from machine import Pin\nled = Pin(2, Pin.OUT)\n# écris ici la ligne qui allume la LED\n',
            solution: 'from machine import Pin\nled = Pin(2, Pin.OUT)\nled.value(1)\n',
            hint: 'Il manque une seule ligne : led.value(1)', sim: { duration: 1000 },
            test: (b) => outPin(b, 2) || (valueAt(b, 2, 900) === 1 || 'La LED du pin 2 reste éteinte : donne-lui la valeur 1 avec led.value(1).') },
          Q('Que fait led.value(0) ?', ["Elle éteint la LED", "Elle allume la LED", 'Elle crée la LED', 'Elle attend 0 seconde'], '0 = pas de courant = éteinte.'),
          TF('On peut écrire « From Machine Import Pin » avec des majuscules.', false, 'Python fait la différence : from machine import Pin, en minuscules (sauf Pin).')
        ]
      },
      {
        id: 'n3', title: 'Allumer, attendre, éteindre', icon: 'bolt', desc: 'import time et time.sleep (application 1).',
        steps: [
          L('Attendre avec time', "<p>Pour attendre, on utilise le module <b class=\"r\">time</b> :</p><ul><li><b>import time</b> tout en haut du programme ;</li><li><b>time.sleep(2)</b> : le programme <b>attend 2 secondes</b> avant de passer à la ligne suivante.</li></ul><p>Et deux raccourcis bien pratiques :</p><ul><li><b>led.on()</b> = led.value(1) → allume</li><li><b>led.off()</b> = led.value(0) → éteint</li></ul>"),
          { t: 'explain', title: 'Application 1', lines: [
            ['import time', 'On importe le module <b>time</b> pour pouvoir <b>attendre</b>.'],
            ['from machine import Pin', 'On importe <b>Pin</b> pour commander les broches.'],
            ['led = Pin(2, Pin.OUT)', 'La broche <b>2</b> (LED interne) en <b>sortie</b>.'],
            ['led.value(1)', 'On <b>allume</b> la LED.'],
            ['time.sleep(2)', 'On <b>attend 2 secondes</b>. Pendant ce temps, la LED reste allumée.'],
            ['led.value(0)', 'On <b>éteint</b> la LED. Fin du programme.']
          ] },
          { t: 'pairs', q: 'Associe chaque instruction à sa signification', pairs: [['led.value(1)', 'led.on()'], ['led.value(0)', 'led.off()'], ['time.sleep(2)', 'Attendre 2 secondes'], ['import time', 'Pouvoir mesurer le temps']] },
          { t: 'code', title: 'Allume puis éteins après 2 secondes', html: '<p>La LED s\'allume. Ajoute ce qu\'il faut pour qu\'elle <b>s\'éteigne au bout de 2 secondes</b>.</p>',
            start: 'from machine import Pin\nled = Pin(2, Pin.OUT)\nled.value(1)\n',
            solution: 'import time\nfrom machine import Pin\nled = Pin(2, Pin.OUT)\nled.value(1)\ntime.sleep(2)\nled.value(0)\n',
            hint: 'Ajoute import time tout en haut, puis à la fin : time.sleep(2) et led.value(0).', sim: { duration: 4000 },
            test: (b) => {
              const e = outPin(b, 2); if (e) return e;
              if (valueAt(b, 2, 500) !== 1) return "La LED doit d'abord être allumée.";
              if (valueAt(b, 2, 3500) !== 0) return 'La LED ne s\'éteint jamais : ajoute led.value(0) à la fin.';
              const p = pulses(b, 2)[0];
              if (!p || p.end - p.start < 1800 || p.end - p.start > 2300) return 'La LED doit rester allumée 2 secondes : utilise time.sleep(2) entre les deux.';
              return true;
            } },
          F('time.___(2)', 'sleep', 'Attendre 2 secondes'),
          Q('Où écrit-on « import time » ?', ['Tout en haut du programme', 'Tout en bas', 'Après time.sleep', "N'importe où, après l'avoir utilisé"], 'On importe avant d\'utiliser.'),
          Q('Combien de temps attend time.sleep(0.5) ?', ['Une demi-seconde', '5 secondes', '0,05 seconde', '50 secondes'], '0.5 seconde = une demi-seconde. Attention : en Python, on écrit 0.5 avec un point.')
        ]
      },
      {
        id: 'n4', title: 'Clignoter 5 fois', icon: 'refresh', desc: 'La boucle for et range (application 2).',
        steps: [
          L('Répéter avec for', "<p>Pour répéter des lignes un nombre précis de fois, on utilise la boucle <b class=\"r\">for</b> :</p><p class=\"code-inline\">for i in range(5):</p><ul><li><b>range(5)</b> donne 0, 1, 2, 3, 4 : <b>5 tours</b>.</li><li>Les lignes à répéter sont <b>décalées de 4 espaces</b> sous le for.</li><li>Ne pas oublier les deux-points <b>:</b> à la fin !</li></ul>", { w: 'boucle' }),
          { t: 'explain', title: 'Application 2', lines: [
            ['import time', 'Pour attendre.'],
            ['from machine import Pin', 'Pour commander les broches.'],
            ['led = Pin(23, Pin.OUT)', 'Cette fois, une LED <b>externe</b> branchée sur la broche <b>23</b>.'],
            ['for i in range(5):', 'On répète <b>5 fois</b> les 4 lignes décalées en dessous.'],
            ['    led.on()', 'On allume…'],
            ['    time.sleep(1)', '…on attend 1 seconde…'],
            ['    led.off()', '…on éteint…'],
            ['    time.sleep(1)', '…et on attend encore 1 seconde (sinon on ne verrait pas la LED éteinte).']
          ] },
          { t: 'code', title: 'Fais clignoter la LED 5 fois', html: '<p>La LED est sur le <b>pin 23</b>. Fais-la <b>clignoter 5 fois</b> : 1 seconde allumée, 1 seconde éteinte.</p>',
            start: 'import time\nfrom machine import Pin\nled = Pin(23, Pin.OUT)\n',
            solution: 'import time\nfrom machine import Pin\nled = Pin(23, Pin.OUT)\nfor i in range(5):\n    led.on()\n    time.sleep(1)\n    led.off()\n    time.sleep(1)\n',
            hint: 'for i in range(5): puis, décalées de 4 espaces : led.on(), time.sleep(1), led.off(), time.sleep(1).', sim: { duration: 14000 },
            test: (b) => {
              const e = outPin(b, 23); if (e) return e;
              const ps = pulses(b, 23);
              if (!ps.length) return 'La LED du pin 23 ne s\'allume jamais.';
              if (ps.some((p) => p.end - p.start < 200)) return 'Elle clignote trop vite pour être vue : ajoute time.sleep(1) après led.on() ET après led.off().';
              if (ps.length !== 5) return `La LED s'allume ${ps.length} fois au lieu de 5 : vérifie le nombre dans range(…).`;
              return true;
            } },
          Q('Combien de fois cette boucle affiche-t-elle « Pingo » ?', ['3', '2', '4', '0'], 'range(3) donne 0, 1, 2 : 3 tours.', { code: 'for i in range(3):\n    print("Pingo")' }),
          F('for i in ___(5):', 'range', 'Répéter 5 fois'),
          TF('Les lignes à répéter dans une boucle doivent être décalées vers la droite.', true, "C'est ce décalage (l'indentation, 4 espaces) qui dit à Python ce qui est « dans » la boucle."),
          Q('Qu\'est-ce qui manque dans cette ligne ?', ['Les deux-points « : » à la fin', 'Une parenthèse', 'Le mot while', 'Rien, elle est juste'], 'for i in range(5):', { code: 'for i in range(5)' })
        ]
      },
      {
        id: 'n5', title: 'Répéter à l\'infini', icon: 'refresh', desc: 'while True et deux LEDs (application 3).',
        steps: [
          L('while True : pour toujours', "<p><b class=\"r\">while True:</b> veut dire « <b>tant que c'est vrai</b> »… et True est <b>toujours</b> vrai : c'est une <b>répétition infinie</b>. Le programme tourne jusqu'à ce qu'on débranche la carte.</p><div class=\"memo\"><b>for i in range(5):</b> → répète 5 fois<br><b>while True:</b> → répète pour toujours</div><p class=\"note\">True s'écrit avec un <b>T majuscule</b>, while en minuscules.</p>"),
          { t: 'explain', title: 'Application 3 : deux LEDs à tour de rôle', lines: [
            ['import time', 'Pour attendre.'],
            ['from machine import Pin', 'Pour les broches.'],
            ['led1 = Pin(2, Pin.OUT)', 'La LED <b>interne</b> (pin 2).'],
            ['led2 = Pin(23, Pin.OUT)', 'La LED <b>externe</b> (pin 23).'],
            ['while True:', 'Répéter <b>pour toujours</b> ce qui est décalé en dessous.'],
            ['    led1.on()', 'LED 1 allumée…'],
            ['    led2.off()', '…LED 2 éteinte…'],
            ['    time.sleep(1)', '…pendant 1 seconde.'],
            ['    led1.off()', 'Puis on inverse : LED 1 éteinte…'],
            ['    led2.on()', '…LED 2 allumée…'],
            ['    time.sleep(1)', '…pendant 1 seconde. Et on recommence !']
          ] },
          { t: 'code', title: 'Les deux LEDs à tour de rôle', html: '<p>Termine la boucle pour que les deux LEDs s\'allument <b>chacune leur tour</b>, toutes les secondes.</p>',
            start: 'import time\nfrom machine import Pin\nled1 = Pin(2, Pin.OUT)\nled2 = Pin(23, Pin.OUT)\nwhile True:\n    led1.on()\n    led2.off()\n    time.sleep(1)\n    # à toi : inverse les deux LEDs, puis attends 1 seconde\n',
            solution: 'import time\nfrom machine import Pin\nled1 = Pin(2, Pin.OUT)\nled2 = Pin(23, Pin.OUT)\nwhile True:\n    led1.on()\n    led2.off()\n    time.sleep(1)\n    led1.off()\n    led2.on()\n    time.sleep(1)\n',
            hint: 'Ajoute, décalées de 4 espaces : led1.off(), led2.on(), time.sleep(1).', sim: { duration: 5000 },
            test: (b) => {
              const e = outPin(b, 2) || outPin(b, 23); if (e) return e;
              const s = [500, 1500, 2500, 3500].map((t) => [valueAt(b, 2, t), valueAt(b, 23, t)]);
              if (s.some(([a, c]) => a === c)) return 'À chaque instant, une LED doit être allumée et l\'autre éteinte.';
              if (s.some((x, i) => i && x[0] === s[i - 1][0])) return 'Les LEDs ne changent pas toutes les secondes : après time.sleep(1), inverse-les (led1.off(), led2.on()) puis attends encore 1 seconde.';
              return true;
            } },
          Q('Que fait ce programme ?', ['La LED clignote sans jamais s\'arrêter', 'La LED clignote 1 fois', 'La LED reste allumée', 'Il y a une erreur'], 'while True répète pour toujours.', { code: 'while True:\n    led.on()\n    time.sleep(1)\n    led.off()\n    time.sleep(1)' }),
          { t: 'pairs', q: 'Associe', pairs: [['while True:', 'Répéter pour toujours'], ['for i in range(5):', 'Répéter 5 fois'], ['time.sleep(1)', 'Attendre 1 seconde'], ['led.off()', 'Éteindre']] },
          F('while ___:', 'True', 'Répétition infinie', 'True avec un T majuscule.')
        ]
      },
      { id: 'n6', title: 'Défi : la LED', icon: 'trophy', boss: true, desc: 'Pin, value, sleep, for et while.', from: ['n1', 'n2', 'n3', 'n4', 'n5'], bank: 'l', n: 10 }
    ]
  },
  {
    id: 'bouton', title: 'TP2 · Le bouton poussoir', sub: 'Entrée et conditions', color: '#2F6BFF', dark: '#1E4FD6',
    lessons: [
      {
        id: 'n7', title: 'Si… sinon…', icon: 'target', desc: 'if / else et le programme du TP2.',
        steps: [
          L('Lire un bouton', "<p>Un bouton est un <b>capteur</b> : on le branche sur une broche en <b class=\"r\">entrée</b>, <b>Pin.IN</b>.</p><p class=\"code-inline\">Y = Pin(14, Pin.IN)</p><p><b>Y.value()</b> (avec les parenthèses vides) <b>lit</b> le bouton :</p><ul><li><b>1</b> quand on appuie,</li><li><b>0</b> quand on relâche.</li></ul>"),
          L('Prendre une décision', "<p>La <b class=\"r\">structure de contrôle conditionnelle</b> :</p><p class=\"code-inline\">if condition:<br>&nbsp;&nbsp;&nbsp;&nbsp;traitement 1<br>else:<br>&nbsp;&nbsp;&nbsp;&nbsp;traitement 2</p><ul><li><b>if</b> = « <b>si</b> » : si la condition est vraie, on fait le traitement 1.</li><li><b>else</b> = « <b>sinon</b> » : sinon, on fait le traitement 2.</li></ul><p>Maintiens le bouton bleu et regarde le chemin suivi :</p>", { w: 'siSinon' }),
          { t: 'explain', title: 'Le programme du TP2', lines: [
            ['from machine import Pin', 'On importe <b>Pin</b>.'],
            ['X = Pin(13, Pin.OUT)', '<b>X</b> : la LED, broche <b>13</b>, en <b>sortie</b> (actionneur).'],
            ['Y = Pin(14, Pin.IN)', '<b>Y</b> : le bouton, broche <b>14</b>, en <b>entrée</b> (capteur).'],
            ['while True:', 'On surveille le bouton <b>sans arrêt</b>.'],
            ['    if Y.value() == 1:', '<b>Si</b> le bouton vaut 1 (il est appuyé)… Note le <b>==</b> qui compare, et les <b>:</b> à la fin.'],
            ['        X.value(1)', '…alors on <b>allume</b> la LED. (Décalée de 8 espaces : elle est dans le if, qui est dans le while.)'],
            ['    else:', '<b>Sinon</b> (le bouton vaut 0)…'],
            ['        X.value(0)', '…on <b>éteint</b> la LED.']
          ] },
          { t: 'order', mono: true, q: 'Remets le programme du TP2 dans l\'ordre', items: ['from machine import Pin', 'X = Pin(13, Pin.OUT)', 'Y = Pin(14, Pin.IN)', 'while True:', 'if Y.value() == 1:', 'X.value(1)', 'else:', 'X.value(0)'] },
          { t: 'code', title: 'La LED obéit au bouton', html: '<p>Complète la boucle : <b>si</b> le bouton (pin 14) est appuyé, <b>allume</b> la LED (pin 13), <b>sinon éteins-la</b>. Lance, puis maintiens le bouton bleu pour tester !</p>',
            start: 'from machine import Pin\nX = Pin(13, Pin.OUT)\nY = Pin(14, Pin.IN)\nwhile True:\n    # si le bouton est appuyé, allume la LED, sinon éteins-la\n    pass\n',
            solution: 'from machine import Pin\nX = Pin(13, Pin.OUT)\nY = Pin(14, Pin.IN)\nwhile True:\n    if Y.value() == 1:\n        X.value(1)\n    else:\n        X.value(0)\n',
            hint: 'Remplace pass par : if Y.value() == 1: (puis X.value(1) décalé), else: (puis X.value(0) décalé).',
            sim: { duration: 3000, script: [{ t: 1000, pin: 14, pressed: true }, { t: 2000, pin: 14, pressed: false }] },
            test: (b) => {
              const e = outPin(b, 13) || inPin(b, 14); if (e) return e;
              if (valueAt(b, 13, 500) !== 0) return 'La LED est allumée alors que personne n\'appuie sur le bouton.';
              if (valueAt(b, 13, 1500) !== 1) return 'Quand on appuie sur le bouton, la LED (pin 13) doit s\'allumer.';
              if (valueAt(b, 13, 2600) !== 0) return 'Quand on relâche le bouton, la LED doit s\'éteindre : il manque peut-être le else.';
              return true;
            } },
          F('Y = Pin(14, Pin.___)', 'IN', 'Le bouton est une entrée'),
          F('if Y.value() ___ 1:', '==', 'Comparer : est-ce égal ?', 'Deux signes égal pour comparer.'),
          Q('Quelle ligne est correcte ?', ['if Y.value() == 1:', 'if Y.value() = 1:', 'if Y.value == 1', 'If Y.value() == 1:'], 'Les parenthèses, le == et les deux-points.', { mono: true }),
          TF('Le else a besoin d\'une condition, comme le if.', false, 'else s\'écrit seul : « else: ». Il s\'applique quand la condition du if est fausse.')
        ]
      },
      {
        id: 'n8', title: 'Les conditions', icon: 'pi', desc: 'True / False et les opérateurs de comparaison.',
        steps: [
          L('Une condition : True ou False', "<p>Une <b class=\"r\">condition</b> est une <b>expression booléenne</b> : elle vaut soit <b>True</b> (vrai), soit <b>False</b> (faux). Rien d'autre !</p><p>En Python, on compare avec les <b class=\"r\">opérateurs</b> :</p><ul><li><b>&gt;</b> plus grand · <b>&lt;</b> plus petit</li><li><b>&gt;=</b> plus grand ou égal · <b>&lt;=</b> plus petit ou égal</li><li><b>==</b> égal · <b>!=</b> différent (≠)</li></ul><p class=\"note\">Sur le tableau, « différent » était noté =! : attention, en Python on écrit bien <b>!=</b> (le ! en premier).</p>"),
          L('Joue avec les comparaisons', '<p>Change a et b, et regarde quelles conditions sont vraies.</p>', { w: 'comparateur' }),
          CARD('<b>=</b> ou <b>==</b> ?', '<b>=</b> range une valeur : x = 5<br><b>==</b> pose une question : x == 5 ?<br><small>(vaut True ou False)</small>'),
          { t: 'pairs', q: 'Associe chaque opérateur', pairs: [['==', 'égal à'], ['!=', 'différent de'], ['>=', 'plus grand ou égal'], ['<', 'plus petit que']] },
          Q('Si x = 7, que vaut x >= 7 ?', ['True', 'False', '7', 'Erreur'], '7 est bien plus grand OU égal à 7.', { mono: true }),
          Q('Si a = 4 et b = 4, que vaut a != b ?', ['False', 'True', '0', '8'], 'a et b sont égaux, donc « différents » est faux.', { mono: true }),
          Q('Qu\'affiche ce programme ?', ['grand', 'petit', 'grand puis petit', 'Rien'], '7 > 5 est True : on fait le if.', { code: 'x = 7\nif x > 5:\n    print("grand")\nelse:\n    print("petit")', mono: true }),
          Q('Qu\'affiche ce programme ?', ['petit', 'grand', 'Rien', 'Erreur'], '3 > 5 est False : on passe dans le else.', { code: 'x = 3\nif x > 5:\n    print("grand")\nelse:\n    print("petit")', mono: true }),
          { t: 'code', title: 'Le bouton à l\'envers', html: '<p>Change le programme pour que la LED soit <b>allumée quand on n\'appuie PAS</b> sur le bouton, et <b>éteinte quand on appuie</b>.</p>',
            start: 'from machine import Pin\nX = Pin(13, Pin.OUT)\nY = Pin(14, Pin.IN)\nwhile True:\n    if Y.value() == 1:\n        X.value(1)\n    else:\n        X.value(0)\n',
            solution: 'from machine import Pin\nX = Pin(13, Pin.OUT)\nY = Pin(14, Pin.IN)\nwhile True:\n    if Y.value() == 0:\n        X.value(1)\n    else:\n        X.value(0)\n',
            hint: 'Il suffit de changer la condition : Y.value() == 0 (ou Y.value() != 1).',
            sim: { duration: 3000, script: [{ t: 1000, pin: 14, pressed: true }, { t: 2000, pin: 14, pressed: false }] },
            test: (b) => {
              const e = outPin(b, 13) || inPin(b, 14); if (e) return e;
              if (valueAt(b, 13, 500) !== 1) return 'Quand personne n\'appuie, la LED doit être allumée.';
              if (valueAt(b, 13, 1500) !== 0) return 'Quand on appuie, la LED doit s\'éteindre.';
              if (valueAt(b, 13, 2600) !== 1) return 'Quand on relâche, la LED doit se rallumer.';
              return true;
            } },
          TF('« =! » est l\'opérateur « différent de » en Python.', false, 'C\'est != (le point d\'exclamation en premier).'),
          F('« différent de » s\'écrit : x ___ 3', '!=', 'Deux caractères')
        ]
      },
      { id: 'n9', title: 'Défi : le bouton', icon: 'trophy', boss: true, desc: 'Entrées, if / else, conditions.', from: ['n7', 'n8'], bank: 'b', n: 9 }
    ]
  },
  {
    id: 'final', title: 'Le grand défi', sub: 'Tout le devoir de synthèse', color: '#8B5CF6', dark: '#6D3FE0',
    lessons: [
      { id: 'z1', title: 'Le grand défi du devoir', icon: 'crown', boss: true, final: true, desc: '15 questions sur l\'ESP32, la LED et le bouton. Vise 3 étoiles !', from: ['n1', 'n2', 'n3', 'n4', 'n5', 'n7', 'n8'], bank: 'all', n: 15, sort: true }
    ]
  }
];

export const bank = [
  ['l', 'Le langage utilisé pour programmer l\'ESP32 en classe s\'appelle…', ['MicroPython', 'Scratch', 'HTML', 'Excel']],
  ['l', 'Le logiciel qui sert à envoyer le programme à la carte est…', ['Thonny', 'Word', 'Paint', 'Chrome']],
  ['l', 'Pour pouvoir utiliser time.sleep(), il faut d\'abord écrire…', ['import time', 'from machine import Pin', 'import sleep', 'time = 1']],
  ['l', 'Combien de tours fait for i in range(4) ?', ['4', '3', '5', '0']],
  ['l', 'led.on() est équivalent à…', ['led.value(1)', 'led.value(0)', 'led.off()', 'time.sleep(1)']],
  ['l', 'Pin.OUT sert pour…', ['Un actionneur (sortie)', 'Un capteur (entrée)', 'Le WiFi', 'Attendre']],
  ['b', 'Pin.IN sert pour…', ['Un capteur (entrée)', 'Un actionneur (sortie)', 'Une LED', 'Un moteur']],
  ['b', 'Une condition vaut toujours…', ['True ou False', '0 ou 10', 'IN ou OUT', 'Pin ou time']],
  ['b', 'Quand on appuie sur le bouton, Y.value() vaut…', ['1', '0', 'True:', 'Pin.IN']],
  ['b', 'Dans if … else, le bloc else s\'exécute quand…', ['La condition est fausse', 'La condition est vraie', 'Toujours', 'Jamais']],
  ['b', 'Quel opérateur veut dire « plus petit ou égal » ?', ['<=', '=<', '<', '=!']]
];

export const sortGame = {
  q: 'Capteur ou actionneur ?',
  groups: { cap: 'Capteur · Pin.IN', act: 'Actionneur · Pin.OUT' },
  items: [['Bouton poussoir', 'cap'], ['Capteur de lumière', 'cap'], ['Capteur de température', 'cap'], ['LED', 'act'], ['Moteur', 'act'], ['Buzzer', 'act']]
};
