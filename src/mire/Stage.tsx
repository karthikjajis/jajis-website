import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { brand, films, looks as products } from "./site";
import { toFilm, toScreen, type Rect } from "./coverFit";
import { FilmLayer, StageCanvas } from "./filmRenderer";
import { FrameSequence } from "./frameSequence";
import { gsap } from "../motion/smoothScroll";
import { SmartImage } from "./SmartImage";
import "./stage.css";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pad3 = (n: number) => String(Math.max(0, Math.round(n))).padStart(3, "0");
const signed = (n: number) => `${n >= 0 ? "+" : "−"}${String(Math.abs(Math.round(n))).padStart(2, "0")}`;

/**
 * Critically damped spring (Unity's SmoothDamp): starts moving immediately,
 * glides in without overshoot, and is frame-rate independent, so it feels the
 * same at 60 Hz and 120 Hz. `smoothTime` ≈ seconds to (mostly) catch up.
 */
function smoothDamp(current: number, target: number, state: { v: number }, smoothTime: number, dt: number) {
  const omega = 2 / smoothTime;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = current - target;
  const temp = (state.v + omega * change) * dt;
  state.v = (state.v - omega * temp) * decay;
  return target + (change + temp) * decay;
}

/** Seconds the head takes to follow the cursor, and the turn to follow the scroll. */
const GAZE_SMOOTH = 0.14;
const TURN_SMOOTH = 0.09;

/**
 * Scroll choreography, as fractions of the pinned section (0 → 1).
 * Film 02 is scrubbed between TURN_START and TURN_END.
 */
// Film 02 holds its first frame (= the handoff frame) until the dissolve below is done,
// so two different poses never overlap.
const TURN_START = 0.045;
const TURN_END = 0.86;
const HOTSPOTS_AT = 0.87;
/** Where the rise ends and the turn begins (titles and garments wait for it). */
const RISE_END = TURN_START + films.turn.riseShare * (TURN_END - TURN_START);
/** Film 01 → Film 02 dissolve window (fractions of the pinned section). */
const HANDOFF_AT = 0.012;
const HANDOFF_LEN = 0.03;

export default function Stage() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<HTMLCanvasElement>(null);
  const wmRef = useRef<HTMLDivElement>(null);
  const hudFilmRef = useRef<HTMLSpanElement>(null);
  const hudFrameRef = useRef<HTMLSpanElement>(null);
  const turnRect = useRef<(() => Rect) | null>(null);

  const [layout, setLayout] = useState<{ rect: Rect; h: number } | null>(null);
  const [isPlaceholder, setIsPlaceholder] = useState(true);
  const [hotOn, setHotOn] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [debugPt, setDebugPt] = useState<{ x: number; y: number } | null>(null);

  const debug = useMemo(() => new URLSearchParams(window.location.search).has("debug"), []);
  const touch = useMemo(() => window.matchMedia("(hover: none)").matches, []);

  useEffect(() => {
    const section = sectionRef.current!;
    const stage = new StageCanvas(filmRef.current!);
    const small = window.matchMedia("(max-width: 720px)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const gaze = new FrameSequence({
      dir: films.gaze.dir,
      placeholderCount: films.gaze.placeholderCount,
      preferMobile: small,
      bitmaps: true, // cursor-driven: must never hitch
    });
    const turn = new FrameSequence({
      dir: films.turn.dir,
      placeholderCount: films.turn.placeholderCount,
      preferMobile: small,
      concurrency: 4,
    });
    const gazeL = new FilmLayer(gaze, "gaze");
    const turnL = new FilmLayer(turn, "turn");
    turnRect.current = () => turnL.rect(stage.w, stage.h);

    const measure = () => setLayout({ rect: turnL.rect(stage.w, stage.h), h: stage.h });
    const sync = () => {
      setIsPlaceholder(gaze.placeholder || turn.placeholder);
      stage.invalidate();
      measure();
    };
    const unsubs = [gaze.subscribe(sync), turn.subscribe(sync)];
    // Film 01 first (it is on screen at load), Film 02 once Film 01 is scrubbable.
    void gaze.init().then(() => gaze.coarse).then(() => turn.init());

    // ---- live state, mutated by input + scroll, read by the ticker ----
    const s = {
      gx: 0.5,
      gv: { v: 0 },
      tv: { v: 0 },
      gTarget: 0.5,
      lastInput: -Infinity,
      stageP: 0,
      tTarget: 0,
      tCur: 0,
      t0: performance.now(),
      hudA: "",
      hudB: "",
    };

    const onPointer = (e: PointerEvent) => {
      if (s.stageP > 0.0005) return; // scrolling: the head is steered to the handoff pose
      if (e.pointerType !== "mouse" && e.buttons === 0) return;
      s.gTarget = clamp(e.clientX / window.innerWidth);
      s.lastInput = performance.now();
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const tick = (_time: number, deltaMs: number) => {
      const now = performance.now();
      const dt = Math.min(Math.max(deltaMs, 1) / 1000, 1 / 20); // clamp after a background tab
      // Idle: she glances around on her own until the visitor moves.
      const scrolling = s.stageP > 0.0005;
      // No self-driven glancing for visitors who asked for reduced motion.
      const idle = !scrolling && !reduceMotion && now - s.lastInput > 3200;
      if (scrolling) {
        // Continuity: look into the lens (the rise clip's first frame) before Film 02 takes over.
        s.gTarget = films.gaze.invert ? 1 - films.gaze.handoff : films.gaze.handoff;
      } else if (idle) {
        const t = (now - s.t0) / 1000;
        s.gTarget = 0.5 + Math.sin(t * 0.5) * 0.34 + Math.sin(t * 0.21 + 1.3) * 0.09;
      }
      s.gx = clamp(smoothDamp(s.gx, s.gTarget, s.gv, idle ? 0.6 : scrolling ? 0.1 : GAZE_SMOOTH, dt));
      const gp = films.gaze.invert ? 1 - s.gx : s.gx;
      const gFrame = gp * (gaze.count - 1);

      s.tCur = clamp(smoothDamp(s.tCur, s.tTarget, s.tv, TURN_SMOOTH, dt));
      if (Math.abs(s.tTarget - s.tCur) < 0.00005 && Math.abs(s.tv.v) < 0.0005) s.tCur = s.tTarget;
      const rise = turn.clip("rise");
      const turnClip = turn.clip("turn");
      let tFrame: number;
      if (rise && turnClip) {
        // The rise gets its own share of the scroll; the turn gets the rest.
        const share = films.turn.riseShare;
        tFrame =
          s.tCur < share
            ? rise.start + (s.tCur / share) * (rise.count - 1)
            : turnClip.start + ((s.tCur - share) / (1 - share)) * (turnClip.count - 1);
      } else {
        tFrame = s.tCur * (turn.count - 1);
      }
      // Hand-over: Film 02 dissolves in over Film 01. With a rise clip both show the same
      // pose here (the handoff frame), so the dissolve is invisible.
      const mix = clamp((s.stageP - HANDOFF_AT) / HANDOFF_LEN);
      // Without a rise clip, fake a camera pull-back so the cut is softer.
      const pull = rise ? 0 : 0.14 * Math.pow(1 - clamp((s.stageP - HANDOFF_AT) / 0.16), 2);
      stage.render([
        { layer: gazeL, frame: gFrame, alpha: mix < 1 ? 1 : 0 },
        { layer: turnL, frame: tFrame, alpha: mix, scale: 1 + pull },
      ]);

      wmRef.current?.style.setProperty("--px", (0.5 - s.gx).toFixed(4));

      // HUD
      let a: string;
      let b: string;
      if (s.stageP < TURN_START) {
        a = films.gaze.label;
        b = `FR ${pad3(gFrame)} / ${gaze.count} · GAZE ${signed((gp - 0.5) * 70)}°`;
      } else {
        a = films.turn.label;
        if (rise && tFrame < rise.start + rise.count) {
          b = `FR ${pad3(tFrame)} / ${turn.count} · RISE ${pad3(clamp((tFrame - rise.start) / Math.max(1, rise.count - 1)) * 100)}%`;
        } else {
          const rot = turnClip
            ? clamp((tFrame - turnClip.start) / Math.max(1, turnClip.count - 1)) * 360
            : (tFrame / Math.max(1, turn.count - 1)) * 360;
          b = `FR ${pad3(tFrame)} / ${turn.count} · ROT ${pad3(rot)}°`;
        }
      }
      if (a !== s.hudA && hudFilmRef.current) hudFilmRef.current.textContent = s.hudA = a;
      if (b !== s.hudB && hudFrameRef.current) hudFrameRef.current.textContent = s.hudB = b;
    };
    gsap.ticker.add(tick);

    const onResize = () => {
      stage.resize();
      measure();
    };
    window.addEventListener("resize", onResize);

    // ---- scroll choreography ----
    const vw = (n: number) => () => (window.innerWidth * n) / 100;
    const vh = (n: number) => () => (window.innerHeight * n) / 100;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            s.stageP = self.progress;
            s.tTarget = clamp((self.progress - TURN_START) / (TURN_END - TURN_START));
            const on = self.progress >= HOTSPOTS_AT;
            setHotOn((prev) => (prev === on ? prev : on));
          },
        },
      });

      // 1 — the wordmark parts, Film 01 hands over to Film 02
      tl.to(".stage__intro, .stage__cue", { autoAlpha: 0, y: -14, duration: 0.04 }, 0)
        .to(".wm__l", { xPercent: -170, duration: 0.12, ease: "power2.in" }, 0)
        .to(".wm__r", { xPercent: 170, duration: 0.12, ease: "power2.in" }, 0);

      // 2 — side titles
      tl.fromTo(".side-title", { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.05, stagger: 0.012 }, RISE_END - 0.02).to(
        ".side-title",
        { autoAlpha: 0, y: -26, duration: 0.05 },
        0.79,
      );

      // 3 — the pieces come off her, drift, and go back on
      products.filter((p) => p.image).forEach((p, i) => {
        const el = `.garment--${p.id}`;
        gsap.set(el, { xPercent: -50, yPercent: -50 });
        tl.fromTo(
          el,
          { x: 0, y: 0, scale: 0.3, rotation: 0, autoAlpha: 0 },
          { x: vw(p.float.x), y: vh(p.float.y), scale: 1, rotation: p.float.r, autoAlpha: 1, duration: 0.11, ease: "power3.out" },
          RISE_END + 0.05 + i * 0.018,
        )
          .to(el, { y: vh(p.float.y - 4 - (i % 2) * 3), rotation: -p.float.r * 0.5, duration: 0.24, ease: "sine.inOut" }, RISE_END + 0.18 + i * 0.01)
          .to(el, { x: 0, y: 0, scale: 0.25, rotation: 0, autoAlpha: 0, duration: 0.1, ease: "power3.in" }, 0.69 + i * 0.016);
      });

      // 4 — shoppable hotspots + count
      tl.fromTo(".hotspot", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.035, stagger: 0.012 }, HOTSPOTS_AT)
        .fromTo(".stage__count", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, 0.93)
        .set({}, {}, 1);
    }, section);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      unsubs.forEach((u) => u());
      ctx.revert();
      gaze.dispose();
      turn.dispose();
    };
  }, []);

  const onDebugClick = (e: MouseEvent<HTMLDivElement>) => {
    const r = turnRect.current?.();
    const box = stickyRef.current?.getBoundingClientRect();
    if (!r || !box) return;
    const pt = toFilm(r, e.clientX - box.left, e.clientY - box.top);
    setDebugPt(pt);
    console.info(`[hotspot] { x: ${pt.x.toFixed(3)}, y: ${pt.y.toFixed(3)} }`);
  };

  return (
    <section id="look" ref={sectionRef} className="stage">
      <div ref={stickyRef} className={`stage__sticky ${hotOn ? "is-hot" : ""}`} onClick={debug ? onDebugClick : undefined}>
        <canvas ref={filmRef} className="film" aria-hidden />

        <div ref={wmRef} className="wm" aria-hidden>
          <span className="wm__l display">{brand.wordmarkLeft}</span>
          <span className="wm__r display">{brand.wordmarkRight}</span>
        </div>

        <h1 className="sr-only">Jaji's Innovation — best salon &amp; beauty parlour in Kollam since 2002</h1>
        <p className="stage__intro label label--ink">
          <b>{brand.drop} — Jaji's since 2002.</b>{" "}
          <span className="muted">{touch ? "Drag sideways: she's watching." : "Move your cursor: she's watching."}</span>
        </p>
        <p className="stage__cue label label--ink">Scroll — she turns ↓</p>

        <div className="garments" aria-hidden>
          {products.filter((p) => p.image).map((p) => (
            <div key={p.id} className={`garment garment--${p.id}`} style={{ width: `max(${p.float.size}vw, ${p.float.size * 8}px)` }}>
              <SmartImage src={p.image!} alt="" label={p.name} className="garment__img" loading="eager" />
            </div>
          ))}
        </div>

        <div className="side-title side-title--l">
          <h2 className="display">One bride, a full turn</h2>
          <span className="label">Hair · Makeup · Nails · Outfit · Care</span>
        </div>
        <div className="side-title side-title--r">
          <h2 className="display">Styled by Jaji's</h2>
          <span className="label">Kollam's family salon since 2002</span>
        </div>

        <div className={`hotspots ${hotOn ? "is-on" : ""}`}>
          {/* Always rendered (GSAP needs the nodes at mount); positioned once the film rect is known. */}
          {products.map((p) => {
              const pos = layout ? toScreen(layout.rect, p.hotspot.x, p.hotspot.y) : { x: -9999, y: -9999 };
              // Nudge cards that would collide with the header or the HUD (max 30px so the line still meets the card).
              const dy = layout ? Math.max(-30, Math.min(30, Math.min(0, layout.h - 64 - (pos.y + 38)) + Math.max(0, 74 - (pos.y - 38)))) : 0;
              return (
                <div
                  key={p.id}
                  className={`hotspot hotspot--${p.side} ${active === p.id ? "is-active" : ""}`}
                  style={{ left: pos.x, top: pos.y }}
                >
                  <button
                    className="hotspot__dot"
                    aria-label={p.name}
                    tabIndex={hotOn ? 0 : -1}
                    onClick={() => setActive((a) => (a === p.id ? null : p.id))}
                  />
                  <span className="hotspot__line" />
                  <div className="hotspot__card" style={{ "--dy": `${dy}px` } as CSSProperties}>
                    <span className="label">{p.kicker}</span>
                    <span className="display hotspot__name">{p.name}</span>
                    <div className="hotspot__row">
                      <Link className="hotspot__add" to={p.to} tabIndex={hotOn ? 0 : -1}>
                        {p.cta} →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>

        <div className="stage__count">
          <span className="label">{products.length} services in this look</span>
          <Link className="label label--ink link" to="/book">
            Book this look →
          </Link>
        </div>

        <div className="hud hud--l label label--ink">
          <span>{brand.coords}</span>
          <span>{brand.studio}</span>
        </div>
        <div className="hud hud--r label label--ink">
          <span ref={hudFilmRef}>{films.gaze.label}</span>
          <span ref={hudFrameRef}>FR 000 / {films.gaze.placeholderCount}</span>
        </div>

        {isPlaceholder && <div className="ph-badge label">Preview · stand-in figure until the Jaji’s model film is added</div>}
        {debug && (
          <div className="debug label label--ink">
            debug · click the body to read hotspot coords{debugPt ? ` → x ${debugPt.x.toFixed(3)}, y ${debugPt.y.toFixed(3)}` : ""}
          </div>
        )}
      </div>
    </section>
  );
}
