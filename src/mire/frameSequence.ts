/**
 * Loads a folder of numbered frames (described by its manifest.json) and hands
 * back the nearest decoded frame for any index. Frames load coarse-to-fine
 * (every 32nd, then every 16th, ...) so scrubbing works almost immediately
 * and sharpens as the rest arrives.
 *
 * With `bitmaps: true` (desktop only) frames are kept as ImageBitmaps: fully
 * decoded once, off the main thread, never evicted. That removes decode-on-draw
 * hitches when the browser drops decoded <img> data mid-scrub, at the cost of
 * memory (~1.7 MB per 588×720 frame), so it's used for the cursor film only.
 * Everything else uses plain <img> elements and lets the browser manage memory.
 *
 * If the folder has no manifest yet, the sequence runs in placeholder mode and
 * the renderer draws a procedural stand-in, so the site stays fully usable
 * without its frames.
 */

export type Clip = { name: string; start: number; count: number };
export type Crop = { x: number; y: number; w: number; h: number };

export type Manifest = {
  version: 1;
  name: string;
  count: number;
  /** Full frame size the film is laid out against. */
  width: number;
  height: number;
  fps: number;
  ext: string;
  pad: number;
  /** Band of the full frame that the files actually contain (the rest is white). */
  crop?: Crop;
  clips: Clip[];
};

type Options = {
  dir: string;
  placeholderCount: number;
  /** Prefer `<dir>-m` (smaller frames) when it exists. */
  preferMobile?: boolean;
  concurrency?: number;
  /** Keep frames as pre-decoded ImageBitmaps (desktop only). Use for cursor-driven films. */
  bitmaps?: boolean;
};

export type Drawable = HTMLImageElement | ImageBitmap;

const PLACEHOLDER_W = 1920;
const PLACEHOLDER_H = 1080;

async function fetchManifest(dir: string): Promise<Manifest | null> {
  try {
    const res = await fetch(`${dir}/manifest.json`, { cache: "no-cache" });
    if (!res.ok) return null;
    // Vite's dev server answers unknown paths with index.html, so validate.
    const data = (await res.json()) as Partial<Manifest>;
    if (!data || typeof data.count !== "number" || data.count < 1) return null;
    return {
      version: 1,
      name: data.name ?? dir,
      count: data.count,
      width: data.width ?? PLACEHOLDER_W,
      height: data.height ?? PLACEHOLDER_H,
      fps: data.fps ?? 24,
      ext: data.ext ?? "webp",
      pad: data.pad ?? 4,
      crop: data.crop,
      clips: data.clips ?? [{ name: "main", start: 0, count: data.count }],
    };
  } catch {
    return null;
  }
}

/** 0, last, then every 32nd, 16th, 8th ... so coverage is even at all times. */
function coarseToFine(count: number): number[] {
  const seen = new Uint8Array(count);
  const order: number[] = [];
  const push = (i: number) => {
    if (i >= 0 && i < count && !seen[i]) {
      seen[i] = 1;
      order.push(i);
    }
  };
  push(0);
  push(count - 1);
  for (let stride = 32; stride >= 1; stride = Math.floor(stride / 2)) {
    for (let i = 0; i < count; i += stride) push(i);
    if (stride === 1) break;
  }
  return order;
}

const canUseBitmaps = () =>
  typeof window !== "undefined" &&
  typeof window.createImageBitmap === "function" &&
  window.matchMedia("(pointer: fine)").matches;

export class FrameSequence {
  readonly opts: Options;
  manifest: Manifest | null = null;
  base = "";
  count: number;
  width = PLACEHOLDER_W;
  height = PLACEHOLDER_H;
  crop: Crop | null = null;
  placeholder = true;
  loaded = 0;
  /** Resolves once the first coarse pass (every 8th frame) is decoded. */
  coarse: Promise<void>;
  private resolveCoarse!: () => void;
  private frames: (Drawable | null)[] = [];
  private listeners = new Set<() => void>();
  private disposed = false;
  private bitmaps: boolean;

  constructor(opts: Options) {
    this.opts = opts;
    this.bitmaps = !!opts.bitmaps && canUseBitmaps();
    this.count = opts.placeholderCount;
    this.coarse = new Promise((r) => (this.resolveCoarse = r));
  }

  async init(): Promise<this> {
    const dirs = this.opts.preferMobile ? [`${this.opts.dir}-m`, this.opts.dir] : [this.opts.dir];
    for (const dir of dirs) {
      const m = await fetchManifest(dir);
      if (m) {
        this.manifest = m;
        this.base = dir;
        break;
      }
    }
    if (!this.manifest || this.disposed) {
      this.resolveCoarse();
      this.emit();
      return this;
    }
    this.placeholder = false;
    this.count = this.manifest.count;
    this.width = this.manifest.width;
    this.height = this.manifest.height;
    this.crop = this.manifest.crop ?? null;
    this.frames = new Array(this.count).fill(null);
    this.emit();
    void this.loadAll();
    return this;
  }

  url(i: number) {
    const m = this.manifest!;
    return `${this.base}/${String(i + 1).padStart(m.pad, "0")}.${m.ext}`;
  }

  private async decode(i: number): Promise<Drawable> {
    if (this.bitmaps) {
      const res = await fetch(this.url(i));
      if (!res.ok) throw new Error(String(res.status));
      return createImageBitmap(await res.blob());
    }
    const img = new Image();
    img.decoding = "async";
    img.src = this.url(i);
    await img.decode();
    return img;
  }

  private async loadAll() {
    const order = coarseToFine(this.count);
    const coarseSize = Math.min(order.length, Math.ceil(this.count / 8) + 2);
    let cursor = 0;
    let done = 0;
    const worker = async () => {
      while (cursor < order.length && !this.disposed) {
        const i = order[cursor++];
        try {
          const frame = await this.decode(i);
          if (this.disposed) {
            if ("close" in frame) frame.close();
            return;
          }
          this.frames[i] = frame;
          this.loaded++;
        } catch {
          /* missing frame: neighbours cover for it */
        }
        done++;
        if (done === coarseSize) this.resolveCoarse();
        if (done % 16 === 0 || done === order.length) this.emit();
      }
    };
    await Promise.all(Array.from({ length: this.opts.concurrency ?? 6 }, worker));
    this.resolveCoarse();
    this.emit();
  }

  /** Index of the nearest decoded frame to `i` (searching outwards), or -1. */
  nearest(i: number): number {
    if (this.placeholder) return -1;
    const idx = Math.max(0, Math.min(this.count - 1, Math.round(i)));
    if (this.frames[idx]) return idx;
    for (let d = 1; d < this.count; d++) {
      if (this.frames[idx - d]) return idx - d;
      if (this.frames[idx + d]) return idx + d;
    }
    return -1;
  }

  frame(index: number): Drawable | null {
    return index >= 0 ? (this.frames[index] ?? null) : null;
  }

  clip(name: string): Clip | undefined {
    return this.manifest?.clips.find((c) => c.name === name);
  }

  get progress() {
    return this.placeholder ? 1 : this.loaded / this.count;
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  dispose() {
    this.disposed = true;
    this.listeners.clear();
    for (const f of this.frames) if (f && "close" in f) f.close();
    this.frames = [];
  }
}
