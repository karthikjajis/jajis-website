// Lenis smooth scroll driven by GSAP's ticker so ScrollTrigger stays in sync
// (from Scrolltide MIRÉ's smoothScroll.ts). Browser only.
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

export function initSmoothScroll() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || lenis) return () => {};

  lenis = new Lenis({
    lerp: 0.11,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    // Let modals, dropdowns, the cart drawer and scrollable lists scroll natively.
    prevent: (node) =>
      !!node.closest?.('[role="dialog"], [role="listbox"], [data-lenis-prevent], .overflow-y-auto, .overflow-auto, .overflow-y-scroll'),
  });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

/** Jump to the top on a route change (no smooth glide across a whole page). */
export function scrollTopNow() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

export { gsap, ScrollTrigger };
