/**
 * Pure helpers for the introduction page's scroll motion (no DOM access here, so they are
 * unit-tested in node). The DOM wiring lives in `components/landing/useLandingMotion.ts`.
 */

export function clamp01(value: number): number {
  if (Number.isNaN(value)) {
    return 0;
  }
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** Slow finish, no overshoot (count-up). */
export function easeOutQuart(t: number): number {
  const x = clamp01(t);
  return 1 - (1 - x) ** 4;
}

/**
 * How far an element has travelled through the viewport, 0..1.
 * 0 while its top is still below `startAt` (fraction of viewport height), 1 once its bottom
 * has passed above `endAt`. Linear in between.
 */
export function viewportProgress(
  rect: { readonly top: number; readonly bottom: number },
  viewportHeight: number,
  startAt: number,
  endAt: number,
): number {
  const start = rect.top - viewportHeight * startAt;
  const distance = rect.bottom - rect.top + viewportHeight * (startAt - endAt);
  if (distance <= 0) {
    return start <= 0 ? 1 : 0;
  }
  return clamp01(-start / distance);
}

export type CountValue = {
  readonly prefix: string;
  readonly target: number;
  readonly suffix: string;
  readonly grouped: boolean;
};

/** "약 7,063편" → { prefix: "약 ", target: 7063, suffix: "편", grouped: true }. null if no number. */
export function parseCountValue(text: string): CountValue | null {
  const match = /^(\D*?)(\d{1,3}(?:,\d{3})+|\d+)(\D*)$/u.exec(text);
  if (match === null) {
    return null;
  }
  const [, prefix = "", digits = "", suffix = ""] = match;
  return { prefix, target: Number(digits.replace(/,/g, "")), suffix, grouped: digits.includes(",") };
}

function group(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** The text shown at `t` (0..1) of the count; t = 1 gives back exactly the original text. */
export function formatCountAt(value: CountValue, t: number): string {
  const current = Math.round(value.target * easeOutQuart(t));
  return `${value.prefix}${value.grouped ? group(current) : String(current)}${value.suffix}`;
}

export type StepState = "done" | "now" | "todo";

/**
 * Launch timeline fill for a scroll progress 0..1.
 * `lines[i]` (0..1) is the rail between step i and step i+1; it only fills when step i+1 is
 * done or in progress (the rail into a future step stays grey). `lit[i]` says whether the fill
 * has reached step i; only done / in-progress steps light up.
 */
export function timelineFill(
  progress: number,
  states: readonly StepState[],
): { readonly lines: readonly number[]; readonly lit: readonly boolean[] } {
  const lineCount = Math.max(states.length - 1, 0);
  // Reaching the last reachable step counts as complete.
  const reachable = states.reduce((last, state, index) => (state === "todo" ? last : index), 0);
  const front = clamp01(progress) * reachable;
  const lines = Array.from({ length: lineCount }, (_, index) =>
    states[index + 1] === "todo" ? 0 : clamp01(front - index),
  );
  const lit = states.map((state, index) => state !== "todo" && front >= index - 0.001);
  return { lines, lit };
}

/** Which of `count` items is in focus for a progress 0..1 (equal bands). */
export function activeIndexForProgress(progress: number, count: number): number {
  if (count <= 0) {
    return -1;
  }
  return Math.min(count - 1, Math.floor(clamp01(progress) * count));
}

/** Index of the item whose start edge is nearest `target` (carousel snap position). */
export function nearestIndex(starts: readonly number[], target: number): number {
  let best = -1;
  let bestDistance = Number.POSITIVE_INFINITY;
  starts.forEach((start, index) => {
    const distance = Math.abs(start - target);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

/** Delays (ms) for items revealed together: steady rhythm, capped so long lists never lag. */
export function staggerDelays(count: number, stepMs: number, capMs: number): number[] {
  return Array.from({ length: count }, (_, index) => Math.min(index * stepMs, capMs));
}
