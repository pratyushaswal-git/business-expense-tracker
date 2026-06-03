import { createContext, useContext, useEffect, useState } from 'react';

const DensityContext = createContext({ density: 'comfortable', setDensity: () => {} });
const STORAGE_KEY = 'ledgerly-density';

export function DensityProvider({ children }) {
  const [density, setDensity] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'compact' ? 'compact' : 'comfortable';
    } catch {
      return 'comfortable';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-density', density);
    try { localStorage.setItem(STORAGE_KEY, density); } catch { /* ignore */ }
  }, [density]);

  return (
    <DensityContext.Provider value={{ density, setDensity }}>
      {children}
    </DensityContext.Provider>
  );
}

export function useDensity() {
  return useContext(DensityContext);
}
