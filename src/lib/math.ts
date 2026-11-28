export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Maps 0..1 section progress onto 0..(n-1) with a resting plateau on each
 * item, so every piece settles before the next one moves.
 */
export function plateau(progress: number, n: number, rest = 0.3) {
  const raw = clamp(progress) * (n - 1);
  const i = Math.floor(raw);
  const f = raw - i;
  const t = smooth(clamp((f - rest) / (1 - 2 * rest)));
  return Math.min(n - 1, i + t);
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
