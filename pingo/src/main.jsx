import { render } from 'preact';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito';
import './styles.css';
import { App } from './app.jsx';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });
render(<App />, document.getElementById('app'));

/* animation d'ouverture (index.html) : elle reste au moins 1,9 s, puis s'ouvre en cercle sur l'appli */
const splash = document.getElementById('splash');
if (splash) {
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('nosplash');
  setTimeout(() => {
    splash.classList.add('out');
    setTimeout(() => splash.remove(), 650);
  }, quick ? 0 : Math.max(0, 1900 - performance.now()));
  try { sessionStorage.setItem('pingo:splash', '1'); } catch { /* */ }
}
