import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ThemeProvider } from './hooks/useTheme.jsx';
import { DensityProvider } from './hooks/useDensity.jsx';
import { PaletteProvider } from './hooks/usePalette.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { ConfirmProvider } from './components/ConfirmDialog.jsx';
import './index.css';

// One-shot localStorage key migration: ledgerly-* → bem-* so existing users
// keep their theme / density / palette / dismissed-alerts preferences after
// the brand rename. Removes the old keys once copied so this stays a no-op
// on subsequent loads.
(function migrateLegacyKeys() {
  const keys = ['theme', 'density', 'palette', 'dismissed-alerts', 'dismissed-hints'];
  try {
    for (const k of keys) {
      const old = `ledgerly-${k}`;
      const next = `bem-${k}`;
      const v = localStorage.getItem(old);
      if (v !== null && localStorage.getItem(next) === null) {
        localStorage.setItem(next, v);
      }
      if (v !== null) localStorage.removeItem(old);
    }
  } catch { /* ignore — quota, privacy mode, etc. */ }
})();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <DensityProvider>
        <PaletteProvider>
          <ToastProvider>
            <ConfirmProvider>
              <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <App />
              </BrowserRouter>
            </ConfirmProvider>
          </ToastProvider>
        </PaletteProvider>
      </DensityProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
