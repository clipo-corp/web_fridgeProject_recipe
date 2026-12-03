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
    { rootMargin: "0px 0px 120px 0px", threshold: 0 },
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
        // Change the existing text node in place: replacing it would be a childList change,
        // which re-checks `:has()` rules on <body> and costs a whole-page style pass.
        const node = item.live.firstChild instanceof Text ? item.live.firstChild : item.live.appendChild(document.createTextNode(""));
        if (node.data !== text) {
          node.data = text;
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

  // ----- Scroll-linked pieces -----
  // Layout is read only in measure() — once after the first paint, then whenever the page
  // resizes or re-renders. A scroll frame reads scrollY / scrollLeft and writes transform,
  // opacity or a state attribute only, so scrolling never forces a layout or extra style pass.

  type Layout = {
    readonly viewport: number;
    readonly hero: { readonly top: number; readonly height: number } | null;
    readonly device: HTMLElement | null;
    readonly card: HTMLElement | null;
    readonly shadow: HTMLElement | null;
    readonly gallery: HTMLElement | null;
    readonly galleryBox: { readonly top: number; readonly bottom: number };
    readonly screens: readonly HTMLElement[];
    /** Carousel only: where each capture snaps, in the scroller's own coordinates. */
    readonly snaps: readonly number[] | null;
    readonly maxScrollLeft: number;
    readonly thumb: HTMLElement | null;
    readonly stepsBox: { readonly top: number; readonly bottom: number } | null;
    readonly circles: readonly (Element | null)[];
    readonly fills: readonly (HTMLElement | null)[];
    readonly states: readonly StepState[];
    readonly sections: readonly { readonly top: number; readonly bottom: number; readonly tone: string }[];
  };

  let layout: Layout | null = null;
  let measureNeeded = true;

  const measure = (): Layout => {
    const viewport = view.innerHeight;
    const scrollY = view.scrollY;
    const docBox = (element: Element): { top: number; bottom: number } => {
      const rect = element.getBoundingClientRect();
      return { top: rect.top + scrollY, bottom: rect.bottom + scrollY };
    };
    const heroElement = root.querySelector<HTMLElement>(".lp-hero");
    const gallery = root.querySelector<HTMLElement>(".lp-screens");
    const screens = gallery ? Array.from(gallery.querySelectorAll<HTMLElement>(".lp-screen")) : [];
    let snaps: number[] | null = null;
    let maxScrollLeft = 0;
    if (gallery && gallery.scrollWidth > gallery.clientWidth + 2) {
      const galleryLeft = gallery.getBoundingClientRect().left;
      const padding = Number.parseFloat(view.getComputedStyle(gallery).paddingLeft) || 0;
      const scrollLeft = gallery.scrollLeft;
      snaps = screens.map((screen) => screen.getBoundingClientRect().left - galleryLeft - padding + scrollLeft);
      maxScrollLeft = gallery.scrollWidth - gallery.clientWidth;
    }
    const steps = root.querySelector<HTMLElement>(".lp-steps");
    const stepItems = steps ? Array.from(steps.querySelectorAll<HTMLElement>(".lp-step")) : [];
    const heroBox = heroElement ? docBox(heroElement) : null;
    return {
      viewport,
      hero: heroBox && heroBox.bottom > heroBox.top ? { top: heroBox.top, height: heroBox.bottom - heroBox.top } : null,
      device: root.querySelector<HTMLElement>("[data-depth='device']"),
      card: root.querySelector<HTMLElement>("[data-depth='card']"),
      shadow: root.querySelector<HTMLElement>(".lp-hero__shadow"),
      gallery,
      galleryBox: gallery ? docBox(gallery) : { top: 0, bottom: 0 },
      screens,
      snaps,
      maxScrollLeft,
      thumb: root.querySelector<HTMLElement>(".lp-screens__thumb"),
      stepsBox: steps ? docBox(steps) : null,
      circles: stepItems.map((item) => item.querySelector(".lp-step__circle")),
      fills: stepItems.map((item) => item.querySelector<HTMLElement>(".lp-step__fill")),
      states: stepItems.map(stepState),
      sections: Array.from(root.querySelectorAll<HTMLElement>("main > section")).map((section) => ({
        ...docBox(section),
        tone: section.getAttribute("data-tone") ?? "base",
      })),
    };
  };

  const update = (): void => {
    frame = 0;
    if (rescan) {
      rescan = false;
      watchReveals(false);
      prepareCounters();
    }
    if (measureNeeded || layout === null) {
      measureNeeded = false;
      layout = measure();
    }
    const L = layout;
    // The only reads in a scroll frame: no layout is forced by these after our own writes,
    // which never touch layout-affecting properties.
    const scrollY = view.scrollY;
    const scrollLeft = L.snaps && L.gallery ? L.gallery.scrollLeft : 0;
    const viewportBox = (box: { top: number; bottom: number }) => ({ top: box.top - scrollY, bottom: box.bottom - scrollY });

    // Hero device: sinks back a little, card in front drifts up, shadow settles.
    if (L.hero) {
      const p = clamp01((scrollY - L.hero.top) / L.hero.height);
      if (L.device) {
        setTransform(L.device, `translate3d(0, ${(p * 48).toFixed(2)}px, 0) scale(${(1 - p * 0.045).toFixed(4)})`);
      }
      if (L.card) {
        setTransform(L.card, `translate3d(0, ${(-p * 28).toFixed(2)}px, 0)`);
      }
      if (L.shadow) {
        setOpacity(L.shadow, (1 - p * 0.75).toFixed(3));
      }
    }

    // Screens: carousel (overflowing) follows its snap position, a full row follows the page.
    if (L.gallery && L.screens.length > 0) {
      const mode = L.snaps ? "carousel" : "sweep";
      const active = L.snaps
        ? nearestIndex(L.snaps, scrollLeft)
        : activeIndexForProgress(viewportProgress(viewportBox(L.galleryBox), L.viewport, 0.9, 0.15), L.screens.length);
      if (L.gallery.getAttribute("data-gallery") !== mode) {
        L.gallery.setAttribute("data-gallery", mode);
      }
      L.screens.forEach((screen, index) => toggleAttribute(screen, "data-active", index === active));
      if (L.thumb) {
        const ratio = L.maxScrollLeft > 0 ? clamp01(scrollLeft / L.maxScrollLeft) : 0;
        setTransform(L.thumb, `translate3d(${(ratio * (L.screens.length - 1) * 100).toFixed(2)}%, 0, 0)`);
      }
    }

    // Launch timeline fills as it passes the middle of the screen.
    if (L.stepsBox) {
      const fill = timelineFill(viewportProgress(viewportBox(L.stepsBox), L.viewport, 0.85, 0.65), L.states);
      L.circles.forEach((circle, index) => {
        if (circle) {
          toggleAttribute(circle, "data-lit", fill.lit[index] === true);
        }
      });
      L.fills.forEach((bar, index) => {
        if (bar) {
          setTransform(bar, `scaleY(${(fill.lines[index] ?? 0).toFixed(4)})`);
        }
      });
    }

    // Section tone: the section under the middle of the screen sets the page tint.
    const middle = scrollY + L.viewport * 0.5;
    const tone = L.sections.find((section) => section.top <= middle && section.bottom > middle)?.tone ?? "base";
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
      measureNeeded = true;
      schedule();
    }
  });
  mutations.observe(root, { childList: true, subtree: true });

  // Geometry changes (resize, fonts, images, re-render) → measure again in the next frame.
  const remeasure = (): void => {
    measureNeeded = true;
    schedule();
  };
  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(remeasure) : null;
  resizeObserver?.observe(root);
  const gallery = root.querySelector(".lp-screens");
  view.addEventListener("scroll", schedule, { passive: true });
  view.addEventListener("resize", remeasure, { passive: true });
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
    view.removeEventListener("resize", remeasure);
    resizeObserver?.disconnect();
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
      .querySelectorAll<HTMLElement>("[data-depth], .lp-hero__shadow, .lp-screens__thumb, .lp-step__fill")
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
