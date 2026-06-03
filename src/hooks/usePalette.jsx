import { createContext, useContext, useEffect, useState } from 'react';

// 'default' = current Ledgerly palette
// 'cb'      = Okabe-Ito 8-color palette (color-blind safe)
const PaletteContext = createContext({ palette: 'default', setPalette: () => {} });
const STORAGE_KEY = 'ledgerly-palette';

export function PaletteProvider({ children }) {
  const [palette, setPalette] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'cb' ? 'cb' : 'default';
    } catch {
      return 'default';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', palette);
    try { localStorage.setItem(STORAGE_KEY, palette); } catch { /* ignore */ }
  }, [palette]);

  return (
    <PaletteContext.Provider value={{ palette, setPalette }}>
      {children}
    </PaletteContext.Provider>
  );
}

export function usePalette() {
  return useContext(PaletteContext);
}
