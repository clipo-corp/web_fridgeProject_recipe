// Introduction page motion rules (2026-12-03): every animation and scroll transition moves
// only transform / opacity (compositor-only, no layout shift), and reduced motion is static.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("scroll motion styles", () => {
  const css = readFileSync(new URL("../src/styles/landing.css", import.meta.url), "utf8");

  it("animates only transform and opacity", () => {
    const keyframes = [...css.matchAll(/@keyframes [\w-]+ \{([\s\S]*?)\n\}/g)].map((m) => m[1]);
    expect(keyframes.length).toBeGreaterThanOrEqual(3);
    for (const body of keyframes) {
      const props = [...body.matchAll(/^\s*([a-z-]+):/gm)].map((m) => m[1]);
      expect(props.every((prop) => prop === "opacity" || prop === "transform"), body).toBe(true);
    }
    const motion = css.slice(css.indexOf("/* ===== Scroll motion"));
    const transitions = [...motion.matchAll(/transition:([^;]+);/g)].map((m) => m[1]);
    for (const value of transitions) {
      for (const part of value.split(/,(?![^(]*\))/)) {
        const prop = part.trim().split(/\s+/)[0];
        // border-color is the cards' existing hover feedback, kept alongside the reveal.
        expect(["opacity", "transform", "border-color", "none"], part).toContain(prop);
      }
    }
  });

  it("is static under reduced motion", () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?animation: none !important;[\s\S]*?transition: none !important;/);
    // Hidden-until-revealed only exists under the attribute the script sets when motion is allowed.
    for (const match of css.matchAll(/([^{}]*\[data-reveal\][^{}]*)\{[^}]*opacity: 0;/g)) {
      expect(match[1]).toContain(".lp[data-motion]");
    }
  });
});
