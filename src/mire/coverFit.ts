export type Rect = { x: number; y: number; w: number; h: number };

/**
 * Where a `srcW × srcH` frame lands when drawn with object-fit: cover into a
 * `dstW × dstH` box. `focusX` / `focusY` (0–1) choose which part survives the
 * crop, so a centred subject stays centred on portrait phones.
 */
export function coverRect(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  focusX = 0.5,
  focusY = 0.5,
): Rect {
  const scale = Math.max(dstW / srcW, dstH / srcH);
  const w = srcW * scale;
  const h = srcH * scale;
  return { x: (dstW - w) * focusX, y: (dstH - h) * focusY, w, h };
}

/** Normalised film coordinates → screen pixels inside the cover rect. */
export function toScreen(rect: Rect, nx: number, ny: number) {
  return { x: rect.x + nx * rect.w, y: rect.y + ny * rect.h };
}

/** Screen pixels → normalised film coordinates (used by ?debug). */
export function toFilm(rect: Rect, sx: number, sy: number) {
  return { x: (sx - rect.x) / rect.w, y: (sy - rect.y) / rect.h };
}
