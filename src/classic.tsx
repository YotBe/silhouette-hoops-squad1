import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { registerServiceWorker } from './serviceWorker';

/** The first game, WHO IS IT?, served at /classic. */
createRoot(document.getElementById('root')!).render(<App />);

// Its clips are large, so only people who open this game download them.
void registerServiceWorker().then(worker => worker?.postMessage('cache-videos'));
