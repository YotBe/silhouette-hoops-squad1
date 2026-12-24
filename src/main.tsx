import { createRoot } from 'react-dom/client';
import FacelessApp from './features/faceless/FacelessApp';
import { registerServiceWorker } from './serviceWorker';

/**
 * FACELESS is the front page (index.html). The first game, WHO IS IT?, has its
 * own page and bundle: classic.html, served at /classic.
 */
createRoot(document.getElementById('root')!).render(<FacelessApp />);

void registerServiceWorker();
