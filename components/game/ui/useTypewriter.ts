"use client";

import { useCallback, useEffect, useState } from "react";

// Reveals `text` at `cps` characters/second. Remount (via key) to restart with new text.
export function useTypewriter(text: string, cps = 40) {
  const [count, setCount] = useState(0);
  const done = count >= text.length;

  useEffect(() => {
    if (done) return;
    const step = 1000 / cps;
    let last = performance.now();
    let acc = 0;
    let raf = 0;
    const tick = (t: number) => {
      acc += t - last;
      last = t;
      if (acc >= step) {
        const n = Math.floor(acc / step);
        acc -= n * step;
        setCount((c) => Math.min(text.length, c + n));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done, text, cps]);

  const skip = useCallback(() => setCount(text.length), [text]);
  return { shown: text.slice(0, count), done, skip };
}
