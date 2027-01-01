import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { testConnection } from './lib/firebase';
import './index.css';

void testConnection();

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const swBase = import.meta.env.BASE_URL || '/';
    void navigator.serviceWorker.register(`${swBase}sw.js`, { scope: swBase }).catch(() => undefined);
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
