import { describe, expect, it } from "vitest";
import {
  activeIndexForProgress,
  clamp01,
  easeOutQuart,
  formatCountAt,
  nearestIndex,
  parseCountValue,
  staggerDelays,
  timelineFill,
  viewportProgress,
} from "./scrollMotion";
import { landingCopy } from "../components/landing/landingCopy";

describe("count-up values", () => {
  it("parses every fact on the page in both languages", () => {
    for (const lang of ["ko", "en"] as const) {
      for (const fact of landingCopy[lang].facts) {
        const value = parseCountValue(fact.value);
        expect(value, fact.value).not.toBeNull();
        // The last frame is exactly the published text — the count never ends on another number.
        expect(formatCountAt(value!, 1)).toBe(fact.value);
      }
    }
  });

  it("keeps prefix, suffix and thousands separators", () => {
    const value = parseCountValue("약 7,063편")!;
    expect(value).toEqual({ prefix: "약 ", target: 7063, suffix: "편", grouped: true });
    expect(formatCountAt(value, 0)).toBe("약 0편");
    expect(formatCountAt(parseCountValue("~7,063")!, 0.5)).toMatch(/^~\d{1,3}(,\d{3})?$/);
    expect(formatCountAt(parseCountValue("666+")!, 0)).toBe("0+");
  });

  it("only counts upward and never overshoots", () => {
    const value = parseCountValue("7,063")!;
    let last = -1;
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const n = Number(formatCountAt(value, t).replace(/,/g, ""));
      expect(n).toBeGreaterThanOrEqual(last);
      expect(n).toBeLessThanOrEqual(7063);
      last = n;
    }
    expect(easeOutQuart(2)).toBe(1);
  });

  it("leaves text without a number alone", () => {
    expect(parseCountValue("seven")).toBeNull();
  });
});

describe("scroll progress", () => {
  it("runs 0 → 1 between the start and end lines", () => {
    const vh = 800;
    // Top still below 80% of the screen → not started.
    expect(viewportProgress({ top: 700, bottom: 1100 }, vh, 0.8, 0.5)).toBe(0);
    // Bottom above 50% of the screen → done.
    expect(viewportProgress({ top: -100, bottom: 300 }, vh, 0.8, 0.5)).toBe(1);
    const mid = viewportProgress({ top: 200, bottom: 600 }, vh, 0.8, 0.5);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it("picks one focused screen per band", () => {
    expect([0, 0.24, 0.26, 0.74, 0.99, 1].map((p) => activeIndexForProgress(p, 4))).toEqual([0, 0, 1, 2, 3, 3]);
    expect(activeIndexForProgress(0.5, 0)).toBe(-1);
    expect(nearestIndex([-300, -12, 260, 540], 0)).toBe(1);
  });

  it("staggers in a steady beat and caps long lists", () => {
    expect(staggerDelays(4, 80, 480)).toEqual([0, 80, 160, 240]);
    expect(Math.max(...staggerDelays(12, 80, 480))).toBe(480);
  });
});

describe("launch timeline fill", () => {
  const states = ["done", "done", "now", "todo"] as const;

  it("starts empty with only the first step lit", () => {
    const fill = timelineFill(0, states);
    expect(fill.lines).toEqual([0, 0, 0]);
    expect(fill.lit).toEqual([true, false, false, false]);
  });

  it("ends at the current step; the rail into the future step stays empty", () => {
    const fill = timelineFill(1, states);
    expect(fill.lines).toEqual([1, 1, 0]);
    expect(fill.lit).toEqual([true, true, true, false]);
  });

  it("fills in order", () => {
    const fill = timelineFill(0.75, states);
    expect(fill.lines[0]).toBe(1);
    expect(fill.lines[1]).toBeCloseTo(0.5);
    expect(fill.lit).toEqual([true, true, false, false]);
  });
});
