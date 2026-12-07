/* Widgets d'arabe (درس اللغة · فرض التأليف 1) — vanilla JS, de droite à gauche.
   Chaque widget : (el, opts) => destroy() */
import { frame, $, $$, reduced } from './index.js';
import { sfx } from '../sfx.js';

const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ZWJ = '‍';
/* petit personnage (tête + buste), couleur au choix */
const person = (c, mirror) => `<svg viewBox="0 0 60 70" class="ar-pp"${mirror ? ' style="transform:scaleX(-1)"' : ''}><circle cx="30" cy="20" r="13" fill="${c}"/><path d="M8 68 C8 46 18 38 30 38 C42 38 52 46 52 68Z" fill="${c}"/><circle cx="35" cy="18" r="2.2" fill="#fff"/><path d="M33 26 Q37 28 40 25" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const envelope = '<svg viewBox="0 0 40 28" class="ak-env-i"><rect x="1" y="1" width="38" height="26" rx="5" fill="var(--gold)" stroke="var(--gold-d)" stroke-width="2"/><path d="M2 3 L20 16 L38 3" fill="none" stroke="var(--gold-d)" stroke-width="2.4" stroke-linejoin="round"/></svg>';

/* ======================= أركان الخطاب · وظائف اللغة ======================= */
const ARKAN = {
  bath: ['المتكلّم / الباث', 'هو الذي <b>يرسل</b> الرسالة: الشاعر، الكاتب، الأديب، المتحدّث…', 'جميل بن معمر'],
  mutalaqi: ['المستقبِل / المتلقّي', 'هو الذي <b>يستقبل</b> الرسالة ويتلقّاها.', 'الواشي'],
  risala: ['الرسالة', '<b>محتوى الخطاب</b>: ما يريد الباث أن يبلّغه إلى المتلقّي.', 'تمسّك جميل بحبّ بثينة'],
  lugha: ['اللغة', '<b>نظام مشترك</b> بين طرفي الرسالة يمكّنهما من التواصل.', 'العربية الفصحى'],
  qanat: ['القناة', 'الوسيلة التي <b>تُرسَل</b> بواسطتها الرسالة: الهواء الحامل للذبذبات الصوتية، الورق، الوسائل الحديثة…', 'الهواء الحامل للذبذبات الصوتية'],
  maqam: ['المقام / السياق', 'الإطار الذي قيل فيه الكلام: <b>الظروف والملابسات</b> التي تدعو المتكلّم إلى الكلام.', 'الشكوى']
};
const WADHAIF = {
  asl: ['التواصل والإبلاغ', 'الوظيفة <b>الأساسية</b> للّغة: نقل رسالة من الباث إلى المتلقّي.', 'الرسالة تنتقل من الباث إلى المتلقّي.', ['qanat', 'risala']],
  tabir: ['الوظيفة التعبيرية', 'تتحقّق بتركيز الباث على <b>ذاته</b> (الأنا) للتعبير عن مشاعره.', '«أنا حزينٌ لفراقك يا صديقي.»', ['bath']],
  tathir: ['الوظيفة التأثيرية', 'تتحقّق بالتركيز على <b>المتقبّل</b> للتأثير فيه.', '«انتبهْ! فالطريق خطيرة.»', ['mutalaqi']],
  marjia: ['الوظيفة المرجعية', 'تتحقّق بالتركيز على <b>السياق</b> (المرجع): الواقع الذي نتحدّث عنه.', '«تقع تونس في شمال إفريقيا.»', ['maqam']],
  jamal: ['الوظيفة الإنشائية / الجمالية', 'تتحقّق بالعناية بـ<b>شكل الرسالة</b> وجمالها، فتبتعد عن الكلام العادي.', '«الشمسُ ذهبٌ يذوب على البحر.»', ['risala']]
};

function takhatub(el, o = {}) {
  const wad = o.mode === 'wadhaif';
  const chips = wad ? WADHAIF : ARKAN;
  const w = frame(el, `<div class="ar-w">
    <div class="ak-scene">
      <div class="ak-maqam" data-k="maqam"><span class="ak-tag">المقام / السياق</span><span class="ak-ex"></span></div>
      <div class="ak-row">
        <div class="ak-p" data-k="bath">${person('var(--primary)')}<b>الباث</b><span class="ak-ex"></span><i class="ak-fx">❤</i></div>
        <div class="ak-chan" data-k="qanat">
          <svg viewBox="0 0 120 30" preserveAspectRatio="none" class="ak-wave"><path d="M0 15 Q10 3 20 15 T40 15 T60 15 T80 15 T100 15 T120 15" fill="none" stroke="var(--ink-2)" stroke-width="2.5" stroke-dasharray="5 5"/></svg>
          <div class="ak-env" data-k="risala">${envelope}<i class="ak-fx">✦</i></div>
          <span class="ak-tag">القناة</span>
        </div>
        <div class="ak-p" data-k="mutalaqi">${person('var(--orange)', true)}<b>المتلقّي</b><span class="ak-ex"></span><i class="ak-fx">!</i></div>
      </div>
      <div class="ak-lugha" data-k="lugha"><span>اللغة: نظام مشترك بين الطرفين</span><span class="ak-ex"></span></div>
    </div>
    <div class="ar-chips">${Object.entries(chips).map(([k, v], i) => `<button type="button" data-c="${k}" class="${i ? '' : 'on'}">${v[0]}</button>`).join('')}</div>
    <div class="ar-card"></div>
    <div class="w-row ar-acts"><button type="button" class="w-btn primary" data-a="send">أرسل الرسالة ✉</button>${wad ? '' : '<button type="button" class="w-btn" data-a="ex">مثال: جميل والواشي</button>'}</div>
  </div>`);
  const scene = $('.ak-scene', w), card = $('.ar-card', w), env = $('.ak-env', w);
  let ex = false, timer = 0;
  function pick(k) {
    $$('.ar-chips button', w).forEach((b) => b.classList.toggle('on', b.dataset.c === k));
    const v = chips[k];
    const hl = wad ? v[3] : [k];
    $$('[data-k]', scene).forEach((n) => n.classList.toggle('hl', hl.includes(n.dataset.k)));
    scene.dataset.f = wad ? k : '';
    card.innerHTML = `<b>${v[0]}</b><p>${v[1]}</p>${wad ? `<p class="ar-ex">${v[2]}</p>` : ex ? `<p class="ar-ex">في المثال: <b>${v[2]}</b></p>` : ''}`;
    card.classList.remove('w-fade'); void card.offsetWidth; card.classList.add('w-fade');
    if (wad && k === 'asl') send();
  }
  function send() {
    sfx.tap();
    env.classList.remove('fly'); void env.offsetWidth; env.classList.add('fly');
    clearTimeout(timer); timer = setTimeout(() => { $('[data-k="mutalaqi"]', scene).classList.add('got'); setTimeout(() => $('[data-k="mutalaqi"]', scene).classList.remove('got'), 900); }, reduced() ? 0 : 1500);
  }
  function setEx(on) {
    ex = on;
    $$('.ak-ex', scene).forEach((n) => { const k = n.parentElement.dataset.k; n.textContent = on ? ARKAN[k][2] : ''; });
    $('[data-a="ex"]', w).classList.toggle('on', on);
    pick($('.ar-chips button.on', w).dataset.c);
  }
  w.addEventListener('click', (e) => {
    const c = e.target.closest('[data-c]'); if (c) { sfx.tap(); pick(c.dataset.c); return; }
    const a = e.target.closest('[data-a]'); if (a) { if (a.dataset.a === 'send') send(); else { sfx.tap(); setEx(!ex); } return; }
    const k = !wad && e.target.closest('.ak-scene [data-k]'); if (k) { sfx.tap(); pick(k.dataset.k); }
  });
  pick(Object.keys(chips)[0]);
  return () => clearTimeout(timer);
}

/* ======================= أقسام الكلام ======================= */
const TREE = {
  k: 'الكلام', d: 'ينقسم الكلام إلى أساليب <b>خبرية</b> وأساليب <b>إنشائية</b>. المس كل فرع لتفتحه.',
  c: [
    { k: 'الخبر', cls: 'kh', d: 'كلام <b>يحتمل الصدق والكذب</b>: يصحّ أن نقول لقائله: صدقتَ أو كذبتَ.', c: [
      { k: 'مثبت', d: 'خالٍ من أدوات النفي.', ex: 'فشككتُ بالرمح الأصمّ ثيابَه' },
      { k: 'منفي', d: 'مسبوق بأداة نفي: ليس، لا، لم، لن، ما.', ex: 'ليس الكريمُ على القنا بمحرَّمِ' },
      { k: 'ابتدائي', d: 'خالٍ من أدوات التأكيد.', ex: 'تعلّق روحي روحَها قبل خلقنا' },
      { k: 'طلبي', d: 'مؤكَّد بأداة واحدة.', ex: 'لقد لجَّ ميثاقٌ من الله بيننا' },
      { k: 'إنكاري', d: 'مؤكَّد بأكثر من أداة.', ex: 'وإنّي لأستحيي…' }
    ] },
    { k: 'الإنشاء', cls: 'in', d: 'كلام <b>لا يحتمل الصدق والكذب</b>: لا يصحّ أن نقول لقائله: صدقتَ أو كذبتَ.', c: [
      { k: 'إنشاء طلبي', cls: 'sub', d: 'يُطلَب به شيء غير حاصل وقت الطلب.', c: [
        { k: 'الاستفهام', d: 'طلب الفهم.', ex: 'هل رأيتَ بثينة؟' },
        { k: 'الأمر', d: 'طلب القيام بالفعل.', ex: 'اقرأْ باسم ربّك الذي خلق' },
        { k: 'النهي', d: 'طلب الكفّ عن الفعل.', ex: 'لا تحسبنّ المجدَ زِقًّا وقينةً' },
        { k: 'النداء', d: 'طلب الإقبال.', ex: 'ألا يا عبادَ الله قوموا لتسمعوا' },
        { k: 'التمنّي', d: 'طلب أمر محبوب بعيد المنال.', ex: 'ليتَ الشبابَ يعود يومًا' }
      ] },
      { k: 'إنشاء غير طلبي', cls: 'sub', d: 'لا يُطلَب به شيء.', c: [
        { k: 'المدح والذمّ', d: 'نِعمَ وبِئسَ.', ex: 'نِعمَ الصديقُ الكتابُ' },
        { k: 'القسم', d: 'الحلف.', ex: 'واللهِ إنّي لأخو همّةٍ' },
        { k: 'التعجّب', d: 'ما أفعلَهُ!', ex: 'ما أجملَ الربيعَ!' }
      ] }
    ] }
  ]
};
function kalam(el) {
  const w = frame(el, '<div class="ar-w"><div class="kt"></div><div class="ar-card"></div></div>');
  const tree = $('.kt', w), card = $('.ar-card', w);
  const open = new Set(['']);
  const nodes = [];
  function render() {
    nodes.length = 0;
    const draw = (n, path, depth) => {
      const id = nodes.push(n) - 1;
      const kids = n.c && open.has(path);
      return `<div class="kt-n d${depth}"><button type="button" class="kt-b ${n.cls || ''}${n.c ? ' has' : ''}${open.has(path) && n.c ? ' open' : ''}" data-i="${id}" data-p="${path}">${n.k}${n.c ? `<small>${open.has(path) ? '−' : '+'}</small>` : ''}</button>${kids ? `<div class="kt-c">${n.c.map((x, i) => draw(x, path + '/' + i, depth + 1)).join('')}</div>` : ''}</div>`;
    };
    tree.innerHTML = draw(TREE, '', 0);
  }
  function show(n) {
    card.innerHTML = `<b>${n.k}</b><p>${n.d}</p>${n.ex ? `<p class="ar-ex">مثال: «${n.ex}»</p>` : ''}`;
    card.classList.remove('w-fade'); void card.offsetWidth; card.classList.add('w-fade');
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('.kt-b'); if (!b) return;
    sfx.tap();
    const n = nodes[+b.dataset.i], p = b.dataset.p;
    if (n.c) { if (open.has(p) && p) open.delete(p); else open.add(p); render(); }
    show(n);
  });
  render(); show(TREE);
  return () => {};
}

/* ======================= كاشف الصدق : خبر أم إنشاء ؟ ======================= */
const SIDQ = [
  ['تعلّق روحي روحَها قبل خلقنا.', 'kh', 0],
  ['الشمسُ تشرق من المغرب.', 'kh', -1],
  ['تونسُ بلدٌ في شمال إفريقيا.', 'kh', 1],
  ['ليس الكريمُ على القنا بمحرَّم.', 'kh', 0],
  ['إنّ حبَّ جميلٍ لبثينة لقدرٌ محتوم.', 'kh', 0],
  ['الماء يغلي في درجة مئة.', 'kh', 1],
  ['اقرأْ باسم ربّك الذي خلق.', 'in', 'أمر'],
  ['لا تحسبنّ المجدَ زِقًّا وقينةً.', 'in', 'نهي'],
  ['هل رأيتَ بثينةَ اليوم؟', 'in', 'استفهام'],
  ['يا عبادَ الله، قوموا لتسمعوا.', 'in', 'نداء وأمر'],
  ['ليت الشبابَ يعود يومًا.', 'in', 'تمنٍّ'],
  ['ما أجملَ الربيعَ!', 'in', 'تعجّب'],
  ['أعينيَّ جودا ولا تجمدا.', 'in', 'أمر ونهي']
];
function sidq(el) {
  const w = frame(el, `<div class="ar-w sd">
    <div class="sd-top"><span class="sd-n"></span><span class="sd-score">⭐ <b>0</b></span></div>
    <div class="sd-card"></div>
    <svg viewBox="0 0 220 140" class="sd-meter">
      <path d="M20 112 A90 90 0 0 1 200 112" fill="none" stroke="var(--line)" stroke-width="16" stroke-linecap="round"/>
      <path d="M20 112 A90 90 0 0 1 80 27" fill="none" stroke="var(--bad)" stroke-width="16" stroke-linecap="round" opacity=".85"/>
      <path d="M140 27 A90 90 0 0 1 200 112" fill="none" stroke="var(--ok)" stroke-width="16" stroke-linecap="round" opacity=".85"/>
      <text x="20" y="136" class="sd-t" text-anchor="middle">كذب</text><text x="200" y="136" class="sd-t" text-anchor="middle">صدق</text>
      <g class="sd-needle"><line x1="110" y1="112" x2="110" y2="34" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="112" r="9" fill="var(--ink)"/></g>
      <g class="sd-lock"><rect x="96" y="48" width="28" height="22" rx="5" fill="var(--purple)"/><path d="M102 48 v-6 a8 8 0 0 1 16 0 v6" fill="none" stroke="var(--purple)" stroke-width="4"/></g>
    </svg>
    <div class="sd-verdict"></div>
    <div class="sd-btns"><button type="button" class="w-btn sd-kh" data-g="kh">خبر</button><button type="button" class="w-btn sd-in" data-g="in">إنشاء</button></div>
  </div>`);
  const card = $('.sd-card', w), needle = $('.sd-needle', w), verdict = $('.sd-verdict', w), n = $('.sd-n', w), sc = $('.sd-score b', w), btns = $('.sd-btns', w);
  let deck = shuffle(SIDQ).slice(0, 8), i = 0, score = 0, busy = false, t1 = 0, t2 = 0;
  const setNeedle = (deg, cls) => { needle.style.transform = `rotate(${deg}deg)`; needle.setAttribute('class', 'sd-needle ' + (cls || '')); };
  function load() {
    w.classList.remove('locked');
    if (i >= deck.length) {
      card.innerHTML = `<b>انتهت الجولة!</b><br>${score} / ${deck.length}`;
      verdict.innerHTML = score === deck.length ? 'ممتاز! أنت كاشف حقيقي 🕵' : 'تذكّر: الخبر يحتمل الصدق والكذب، والإنشاء لا يحتملهما.';
      btns.innerHTML = '<button type="button" class="w-btn primary" data-r="1">جولة جديدة</button>';
      setNeedle(0); return;
    }
    const s = deck[i];
    n.textContent = `${i + 1} / ${deck.length}`;
    card.textContent = s[0];
    verdict.innerHTML = 'أهي جملة خبرية أم إنشائية؟ اختر ثمّ شغّل الكاشف.';
    btns.innerHTML = '<button type="button" class="w-btn sd-kh" data-g="kh">خبر</button><button type="button" class="w-btn sd-in" data-g="in">إنشاء</button>';
    setNeedle(0); busy = false;
  }
  function guess(g) {
    if (busy) return; busy = true;
    const s = deck[i], ok = g === s[1];
    $$('[data-g]', btns).forEach((b) => { b.disabled = true; b.classList.toggle('picked', b.dataset.g === g); });
    if (s[1] === 'kh') {
      setNeedle(-55, 'swing');
      t1 = setTimeout(() => {
        const deg = s[2] === 1 ? 62 : s[2] === -1 ? -62 : 0;
        setNeedle(deg, s[2] ? '' : 'both');
        verdict.innerHTML = `<b class="${ok ? 'g' : 'r'}">${ok ? 'صحيح!' : 'خطأ!'}</b> جملة <b>خبرية</b>: ${s[2] === 1 ? 'وهي هنا <b>صادقة</b>.' : s[2] === -1 ? 'وهي هنا <b>كاذبة</b>.' : 'تحتمل الصدق والكذب.'}`;
      }, reduced() ? 0 : 1100);
    } else {
      w.classList.add('locked'); setNeedle(0, 'stuck');
      verdict.innerHTML = `<b class="${ok ? 'g' : 'r'}">${ok ? 'صحيح!' : 'خطأ!'}</b> جملة <b>إنشائية</b> (${s[2]}): لا تحتمل الصدق ولا الكذب، فالكاشف لا يتحرّك!`;
    }
    if (ok) { score++; sc.textContent = score; sfx.ok(); } else sfx.bad();
    t2 = setTimeout(() => { btns.insertAdjacentHTML('beforeend', '<button type="button" class="w-btn primary" data-next="1">التالي ←</button>'); }, reduced() ? 0 : 1300);
  }
  w.addEventListener('click', (e) => {
    const g = e.target.closest('[data-g]'); if (g) return guess(g.dataset.g);
    if (e.target.closest('[data-next]')) { sfx.tap(); i++; load(); }
    if (e.target.closest('[data-r]')) { sfx.tap(); deck = shuffle(SIDQ).slice(0, 8); i = 0; score = 0; sc.textContent = 0; load(); }
  });
  load();
  return () => { clearTimeout(t1); clearTimeout(t2); };
}

/* ======================= ميزان التأكيد : أنواع الخبر ======================= */
const TOOLS = [['qasam', 'واللهِ'], ['inna', 'إنَّ'], ['lam', 'لـَ (اللام)']];
const LEVELS = [
  ['خبر ابتدائي', 'خالٍ من أدوات التأكيد', 'المخاطَب <b>خالي الذهن</b>: يكفيه الخبر كما هو.', '🙂'],
  ['خبر طلبي', 'مؤكَّد بأداة واحدة', 'المخاطَب <b>متردّد شاكّ</b>: نؤكّد له الخبر بأداة.', '🤔'],
  ['خبر إنكاري', 'مؤكَّد بأكثر من أداة', 'المخاطَب <b>منكِر</b>: نؤكّد له الخبر بأكثر من أداة.', '😤']
];
function taukid(el) {
  const w = frame(el, `<div class="ar-w tk">
    <p class="tk-s"></p>
    <div class="ar-chips tk-tools">${TOOLS.map(([k, t]) => `<button type="button" data-t="${k}">+ ${t}</button>`).join('')}</div>
    <div class="tk-gauge"><div class="tk-bar"><i></i></div><div class="tk-lv">${LEVELS.map((l) => `<span>${l[0]}</span>`).join('')}</div></div>
    <div class="tk-who"><span class="tk-face"></span><div class="ar-card tk-card"></div></div>
  </div>`);
  const on = new Set();
  const s = $('.tk-s', w), bar = $('.tk-bar i', w), face = $('.tk-face', w), card = $('.tk-card', w);
  function draw() {
    const q = on.has('qasam'), inna = on.has('inna'), lam = on.has('lam') && inna;
    if (!inna) on.delete('lam');
    const parts = [];
    if (q) parts.push('<mark class="new">واللهِ</mark>');
    if (inna) parts.push('<mark class="new">إنَّ</mark>', 'حُبَّ'); else parts.push('حُبُّ');
    parts.push('جميلٍ لبثينةَ');
    parts.push(lam ? `<mark class="new">لَ${ZWJ}</mark>${ZWJ}قَدَرٌ` : 'قَدَرٌ', 'محتومٌ.');
    s.innerHTML = parts.join(' ');
    const n = (q ? 1 : 0) + (inna ? 1 : 0) + (lam ? 1 : 0);
    const lv = Math.min(2, n);
    bar.style.width = ['12%', '52%', '100%'][lv];
    bar.dataset.lv = lv;
    $$('.tk-lv span', w).forEach((x, k) => x.classList.toggle('on', k === lv));
    face.textContent = LEVELS[lv][3];
    face.classList.remove('pop'); void face.offsetWidth; face.classList.add('pop');
    card.innerHTML = `<b>${LEVELS[lv][0]}</b> · ${LEVELS[lv][1]} (${['بلا أداة', 'أداة واحدة', 'أداتان', 'ثلاث أدوات'][n]})<p>${LEVELS[lv][2]}</p>${inna && !q && !lam ? '<p class="ar-ex">لاحظ: بعد «إنّ» صارت «حُبُّ» منصوبة: «حُبَّ».</p>' : ''}`;
    $$('.tk-tools button', w).forEach((b) => { b.classList.toggle('on', on.has(b.dataset.t)); b.disabled = b.dataset.t === 'lam' && !inna; });
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]'); if (!b || b.disabled) return;
    const k = b.dataset.t; if (on.has(k)) on.delete(k); else on.add(k);
    on.size ? sfx.ok() : sfx.tap();
    draw();
  });
  draw();
  return () => {};
}

/* ======================= الأساليب التأكيدية ======================= */
const ASALIB = [
  ['<m>الشقيُّ الشقيُّ</m> من كان مثلي في حساسيّتي ورقّة نفسي', 'الشابي', 'التوكيد اللفظي (تكرار اللفظ)'],
  ['إنَّ <m>من آفة المنطق</m> الكذبَ', '', 'تقديم خبر الناسخ على اسمه'],
  ['فـ<m>ما</m> المجدُ <m>إلّا</m> السيفُ والفتكةُ البِكرُ', 'المتنبي', 'أسلوب الحصر (ما… إلّا)'],
  ['<m>إنّما</m> العاجزُ من لا يستبدّ', 'عمر بن أبي ربيعة', 'أسلوب القصر (إنّما)'],
  ['السعادةُ <m>هي</m> أن تُقنِع نفسك بالقناعة', '', 'ضمير الفصل (هو، هي، هم…)'],
  ['ازدحم الشارعُ بالمارّة <m>ازدحامًا</m>', '', 'المفعول المطلق'],
  ['<m>ألا</m> يا عبادَ الله قوموا لتسمعوا', 'جميل', 'حرف التنبيه (ألا)'],
  ['أبى القلبُ <m>إلّا</m> حبَّ بثينة لم يُرِد سواها', 'جميل', 'أسلوب الحصر (النفي والاستثناء)'],
  ['<m>واللهِ</m> إنّي لأخو همّةٍ تسمو إلى المجد ولا تفتُر', '', 'القسم']
];
function asalib(el) {
  const w = frame(el, `<div class="ar-w as">
    <div class="as-top"><span class="as-n"></span><div class="w-dots">${ASALIB.map(() => '<span></span>').join('')}</div></div>
    <p class="as-s"></p><p class="as-who"></p>
    <div class="as-ans"></div>
    <div class="w-row ar-acts"><button type="button" class="w-btn" data-a="prev">→ السابق</button><button type="button" class="w-btn primary" data-a="show">اكشف الأسلوب 🔍</button><button type="button" class="w-btn" data-a="next">التالي ←</button></div>
  </div>`);
  let i = 0;
  const s = $('.as-s', w), who = $('.as-who', w), ans = $('.as-ans', w);
  function load() {
    const [t, a] = ASALIB[i];
    s.innerHTML = t.replace(/<m>/g, '<mark>').replace(/<\/m>/g, '</mark>');
    who.textContent = a ? '(' + a + ')' : '';
    ans.innerHTML = '<span class="as-q">؟</span>';
    w.classList.remove('shown');
    $('.as-n', w).textContent = `${i + 1} / ${ASALIB.length}`;
    $$('.w-dots span', w).forEach((d, k) => d.classList.toggle('on', k <= i));
  }
  w.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    sfx.tap();
    if (a.dataset.a === 'show') { w.classList.add('shown'); ans.innerHTML = `<b class="pop">${ASALIB[i][2]}</b>`; sfx.ok(); return; }
    i = (i + (a.dataset.a === 'next' ? 1 : ASALIB.length - 1)) % ASALIB.length; load();
  });
  load();
  return () => {};
}

/* ======================= صيغ الأمر ======================= */
const AMR = [
  { k: 'فعل الأمر', ex: '﴿وَ<m>أَقيموا</m> الصلاةَ وَ<m>آتوا</m> الزكاةَ﴾', frames: ['<span class="am-seg base final">أَقيموا</span>'], note: 'أبسط صيغة: <b>فعل الأمر</b> مباشرة.' },
  { k: 'لام الأمر + المضارع المجزوم', ex: '﴿ثمّ <m>لْيَقضوا</m> تفثَهم وَ<m>لْيُوفوا</m> نذورَهم وَ<m>لْيَطّوَّفوا</m> بالبيت العتيق﴾',
    frames: ['<span class="am-seg base">يُوفونَ</span>', `<span class="am-seg add">لْ${ZWJ}</span><span class="am-seg base">${ZWJ}يُوفو${ZWJ}</span><span class="am-seg drop">${ZWJ}نَ</span>`, `<span class="am-seg add">لْ${ZWJ}</span><span class="am-seg base">${ZWJ}يُوفو${ZWJ}</span><span class="am-seg drop gone">${ZWJ}نَ</span>`, '<span class="am-seg base final">لْيُوفوا</span>'],
    note: '«يُوفونَ» + لام الأمر ← «لْيُوفوا»: المضارع <b>مجزوم بحذف النون</b>.' },
  { k: 'اسم فعل الأمر', ex: '«<m>رُوَيدَكَ</m> لا يخدعنْك الربيعُ ** وصحوُ الفضاءِ وضوءُ الصباحِ» (الشابي)', frames: ['<span class="am-seg base">رُوَيدَكَ</span>', '<span class="am-seg base">رُوَيدَكَ</span><span class="am-seg mean">= تمهَّلْ</span>'], note: 'كلمة تدلّ على معنى فعل الأمر: رُوَيدَك = تمهّل، حَذارِ = احذَرْ، صَهْ = اسكُتْ.' },
  { k: 'المصدر النائب عن فعل الأمر', ex: 'قال الرسول ﷺ: «<m>رِفقًا</m> بالقوارير»', frames: ['<span class="am-seg base">رِفقًا</span>', '<span class="am-seg base">رِفقًا</span><span class="am-seg mean">= اُرفُقوا</span>'], note: 'مصدر منصوب يقوم مقام فعل الأمر: رِفقًا = ارفُقوا، صبرًا = اِصبِرْ.' }
];
function amr(el) {
  const w = frame(el, `<div class="ar-w am">
    <div class="ar-chips">${AMR.map((f, i) => `<button type="button" data-f="${i}" class="${i ? '' : 'on'}">${i + 1}. ${f.k}</button>`).join('')}</div>
    <div class="am-stage"><div class="am-word"></div></div>
    <p class="am-ex"></p>
    <div class="ar-card am-note"></div>
    <div class="w-row ar-acts"><button type="button" class="w-btn primary" data-a="play">أعد الحركة ▶</button></div>
    <p class="am-rule">الأمر: <b>طلب القيام بالفعل على وجه الاستعلاء والإلزام</b>.</p>
  </div>`);
  let cur = 0; const timers = [];
  const word = $('.am-word', w);
  function play() {
    timers.forEach(clearTimeout); timers.length = 0;
    const f = AMR[cur];
    const fr = reduced() ? [f.frames[f.frames.length - 1]] : f.frames;
    fr.forEach((h, k) => timers.push(setTimeout(() => { word.innerHTML = h; if (k === fr.length - 1 && fr.length > 1) sfx.ok(); }, k * 900)));
    $('.am-ex', w).innerHTML = f.ex.replace(/<m>/g, '<mark>').replace(/<\/m>/g, '</mark>');
    $('.am-note', w).innerHTML = `<b>${f.k}</b><p>${f.note}</p>`;
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]');
    if (b) { sfx.tap(); cur = +b.dataset.f; $$('[data-f]', w).forEach((x) => x.classList.toggle('on', x === b)); play(); return; }
    if (e.target.closest('[data-a="play"]')) { sfx.tap(); play(); }
  });
  play();
  return () => timers.forEach(clearTimeout);
}

/* ======================= صيغة النهي : لا الناهية + المضارع المجزوم ======================= */
const NAHY = [
  { v: 'تتعدّى', keep: 'تتعدَّ', drop: 'ى', how: 'مجزوم بـ<b>حذف حرف العلّة</b>', ex: '«اجلس حيث انتهى بك المجلس و<mark>لا تتعدَّ</mark> الرقاب» (ابن عبّاس)' },
  { v: 'تسقيني', keep: 'تسقِ', drop: 'ي', tail: 'ني', how: 'مجزوم بـ<b>حذف حرف العلّة</b> (الياء)', ex: '«<mark>لا تسقِني</mark> ماءَ الحياة بذلّةٍ» (عنترة)' },
  { v: 'يسخرُ', keep: 'يسخرْ', how: 'مجزوم بـ<b>السكون</b>', ex: '﴿<mark>لا يسخرْ</mark> قومٌ من قوم عسى أن يكونوا خيرًا منهم﴾' },
  { v: 'تقربون', keep: 'تقربو', drop: 'ن', tail: 'ا', how: 'مجزوم بـ<b>حذف النون</b>', ex: '﴿و<mark>لا تقربوا</mark> مالَ اليتيم إلّا بالتي هي أحسن﴾' },
  { v: 'تحسبُ', keep: 'تحسبَ', tail: 'نَّ', add: true, how: 'مؤكَّد بـ<b>نون التوكيد الثقيلة</b>', ex: '«<mark>لا تحسبنّ</mark> المجدَ زِقًّا وقينةً» (المتنبي)' }
];
function nahy(el) {
  const w = frame(el, `<div class="ar-w nh">
    <div class="ar-chips">${NAHY.map((x, i) => `<button type="button" data-v="${i}" class="${i ? '' : 'on'}">${x.v}</button>`).join('')}</div>
    <div class="nh-stage"><span class="nh-la">لا</span><span class="nh-v"></span></div>
    <p class="nh-how"></p>
    <p class="am-ex nh-ex"></p>
    <div class="w-row ar-acts"><button type="button" class="w-btn primary" data-a="play">أعد الحركة ▶</button></div>
    <p class="am-rule">النهي: <b>طلب الكفّ عن الفعل على وجه الاستعلاء والإلزام</b><br>صيغته: <b>لا الناهية + الفعل المضارع المجزوم</b> (وقد يؤكَّد بنون التوكيد).</p>
  </div>`);
  let cur = 0; const timers = [];
  const stage = $('.nh-stage', w), v = $('.nh-v', w);
  function play() {
    timers.forEach(clearTimeout); timers.length = 0;
    const x = NAHY[cur];
    stage.classList.remove('stamped');
    v.innerHTML = x.v;
    $('.nh-how', w).innerHTML = '…';
    $('.nh-ex', w).innerHTML = x.ex;
    const t = (ms, f) => timers.push(setTimeout(f, reduced() ? 0 : ms));
    t(500, () => { stage.classList.add('stamped'); sfx.tap(); });
    t(1100, () => {
      if (x.drop) v.innerHTML = `${x.keep}${ZWJ}<span class="nh-drop">${ZWJ}${x.drop}${x.tail ? ZWJ : ''}</span>${x.tail ? ZWJ + x.tail : ''}`;
      else if (x.add) v.innerHTML = `${x.keep}${ZWJ}<span class="nh-add">${ZWJ}${x.tail}</span>`;
      else v.innerHTML = `<span class="nh-add">${x.keep}</span>`;
    });
    t(1900, () => { const d = $('.nh-drop', v); if (d) d.classList.add('gone'); });
    t(2600, () => { v.innerHTML = `<span class="nh-final">${x.keep}${x.tail || ''}</span>`; $('.nh-how', w).innerHTML = x.how; sfx.ok(); });
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]');
    if (b) { sfx.tap(); cur = +b.dataset.v; $$('[data-v]', w).forEach((y) => y.classList.toggle('on', y === b)); play(); return; }
    if (e.target.closest('[data-a="play"]')) { sfx.tap(); play(); }
  });
  play();
  return () => timers.forEach(clearTimeout);
}

/* ======================= من يخاطب من ؟ المعاني البلاغية ======================= */
const MAANI = ['الاستعلاء والإلزام', 'الدعاء', 'الالتماس', 'النصح والإرشاد', 'التهديد والوعيد', 'التمنّي'];
/* [جملة, من يخاطب من, المعنى, مستوى المتكلّم, مستوى المخاطَب, شرح] — المستويات: 0 أدنى، 1 مساوٍ، 2 أعلى */
const MQ = [
  ['اقرأْ باسم ربّك الذي خلق', 'الله تعالى يخاطب الرسول ﷺ', 0, 2, 0, 'من الأعلى إلى الأدنى: هو المعنى الأصلي للأمر.'],
  ['أشفِقْ يا ربُّ واشدُدْ جميعَ الأجنحة المتكسّرة', 'جبران يخاطب ربّه', 1, 0, 2, 'من الأدنى إلى الأعلى: دعاء.'],
  ['ربّنا لا تؤاخذنا إن نسينا أو أخطأنا', 'العباد يخاطبون ربّهم', 1, 0, 2, 'من الأدنى إلى الأعلى: دعاء.'],
  ['قِفا نبكِ من ذكرى حبيبٍ ومنزلِ', 'امرؤ القيس يخاطب صاحبيه', 2, 1, 1, 'بين متساويين: التماس.'],
  ['خليليَّ عُوجا اليوم حتى تُسلِّما', 'جميل يخاطب صاحبيه', 2, 1, 1, 'بين متساويين: التماس.'],
  ['ولا تحسبي أنّي هجرتُكِ طائعًا', 'جميل يخاطب بثينة', 2, 1, 1, 'بين متساويين: التماس.'],
  ['عِشْ عزيزًا أو مُتْ وأنت كريمٌ', 'المتنبي يخاطب نفسه وغيره', 3, 2, 1, 'قائل حكيم يوجّه غيره: نصح وإرشاد.'],
  ['لا تُنفِقْ إلّا من الربح', 'أبٌ يعلّم ابنه التجارة', 3, 2, 1, 'قائل حكيم يوجّه غيره: نصح وإرشاد.'],
  ['لا تبنِ أحلامًا ولا أوهامًا', 'أحمد شوقي ينصح من يبني الملك', 3, 2, 1, 'قائل حكيم يوجّه غيره: نصح وإرشاد.'],
  ['حكِّمْ سيوفَك في رقاب العُذّلِ', 'عنترة يخاطب نفسه', 3, 2, 1, 'توجيه وحثّ: نصح وإرشاد.'],
  ['حَذارِ! فتحتَ الرماد اللهيب', 'الشابي يخاطب الطغاة', 4, 2, 1, 'إنذار بالعقاب: تهديد ووعيد.'],
  ['أعينيَّ جُودا ولا تجمُدا', 'الخنساء تخاطب عينيها', 5, 1, -1, 'تطلب شيئًا ممّا لا يعقل ولا يستجيب: تمنٍّ.']
];
function maqam(el) {
  const w = frame(el, `<div class="ar-w mq">
    <div class="sd-top"><span class="mq-n"></span><span class="sd-score">🔥 <b class="mq-st">0</b> · ⭐ <b class="mq-sc">0</b></span></div>
    <svg viewBox="0 0 300 168" class="mq-svg">
      <path d="M10 140 H100 V100 H190 V60 H290" fill="none" stroke="var(--line)" stroke-width="6" stroke-linejoin="round"/>
      <text x="55" y="160" class="mq-l">أدنى</text><text x="145" y="120" class="mq-l">مساوٍ</text><text x="240" y="80" class="mq-l">أعلى</text>
      <g class="mq-a" opacity="0"><line class="mq-line" stroke="var(--ink-2)" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#mqar)"/></g>
      <defs><marker id="mqar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="var(--ink-2)"/></marker></defs>
      <g class="mq-p mq-sp"><g transform="translate(-15 -36) scale(.5)">${person('var(--primary)').replace(/<\/?svg[^>]*>/g, '')}</g><text y="-40" class="mq-tag">المتكلّم</text></g>
      <g class="mq-p mq-li"><g transform="translate(-15 -36) scale(.5)">${person('var(--orange)').replace(/<\/?svg[^>]*>/g, '')}</g><text y="-40" class="mq-tag">المخاطَب</text></g>
    </svg>
    <div class="mq-card"><p class="mq-s"></p><p class="mq-who"></p></div>
    <div class="mq-opts"></div>
    <div class="ar-card mq-fb"></div>
  </div>`);
  let deck = shuffle(MQ).slice(0, 8), i = 0, score = 0, streak = 0, timer = 0;
  const sp = $('.mq-sp', w), li = $('.mq-li', w), line = $('.mq-line', w), arrow = $('.mq-a', w), opts = $('.mq-opts', w), fb = $('.mq-fb', w);
  const pos = (lv, li) => lv < 0 ? [60, 40] : lv === 0 ? [li ? 75 : 32, 136] : lv === 1 ? [li ? 172 : 116, 96] : [li ? 268 : 212, 56];
  const place = (g, lv, li) => { const [x, y] = pos(lv, li); g.style.transform = `translate(${x}px, ${y}px)`; g.classList.toggle('ghost', lv < 0); };
  function load() {
    fb.innerHTML = ''; fb.classList.remove('w-fade');
    arrow.setAttribute('opacity', 0);
    place(sp, 1); place(li, 1, true); w.classList.add('idle');
    if (i >= deck.length) {
      $('.mq-s', w).textContent = `انتهت الجولة: ${score} / ${deck.length}`;
      $('.mq-who', w).textContent = 'المعنى البلاغي يُستفاد من السياق: من يخاطب من؟';
      opts.innerHTML = '<button type="button" class="w-btn primary" data-r="1">جولة جديدة</button>';
      return;
    }
    const q = deck[i];
    $('.mq-n', w).textContent = `${i + 1} / ${deck.length}`;
    $('.mq-s', w).textContent = '«' + q[0] + '»';
    $('.mq-who', w).textContent = q[1];
    const choices = shuffle([q[2], ...shuffle(MAANI.map((_, k) => k).filter((k) => k !== q[2])).slice(0, 3)]);
    opts.innerHTML = choices.map((k) => `<button type="button" class="opt-btn" data-m="${k}">${MAANI[k]}</button>`).join('');
  }
  function answer(b) {
    const q = deck[i], k = +b.dataset.m, ok = k === q[2];
    $$('[data-m]', opts).forEach((x) => { x.disabled = true; if (+x.dataset.m === q[2]) x.classList.add('good'); else if (x === b) x.classList.add('badc'); });
    w.classList.remove('idle'); place(sp, q[3]); place(li, q[4], true);
    const [x1, y1] = pos(q[3]), [x2, y2] = pos(q[4], true);
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
    line.setAttribute('x1', x1 + dx / d * 16); line.setAttribute('y1', y1 - 22 + dy / d * 16); line.setAttribute('x2', x2 - dx / d * 18); line.setAttribute('y2', y2 - 22 - dy / d * 18);
    timer = setTimeout(() => arrow.setAttribute('opacity', 1), reduced() ? 0 : 600);
    if (ok) { score++; streak++; sfx.ok(); } else { streak = 0; sfx.bad(); }
    $('.mq-sc', w).textContent = score; $('.mq-st', w).textContent = streak;
    fb.innerHTML = `<b class="${ok ? 'g' : 'r'}">${ok ? (streak >= 3 ? 'سلسلة رائعة! 🔥' : 'أحسنت!') : 'انتبه!'}</b> المعنى: <b>${MAANI[q[2]]}</b>. ${q[5]}<div class="w-row" style="margin-top:8px"><button type="button" class="w-btn primary" data-next="1">التالي ←</button></div>`;
    fb.classList.add('w-fade');
  }
  w.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]'); if (b && !b.disabled) return answer(b);
    if (e.target.closest('[data-next]')) { sfx.tap(); i++; load(); }
    if (e.target.closest('[data-r]')) { sfx.tap(); deck = shuffle(MQ).slice(0, 8); i = 0; score = 0; streak = 0; $('.mq-sc', w).textContent = 0; $('.mq-st', w).textContent = 0; load(); }
  });
  load();
  return () => clearTimeout(timer);
}

/* ======================= أدوات الربط ======================= */
const EVENTS = ['حلّ الصيفُ', 'اصفرّت السنابلُ', 'جاء الحصّادون'];
const ZAMAN = {
  w: ['و', 'الجمع بين الأحداث <b>دون ترتيب</b>', '«رمينا الصنّارة في البحر <mark>و</mark>انتظرنا.»'],
  f: ['فـ', 'الجمع بين الأحداث <b>مع الترتيب</b>، والحدث الثاني يأتي <b>مباشرة</b> بعد الأول', '«حلّ الصيف <mark>فـ</mark>اصفرّت السنابل <mark>فـ</mark>جاء الحصّادون من كلّ فجّ عميق.»'],
  t: ['ثمّ', 'الجمع بين الأحداث <b>مع الترتيب والتراخي</b> (بعد مهلة)', '﴿لقد خلقنا الإنسان في أحسن تقويم <mark>ثمّ</mark> رددناه أسفل سافلين﴾']
};
const RABT = [
  ['و', 'رمينا الصنّارة في البحر <m>و</m>انتظرنا.', 'الجمع بين الأحداث دون ترتيب'],
  ['حتّى', 'أُكرِم المتبارون <m>حتّى</m> المقصّرون نالوا نصيبهم من الجوائز.', 'الغاية'],
  ['فـ', 'حلّ الصيف <m>فـ</m>اصفرّت السنابل <m>فـ</m>جاء الحصّادون.', 'الجمع مع الترتيب (التعقيب)'],
  ['فـ', 'عدلتَ <m>فـ</m>أمنتَ <m>فـ</m>نمتَ.', 'ربط السبب بالنتيجة'],
  ['فـ', 'كنّا في رحلة <m>فـ</m>منّا الرسّام ومنّا الأديب.', 'التفصيل'],
  ['ثمّ', 'خلقنا الإنسان في أحسن تقويم <m>ثمّ</m> رددناه أسفل سافلين.', 'الجمع مع الترتيب والتراخي'],
  ['أو', 'دُعيتُ إلى حفل <m>أو</m> أقمتُ في البيت عند القيلولة.', 'الشكّ'],
  ['إمّا', '<m>إمّا</m> حياةٌ <m>وإمّا</m> فلا.', 'التخيير'],
  ['بل', 'جرفني التيّار <m>بل</m> رماني الموج على الشاطئ.', 'الإضراب'],
  ['بل', 'صرعته الخيالات <m>بل</m> أتلفت عقله.', 'التأكيد'],
  ['لكنْ', 'إنّنا نحبّ الورود <m>لكنْ</m> نحبّ القمح أكثر.', 'الاستدراك'],
  ['أم', 'أتصطلي بالنار <m>أم</m> تفضّل صريع القرّ؟', 'تعيين أحد الأمرين'],
  ['أمّا', '<m>أمّا</m> الأحبّة فالبيداء دونهم.', 'التفصيل'],
  ['إذا', 'نام سهيل <m>فإذا</m> بقعقعة في أرجاء الغرفة.', 'الفجائية'],
  ['إذ', 'كنتُ هادئًا <m>إذ</m> دُعيت إلى مهمّة.', 'الفجائية'],
  ['إذن', 'اضطرمت النيران، <m>إذن</m> أتلفت المحاصيل.', 'الاستنتاج'],
  ['أي', 'أخذته يد المنون <m>أي</m> تُوفّي.', 'التفسير']
];
function rabt(el, o = {}) {
  if (o.mode === 'zaman') {
    const w = frame(el, `<div class="ar-w rz">
      <div class="ar-chips">${Object.entries(ZAMAN).map(([k, z], i) => `<button type="button" data-z="${k}" class="${i ? '' : 'on'}">${z[0]}</button>`).join('')}</div>
      <div class="rz-line"><div class="rz-axis"><span>الزمن ←</span></div><div class="rz-evs"></div></div>
      <div class="ar-card rz-card"></div>
      <div class="w-row ar-acts"><button type="button" class="w-btn primary" data-a="play">أعد الحركة ▶</button></div>
    </div>`);
    let cur = 'w'; const timers = [];
    const evs = $('.rz-evs', w);
    function play() {
      timers.forEach(clearTimeout); timers.length = 0;
      const z = ZAMAN[cur];
      $('.rz-card', w).innerHTML = `<b>${z[0]}</b>: ${z[1]}<p class="ar-ex">${z[2]}</p>`;
      let order = [0, 1, 2], slots = [0, 1, 2], gaps = [0, 450, 900];
      if (cur === 'w') { order = shuffle(order); slots = order.slice(); gaps = [0, 0, 0]; }
      if (cur === 't') gaps = [0, 1300, 2600];
      evs.className = 'rz-evs ' + cur;
      evs.innerHTML = order.map((e, k) => `<span class="rz-ev" style="--s:${slots[k]};--d:${reduced() ? 0 : gaps[k]}ms">${EVENTS[e]}</span>`).join('') + (cur === 't' ? `<i class="rz-hg" style="--s:0.5;--d:${reduced() ? 0 : 500}ms">⏳</i><i class="rz-hg" style="--s:1.5;--d:${reduced() ? 0 : 1800}ms">⏳</i>` : '');
      order.forEach((_, k) => timers.push(setTimeout(() => sfx.tap(), reduced() ? 0 : gaps[k])));
    }
    w.addEventListener('click', (e) => {
      const b = e.target.closest('[data-z]');
      if (b) { cur = b.dataset.z; $$('[data-z]', w).forEach((x) => x.classList.toggle('on', x === b)); play(); return; }
      if (e.target.closest('[data-a="play"]')) play();
    });
    play();
    return () => timers.forEach(clearTimeout);
  }
  const w = frame(el, `<div class="ar-w rd">
    <div class="rd-grid">${RABT.map((r, i) => `<button type="button" data-r="${i}">${r[0]}${RABT.filter((x) => x[0] === r[0]).length > 1 ? `<small>${RABT.slice(0, i + 1).filter((x) => x[0] === r[0]).length}</small>` : ''}</button>`).join('')}</div>
    <div class="rd-card"><p class="rd-s"></p><span class="rd-m"></span></div>
    <p class="muted small center">المس أداةً لترى مثالها ومعناها. بعض الأدوات لها أكثر من معنى!</p>
  </div>`);
  const pick = (i) => {
    $$('[data-r]', w).forEach((b) => b.classList.toggle('on', +b.dataset.r === i));
    const r = RABT[i];
    $('.rd-s', w).innerHTML = r[1].replace(/<m>/g, '<mark>').replace(/<\/m>/g, '</mark>');
    const m = $('.rd-m', w); m.textContent = r[2]; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop');
  };
  w.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) { sfx.tap(); pick(+b.dataset.r); } });
  pick(0);
  return () => {};
}

export const arWidgets = { takhatub, kalam, sidq, taukid, asalib, amr, nahy, maqam, rabt };
