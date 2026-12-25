export const STATION_VH = 270;
export const PLATEAU_STRENGTH = 0.74;
export const DEFAULT_DAMP_LAMBDA = 3.2;
export const MAX_MANUAL_STATION_SPEED = 1.15;
export const MAX_GLIDE_STATION_SPEED = 3.2;
export const MAGNET_IDLE_MS = 440;
export const MAGNET_MIN_OFFSET = 0.025;
export const MAGNET_MAX_OFFSET = 0.26;
export const LONG_JUMP_THRESHOLD = 3;

export interface DampStepOptions {
  lambda?: number;
  maxSpeed?: number;
  snapEpsilon?: number;
}

/**
 * Shapes a raw continuous station index [0, maxStation] with smooth sinusoidal
 * dwell plateaus centered on every integer station (0..maxStation).
 * At strength = 0.74, slope at each integer station drops to 0.26 (74% slower)
 * while remaining strictly monotonic and exact at integer stations.
 */
export function shapeStationWithPlateau(
  rawStation: number,
  maxStation: number,
  strength = PLATEAU_STRENGTH,
): number {
  const upper = Math.max(0, maxStation);
  const s = Math.min(upper, Math.max(0, rawStation));
  const k = Math.min(0.88, Math.max(0, strength));
  return Math.max(
    0,
    Math.min(upper, s - (k / (2 * Math.PI)) * Math.sin(2 * Math.PI * s)),
  );
}

/**
 * Inverts `shapeStationWithPlateau` on [0, maxStation] via 24-iteration binary search.
 */
export function unshapeStationFromPlateau(
  visualStation: number,
  maxStation: number,
  strength = PLATEAU_STRENGTH,
): number {
  const upper = Math.max(0, maxStation);
  if (upper === 0) return 0;
  const target = Math.min(upper, Math.max(0, visualStation));
  if (target <= 0) return 0;
  if (target >= upper) return upper;

  let lo = 0;
  let hi = upper;
  for (let i = 0; i < 24; i += 1) {
    const mid = 0.5 * (lo + hi);
    if (shapeStationWithPlateau(mid, upper, strength) < target) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return 0.5 * (lo + hi);
}

/**
 * Frame-rate independent exponential damping step with hard velocity cap
 * and micro-epsilon target snap.
 */
export function stepDampedStation(
  current: number,
  target: number,
  dtSeconds: number,
  options?: DampStepOptions,
): number {
  const dt = Math.min(Math.max(dtSeconds, 0), 0.05);
  const diff = target - current;
  const snapEpsilon = options?.snapEpsilon ?? 0.0004;
  if (Math.abs(diff) <= snapEpsilon) {
    return target;
  }

  const lambda = options?.lambda ?? DEFAULT_DAMP_LAMBDA;
  const maxSpeed = options?.maxSpeed ?? MAX_MANUAL_STATION_SPEED;
  const rawStep = diff * (1 - Math.exp(-lambda * dt));
  const maxDelta = Math.max(0, maxSpeed) * dt;
  const clampedStep =
    Math.abs(rawStep) > maxDelta
      ? (rawStep > 0 ? 1 : -1) * maxDelta
      : rawStep;

  return current + clampedStep;
}

/**
 * Clamped cubic ease-in-out on [0, 1].
 */
export function easeInOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}
