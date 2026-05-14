import { useEffect, useState } from 'react';

// Animates a number from 0 to target with an ease-out cubic.
// Snaps to target if rAF is throttled (hidden tab).
export function useCountUp(target, durationMs = 700) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    let done = false;
    const start = performance.now();
    function tick(t) {
      const p = Math.min(1, (t - start) / durationMs);
      const e = 1 - Math.pow(1 - p, 3);
      setV(target * e);
      if (p < 1) raf = requestAnimationFrame(tick);
      else done = true;
    }
    raf = requestAnimationFrame(tick);
    const safety = setTimeout(() => { if (!done) setV(target); }, durationMs + 50);
    return () => { cancelAnimationFrame(raf); clearTimeout(safety); };
  }, [target, durationMs]);
  return v;
}
