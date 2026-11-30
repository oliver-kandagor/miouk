// A number that rolls up from 0 when it first appears (the Progress screen's
// percentages, after Panora's AnimatedNumber). Text only, no layout animation:
// the digits keep their width with tabular numbers.
import { useEffect, useRef, useState } from 'react';

const DURATION = 700;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function AnimatedNumber({
  value,
  format = (n) => String(Math.round(n)),
  className,
  label,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
  /** For screen readers, when the rolling text is the only place the value appears. */
  label?: string;
}) {
  const [shown, setShown] = useState(typeof window === 'undefined' ? value : 0);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      return;
    }
    const started = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / DURATION);
      setShown(value * easeOut(t));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [value]);

  return (
    <span className={`tabular-nums ${className ?? ''}`} aria-label={label}>
      {format(shown)}
    </span>
  );
}
