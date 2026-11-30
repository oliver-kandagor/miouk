// Memotic's brand mark, the one drawing the app shows wherever the old mascot stood:
// the chocolate badge with its cream check (the launcher icon's own art, the
// owner's file of 28 Nov 2026). The API is the mascot's, unfilled: mood, look,
// reactions and the engine are accepted and ignored, so every screen that calls
// it keeps its layout and only the drawing changes. When a new mascot arrives,
// its engine goes here and the screens stay as they are.
//
//   size        px or any CSS length
//   label       accessible label; decorative when left out
//   className   extra classes on the wrapper

import { forwardRef, useImperativeHandle, type CSSProperties } from 'react';
import type { Mood } from './moods';
import type { ReactionName } from './motion';
import type { MotionMode, SizeTier } from './rig';
import mark from '../assets/memotic-mark.png';

export interface MemoticMascotProps {
  mood: Mood;
  /** Pixel size or any CSS length. */
  size?: number | string;
  lookX?: number;
  lookY?: number;
  followCursor?: boolean;
  motion?: MotionMode;
  reaction?: { name: ReactionName; key: number } | null;
  /** Bursts of stars and idles: taken and ignored while the mark is still. */
  effects?: boolean;
  /** A contact shadow under it: taken and ignored. */
  grounded?: boolean;
  /** Accessible label; decorative when left out. */
  label?: string;
  className?: string;
  /** Room above the drawing for its jumps: taken and ignored (a still mark never jumps). */
  headroom?: number;
}

export interface MemoticMascotHandle {
  react: (name: ReactionName) => void;
  /** The engine, for the lab. Null while the mark is still, which is always. */
  rig: null;
}

export const tierFor = (size: number | string): SizeTier => (typeof size !== 'number' ? 'full' : size < 32 ? 'tiny' : size < 72 ? 'small' : 'full');

const noop = () => undefined;

export const MemoticMascot = forwardRef<MemoticMascotHandle, MemoticMascotProps>(function MemoticMascot({ size = 48, label, className }, ref) {
  useImperativeHandle(ref, () => ({ react: noop, rig: null }), []);
  const px = typeof size === 'number' ? `${size}px` : size;
  const style: CSSProperties = { width: px, height: px, objectFit: 'contain' };
  return (
    <img
      src={mark}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      draggable={false}
      className={`select-none ${className ?? ''}`}
      style={style}
    />
  );
});
