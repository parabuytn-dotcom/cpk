import { render } from 'preact';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito';
import './styles.css';
import { App } from './app.jsx';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });
render(<App />, document.getElementById('app'));

/* animation d'ouverture (index.html) : mini-pub de 3,5 s avec bruitages, puis elle s'ouvre en cercle sur l'appli */
const splash = document.getElementById('splash');
if (splash) {
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('nosplash');
  setTimeout(() => {
    splash.classList.add('out');
    setTimeout(() => {
      splash.remove();
      const ac = window.__pingoSplashAudio;
      if (ac) setTimeout(() => { try { ac.close(); } catch { /* */ } }, 900);
    }, 650);
  }, quick ? 0 : Math.max(0, (window.__pingoSplashEnd || 1900) - performance.now()));
  try { sessionStorage.setItem('pingo:splash', '1'); } catch { /* */ }
}
