import { coverRect, type Rect } from "./coverFit";
import type { FrameSequence } from "./frameSequence";
import { drawPlaceholder } from "./placeholder";

/**
 * One film (a FrameSequence) laid out with object-fit: cover. A layer doesn't
 * own a canvas; the StageCanvas composites layers so a hand-over between two
 * films is a true dissolve (two separately multiply-blended canvases would
 * darken each other where they overlap).
 *
 * Fractional frame positions crossfade between the two neighbouring frames, so
 * even between closely spaced frames the motion never steps.
 */
export class FilmLayer {
  readonly seq: FrameSequence;
  readonly kind: "gaze" | "turn";
  focus: { x: number; y: number };

  constructor(seq: FrameSequence, kind: "gaze" | "turn", focus = { x: 0.5, y: 0.5 }) {
    this.seq = seq;
    this.kind = kind;
    this.focus = focus;
  }

  /** Where the FULL frame lands in a `w × h` box (hotspots are placed against this). */
  rect(w: number, h: number): Rect {
    return coverRect(this.seq.width, this.seq.height, w, h, this.focus.x, this.focus.y);
  }

  private pick(frame: number) {
    const seq = this.seq;
    const f = Math.max(0, Math.min(seq.count - 1, frame));
    if (seq.placeholder) return { f, a: -1, b: -1, blend: 0 };
    const i0 = Math.floor(f);
    const mix = Math.round((f - i0) * 32) / 32; // quantised so a resting film doesn't redraw
    const a = seq.nearest(i0);
    const b = mix > 0 ? seq.nearest(i0 + 1) : -1;
    return { f, a, b, blend: b >= 0 && b !== a ? mix : 0 };
  }

  /** Identity of what `draw` would paint for this frame (used to skip redundant redraws). */
  key(frame: number) {
    const p = this.pick(frame);
    return this.seq.placeholder ? `p${p.f.toFixed(1)}` : `${p.a}|${p.blend ? p.b : -1}|${p.blend}`;
  }

  /** Paint into `ctx` (already cleared and DPR-scaled). Honours the caller's globalAlpha. */
  draw(ctx: CanvasRenderingContext2D, frame: number, w: number, h: number) {
    const seq = this.seq;
    const r = this.rect(w, h);
    const p = this.pick(frame);

    if (seq.placeholder) {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.scale(r.w / 1920, r.h / 1080);
      drawPlaceholder(ctx, this.kind, p.f, seq.count);
      ctx.restore();
      return;
    }

    const imgA = seq.frame(p.a);
    if (!imgA) return;
    // Files may hold only a band of the full frame; place it where it belongs.
    const s = r.w / seq.width;
    const c = seq.crop;
    const dx = c ? r.x + c.x * s : r.x;
    const dy = c ? r.y + c.y * s : r.y;
    const dw = c ? c.w * s : r.w;
    const dh = c ? c.h * s : r.h;
    ctx.drawImage(imgA, dx, dy, dw, dh);
    const imgB = p.blend ? seq.frame(p.b) : null;
    if (imgB) {
      const base = ctx.globalAlpha;
      ctx.globalAlpha = base * p.blend;
      ctx.drawImage(imgB, dx, dy, dw, dh);
      ctx.globalAlpha = base;
    }
  }
}

export type LayerState = { layer: FilmLayer; frame: number; alpha: number; scale?: number };

/** The single canvas both films are composited into. */
export class StageCanvas {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  w = 0;
  h = 0;
  private lastKey = "";

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true })!;
    this.resize();
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.max(1, Math.round(r.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(r.height * this.dpr));
    this.lastKey = "";
  }

  invalidate() {
    this.lastKey = "";
  }

  render(layers: LayerState[]) {
    const visible = layers.filter((l) => l.alpha > 0.001);
    const key = visible
      .map((l) => `${l.layer.kind}:${l.layer.key(l.frame)}:${l.alpha.toFixed(3)}:${(l.scale ?? 1).toFixed(4)}`)
      .join("/");
    if (key === this.lastKey) return;
    this.lastKey = key;

    const { ctx, w, h } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    for (const l of visible) {
      ctx.save();
      ctx.globalAlpha = l.alpha;
      const sc = l.scale ?? 1;
      if (sc !== 1) {
        ctx.translate(w / 2, h / 2);
        ctx.scale(sc, sc);
        ctx.translate(-w / 2, -h / 2);
      }
      l.layer.draw(ctx, l.frame, w, h);
      ctx.restore();
    }
  }
}
