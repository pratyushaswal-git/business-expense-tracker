import { useEffect, useRef, useState } from 'react';

// Tracks the rendered width of a container element via ResizeObserver.
export function useChartWidth(initial = 620) {
  const ref = useRef(null);
  const [w, setW] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

// Rounds a max value up to a "nice" axis tick.
export function niceMax(max) {
  const exp = Math.pow(10, Math.floor(Math.log10(max)));
  const m = max / exp;
  let n;
  if (m <= 1) n = 1;
  else if (m <= 2) n = 2;
  else if (m <= 5) n = 5;
  else n = 10;
  return n * exp;
}
