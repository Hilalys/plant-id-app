import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { Stage } from '@/app/stage/Stage';
import { followPhoneFrame } from '@/app/stage/phoneFrame';
import '@/design-system/global.css';
import { registerServiceWorker } from '@/lib/offline';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element in index.html');

followPhoneFrame();

createRoot(container).render(
  <StrictMode>
    <Stage>
      <App />
    </Stage>
  </StrictMode>,
);

// After the page has loaded, so caching the app never competes with showing it.
window.addEventListener('load', () => {
  void registerServiceWorker({ enabled: import.meta.env.PROD });
});
