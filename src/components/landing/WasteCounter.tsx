import { useEffect, useLayoutEffect, useRef } from "react";
import type { UiLanguage } from "../../lib/languageStorage";
import {
  UNEP_FOOD_WASTE_2024_URL,
  estimateHouseholdWaste,
  formatEstimatedMeals,
  formatEstimatedTonnes,
} from "../../lib/wasteStats";
import type { LandingCopy } from "./landingCopy";

const TICK_MS = 100;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const useIsomorphicLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

function setTextInPlace(element: HTMLElement | null, value: string): void {
  if (element === null) {
    return;
  }
  const node =
    element.firstChild instanceof Text
      ? element.firstChild
      : element.appendChild(element.ownerDocument.createTextNode(""));
  if (node.data !== value) {
    node.data = value;
  }
}

/**
 * Household food-waste & emissions counter derived from UNEP Food Waste Index Report 2024.
 *
 * Progressive enhancement:
 * - Static / SSR / prefers-reduced-motion: displays verified per-second averages with zero timers.
 * - Normal motion in browser: activates a 100ms counter showing estimated global household waste
 *   since opening the page, updating text nodes in place without React re-renders or layout shift.
 */
export function WasteCounter({
  mission,
  lang,
}: {
  readonly mission: LandingCopy["mission"];
  readonly lang: UiLanguage;
}): JSX.Element {
  const cardRef = useRef<HTMLDivElement>(null);
  const mealsRef = useRef<HTMLSpanElement>(null);
  const tonnesRef = useRef<HTMLSpanElement>(null);
  const openedAtRef = useRef<number | null>(null);
  const locale = lang === "ko" ? "ko-KR" : "en-US";

  useIsomorphicLayoutEffect(() => {
    const card = cardRef.current;
    if (card === null || typeof window === "undefined") {
      return undefined;
    }
    const query = window.matchMedia?.(REDUCED_MOTION_QUERY);
    let timer = 0;
    let observer: IntersectionObserver | null = null;
    let visible = true;

    const renderNow = (): void => {
      if (openedAtRef.current === null) {
        openedAtRef.current = window.performance.now();
      }
      const elapsed = Math.max(0, window.performance.now() - openedAtRef.current);
      const snapshot = estimateHouseholdWaste(elapsed);
      setTextInPlace(mealsRef.current, formatEstimatedMeals(snapshot.meals, locale));
      setTextInPlace(tonnesRef.current, formatEstimatedTonnes(snapshot.tonnes, locale));
    };

    const stop = (): void => {
      if (timer !== 0) {
        window.clearInterval(timer);
        timer = 0;
      }
      observer?.disconnect();
      observer = null;
      document.removeEventListener("visibilitychange", onVisibility);
      card.removeAttribute("data-live");
    };

    const onVisibility = (): void => {
      if (!document.hidden && visible) {
        renderNow();
      }
    };

    const start = (): void => {
      if (query?.matches ?? false) {
        stop();
        return;
      }
      if (openedAtRef.current === null) {
        openedAtRef.current = window.performance.now();
      }
      card.setAttribute("data-live", "true");
      renderNow();
      document.addEventListener("visibilitychange", onVisibility);
      if (typeof window.IntersectionObserver === "function") {
        observer = new window.IntersectionObserver(
          (entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
            if (visible && !document.hidden) {
              renderNow();
            }
          },
          { threshold: 0 },
        );
        observer.observe(card);
      }
      timer = window.setInterval(() => {
        if (!document.hidden && visible) {
          renderNow();
        }
      }, TICK_MS);
    };

    start();
    query?.addEventListener?.("change", start);
    return () => {
      query?.removeEventListener?.("change", start);
      stop();
    };
  }, [locale]);

  return (
    <div className="lp-card lp-waste" ref={cardRef} data-reveal="">
      <div className="lp-waste__head">
        <span className="lp-waste__badge">
          <span className="lp-status-dot" aria-hidden="true" />
          <span className="lp-waste__badge-static">{mission.counterBadgeStatic}</span>
          <span className="lp-waste__badge-live">{mission.counterBadgeLive}</span>
        </span>
        <span className="lp-waste__scope">{mission.counterScope}</span>
      </div>

      <p className="lp-visually-hidden">{mission.counterScreenReaderSummary}</p>

      <div className="lp-waste__counters" aria-hidden="true">
        <div className="lp-waste__metric">
          <p className="lp-waste__label">{mission.mealsCounter.label}</p>
          <p className="lp-waste__value">
            <span className="lp-waste__static">{mission.mealsCounter.staticValue}</span>
            <span className="lp-waste__live">
              <span ref={mealsRef}>0</span>
              <span className="lp-waste__unit"> {mission.mealsCounter.unit}</span>
            </span>
          </p>
          <p className="lp-waste__basis">{mission.mealsCounter.basis}</p>
        </div>

        <div className="lp-waste__metric">
          <p className="lp-waste__label">{mission.tonnesCounter.label}</p>
          <p className="lp-waste__value">
            <span className="lp-waste__static">{mission.tonnesCounter.staticValue}</span>
            <span className="lp-waste__live">
              <span ref={tonnesRef}>0.0</span>
              <span className="lp-waste__unit"> {mission.tonnesCounter.unit}</span>
            </span>
          </p>
          <p className="lp-waste__basis">{mission.tonnesCounter.basis}</p>
        </div>
      </div>

      <dl className="lp-waste__stats">
        {mission.stats.map((stat) => (
          <div key={stat.label} className="lp-waste__stat">
            <dt className="lp-waste__stat-value">{stat.value}</dt>
            <dd className="lp-waste__stat-label">{stat.label}</dd>
          </div>
        ))}
      </dl>

      <p className="lp-waste__source">
        {mission.sourcePrefix}{" "}
        <a
          className="lp-link"
          href={UNEP_FOOD_WASTE_2024_URL}
          target="_blank"
          rel="noreferrer"
        >
          {mission.sourceTitle}
        </a>
        {mission.sourceNote}
      </p>
    </div>
  );
}
