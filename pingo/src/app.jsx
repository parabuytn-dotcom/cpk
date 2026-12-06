import { useEffect } from 'preact/hooks';
import { useStore, refresh, flush, ping } from './store.js';
import { useRoute, go, back } from './router.js';
import { Welcome, Signup, Login } from './screens/Auth.jsx';
import { Home, Exams, Path, Leaderboard, Profile, AvatarEdit, BottomNav } from './screens/Main.jsx';
import { Lesson } from './screens/Lesson.jsx';
import { Viewer3D } from './screens/Viewer3D.jsx';
import { Meca3D } from './screens/Meca3D.jsx';
import { CodeLab } from './screens/CodeLab.jsx';
import { LevelUp } from './components/LevelUp.jsx';
import { Shop } from './screens/Shop.jsx';
import { IaScreen } from './screens/Ia.jsx';
import { Notifs } from './screens/Notifs.jsx';
import { PlayerProfile, Inbox, Chat } from './screens/Social.jsx';
import { Duels, NewDuel, DuelPlay, DuelToast } from './screens/Duels.jsx';
import { connectHub, disconnectHub } from './duels.js';

export function App() {
  const s = useStore();
  const r = useRoute();
  useEffect(() => {
    refresh(); flush(); ping();
    const beat = setInterval(ping, 45000);
    const on = () => { flush(); refresh(); ping(); };
    addEventListener('online', on);
    const vis = () => { if (document.visibilityState === 'visible') on(); };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(beat); removeEventListener('online', on); document.removeEventListener('visibilitychange', vis); };
  }, []);
  useEffect(() => { if (s.token) connectHub(); else disconnectHub(); }, [s.token]);

  const key = r.join('/');
  if (!s.token) {
    const p = r[0];
    const screen = p === 'signup' ? <Signup /> : p === 'login' ? <Login /> : <Welcome />;
    return <div class="screen-wrap" key={p || 'welcome'}>{screen}</div>;
  }

  const [a, b, c] = r;
  let screen, nav = true;
  switch (a) {
    case 's': screen = <Exams subject={b} />; break;
    case 'e': screen = <Path examId={b} />; break;
    case 'l': screen = <Lesson examId={b} lessonId={c} key={key} />; nav = false; break;
    case 'rank': screen = <Leaderboard />; break;
    case 'me': screen = <Profile />; break;
    case 'shop': screen = <Shop />; break;
    case 'ia': screen = <IaScreen exam={b} q={c} key={key} />; nav = false; break;
    case 'notifs': screen = <Notifs />; break;
    case 'u': screen = <PlayerProfile id={b} key={key} />; break;
    case 'inbox': screen = <Inbox />; break;
    case 'duels': screen = <Duels />; break;
    case 'duel-new': screen = <NewDuel opponent={b} key={key} />; nav = false; break;
    case 'duel': screen = <DuelPlay id={b} key={key} />; nav = false; break;
    case 'chat': screen = <Chat id={b} key={key} />; nav = false; break;
    case 'avatar': screen = <AvatarEdit />; nav = false; break;
    case 'code': screen = <CodeLab />; nav = false; break;
    case 'meca': screen = <Meca3D model={b} onClose={() => back('')} />; nav = false; break;
    case '3d': screen = <Viewer3D model={b} onClose={() => back('')} />; nav = false; break;
    case 'signup': case 'login': go('', true); return null;
    default: screen = <Home />;
  }
  return (
    <>
      <div class="screen-wrap" key={key}>{screen}</div>
      {nav && <BottomNav active={a} />}
      <LevelUp />
      {a !== 'duel' && a !== 'duels' && <DuelToast />}
    </>
  );
}
