import { Easing, interpolate } from 'remotion';

/** Quartic ease-out curve for smooth cinema camera settle. */
export const easeOutQuart = Easing.out(Easing.poly(4));

/** Cubic ease-in-out curve for gentle drift and pan transitions. */
export const easeInOutCubic = Easing.inOut(Easing.cubic);

/** Fast-snap exponential-style curve for tactile card & shot swipes. */
export const easeOutExpoSnap = Easing.bezier(0.19, 1, 0.22, 1);

export interface CinemaPushOptions {
  startScale?: number;
  endScale?: number;
  startX?: number;
  endX?: number;
  startY?: number;
  endY?: number;
  easing?: (t: number) => number;
}

export interface CinemaTransform {
  scale: number;
  x: number;
  y: number;
  transform: string;
}

/**
 * Computes eased camera push/pan coordinates and a GPU-friendly CSS transform.
 * Uses bounded clamped interpolation so shots never pop or overshoot.
 */
export function cinemaPush(
  localFrame: number,
  duration: number,
  opts: CinemaPushOptions = {},
): CinemaTransform {
  const {
    startScale = 1.0,
    endScale = 1.055,
    startX = 0,
    endX = 0,
    startY = 0,
    endY = 0,
    easing = easeOutQuart,
  } = opts;

  const progress = interpolate(localFrame, [0, Math.max(1, duration)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

  const scale = startScale + (endScale - startScale) * progress;
  const x = startX + (endX - startX) * progress;
  const y = startY + (endY - startY) * progress;

  return {
    scale,
    x,
    y,
    transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
  };
}

/**
 * Brief entry rack-focus softness that settles cleanly to sharp focus.
 * Returns `none` after settling so compositing pays zero blur cost mid-shot.
 */
export function entryRackFocus(
  localFrame: number,
  duration = 14,
  maxBlur = 3.2,
): string {
  if (localFrame >= duration) {
    return 'none';
  }
  const blur = interpolate(localFrame, [0, Math.max(1, duration)], [maxBlur, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutQuart,
  });
  return blur <= 0.05 ? 'none' : `blur(${blur.toFixed(2)}px)`;
}

/**
 * Normalized 0..1 transition progress starting at `cutFrame` over `duration`.
 */
export function swipeProgress(
  frame: number,
  cutFrame: number,
  duration = 14,
  easing: (t: number) => number = easeOutExpoSnap,
): number {
  return interpolate(frame, [cutFrame, cutFrame + Math.max(1, duration)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
}
