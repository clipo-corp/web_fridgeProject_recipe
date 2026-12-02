import { useEffect, useLayoutEffect, type RefObject } from "react";
import {
  activeIndexForProgress,
  clamp01,
  formatCountAt,
  nearestIndex,
  parseCountValue,
  staggerDelays,
  timelineFill,
  viewportProgress,
  type StepState,
} from "../../lib/scrollMotion";

/**
 * Scroll motion for the introduction page. Everything here is progressive enhancement:
 * the markup renders complete and visible, and only once this runs (motion allowed,
 * IntersectionObserver present) does `.lp[data-motion]` switch the CSS into "reveal on scroll".
 * Only `transform` and `opacity` are written; nothing changes layout, so nothing shifts.
 * With prefers-reduced-motion the page stays static and fully visible.
 */

const REVEAL_STEP_MS = 80;
const REVEAL_CAP_MS = 480;
const COUNT_MS = 1400;
const COUNT_STAGGER_MS = 110;

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
/** Nodes whose arrival (re-render) needs the motion state applied. */
const RESCAN = "[data-reveal], .lp-count";

const useIsomorphicLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

function stepState(item: Element): StepState {
  if (item.classList.contains("lp-step--done")) {
    return "done";
  }
  return item.classList.contains("lp-step--now") ? "now" : "todo";
}

function byDocumentOrder(a: Element, b: Element): number {
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

function setTransform(element: HTMLElement, value: string): void {
  if (element.style.transform !== value) {
    element.style.transform = value;
  }
}

function setOpacity(element: HTMLElement, value: string): void {
  if (element.style.opacity !== value) {
    element.style.opacity = value;
  }
}

function toggleAttribute(element: Element, name: string, on: boolean): void {
  if (element.hasAttribute(name) !== on) {
    element.toggleAttribute(name, on);
  }
}

function startMotion(root: HTMLElement): () => void {
  const view = root.ownerDocument.defaultView ?? window;
  root.setAttribute("data-motion", "");

  const cleanups: (() => void)[] = [];
  let counted = false;
  let frame = 0;
  let rescan = false;

  // ----- Reveal: fade + small rise, items that arrive together keep a steady rhythm -----

  const reveal = (elements: readonly Element[], instant: boolean): void => {
    const pending = elements.filter((element) => !element.hasAttribute("data-in")).sort(byDocumentOrder);
    const delays = staggerDelays(pending.length, REVEAL_STEP_MS, REVEAL_CAP_MS);
    pending.forEach((element, index) => {
      const target = element as HTMLElement;
      if (instant) {
        target.setAttribute("data-instant", "");
      } else {
        target.style.setProperty("--lp-delay", `${delays[index] ?? 0}ms`);
      }
      target.setAttribute("data-in", "");
    });
  };

  const revealObserver = new IntersectionObserver(
    (entries) => {
      const arriving = new Set<Element>();
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }
        // A group (screens carousel, facts) arrives as one so off-screen cards are ready.
        const group = entry.target.closest("[data-reveal-group]");
        const members = group ? Array.from(group.querySelectorAll("[data-reveal]")) : [entry.target];
        for (const member of members) {
          arriving.add(member);
          revealObserver.unobserve(member);
        }
      }
      if (arriving.size > 0) {
        reveal(Array.from(arriving), false);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0 },
  );

  const watchReveals = (initial: boolean): void => {
    // Not read on the first pass: innerHeight / rects would force a layout inside React's commit.
    const height = initial ? 0 : view.innerHeight;
    root.querySelectorAll("[data-reveal]:not([data-in])").forEach((element) => {
      // Content that re-renders in place (language switch) appears without replaying motion.
      if (!initial && element.getBoundingClientRect().top < height) {
        reveal([element], true);
        return;
      }
      revealObserver.observe(element);
    });
  };

  // ----- Facts: count up once -----

  const counters = (): HTMLElement[] => Array.from(root.querySelectorAll<HTMLElement>(".lp-count"));

  const prepareCounters = (): void => {
    if (counted) {
      return;
    }
    for (const counter of counters()) {
      const value = parseCountValue(counter.getAttribute("data-value") ?? "");
      const live = counter.querySelector<HTMLElement>(".lp-count__live");
      if (value === null || live === null || counter.getAttribute("data-count-state")) {
        continue;
      }
      live.textContent = formatCountAt(value, 0);
      counter.setAttribute("data-count-state", "pending");
    }
  };

  const runCounters = (): void => {
    if (counted) {
      return;
    }
    counted = true;
    const items = counters()
      .map((counter) => ({
        counter,
        value: parseCountValue(counter.getAttribute("data-value") ?? ""),
        live: counter.querySelector<HTMLElement>(".lp-count__live"),
      }))
      .filter((item) => item.value !== null && item.live !== null);
    const started = view.performance.now();
    items.forEach((item) => item.counter.setAttribute("data-count-state", "run"));
    const tick = (now: number): void => {
      let running = false;
      items.forEach((item, index) => {
        if (item.counter.getAttribute("data-count-state") !== "run" || item.value === null || item.live === null) {
          return;
        }
        const t = clamp01((now - started - index * COUNT_STAGGER_MS) / COUNT_MS);
        const text = formatCountAt(item.value, t);
        if (item.live.textContent !== text) {
          item.live.textContent = text;
        }
        if (t >= 1) {
          item.counter.setAttribute("data-count-state", "done");
        } else {
          running = true;
        }
      });
      if (running) {
        countFrame = view.requestAnimationFrame(tick);
      }
    };
    let countFrame = view.requestAnimationFrame(tick);
    cleanups.push(() => view.cancelAnimationFrame(countFrame));
  };

  const factsObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        runCounters();
        factsObserver.disconnect();
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );

  // ----- Scroll-linked pieces, one read-then-write pass per frame -----

  const update = (): void => {
    frame = 0;
    if (rescan) {
      rescan = false;
      watchReveals(false);
      prepareCounters();
    }
    const height = view.innerHeight;
    const scrollY = view.scrollY;
    const doc = root.ownerDocument.documentElement;

    // Reading progress under the header.
    const bar = root.querySelector<HTMLElement>(".lp-progress__bar");
    const scrollable = doc.scrollHeight - height;

    // Hero device: sinks back a little, card in front drifts up, shadow settles.
    const hero = root.querySelector<HTMLElement>(".lp-hero");
    const heroRect = hero?.getBoundingClientRect();
    const device = root.querySelector<HTMLElement>("[data-depth='device']");
    const card = root.querySelector<HTMLElement>("[data-depth='card']");
    const shadow = root.querySelector<HTMLElement>(".lp-hero__shadow");

    // Screens: carousel (overflowing) follows its snap position, a full row follows the page.
    const gallery = root.querySelector<HTMLElement>(".lp-screens");
    const screens = gallery ? Array.from(gallery.querySelectorAll<HTMLElement>(".lp-screen")) : [];
    const thumb = root.querySelector<HTMLElement>(".lp-screens__thumb");
    let galleryMode: "carousel" | "sweep" | null = null;
    let active = -1;
    let carouselRatio = 0;
    if (gallery && screens.length > 0) {
      const galleryRect = gallery.getBoundingClientRect();
      if (gallery.scrollWidth > gallery.clientWidth + 2) {
        galleryMode = "carousel";
        const padding = Number.parseFloat(view.getComputedStyle(gallery).paddingLeft) || 0;
        active = nearestIndex(
          screens.map((screen) => screen.getBoundingClientRect().left - galleryRect.left - padding),
          0,
        );
        carouselRatio = clamp01(gallery.scrollLeft / (gallery.scrollWidth - gallery.clientWidth));
      } else {
        galleryMode = "sweep";
        active = activeIndexForProgress(viewportProgress(galleryRect, height, 0.9, 0.15), screens.length);
      }
    }

    // Launch timeline fills as it passes the middle of the screen.
    const steps = root.querySelector<HTMLElement>(".lp-steps");
    const stepItems = steps ? Array.from(steps.querySelectorAll<HTMLElement>(".lp-step")) : [];
    const fill = steps
      ? timelineFill(viewportProgress(steps.getBoundingClientRect(), height, 0.85, 0.65), stepItems.map(stepState))
      : null;

    // Section tone: the section under the middle of the screen sets the page tint.
    let tone = "base";
    for (const section of Array.from(root.querySelectorAll<HTMLElement>("main > section"))) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= height * 0.5 && rect.bottom > height * 0.5) {
        tone = section.getAttribute("data-tone") ?? "base";
        break;
      }
    }

    // ---- writes ----
    if (bar) {
      setTransform(bar, `scaleX(${(scrollable > 0 ? clamp01(scrollY / scrollable) : 0).toFixed(4)})`);
    }
    if (heroRect && heroRect.height > 0) {
      const p = clamp01(-heroRect.top / heroRect.height);
      if (device) {
        setTransform(device, `translate3d(0, ${(p * 48).toFixed(2)}px, 0) scale(${(1 - p * 0.045).toFixed(4)})`);
      }
      if (card) {
        setTransform(card, `translate3d(0, ${(-p * 28).toFixed(2)}px, 0)`);
      }
      if (shadow) {
        setOpacity(shadow, (1 - p * 0.75).toFixed(3));
      }
    }
    if (gallery && galleryMode) {
      if (gallery.getAttribute("data-gallery") !== galleryMode) {
        gallery.setAttribute("data-gallery", galleryMode);
      }
      screens.forEach((screen, index) => toggleAttribute(screen, "data-active", index === active));
      if (thumb) {
        setTransform(thumb, `translate3d(${(carouselRatio * (screens.length - 1) * 100).toFixed(2)}%, 0, 0)`);
      }
    }
    if (fill) {
      stepItems.forEach((item, index) => {
        const circle = item.querySelector(".lp-step__circle");
        if (circle) {
          toggleAttribute(circle, "data-lit", fill.lit[index] === true);
        }
        const bar = item.querySelector<HTMLElement>(".lp-step__fill");
        if (bar) {
          setTransform(bar, `scaleY(${(fill.lines[index] ?? 0).toFixed(4)})`);
        }
      });
    }
    if (root.getAttribute("data-tone") !== tone) {
      root.setAttribute("data-tone", tone);
    }
  };

  const schedule = (): void => {
    if (frame === 0) {
      frame = view.requestAnimationFrame(update);
    }
  };

  // ----- Wire up -----

  watchReveals(true);
  prepareCounters();
  const facts = root.querySelector(".lp-facts");
  if (facts) {
    factsObserver.observe(facts);
  }

  // Re-rendered content (language switch) gets picked up in the next frame without replaying
  // what was already seen. Never measured here: this callback runs inside React's commit.
  const mutations = new MutationObserver((records) => {
    const added = records.some((record) =>
      Array.from(record.addedNodes).some(
        (node) => node instanceof Element && (node.matches(RESCAN) || node.querySelector(RESCAN) !== null),
      ),
    );
    if (added) {
      rescan = true;
      schedule();
    }
  });
  mutations.observe(root, { childList: true, subtree: true });

  const gallery = root.querySelector(".lp-screens");
  view.addEventListener("scroll", schedule, { passive: true });
  view.addEventListener("resize", schedule, { passive: true });
  gallery?.addEventListener("scroll", schedule, { passive: true });
  // First measurement only after the first frame has been laid out and painted: measuring here
  // (React's commit) or in that frame's rAF would force the page's first layout early, into
  // script time. Nothing needs it sooner — the CSS start state already matches the top of page.
  let firstFrame = view.requestAnimationFrame(() => {
    firstFrame = 0;
    firstTimer = view.setTimeout(schedule, 0);
  });
  let firstTimer = 0;
  cleanups.push(() => {
    view.cancelAnimationFrame(firstFrame);
    view.clearTimeout(firstTimer);
  });

  return () => {
    view.removeEventListener("scroll", schedule);
    view.removeEventListener("resize", schedule);
    gallery?.removeEventListener("scroll", schedule);
    if (frame !== 0) {
      view.cancelAnimationFrame(frame);
    }
    cleanups.forEach((cleanup) => cleanup());
    revealObserver.disconnect();
    factsObserver.disconnect();
    mutations.disconnect();
    // Back to the static page: everything visible, no inline motion state left behind.
    root.removeAttribute("data-motion");
    root.removeAttribute("data-tone");
    root
      .querySelectorAll<HTMLElement>("[data-in], [data-instant], [data-active], [data-lit], [data-count-state], [data-gallery]")
      .forEach((element) => {
        for (const name of ["data-in", "data-instant", "data-active", "data-lit", "data-count-state", "data-gallery"]) {
          element.removeAttribute(name);
        }
        element.style.removeProperty("--lp-delay");
      });
    root
      .querySelectorAll<HTMLElement>(".lp-progress__bar, [data-depth], .lp-hero__shadow, .lp-screens__thumb, .lp-step__fill")
      .forEach((element) => {
        element.style.removeProperty("transform");
        element.style.removeProperty("opacity");
      });
    root.querySelectorAll(".lp-count__live").forEach((live) => (live.textContent = ""));
  };
}

/** Turns scroll motion on for the introduction page root (and off again on reduced motion). */
export function useLandingMotion(rootRef: RefObject<HTMLElement | null>): void {
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (root === null || typeof window === "undefined" || typeof window.IntersectionObserver !== "function") {
      return undefined;
    }
    const query = window.matchMedia?.(reducedMotionQuery);
    let stop: (() => void) | null = null;
    const apply = (): void => {
      stop?.();
      stop = null;
      if (!(query?.matches ?? false)) {
        stop = startMotion(root);
      }
    };
    apply();
    query?.addEventListener?.("change", apply);
    return () => {
      query?.removeEventListener?.("change", apply);
      stop?.();
    };
  }, [rootRef]);
}
