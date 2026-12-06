/* « La naissance de la sérothérapie » — dessin animé en 8 scènes.
   Chaque réplique a un id : son fichier voix est public/audio/sero/<id>.mp3 (voix ElevenLabs).
   Si le fichier manque, le lecteur utilise la voix du téléphone, ou les sous-titres seuls. */

const K = '#2A2440'; // contour « dessin animé »
const st = (w = 2.5) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/* ---------- personnages ---------- */
function person(x, y, o = {}) {
  const s = o.s || 1, skin = o.skin || '#F2C9A5', hair = o.hair || '#4A3524', coat = o.coat || '#F7F7F2';
  const mouth = o.talk ? `<ellipse class="st-mouth" cx="0" cy="-87" rx="3.4" ry="2.6" fill="#7A2E2E"/>` : `<path d="M-3 -87 q3 2 6 0" fill="none" ${st(1.8)}/>`;
  const hairP = o.bald
    ? `<path d="M-16 -98 q-2 -10 4 -12 M16 -98 q2 -10 -4 -12" fill="none" stroke="${hair}" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M-17 -98 q-2 -20 17 -20 q19 0 17 20 q-6 -10 -17 -10 q-8 0 -17 10Z" fill="${hair}" ${st(2)}/>`;
  const must = o.mustache === 'big'
    ? `<path d="M0 -92 q-8 -4 -14 0 q-6 4 -12 -2 q4 8 12 7 q8 -1 14 -3 q6 2 14 3 q8 1 12 -7 q-6 6 -12 2 q-6 -4 -14 0Z" fill="${hair}" ${st(1.5)}/>`
    : o.mustache ? `<path d="M-9 -91 q4 -4 9 -1 q5 -3 9 1 q-4 3 -9 1 q-5 2 -9 -1Z" fill="${hair}"/>` : '';
  const beard = o.beard ? `<path d="M-12 -94 q2 18 12 24 q10 -6 12 -24 q-6 8 -12 8 q-6 0 -12 -8Z" fill="${o.beard}" ${st(1.5)}/>` : '';
  const glasses = o.glasses ? `<circle cx="-6" cy="-100" r="5" fill="none" ${st(1.6)}/><circle cx="6" cy="-100" r="5" fill="none" ${st(1.6)}/><path d="M-1 -100 h2" ${st(1.6)}/>` : '';
  const arm = o.arm === 'up'
    ? `<path d="M15 -74 q14 -10 22 -30" fill="none" stroke="${coat}" stroke-width="9" stroke-linecap="round"/><path d="M15 -74 q14 -10 22 -30" fill="none" ${st(1)} opacity=".4"/><circle cx="37" cy="-106" r="5" fill="${skin}" ${st(1.6)}/>`
    : `<path d="M16 -74 q8 18 6 36" fill="none" stroke="${coat}" stroke-width="9" stroke-linecap="round"/><circle cx="22" cy="-36" r="5" fill="${skin}" ${st(1.6)}/>`;
  return `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})"><g class="${o.cls || ''}">
    <ellipse cx="0" cy="1" rx="22" ry="4" fill="rgba(0,0,0,.18)"/>
    <rect x="-12" y="-32" width="9" height="31" fill="#3A3350" ${st(2)}/><rect x="3" y="-32" width="9" height="31" fill="#3A3350" ${st(2)}/>
    <ellipse cx="-8" cy="-1" rx="8" ry="4" fill="#1E1A2E"/><ellipse cx="8" cy="-1" rx="8" ry="4" fill="#1E1A2E"/>
    <path d="M-16 -74 q-8 18 -6 36" fill="none" stroke="${coat}" stroke-width="9" stroke-linecap="round"/><circle cx="-22" cy="-36" r="5" fill="${skin}" ${st(1.6)}/>
    <path d="M-20 -28 L-17 -76 Q0 -84 17 -76 L20 -28Z" fill="${coat}" ${st(2.2)}/>
    <path d="M-6 -80 L0 -64 L6 -80Z" fill="${o.tie || '#B3263A'}" ${st(1.5)}/>
    ${arm}
    <circle cx="0" cy="-98" r="16" fill="${skin}" ${st(2.2)}/>
    ${hairP}
    <circle cx="-6" cy="-100" r="2.2" fill="${K}"/><circle cx="6" cy="-100" r="2.2" fill="${K}"/>
    ${glasses}${beard}${mouth}${must}
  </g></g>`;
}
const BEHRING = { hair: '#5A3B22', mustache: 'big', coat: '#F7F7F2', tie: '#2F4F8F' };
const ROUX = { hair: '#9A9AA6', bald: true, beard: '#B9B9C4', glasses: true, coat: '#33395A', tie: '#F7F7F2' };

function cobaye(x, y, mood, s = 1) {
  const sick = mood === 'sick';
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${sick ? 'st-shiver' : 'st-bob'}">
    <ellipse cx="0" cy="2" rx="30" ry="5" fill="rgba(0,0,0,.15)"/>
    <ellipse cx="0" cy="-16" rx="30" ry="19" fill="${sick ? '#C9D9A0' : '#F2B36B'}" ${st()}/>
    <path d="M-10 -34 q8 10 0 34" fill="${sick ? '#E8F0D0' : '#FFF6E8'}" opacity=".9"/>
    <circle cx="22" cy="-24" r="4.5" fill="#E89AA8" ${st(1.5)}/>
    ${sick ? `<path d="M15 -20 l4 -2 M22 -22 l4 2" ${st(1.8)}/><path d="M16 -11 q5 -4 10 0" fill="none" ${st(1.8)}/><path d="M-26 -36 q-2 -6 2 -8" fill="none" stroke="#5FA8E8" stroke-width="2.5"/>` : `<circle cx="20" cy="-19" r="2.4" fill="${K}"/><path d="M16 -11 q5 4 10 0" fill="none" ${st(1.8)}/>`}
    <circle cx="29" cy="-14" r="2.4" fill="#C7607A"/>
  </g></g>`;
}

function horse(x, y, o = {}) {
  const c = o.sick ? '#B9A07E' : '#A0613A';
  const ab = (o.ab || 0);
  const spots = [[-30, -6], [-14, 4], [2, -8], [18, 2], [32, -10], [-22, 12], [10, 12], [40, 6], [-38, 4], [26, 14], [-6, -16], [44, -4]];
  return `<g transform="translate(${x} ${y}) scale(${o.s || 1})"><g class="${o.cls || ''}">
    <ellipse cx="0" cy="62" rx="62" ry="6" fill="rgba(0,0,0,.18)"/>
    <path d="M56 -6 q24 10 14 46" fill="none" stroke="#3B2416" stroke-width="8" stroke-linecap="round" class="st-tail"/>
    ${[-40, -24, 24, 40].map((lx) => `<rect x="${lx - 4.5}" y="10" width="9" height="50" rx="3" fill="${c}" ${st(2)}/><rect x="${lx - 5.5}" y="54" width="11" height="7" rx="2" fill="#2B1C12"/>`).join('')}
    <ellipse cx="0" cy="0" rx="58" ry="27" fill="${c}" ${st()}/>
    <path d="M-36 -12 L-60 -58 L-42 -68 L-16 -16Z" fill="${c}" ${st()}/>
    <ellipse cx="-72" cy="-54" rx="25" ry="11.5" transform="rotate(-32 -72 -54)" fill="${c}" ${st()}/>
    <path d="M-56 -70 l2 -15 l8 12Z" fill="${c}" ${st(2)}/>
    <path d="M-46 -70 Q-28 -42 -18 -12" fill="none" stroke="#3B2416" stroke-width="7" stroke-linecap="round"/>
    ${o.sick ? `<path d="M-72 -62 l4 3 m0 -3 l-4 3" ${st(1.8)}/>` : `<circle cx="-70" cy="-61" r="2.6" fill="${K}"/>`}
    <circle cx="-90" cy="-44" r="1.8" fill="${K}"/>
    ${spots.slice(0, ab).map(([sx, sy], i) => `<g transform="translate(${sx} ${sy}) rotate(${i * 47})"><path class="st-ab" d="M0 6 V0 M0 0 L-5 -6 M0 0 L5 -6" stroke="#FFE16B" stroke-width="3" stroke-linecap="round" fill="none"/></g>`).join('')}
  </g></g>`;
}

const syringe = (x, y, liq, a = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><rect x="-26" y="-6" width="40" height="12" rx="3" fill="#FFFFFF" ${st(2)}/><rect x="-22" y="-3.5" width="30" height="7" fill="${liq}"/><path d="M14 0 h16" ${st(2)}/><path d="M-26 -8 v16 M-26 0 h-12 M-38 -7 v14" ${st(2)}/></g>`;
const tube = (x, y, phase, s = 1, hit) => {
  // phase : 'blood' | 'sep'
  const sep = phase === 'sep';
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-16 -70 V30 a16 16 0 0 0 32 0 V-70" fill="rgba(255,255,255,.55)" ${st(2.4)}/>
    ${sep ? `<g ${hit ? 'data-hit="serum" class="st-hit"' : ''}><rect x="-13.5" y="-52" width="27" height="42" fill="#F6D769"/>${hit ? '' : ''}</g>
      <g ${hit ? 'data-hit="caillot" class="st-hit"' : ''}><path d="M-13.5 -10 V30 a13.5 13.5 0 0 0 27 0 V-10Z" fill="#8E1B2C"/></g>`
    : `<path d="M-13.5 -52 V30 a13.5 13.5 0 0 0 27 0 V-52Z" fill="#C2283F"/>`}
    <rect x="-19" y="-78" width="38" height="10" rx="3" fill="#7B8AB8" ${st(2)}/>
  </g>`;
};
const bacille = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-18" y="-7" width="36" height="14" rx="7" fill="#9BD36F" ${st(2)}/><path d="M-8 -2 l5 2 M8 -2 l-5 2" ${st(1.8)}/><path d="M-5 4 q5 -3 10 0" fill="none" ${st(1.6)}/></g>`;
const drop = (x, y, c = '#8B5CF6') => `<path d="M${x} ${y - 7} q6 8 0 12 q-6 -4 0 -12Z" fill="${c}" ${st(1.4)}/>`;
const sparkle = (x, y, d = 0) => `<path class="st-spark" style="animation-delay:${d}s" d="M${x} ${y - 9} l2.5 6.5 6.5 2.5 -6.5 2.5 -2.5 6.5 -2.5 -6.5 -6.5 -2.5 6.5 -2.5Z" fill="#FFD43B"/>`;
const bubble = (x, y, r, inner) => `<g class="st-pop"><circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" ${st()}/><circle cx="${x - r * 0.7}" cy="${y + r * 0.9}" r="6" fill="#FFFFFF" ${st(2)}/><circle cx="${x - r * 0.95}" cy="${y + r * 1.25}" r="3.5" fill="#FFFFFF" ${st(2)}/>${inner}</g>`;
const sign = (x, y, w, text, bg = '#FFF4D6') => `<g><rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="5" fill="${bg}" ${st(2)}/><text x="${x}" y="${y + 5}" text-anchor="middle" class="st-sign">${text}</text></g>`;
const kid = (x, y, mood, cls = '') => `<g transform="translate(${x} ${y})"><g class="${cls}">
  <circle cx="0" cy="0" r="13" fill="${mood === 'sick' ? '#EAD9C6' : '#F2C9A5'}" ${st(2)}/>
  <path d="M-13 -3 q2 -14 13 -14 q11 0 13 14 q-6 -7 -13 -7 q-7 0 -13 7Z" fill="#5A3B22"/>
  ${mood === 'sick' ? `<path d="M-7 -1 h4 M3 -1 h4" ${st(1.8)}/><ellipse cx="0" cy="6" rx="3" ry="2.2" fill="#7A2E2E"/><circle cx="-8" cy="4" r="2.4" fill="#F29BA8" opacity=".5"/>` : `<circle cx="-5" cy="-1" r="1.8" fill="${K}"/><circle cx="5" cy="-1" r="1.8" fill="${K}"/><path d="M-5 5 q5 5 10 0" fill="none" ${st(1.8)}/><circle cx="-9" cy="4" r="2.6" fill="#F29BA8" opacity=".7"/><circle cx="9" cy="4" r="2.6" fill="#F29BA8" opacity=".7"/>`}
</g></g>`;
const bed = (x, y, mood, cls) => `<g><rect x="${x - 40}" y="${y - 6}" width="80" height="26" rx="4" fill="#FFFFFF" ${st(2)}/><rect x="${x - 44}" y="${y - 26}" width="6" height="52" fill="#8C6A4F" ${st(2)}/><rect x="${x + 38}" y="${y - 12}" width="6" height="38" fill="#8C6A4F" ${st(2)}/><ellipse cx="${x - 24}" cy="${y - 8}" rx="14" ry="7" fill="#FFFFFF" ${st(2)}/>${kid(x - 22, mood === 'sick' ? y - 16 : y - 26, mood, cls)}<path d="M${x - 10} ${y - 10} h48 v18 h-48Z" fill="${mood === 'sick' ? '#9DB6E8' : '#8FD1A9'}" ${st(2)}/></g>`;

/* ---------- décors ---------- */
const room = (wall, floor) => `<rect width="360" height="220" fill="${wall}"/><rect y="168" width="360" height="52" fill="${floor}"/><line x1="0" y1="168" x2="360" y2="168" ${st(2)}/>`;
const windowF = (x, y, w, h, inner) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#BFE3FF" ${st(2.4)}/>${inner || ''}<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" ${st(2)}/><line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" ${st(2)}/></g>`;
const eiffel = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".85"><path d="M-22 0 L-4 -70 L-2 -100 L2 -100 L4 -70 L22 0 L13 0 Q0 -26 -13 0Z" fill="#7A6A8E"/><path d="M-12 -36 h24 M-7 -62 h14" stroke="#7A6A8E" stroke-width="4"/></g>`;

export const sero = {
  id: 'sero',
  title: 'La naissance de la sérothérapie',
  who: { n: 'Narratrice', b: 'Emil von Behring', r: 'Émile Roux' },
  scenes: [
    {
      id: 's1', place: 'Europe · fin du XIXe siècle', title: 'La diphtérie',
      lines: [
        { id: 'n1', who: 'n', text: 'Fin du dix-neuvième siècle. Dans toute l\'Europe, une maladie terrifie les familles : la diphtérie. Elle s\'attaque surtout aux enfants.' },
        { id: 'n2', who: 'n', text: 'Le coupable ? Une bactérie : le bacille diphtérique. Il fabrique un poison redoutable, la toxine diphtérique. La gorge se bouche, l\'enfant a du mal à respirer… et à l\'époque, aucun médicament ne peut le sauver.' }
      ],
      draw: ({ k }) => room('#F1DDB8', '#B7895E')
        + windowF(30, 30, 70, 70, `<rect x="30" y="30" width="70" height="70" fill="#27306B"/><circle cx="80" cy="50" r="10" fill="#FFF3B0"/>${sparkle(48, 46, 0.3)}`)
        + `<rect x="250" y="120" width="12" height="40" fill="#FFF7E0" ${st(2)}/><path d="M256 104 q8 8 0 16 q-8 -8 0 -16Z" fill="#FFB020" class="st-flame"/><rect x="236" y="158" width="40" height="10" fill="#8C6A4F" ${st(2)}/>`
        + bed(180, 150, 'sick', 'st-cough')
        + `<text x="128" y="104" class="st-kof">kof ! kof !</text>`
        + (k >= 1 ? bubble(290, 64, 50, `<circle cx="290" cy="64" r="44" fill="#FFE3E6"/>${bacille(270, 52, -20)}${bacille(304, 80, 25)}${bacille(300, 40, 10)}${[[262, 82], [318, 58], [282, 100], [322, 30]].map(([x, y], i) => `<g class="st-drip" style="animation-delay:${i * 0.4}s">${drop(x, y)}</g>`).join('')}<text x="290" y="128" text-anchor="middle" class="st-lab">toxine diphtérique</text>`) : ''),
      interact: { type: 'quiz', q: 'Qui fabrique le poison de la diphtérie ?', a: ['Le bacille diphtérique', 'Le cheval', 'Les globules blancs', 'Un champignon'], e: 'Le bacille diphtérique sécrète la toxine diphtérique.' }
    },
    {
      id: 's2', place: 'Berlin · 1890', title: 'L\'idée de Von Behring',
      lines: [
        { id: 'n3', who: 'n', text: 'Berlin, 1890. Un médecin chercheur, Emil von Behring, cherche un médicament capable d\'aider l\'organisme à lutter contre le bacille diphtérique.' },
        { id: 'b1', who: 'b', text: 'Certains animaux guérissent de la diphtérie… Et si leur sang contenait des substances anti-diphtériques ?' }
      ],
      draw: ({ k }) => room('#D8E8D2', '#8E9B7A')
        + windowF(230, 24, 100, 76, `<g fill="#8091B8"><rect x="244" y="64" width="72" height="36"/><rect x="240" y="56" width="80" height="10"/><rect x="270" y="44" width="20" height="12"/></g><g fill="#BFE3FF">${[252, 268, 284, 300].map((cx) => `<rect x="${cx}" y="72" width="8" height="28"/>`).join('')}</g>`)
        + `<rect x="20" y="40" width="150" height="8" fill="#8C6A4F" ${st(2)}/>${[[34, '#7FD1C8'], [60, '#F7A6C1'], [86, '#FFD36B'], [112, '#A6B8FF'], [140, '#9BD36F']].map(([fx, c]) => `<path d="M${fx} 40 v-14 h8 v14 l6 0 q0 -4 -6 -4" fill="none"/><path d="M${fx - 4} 40 l4 -16 h8 l4 16Z" fill="${c}" ${st(1.8)}/>`).join('')}`
        + `<rect x="30" y="120" width="210" height="10" fill="#8C6A4F" ${st(2)}/><rect x="40" y="130" width="8" height="38" fill="#8C6A4F" ${st(2)}/><rect x="222" y="130" width="8" height="38" fill="#8C6A4F" ${st(2)}/>`
        + `<g><rect x="70" y="112" width="30" height="8" fill="${K}"/><path d="M82 112 l6 -30 l8 2 l-6 28" fill="#4B5577" ${st(2)}/><rect x="84" y="74" width="12" height="10" rx="2" fill="#4B5577" ${st(2)}/></g>`
        + `<g class="st-bob2">${[[150, 112], [170, 112], [190, 112]].map(([tx, ty], i) => `<rect x="${tx - 5}" y="${ty - 30}" width="10" height="30" rx="5" fill="${i === 1 ? '#C2283F' : '#E9EDF7'}" ${st(1.8)}/>`).join('')}</g>`
        + person(270, 200, { ...BEHRING, talk: k === 1, s: 1.05, cls: 'st-bob' })
        + (k >= 1 ? bubble(176, 50, 34, `${cobaye(170, 66, 'ok', 0.7)}${drop(196, 34, '#C2283F')}<text x="166" y="38" class="st-q">?</text>`) : ''),
      interact: { type: 'quiz', q: 'Selon Von Behring, où se cache peut-être le remède ?', a: ['Dans le sang des animaux guéris', 'Dans la toxine diphtérique', 'Dans les antibiotiques', 'Dans la gorge des malades'], e: 'Il pense que le sang des animaux guéris contient des substances anti-diphtériques. (Les antibiotiques n\'existaient pas encore !)' }
    },
    {
      id: 's3', place: 'Le laboratoire · 1890', title: 'L\'expérience',
      lines: [
        { id: 'n4', who: 'n', text: 'Il prélève le sang d\'un animal guéri et le laisse coaguler. Il récupère la partie liquide : le sérum. Puis il l\'injecte à un animal malade… qui guérit !' },
        { id: 'b2', who: 'b', text: 'Le sérum transmet la protection ! L\'immunité est transférable par le sérum.' }
      ],
      draw: ({ k }) => room('#E6EEF9', '#9AA8C8')
        + `<rect x="10" y="140" width="340" height="12" fill="#8C6A4F" ${st(2)}/>`
        + cobaye(60, 138, 'ok') + `<text x="60" y="168" text-anchor="middle" class="st-lab">animal guéri</text>`
        + (k === 0
          ? `<g class="st-t1">${syringe(60, 96, '#C2283F', 0, 0.9)}</g>
             <g class="st-t2">${tube(180, 116, 'blood', 0.7)}</g><g class="st-t3">${tube(180, 116, 'sep', 0.7)}<text x="210" y="88" class="st-lab">sérum</text><text x="210" y="128" class="st-lab">caillot</text></g>
             <g class="st-t4">${syringe(250, 96, '#F6D769', 180, 0.9)}</g>
             <g class="st-t5">${cobaye(300, 138, 'sick')}</g><g class="st-t6">${cobaye(300, 138, 'ok')}${sparkle(280, 100, 0)}${sparkle(320, 96, 0.4)}</g>`
          : `${tube(180, 116, 'sep', 0.7)}${cobaye(300, 138, 'ok')}${sparkle(280, 100, 0)}${sparkle(322, 96, 0.5)}<g class="st-pop">${sign(180, 30, 300, 'L\'immunité est transférable par le sérum !', '#FFF4D6')}</g>`)
        + `<text x="300" y="168" text-anchor="middle" class="st-lab">animal malade</text>`
    },
    {
      id: 's4', place: 'Paris · Institut Pasteur · 1894', title: 'Le docteur Roux',
      lines: [
        { id: 'n5', who: 'n', text: 'Quatre ans plus tard, à Paris. Le docteur Émile Roux, disciple de Louis Pasteur, veut soigner les enfants. Mais pour cela, il faut beaucoup, beaucoup de sérum.' },
        { id: 'r1', who: 'r', text: 'Il nous faut un animal assez grand pour produire des litres de sérum… Un cheval !' }
      ],
      draw: ({ k }) => `<rect width="360" height="220" fill="#BFE3FF"/><circle cx="320" cy="34" r="16" fill="#FFE16B"/>` + eiffel(300, 150, 1)
        + `<rect x="0" y="150" width="360" height="70" fill="#C9B79A"/><line x1="0" y1="150" x2="360" y2="150" ${st(2)}/>`
        + `<rect x="16" y="40" width="190" height="112" fill="#E9D6B5" ${st(2.4)}/><path d="M10 40 L111 14 L212 40Z" fill="#B8826A" ${st(2.4)}/>${[34, 70, 140, 176].map((wx) => `<rect x="${wx}" y="62" width="18" height="26" fill="#5B7BB8" ${st(1.8)}/>`).join('')}<rect x="98" y="104" width="26" height="46" fill="#6B4A33" ${st(2)}/>`
        + sign(111, 98 - 4, 120, 'INSTITUT PASTEUR', '#FFF4D6').replace('st-sign', 'st-sign sm')
        + person(232, 196, { ...ROUX, talk: k === 1, cls: 'st-bob' })
        + (k >= 1 ? `<g class="st-in-right">${horse(318, 146, { s: 0.6 })}</g>` : ''),
      interact: { type: 'quiz', q: 'Pourquoi Roux choisit-il un cheval ?', a: ['C\'est un grand animal : il peut fournir des litres de sérum', 'Il court vite jusqu\'à l\'hôpital', 'Il n\'attrape jamais aucune maladie', 'Son sang ne coagule pas'], e: 'Un grand animal = beaucoup de sang, donc beaucoup de sérum.' }
    },
    {
      id: 's5', place: 'L\'écurie de l\'Institut · 1894', title: 'Le cheval hyper-immunisé',
      lines: [
        { id: 'n6', who: 'n', text: 'Roux injecte au cheval de la toxine diphtérique. D\'abord une toute petite dose, puis des doses croissantes et répétées, de plus en plus virulentes.' },
        { id: 'n7', who: 'n', text: 'Le cheval ne tombe pas malade : à chaque injection, son organisme fabrique de plus en plus d\'anticorps anti-diphtériques. Le cheval est hyper-immunisé !' }
      ],
      draw: ({ k, mode, game }) => {
        const g = game || { done: 0, oops: false };
        const ab = mode === 'interact' ? g.done * 3 : k >= 1 ? 12 : 0;
        return room('#E8C99A', '#C9A66B')
          + `<g opacity=".6">${[20, 60, 100, 140, 180, 220, 260, 300, 340].map((px) => `<line x1="${px}" y1="0" x2="${px}" y2="168" stroke="#B08850" stroke-width="3"/>`).join('')}</g>`
          + `<path d="M0 168 q20 -22 46 -8 q16 -18 40 0 q10 8 0 8Z" fill="#F0D36B" ${st(2)}/>`
          + horse(200, 104, { sick: g.oops, ab, cls: g.oops ? 'st-shiver' : 'st-bob' })
          + person(60, 200, { ...ROUX, arm: 'up', s: 0.9 }) + syringe(98, 100, '#8B5CF6', -20, 0.8)
          + (mode === 'interact' ? `<g transform="translate(300 24)"><rect x="0" y="0" width="22" height="120" rx="11" fill="#FFFFFF" ${st(2)}/><rect x="3" y="${3 + 114 * (1 - g.done / 4)}" width="16" height="${114 * g.done / 4}" rx="8" fill="#FFD43B" class="st-gauge"/><text x="11" y="138" text-anchor="middle" class="st-lab">anticorps</text></g>` : '')
          + (g.done === 4 ? `<g class="st-pop">${sign(200, 196, 190, 'Cheval hyper-immunisé !', '#FFE16B')}</g>${sparkle(110, 50)}${sparkle(290, 60, 0.3)}` : '')
          + (g.oops ? `<g class="st-pop">${sign(200, 196, 200, 'Aïe ! Trop fort d\'un coup…', '#FFD0D6')}</g>` : '');
      },
      interact: { type: 'doses' }
    },
    {
      id: 's6', place: 'L\'écurie · le prélèvement', title: 'Le sérum',
      lines: [
        { id: 'n8', who: 'n', text: 'On prélève alors du sang au cou du cheval. En coagulant, le sang se sépare : en bas, le caillot ; en haut, un liquide jaune clair, le sérum, rempli d\'anticorps.' }
      ],
      draw: ({ mode, tap }) => room('#E8C99A', '#C9A66B')
        + horse(110, 110, { ab: 12 })
        + (mode === 'interact'
          ? tube(260, 120, 'sep', 1.1, tap !== 'serum') + (tap === 'serum' ? `<g class="st-pop">${[[252, 72], [267, 86], [255, 100], [268, 68]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 50})"><path d="M0 6 V0 M0 0 L-5 -6 M0 0 L5 -6" stroke="#3B6FE0" stroke-width="3" stroke-linecap="round" fill="none"/></g>`).join('')}${sparkle(300, 40)}<text x="300" y="80" class="st-lab">sérum</text><text x="300" y="140" class="st-lab">caillot</text></g>` : '')
          : `<path d="M60 -10" /><g class="st-t1">${syringe(40, 70, '#C2283F', 30, 0.9)}</g><g class="st-t2">${tube(260, 120, 'blood', 1.1)}</g><g class="st-t3">${tube(260, 120, 'sep', 1.1)}<text x="296" y="80" class="st-lab">sérum</text><text x="296" y="140" class="st-lab">caillot</text></g>`),
      interact: { type: 'tap', q: 'Touche la partie du tube qui contient les anticorps.', ok: 'serum', bad: 'Non : ça, c\'est le caillot (les cellules du sang). Les anticorps sont dans le liquide jaune clair.' }
    },
    {
      id: 's7', place: 'Paris · Enfants-Malades · 1894', title: 'Les enfants guérissent',
      lines: [
        { id: 'r2', who: 'r', text: 'Injectez ce sérum aux enfants malades. Vite !' },
        { id: 'n9', who: 'n', text: 'Les anticorps du cheval neutralisent la toxine diphtérique. Les enfants guérissent ! La sérothérapie est née.' },
        { id: 'n10', who: 'n', text: 'Chez les enfants malades, la mortalité passe d\'environ 50 % à 25 % : elle est divisée par deux ! Et en 1901, Von Behring reçoit le tout premier prix Nobel de médecine.' }
      ],
      draw: ({ k }) => {
        if (k === 2) {
          return `<rect width="360" height="220" fill="#FFF7E6"/>`
            + `<line x1="40" y1="180" x2="220" y2="180" ${st(2)}/><rect x="60" y="80" width="50" height="100" fill="#FF7B85" ${st(2)} class="st-grow"/><rect x="140" y="130" width="50" height="50" fill="#5FD39B" ${st(2)} class="st-grow" style="animation-delay:.6s"/>`
            + `<text x="85" y="72" text-anchor="middle" class="st-big">≈ 50 %</text><text x="165" y="122" text-anchor="middle" class="st-big">≈ 25 %</text><text x="85" y="200" text-anchor="middle" class="st-lab">sans sérum</text><text x="165" y="200" text-anchor="middle" class="st-lab">avec le sérum</text><text x="130" y="30" text-anchor="middle" class="st-lab">mortalité des enfants malades</text>`
            + `<g class="st-pop" style="animation-delay:1.2s"><path d="M268 40 l-12 36 h24Z M292 40 l12 36 h-24Z" fill="#3B6FE0" ${st(2)}/><circle cx="280" cy="118" r="38" fill="#FFD43B" ${st(2.4)}/><circle cx="280" cy="118" r="28" fill="none" stroke="#E0A300" stroke-width="3"/><text x="280" y="114" text-anchor="middle" class="st-big">Nobel</text><text x="280" y="134" text-anchor="middle" class="st-lab">1901</text><text x="280" y="180" text-anchor="middle" class="st-lab">Von Behring</text></g>${sparkle(244, 92, 1.4)}${sparkle(318, 150, 1.8)}`;
        }
        const ok = k >= 1;
        return room('#DCEBF5', '#B9C7D6') + windowF(150, 26, 60, 50) + sign(278, 64, 150, 'Hôpital des Enfants-Malades', '#FFFFFF').replace('st-sign', 'st-sign sm')
          + bed(60, 150, ok ? 'ok' : 'sick', ok ? 'st-hop' : '') + bed(180, 150, ok ? 'ok' : 'sick', ok ? 'st-hop' : '') + bed(300, 150, ok ? 'ok' : 'sick', ok ? 'st-hop' : '')
          + (k === 0 ? person(250, 214, { ...ROUX, talk: true, arm: 'up', s: 0.85 }) + `<g transform="translate(270 108)"><rect x="-10" y="-18" width="20" height="30" rx="4" fill="#F6D769" ${st(2)}/><text x="0" y="2" text-anchor="middle" class="st-lab" style="font-size:7px">sérum</text></g>` : '')
          + (ok ? [[40, 100], [168, 96], [290, 100], [80, 120], [210, 118], [330, 124]].map(([x, y], i) => sparkle(x, y, i * 0.25)).join('') : '');
      },
      interact: { type: 'quiz', q: 'Que contient le sérum injecté aux enfants ?', a: ['Des anticorps anti-diphtériques fabriqués par le cheval', 'De la toxine diphtérique', 'Des bacilles atténués', 'Un antibiotique'], e: 'Les anticorps sont fabriqués par un AUTRE organisme (le cheval) : l\'immunité est passive.' }
    },
    {
      id: 's8', place: 'Aujourd\'hui', title: 'Et maintenant ?',
      lines: [
        { id: 'n11', who: 'n', text: 'Aujourd\'hui encore, on utilise la sérothérapie en urgence : après une piqûre de scorpion, une morsure de serpent, ou contre le tétanos.' },
        { id: 'n12', who: 'n', text: 'Retiens bien : la sérothérapie est un traitement curatif. On injecte un sérum qui contient des anticorps déjà fabriqués par un autre organisme. L\'immunité est passive : son action est immédiate, mais de courte durée.' }
      ],
      draw: ({ k }) => {
        if (k === 0) {
          const card = (x, inner, t, d) => `<g class="st-pop" style="animation-delay:${d}s"><rect x="${x - 52}" y="40" width="104" height="130" rx="14" fill="#FFFFFF" ${st(2.4)}/>${inner}<text x="${x}" y="156" text-anchor="middle" class="st-lab">${t}</text></g>`;
          return `<rect width="360" height="220" fill="#FFE9C7"/>`
            + card(64, `<g transform="translate(64 96)"><ellipse rx="22" ry="12" fill="#C98A3A" ${st(2)}/><path d="M18 -4 q22 -26 2 -40 q-6 6 -2 10" fill="none" stroke="#C98A3A" stroke-width="7" stroke-linecap="round"/><path d="M-20 -6 l-14 -12 M-20 6 l-14 12" ${st(3)}/></g>`, 'scorpion', 0)
            + card(180, `<path d="M140 120 q20 -30 40 0 t40 -10" fill="none" stroke="#3E9A4F" stroke-width="12" stroke-linecap="round"/><circle cx="216" cy="106" r="2.4" fill="${K}"/><path d="M224 108 l8 2 m-8 -2 l8 -4" stroke="#E5394B" stroke-width="2"/>`, 'serpent', 0.5)
            + card(296, `<g transform="translate(296 96) rotate(-30)"><rect x="-4" y="-30" width="8" height="56" fill="#9C5A2E" ${st(2)}/><rect x="-12" y="-36" width="24" height="8" rx="2" fill="#9C5A2E" ${st(2)}/><circle cx="2" cy="0" r="3" fill="#C9772E"/><circle cx="-1" cy="12" r="2.4" fill="#C9772E"/></g>`, 'tétanos', 1)
            + `<text x="180" y="200" text-anchor="middle" class="st-big">Sérothérapie d'urgence</text>`;
        }
        const chip = (y, t, c, d) => `<g class="st-in-left" style="animation-delay:${d}s"><rect x="40" y="${y - 16}" width="280" height="32" rx="16" fill="${c}" ${st(2)}/><text x="180" y="${y + 6}" text-anchor="middle" class="st-chip">${t}</text></g>`;
        return `<rect width="360" height="220" fill="#EAF2FF"/><text x="180" y="30" text-anchor="middle" class="st-big">Retiens bien !</text>`
          + chip(64, 'Traitement CURATIF', '#FFE16B', 0.2) + chip(104, 'Anticorps venant d\'un AUTRE organisme', '#BFE3FF', 1.6) + chip(144, 'Immunité PASSIVE', '#C9F2D8', 3.4) + chip(184, 'Action immédiate · courte durée', '#FFD0D6', 5.2);
      },
      interact: { type: 'quiz', q: 'La sérothérapie apporte une immunité…', a: ['Passive, immédiate mais de courte durée', 'Active et durable', 'Passive et durable toute la vie', 'Active mais tardive'], e: 'C\'est l\'inverse de la vaccination (active, tardive, durable).' }
    }
  ]
};

export const STORIES = { sero };
