import { useEffect, useState } from 'preact/hooks';
import { Btn, Icon, Sheet, confetti } from '../components/ui.jsx';
import { Penguin } from '../components/Penguin.jsx';
import { Avatar, DEFAULT_AVATAR, TitlePill } from '../components/Avatar.jsx';
import { useStore, setState, logout } from '../store.js';
import { api } from '../api.js';
import { back, go } from '../router.js';
import { sfx } from '../sfx.js';

const SECTIONS = [['o', 'Tenues'], ['h', 'Coiffures'], ['hc', 'Couleurs de cheveux'], ['x', 'Accessoires'], ['b', 'Fonds'], ['fr', 'Cadres'], ['t', 'Titres']];
/* objets à usage unique (hors gel de série) */
const BONUS = {
  ia: { icon: 'sparkle', cls: 'ia', desc: (it) => `${it.value} questions de plus à Pingo IA, ton prof particulier qui connaît tous tes cours. Tu peux même lui envoyer la photo d'un exercice.`, have: (p) => `Il te reste ${p.ai ?? 0} question${(p.ai ?? 0) > 1 ? 's' : ''}.` },
  joker: { icon: 'half', cls: 'joker', desc: () => 'Pendant une leçon, le joker enlève deux mauvaises réponses d\'un QCM. Tu peux en avoir 9.', have: (p) => `Tu en as ${p.jokers ?? 0}.` },
  boost: { icon: 'rocket', cls: 'boost', desc: (it) => `Pendant ${it.value} minutes, toutes tes leçons rapportent deux fois plus d'XP. Si un boost est déjà actif, le temps s'ajoute.`, have: (p) => (p.boost && new Date(p.boost) > new Date() ? `Boost actif jusqu'à ${new Date(p.boost).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.` : 'Aucun boost actif.') }
};
const ERRORS = {
  not_enough: 'Il te manque des gemmes pour cet objet.',
  max: 'Tu as déjà le maximum pour cet objet.',
  owned: 'Tu as déjà cet objet.',
  not_found: 'Cet objet n\'existe plus.'
};

export function baseAvatar(p) {
  const a = { ...DEFAULT_AVATAR, ...((p && p.avatar) || {}) };
  delete a.photo;
  return a;
}

export function Shop() {
  const s = useStore(); const p = s.player || {};
  const [shop, setShop] = useState(null);
  const [err, setErr] = useState(false);
  const [pick, setPick] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bought, setBought] = useState(false);

  const load = () => {
    setErr(false);
    api.shop(s.token).then((r) => {
      if (r.error === 'bad_token') { logout(); go('', true); return; }
      if (!r.items) { setErr(true); return; }
      setShop(r);
      setState((st) => ({ player: r.player || (st.player && { ...st.player, gems: r.gems, freezes: r.freezes }) }));
    }).catch(() => setErr(true));
  };
  useEffect(load, []);

  const gems = shop ? shop.gems : p.gems || 0;
  const freezes = shop ? shop.freezes : p.freezes || 0;
  const base = baseAvatar(p);
  const items = shop ? shop.items : [];
  const gel = items.find((i) => i.id === 'gel');
  const bonus = items.filter((i) => BONUS[i.slot]);
  const worn = (it) => base[it.slot] === it.value;
  const open = (it) => { sfx.tap(); setMsg(''); setBought(false); setPick(it); };

  const buy = async (it) => {
    setBusy(true); setMsg('');
    try {
      const r = await api.buy(s.token, it.id);
      if (r.error) setMsg(ERRORS[r.error] || 'Achat impossible.');
      else {
        setState({ player: r.player });
        setShop((sh) => ({
          ...sh, gems: r.player.gems, freezes: r.player.freezes,
          items: sh.items.map((i) => (i.id === it.id && !i.consumable ? { ...i, owned: true } : i))
        }));
        sfx.ok(); confetti();
        if (it.consumable) setPick(null); else setBought(true);
      }
    } catch { setMsg('Pas de connexion internet.'); }
    setBusy(false);
  };

  const equip = async (it, on = true) => {
    setBusy(true); setMsg('');
    const av = { ...base, [it.slot]: on ? it.value : it.slot === 'fr' ? undefined : DEFAULT_AVATAR[it.slot] };
    try {
      const r = await api.update(s.token, p.name, av);
      if (r.error) setMsg('Impossible d\'équiper cet objet.');
      else { setState({ player: r.player }); sfx.ok(); setPick(null); }
    } catch { setMsg('Pas de connexion internet.'); }
    setBusy(false);
  };

  const cur = pick && (items.find((i) => i.id === pick.id) || pick);
  const short = cur ? cur.price - gems : 0;

  return (
    <div class="screen shop">
      <header class="page-head">
        <button type="button" class="icon-btn" onClick={() => back('me')} aria-label="Retour"><Icon name="back" /></button>
        <h1>Boutique</h1>
        <span class="stat-chip gem" title="Tes gemmes"><Icon name="gem" size={18} />{gems}</span>
      </header>

      <div class="shop-hero">
        <Avatar av={p.avatar} size={96} />
        <div>
          <b>Dépense tes gemmes</b>
          <p>Tenues, coiffures, accessoires, fonds et cadres pour ton avatar.</p>
        </div>
      </div>

      <details class="shop-how">
        <summary><Icon name="gem" size={18} />Comment gagner des gemmes ?</summary>
        <ul>
          <li><span>Finir une leçon</span><b>3 + 2 par étoile</b></li>
          <li><span>Refaire une leçon</span><b>1 + 3 par nouvelle étoile</b></li>
          <li><span>7 jours de suite</span><b>+20</b></li>
          <li><span>Passer un niveau</span><b>+15</b></li>
        </ul>
      </details>

      {err && <div class="empty"><Penguin mood="sad" size={90} /><p>Impossible d'ouvrir la boutique. Vérifie ta connexion.</p><Btn onClick={load}>Réessayer</Btn></div>}
      {!err && !shop && <div class="empty"><Penguin mood="think" size={90} /><p>Chargement…</p></div>}

      {gel && (
        <button type="button" class="shop-gel" onClick={() => open(gel)}>
          <span class="gel-ic"><Icon name="snow" size={30} /></span>
          <span class="gel-txt">
            <b>{gel.name}</b>
            <small>Protège ta série si tu rates un jour.</small>
            <span class="gel-dots" aria-label={`${freezes} sur 3`}>{[0, 1, 2].map((i) => <i class={i < freezes ? 'on' : ''} />)}</span>
          </span>
          <span class="price"><Icon name="gem" size={14} />{gel.price}</span>
        </button>
      )}

      {bonus.length > 0 && (
        <section class="shop-sec">
          <h2>Bonus</h2>
          <div class="shop-grid bonus">
            {bonus.map((it) => (
              <button type="button" class={'shop-item bonus ' + BONUS[it.slot].cls} onClick={() => open(it)} aria-label={it.name}>
                <span class="bonus-ic"><Icon name={BONUS[it.slot].icon} size={30} /></span>
                <b>{it.name}</b>
                <span class={'price' + (it.price > gems ? ' short' : '')}><Icon name="gem" size={14} />{it.price}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {shop && SECTIONS.map(([slot, title]) => {
        const list = items.filter((i) => i.slot === slot);
        if (!list.length) return null;
        return (
          <section class="shop-sec">
            <h2>{title}</h2>
            <div class="shop-grid">
              {list.map((it) => (
                <button type="button" class={'shop-item' + (it.owned ? ' owned' : '') + (worn(it) ? ' worn' : '')} onClick={() => open(it)} aria-label={it.name}>
                  {slot === 't' ? <span class="title-prev"><TitlePill t={it.value} /></span> : <Avatar av={{ ...base, [slot]: it.value }} size={72} />}
                  <b>{it.name}</b>
                  {worn(it) ? <span class="tag on">Équipé</span>
                    : it.owned ? <span class="tag">À toi</span>
                    : <span class={'price' + (it.price > gems ? ' short' : '')}><Icon name="gem" size={14} />{it.price}</span>}
                </button>
              ))}
            </div>
          </section>
        );
      })}

      <Sheet open={!!cur} onClose={() => setPick(null)}>
        {cur && (cur.consumable && BONUS[cur.slot] ? (
          <>
            <span class={'bonus-ic big ' + BONUS[cur.slot].cls}><Icon name={BONUS[cur.slot].icon} size={56} /></span>
            <h2>{cur.name}</h2>
            <p class="muted">{BONUS[cur.slot].desc(cur)}</p>
            <p class="gel-count">{BONUS[cur.slot].have(p)}</p>
          </>
        ) : cur.consumable ? (
          <>
            <span class="gel-ic big"><Icon name="snow" size={56} /></span>
            <h2>{cur.name}</h2>
            <p class="muted">Si tu oublies de réviser un jour, un gel est utilisé automatiquement et ta série continue. Tu peux en avoir 3 au maximum.</p>
            <p class="gel-count">Tu en as <b>{freezes}</b> / 3</p>
          </>
        ) : (
          <>
            {cur.slot === 't' ? <div class="title-big"><Avatar av={p.avatar} size={84} /><b>{p.name}</b><TitlePill t={cur.value} /></div> : <Avatar av={{ ...base, [cur.slot]: cur.value }} size={150} />}
            <h2>{cur.name}</h2>
            {cur.slot === 't' && <p class="muted">Un titre affiché sous ton prénom, sur ton profil et dans les duels.</p>}
            {bought && <p class="shop-ok"><Icon name="check" size={18} />Acheté ! Il est à toi.</p>}
            {p.avatar && p.avatar.photo && <p class="note">Tu as une photo de profil : elle s'affiche à la place de ton avatar dessiné{cur.slot === 'fr' ? ', mais le cadre s\'affiche autour.' : '.'}</p>}
          </>
        ))}
        {msg && <p class="err">{msg}</p>}
        {cur && (!cur.owned || cur.consumable) && (
          cur.consumable && cur.slot === 'gel' && freezes >= 3
            ? <Btn kind="ghost" class="wide" disabled>Tu as déjà 3 gels</Btn>
            : short > 0
              ? <Btn kind="ghost" class="wide" disabled><Icon name="gem" size={18} />Il te manque {short} gemme{short > 1 ? 's' : ''}</Btn>
              : <Btn kind="primary" class="wide" disabled={busy} onClick={() => buy(cur)}><Icon name="gem" size={18} />{busy ? 'Achat…' : `Acheter · ${cur.price} gemmes`}</Btn>
        )}
        {cur && cur.owned && !cur.consumable && (worn(cur)
          ? <Btn kind="ghost" class="wide" disabled={busy} onClick={() => equip(cur, false)}>Retirer</Btn>
          : <Btn kind="ok" class="wide" disabled={busy} onClick={() => equip(cur)}>{bought ? 'Équiper maintenant' : 'Équiper'}</Btn>)}
        <Btn kind="ghost" class="wide" onClick={() => setPick(null)}>Fermer</Btn>
      </Sheet>
    </div>
  );
}
