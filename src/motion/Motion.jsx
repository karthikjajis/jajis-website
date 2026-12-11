// Site-wide 3D motion layer: Lenis smooth scroll + GSAP ScrollTrigger effects
// applied to every page automatically, so no page needs its own animation code.
//
//  • headings rise and tip up out of 3D space as they scroll in
//  • photos in sections reveal through a clip and settle from a zoom
//  • the big page-hero photo drifts back in depth as you scroll away
//  • picture cards tilt toward the cursor in 3D with a moving sheen
//  • numbers count up when they come into view
//  • a thin progress line runs along the top
//
// Browser only (mounted from App), and switched off entirely for visitors who
// ask for reduced motion. Anything inside [data-no-motion] is left alone.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { gsap, ScrollTrigger, initSmoothScroll, scrollTopNow } from "./smoothScroll";
import "./motion.css";

const SKIP = "[data-no-motion], .stage, .dc, header, footer, nav, [role='dialog']";
const done = new WeakSet();

const below = (el) => el.getBoundingClientRect().top > window.innerHeight * 0.92;

function scan(root, triggers) {
  const add = (t) => t && triggers.push(t.scrollTrigger || t);

  // Headings: tip up out of depth.
  root.querySelectorAll("h1, h2, h3").forEach((el) => {
    if (done.has(el) || el.closest(SKIP) || !below(el)) return;
    done.add(el);
    add(
      gsap.from(el, {
        yPercent: 60,
        rotateX: -55,
        opacity: 0,
        transformPerspective: 900,
        transformOrigin: "50% 100%",
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      }),
    );
  });

  // Paragraphs, lists and buttons directly under a section: a soft rise.
  root.querySelectorAll("section p, section dl, section ul, section form").forEach((el) => {
    if (done.has(el) || el.closest(SKIP) || !below(el) || el.closest("a")) return;
    done.add(el);
    add(
      gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      }),
    );
  });

  // Big photos: clip reveal + settle from a zoom, then a gentle parallax.
  root.querySelectorAll("section img").forEach((img) => {
    if (done.has(img) || img.closest(SKIP)) return;
    const box = img.getBoundingClientRect();
    if (box.width < 260 || box.height < 200) return; // product thumbnails, logos
    const frame = img.parentElement;
    if (!frame) return;
    done.add(img);

    if (img.getAttribute("fetchpriority") === "high") {
      // Page hero: drift back into depth as you scroll away.
      add(
        gsap.to(img, {
          scale: 1.18,
          yPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top top", end: "bottom top", scrub: true },
        }),
      );
      return;
    }
    if (!below(img)) return;
    frame.classList.add("m-clip");
    add(
      gsap.fromTo(
        img,
        { clipPath: "inset(14% 10% 14% 10%)", scale: 1.25 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: frame, start: "top 85%", once: true },
          clearProps: "clipPath",
        },
      ),
    );
  });

  // Numbers count up.
  root.querySelectorAll("dd").forEach((el) => {
    if (done.has(el) || el.closest(SKIP)) return;
    const m = el.textContent.trim().match(/^(\d{1,3}(?:,\d{3})*|\d+)(\s*[+★%]?.*)$/);
    if (!m) return;
    const n = Number(m[1].replace(/,/g, ""));
    if (!n || (n >= 1900 && n <= 2100)) return; // years stay as they are
    done.add(el);
    const tail = m[2];
    const v = { n: 0 };
    add(
      gsap.to(v, {
        n,
        duration: 1.8,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: () => (el.textContent = Math.round(v.n).toLocaleString("en-IN") + tail),
      }),
    );
  });
}

/** 3D tilt + sheen on picture cards, via one delegated listener. */
function tiltCards() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  let card = null;
  const find = (t) => {
    const a = t.closest?.("a, [data-tilt]");
    if (!a || a.closest(SKIP) || !a.querySelector("img")) return null;
    const r = a.getBoundingClientRect();
    return r.width > 140 && r.width < window.innerWidth * 0.6 ? a : null;
  };
  const reset = (el) => {
    el.style.removeProperty("--rx");
    el.style.removeProperty("--ry");
    el.classList.remove("m-tilt--on");
  };
  const move = (e) => {
    const el = find(e.target);
    if (el !== card) {
      if (card) reset(card);
      card = el;
      if (card) card.classList.add("m-tilt", "m-tilt--on");
    }
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
    card.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    card.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const leave = () => card && (reset(card), (card = null));
  document.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerleave", leave);
  return () => {
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerleave", leave);
  };
}

export default function Motion() {
  const { pathname } = useLocation();

  // Once: smooth scroll, tilt, progress line.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stopScroll = initSmoothScroll();
    const stopTilt = tiltCards();
    const bar = document.createElement("div");
    bar.className = "m-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    const progress = gsap.to(bar, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    });
    return () => {
      progress.scrollTrigger?.kill();
      bar.remove();
      stopTilt();
      stopScroll();
    };
  }, []);

  // Every page: scroll to the top, then wire up what is on it (and whatever loads later).
  useEffect(() => {
    scrollTopNow();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector("main");
    if (!main) return;
    const triggers = [];
    let t = 0;
    const run = () => {
      scan(main, triggers);
      ScrollTrigger.refresh();
    };
    const soon = () => {
      clearTimeout(t);
      t = setTimeout(run, 180);
    };
    const first = setTimeout(run, 60);
    const mo = new MutationObserver(soon);
    mo.observe(main, { childList: true, subtree: true });
    window.addEventListener("load", soon);
    return () => {
      clearTimeout(first);
      clearTimeout(t);
      mo.disconnect();
      window.removeEventListener("load", soon);
      triggers.forEach((st) => st?.kill?.());
    };
  }, [pathname]);

  return null;
}
