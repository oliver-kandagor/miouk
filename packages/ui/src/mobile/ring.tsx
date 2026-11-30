// A solid progress ring (SVG): neutral track, the value in the text color
// (or a caller's color), swept once as the card opens. No gradient, no glow:
// nothing colored about a limit.

import { useEffect, useState } from 'react';

/** masked: privacy mode. Only the track is drawn, so the ring says nothing about the value; the caller's label must not carry it either. */
export function ProgressRing({
  value,
  size = 64,
  stroke = 7,
  label,
  masked = false,
  color = 'var(--text)',
  delay = 0,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label: string;
  masked?: boolean;
  /** The arc's ink; defaults to the text color. */
  color?: string;
  /** Stagger the sweep, e.g. a row of course rings. */
  delay?: number;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setShown(v);
      return;
    }
    const id = requestAnimationFrame(() => setShown(v));
    return () => cancelAnimationFrame(id);
  }, [v]);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--m-inset)" strokeWidth={stroke} />
      {!masked && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - shown / 100)}
          style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)', transitionDelay: `${delay}ms` }}
        />
      )}
    </svg>
  );
}
