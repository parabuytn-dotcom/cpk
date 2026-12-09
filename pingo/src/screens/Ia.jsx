import { useEffect, useRef, useState } from 'preact/hooks';
import { Btn, Icon, Sheet } from '../components/ui.jsx';
import { t, lang } from '../i18n.js';
import { Penguin } from '../components/Penguin.jsx';
import { exams, getSubject } from '../content/catalog.js';
import { useStore, setState } from '../store.js';
import { api } from '../api.js';
import { back, go } from '../router.js';
import { sfx } from '../sfx.js';

const KEY = 'pingo:ia';
const GKEY = 'pingo:gkey'; // clé Gemini personnelle : reste sur ce téléphone, jamais enregistrée par Pingo
export const getGKey = () => { try { return localStorage.getItem(GKEY) || ''; } catch { return ''; } };
const setGKey = (k) => { try { if (k) localStorage.setItem(GKEY, k); else localStorage.removeItem(GKEY); } catch { /* */ } };
const KEY_RE = /^[A-Za-z0-9_\-]{30,80}$/;
const ready = exams.filter((e) => e.data);
const label = (e) => `${getSubject(e.subject).name} · ${e.short}`;
const loadAll = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const saveAll = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* plein ou privé */ } };

const ERR = {
  no_credits: 'Tu n\'as plus de questions à Pingo IA. Recharge dans la boutique !',
  slow_down: 'Doucement ! Tu as posé beaucoup de questions cette heure-ci. Réessaie dans un moment.',
  not_configured: 'Pingo IA se prépare… Reviens très bientôt !',
  ai_down: 'Pingo IA ne répond pas pour l\'instant. Ta question ne t\'a rien coûté, réessaie.',
  empty: 'Pingo IA n\'a pas su répondre. Ta question ne t\'a rien coûté, reformule-la.',
  bad_token: 'Reconnecte-toi pour utiliser Pingo IA.',
  bad_key: 'Ta clé Gemini ne marche pas. Vérifie-la dans « Ma clé Gemini » ou retire-la.',
  key_quota: 'Ta clé Gemini a atteint sa limite gratuite pour le moment. Réessaie plus tard ou retire ta clé.'
};

/* mise en forme simple et sûre : on échappe tout, puis **gras** et listes « - » */
function rich(text) {
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const lines = esc.split('\n');
  let html = '', list = false;
  for (const raw of lines) {
    const l = raw.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
    const m = /^\s*(?:[-•*]|\d+[.)])\s+(.*)$/.exec(l);
    if (m) { if (!list) { html += '<ul>'; list = true; } html += `<li>${m[1]}</li>`; continue; }
    if (list) { html += '</ul>'; list = false; }
    html += l.trim() ? `<p>${l.replace(/^#+\s*/, '')}</p>` : '';
  }
  return html + (list ? '</ul>' : '');
}

async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const url = c.toDataURL('image/jpeg', 0.8);
  return { mime: 'image/jpeg', data: url.split(',')[1], url };
}

const SUGGEST = {
  _: ['Fais-moi un résumé du cours en 5 points', 'Pose-moi 3 questions pour m\'entraîner', 'Quelles sont les définitions à connaître par cœur ?'],
  'svt-dc1': ['Quelle est la différence entre une bactérie et un virus ?', 'Explique-moi la phagocytose simplement'],
  'svt-ds1': ['Vaccin ou sérum : c\'est quoi la différence ?', 'Explique-moi les étapes de la réaction inflammatoire'],
  'pc-dc1': ['Comment calculer une charge avec |q| = n × e ?', 'C\'est quoi la différence entre un atome et un ion ?'],
  'fr-ds1': ['Quelle différence entre épithète et apposition ?', 'Explique-moi qui, que, dont, où'],
  'fr-dc1': ['Quand utiliser l\'imparfait ou le passé simple ?', 'Donne-moi des exemples de subordonnées de temps'],
  'info-ds1': ['Explique-moi une boucle while en MicroPython', 'Comment lire l\'état d\'un bouton sur l\'ESP32 ?'],
  'techno-ds1': ['C\'est quoi la matière d\'œuvre ?', 'Comment lire un dessin d\'ensemble ?']
};

export function IaChat({ exam: exam0, prefill, onClose, embedded }) {
  const s = useStore(); const p = s.player || {};
  const [exam, setExam] = useState(exam0 || s.lastExam || '');
  const [all, setAll] = useState(loadAll);
  const msgs = all[exam || '_'] || [];
  const [text, setText] = useState(prefill || '');
  const [img, setImg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const list = useRef(null);
  const credits = p.ai ?? 0;
  const [gkey, setGk] = useState(getGKey);
  const [keyOpen, setKeyOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const unlimited = !!gkey;

  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [msgs.length, busy, msgs[msgs.length - 1]?.t]);
  const put = (k, arr) => setAll((o) => { const n = { ...o, [k]: arr.slice(-40) }; saveAll(n); return n; });

  const ask = async (q) => {
    q = (q ?? text).trim();
    if ((!q && !img) || busy) return;
    if (credits < 1 && !unlimited) { setErr(ERR.no_credits); return; }
    const k = exam || '_';
    const mine = { r: 'u', t: q || 'Aide-moi avec cette photo.', img: img ? img.url : null };
    const hist = [...msgs, mine];
    put(k, [...hist, { r: 'm', t: '' }]);
    setText(''); setErr(''); setBusy(true); sfx.tap();
    const image = img; setImg(null);
    let out = '', finished = false;
    const cut = () => put(k, [...hist, { r: 'm', t: out, cut: true }]);
    try {
      const res = await api.ia(s.token, exam, hist.map((m) => ({ r: m.r, t: m.t })), image && { mime: image.mime, data: image.data }, { lang: lang(), key: gkey });
      if ((res.headers.get('content-type') || '').includes('application/json')) {
        const j = await res.json();
        throw Object.assign(new Error(j.error || 'server'), { player: j.player });
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i); buf = buf.slice(i + 1);
          if (!line.trim()) continue;
          const ev = JSON.parse(line);
          if (ev.t) { out += ev.t; put(k, [...hist, { r: 'm', t: out }]); }
          if (ev.error) throw new Error(ev.error);
          if (ev.done) { finished = true; if (ev.player) setState({ player: ev.player }); if (ev.cut) cut(); }
        }
      }
      if (!finished) cut();
      sfx.ok();
    } catch (e) {
      if (out) cut();
      else { put(k, msgs); setText(q); setImg(image); }
      if (e.player) setState({ player: e.player });
      setErr(ERR[e.message] || 'Pas de connexion internet.');
    }
    setBusy(false);
  };

  const pick = async (e) => {
    const f = e.currentTarget.files && e.currentTarget.files[0];
    e.currentTarget.value = '';
    if (!f) return;
    try { setImg(await shrink(f)); } catch { setErr('Impossible de lire cette photo.'); }
  };

  const sug = [...(lang() === 'dz' ? ['Fassarli el dars b derja'] : []), ...(SUGGEST[exam] || []), ...SUGGEST._].slice(0, 4);
  return (
    <div class={'ia-chat' + (embedded ? ' embedded' : '')}>
      <header class="page-head ia-head">
        <button type="button" class="icon-btn" onClick={onClose || (() => back(''))} aria-label="Retour"><Icon name={embedded ? 'x' : 'back'} /></button>
        <h1>Pingo IA</h1>
        <button type="button" class={'stat-chip ia-credits' + (unlimited ? ' own' : '')} onClick={() => { setDraft(gkey); setKeyOpen(true); }} title={unlimited ? t('Questions illimitées avec ta clé') : 'Questions restantes'}><Icon name={unlimited ? 'lock' : 'sparkle'} size={16} />{unlimited ? '∞' : credits}</button>
      </header>
      <div class="ia-topics" role="tablist" aria-label="Matière">
        <button type="button" role="tab" aria-selected={!exam} class={'chip-tab' + (!exam ? ' on' : '')} onClick={() => setExam('')}>{t('Toutes')}</button>
        {ready.map((e) => <button type="button" role="tab" aria-selected={exam === e.id} class={'chip-tab' + (exam === e.id ? ' on' : '')} onClick={() => setExam(e.id)}>{label(e)}</button>)}
      </div>
      <div class="ia-list" ref={list}>
        {!msgs.length && (
          <div class="ia-empty">
            <Penguin mood="wave" size={92} />
            <h2>{t('Pose ta question à Pingo !')}</h2>
            <p class="muted">{t('Il connaît tous tes cours et peut aussi t\'aider sur le reste. Tu peux même envoyer une photo d\'un exercice.')}</p>
            <div class="ia-sug">{sug.map((x) => <button type="button" onClick={() => ask(x)}>{x}</button>)}</div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div class={'ia-msg ' + (m.r === 'u' ? 'me' : 'bot')}>
            {m.r === 'm' && <span class="ia-av"><Penguin mood="happy" size={30} /></span>}
            <div class="ia-bub">
              {m.img && <img src={m.img} alt="Photo envoyée" />}
              {m.r === 'm' ? (m.t ? <div dangerouslySetInnerHTML={{ __html: rich(m.t) }} /> : <span class="ia-dots"><i /><i /><i /></span>) : <p>{m.t}</p>}
              {m.cut && i === msgs.length - 1 && !busy && (
                <button type="button" class="ia-more" onClick={() => ask(lang() === 'dz' ? 'Kammel' : 'Continue')}>
                  {lang() === 'dz' ? 'El jaweb t9as — Kammel' : 'Réponse coupée — Continuer'} <Icon name="send" size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {err && <p class="err ia-err">{err}{credits < 1 && !unlimited && <> <a href="#/shop">Aller à la boutique</a> · <a href="#" onClick={(e) => { e.preventDefault(); setDraft(''); setKeyOpen(true); }}>{t('Ma clé Gemini')}</a></>}</p>}
      {msgs.length > 0 && !busy && <button type="button" class="ia-clear" onClick={() => put(exam || '_', [])}>{t('Nouvelle discussion')}</button>}
      <form class="ia-bar" onSubmit={(e) => { e.preventDefault(); ask(); }}>
        <label class="icon-btn ia-cam" aria-label="Joindre une photo">
          <Icon name="camera" />
          <input type="file" accept="image/*" onChange={pick} hidden />
        </label>
        <div class="ia-input">
          {img && <span class="ia-thumb"><img src={img.url} alt="" /><button type="button" onClick={() => setImg(null)} aria-label="Retirer la photo"><Icon name="x" size={12} /></button></span>}
          <textarea rows={1} value={text} maxLength={1500} placeholder={credits > 0 || unlimited ? t('Écris ta question…') : 'Plus de questions : recharge dans la boutique'}
            onInput={(e) => { setText(e.currentTarget.value); e.currentTarget.style.height = 'auto'; e.currentTarget.style.height = Math.min(120, e.currentTarget.scrollHeight) + 'px'; }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); ask(); } }} />
        </div>
        <button type="submit" class="icon-btn ia-send" disabled={busy || (!text.trim() && !img)} aria-label="Envoyer"><Icon name="send" /></button>
      </form>
      <Sheet open={keyOpen} onClose={() => setKeyOpen(false)}>
        <h2>{t('Ma clé Gemini')}</h2>
        <p class="muted">Avec ta propre clé Gemini (gratuite), tes questions à Pingo IA ne coûtent plus rien. Elle reste sur ce téléphone : Pingo ne l'enregistre pas.</p>
        <ol class="key-steps">
          <li>Ouvre <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">aistudio.google.com/apikey</a> et connecte-toi avec un compte Google.</li>
          <li>Touche <b>« Create API key »</b> (Créer une clé API).</li>
          <li>Copie la clé (elle commence souvent par <b>AIza</b>) et colle-la ici.</li>
        </ol>
        <p class="note">Les conditions de Google demandent d'avoir 18 ans pour créer une clé : si tu es plus jeune, demande à un parent de la créer pour toi. Ne partage jamais ta clé avec quelqu'un d'autre.</p>
        <input class="field" type="password" autocomplete="off" placeholder="Colle ta clé ici" value={draft} onInput={(e) => setDraft(e.currentTarget.value.trim())} />
        {draft && !KEY_RE.test(draft) && <p class="err">Ça ne ressemble pas à une clé Gemini.</p>}
        <Btn kind="primary" class="wide" disabled={!KEY_RE.test(draft)} onClick={() => { setGKey(draft); setGk(draft); setKeyOpen(false); setErr(''); sfx.ok(); }}>Enregistrer ma clé</Btn>
        {gkey && <Btn kind="ghost-bad" class="wide" onClick={() => { setGKey(''); setGk(''); setDraft(''); setKeyOpen(false); }}>Retirer ma clé</Btn>}
        <Btn kind="ghost" class="wide" onClick={() => { setKeyOpen(false); go('shop'); }}>Acheter des questions avec mes gemmes</Btn>
      </Sheet>
    </div>
  );
}

export function IaScreen({ exam, q }) {
  return <IaChat exam={exam} prefill={q} />;
}

/* bouton « Demande à Pingo IA » à poser n'importe où */
export function AskIa({ onClick, label: l = 'Demande à Pingo IA' }) {
  return <Btn kind="ghost" class="wide ask-ia" onClick={onClick}><Icon name="sparkle" size={18} />{l}</Btn>;
}
