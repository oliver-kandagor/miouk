// A half gauge (owner's ask, 30 Nov 2026, after Panora's eNPS widget): a
// semicircle that runs from 0 on the left to 100 on the right, swept in the
// text color, with a tick across it at the goal and the value written under
// the arc by the caller. No gradient, no glow: the same rules as ProgressRing.
//
// masked: privacy mode. Only the track and the tick are drawn, so the arc
// says nothing about the value; the caller's label must not carry it either.

import { useEffect, useState } from 'react';

const CX = 70;
const CY = 70;
const R = 58;
/** The arc's own length: a semicircle. */
const LEN = Math.PI * R;
const ARC = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;
const at = (percent: number, r: number) => {
  const a = Math.PI * (1 - percent / 100);
  return { x: CX + r * Math.cos(a), y: CY - r * Math.sin(a) };
};

export function HalfGauge({ value, goal, label, masked = false, size = 156 }: { value: number; /** Optional tick, e.g. a 75% attendance goal; progress has no fixed goal. */ goal?: number; label: string; masked?: boolean; size?: number }) {
  const v = Math.max(0, Math.min(100, value));
  // The sweep grows once as the card opens; the tick fades in behind it.
  const [swept, setSwept] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setSwept(v));
    return () => cancelAnimationFrame(id);
  }, [v]);
  const t1 = goal === undefined ? null : at(goal, R - 9);
  const t2 = goal === undefined ? null : at(goal, R + 9);
  return (
    <div className="relative mx-auto" style={{ width: `min(${size}px, 100%)` }}>
      <svg viewBox="0 0 140 78" className="w-full" role="img" aria-label={label}>
        <path d={ARC} fill="none" strokeWidth="10" strokeLinecap="round" stroke="var(--m-inset)" />
        {!masked && <path className="m-arc-grow" d={ARC} fill="none" strokeWidth="10" strokeLinecap="round" stroke="var(--text)" style={{ strokeDasharray: `${LEN} ${LEN}`, strokeDashoffset: LEN - (swept / 100) * LEN }} />}
        {t1 && t2 && <line x1={t1.x} y1={t1.y} x2={t2.x} y2={t2.y} strokeWidth="2" strokeLinecap="round" stroke="var(--text)" />}
      </svg>
    </div>
  );
}
