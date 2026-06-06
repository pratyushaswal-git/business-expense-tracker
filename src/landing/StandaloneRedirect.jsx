import { useEffect } from 'react';

/**
 * Pre-rename PWAs were installed with start_url = '/'. After the rename the
 * manifest points at '/app/' for new installs, but already-installed PWAs
 * still launch at '/' and would show the marketing site every time.
 *
 * Solution: on '/', if we're running inside a standalone PWA window
 * (display-mode: standalone | minimal-ui), kick the user to /app/ before
 * any marketing content paints.
 */
export default function StandaloneRedirect() {
  useEffect(() => {
    try {
      const standalone =
        window.matchMedia?.('(display-mode: standalone)').matches ||
        window.matchMedia?.('(display-mode: minimal-ui)').matches ||
        // iOS Safari PWA quirk
        window.navigator.standalone === true;
      if (standalone) {
        window.location.replace('/app/');
      }
    } catch { /* feature detection failed — fall through to landing */ }
  }, []);
  return null;
}
