/**
 * Procedural stand-ins for the two films, drawn in a virtual 1920×1080 frame.
 * They keep the interaction (cursor gaze, scroll turn, hotspots) working and
 * judgeable when a film folder has no frames. The figure is laid out
 * to match the default hotspot coordinates in `config/site.ts`.
 */

const SKIN = "#d6ae97";
const SKIN_SHADE = "#c39881";
const HAIR = "#17120f";
const CHERRY = "rgba(186, 30, 52, 0.88)";
const CORSET = "#8f0f24";
const GLOVE = "rgba(22, 19, 18, 0.9)";
const TROUSER = "#e7dfd2";
const TROUSER_SHADE = "#d9cfbf";
const MULE = "#0e0d0c";

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx: CanvasRenderingContext2D, pts: [number, number][], fill: string) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function limb(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, w: number, color: string) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.strokeStyle = color;
  ctx.stroke();
}

/** Close-up crouch. `t` runs -1 (looks to viewer's left) → 1 (right). */
function drawGaze(ctx: CanvasRenderingContext2D, t: number) {
  const a = Math.abs(t);
  // knees (trousers)
  ellipse(ctx, 700, 980, 175, 150, TROUSER);
  ellipse(ctx, 1220, 980, 175, 150, TROUSER);
  ellipse(ctx, 960, 1060, 260, 120, TROUSER_SHADE);
  // corset / torso leaning forward
  poly(ctx, [[790, 560], [1130, 560], [1170, 900], [750, 900]], CORSET);
  ellipse(ctx, 960, 560, 170, 46, CORSET);
  // shoulders + chest skin above the corset line
  ellipse(ctx, 960, 548, 205, 58, SKIN);
  // gloved arms down to the knees
  limb(ctx, 790, 560, 700, 880, 64, GLOVE);
  limb(ctx, 1130, 560, 1220, 880, 64, GLOVE);
  ellipse(ctx, 700, 892, 58, 40, GLOVE);
  ellipse(ctx, 1220, 892, 58, 40, GLOVE);
  // neck
  poly(ctx, [[918, 440], [1002, 440], [1012, 540], [908, 540]], SKIN_SHADE);
  // hair behind
  ellipse(ctx, 960 - t * 26, 340, 168, 170, HAIR);
  // face
  ellipse(ctx, 960 + t * 22, 378, 116 - a * 10, 140, SKIN);
  // fringe
  ellipse(ctx, 960 - t * 12, 262, 150, 70, HAIR, -t * 0.12);
  // earring on the visible ear
  ctx.beginPath();
  ctx.arc(960 - t * 120 - (t >= 0 ? 0 : 0), 430, 16, 0, Math.PI * 2);
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#b9b4ad";
  ctx.stroke();
  // oval shades
  const gx = 960 + t * 66;
  const spread = 50 * (1 - 0.32 * a);
  const grx = 46 * (1 - 0.28 * a);
  ellipse(ctx, gx - spread, 362, grx, 31, CHERRY);
  ellipse(ctx, gx + spread, 362, grx, 31, CHERRY);
  limb(ctx, gx - spread + grx * 0.8, 356, gx + spread - grx * 0.8, 356, 5, "#6d0c1b");
  // nose + lips
  poly(ctx, [[gx + t * 10, 392], [gx + t * 18 - 10, 432], [gx + t * 18 + 12, 432]], SKIN_SHADE);
  ellipse(ctx, 960 + t * 58, 470, 28 * (1 - 0.3 * a), 10, "#a1323f");
}

/** Full body on a turntable. `deg` is 0–360, 0 = facing camera. */
function drawTurn(ctx: CanvasRenderingContext2D, deg: number) {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const w = 0.5 + 0.5 * Math.abs(c); // body width factor (profile ≈ 0.5)
  const cx = 960;
  const front = c > 0;

  ellipse(ctx, cx, 1012, 190, 22, "rgba(14,13,12,0.07)");

  // mules
  const footOff = s * 26;
  ellipse(ctx, cx - 34 * w + footOff, 996, 30 + Math.abs(s) * 16, 12, MULE);
  ellipse(ctx, cx + 34 * w + footOff, 996, 30 + Math.abs(s) * 16, 12, MULE);

  // wide-leg trousers, two legs
  poly(ctx, [[cx - 82 * w, 405], [cx - 4, 405], [cx - 10 * w, 985], [cx - 132 * w, 985]], TROUSER);
  poly(ctx, [[cx + 4, 405], [cx + 82 * w, 405], [cx + 132 * w, 985], [cx + 10 * w, 985]], TROUSER);
  poly(ctx, [[cx - 4, 405], [cx + 4, 405], [cx + 10 * w, 985], [cx - 10 * w, 985]], TROUSER_SHADE);

  // arms behind the body when she faces away
  const arms = () => {
    limb(ctx, cx - 104 * w, 248, cx - 122 * w, 530, 30, GLOVE);
    limb(ctx, cx + 104 * w, 248, cx + 122 * w, 530, 30, GLOVE);
  };
  if (!front) arms();

  // shoulders / upper chest
  ellipse(ctx, cx, 238, 112 * w, 26, SKIN);
  // corset
  poly(ctx, [[cx - 96 * w, 232], [cx + 96 * w, 232], [cx + 84 * w, 410], [cx - 84 * w, 410]], CORSET);
  if (!front) limb(ctx, cx, 240, cx, 404, 3, "#5f0a18"); // back lacing seam
  if (front) arms();

  // neck
  poly(ctx, [[cx - 20, 180], [cx + 20, 180], [cx + 22, 228], [cx - 22, 228]], SKIN_SHADE);

  // head + hair
  const hx = cx + s * 4;
  if (front) {
    ellipse(ctx, hx - s * 12, 120, 64, 72, HAIR);
    ellipse(ctx, hx + s * 10, 138, 48 + 6 * Math.abs(c), 60, SKIN);
    ellipse(ctx, hx - s * 6, 92, 58, 30, HAIR);
    const gx = hx + s * 30;
    const sp = 22 * c;
    ellipse(ctx, gx - sp, 146, 15 * c + 4, 10, CHERRY);
    ellipse(ctx, gx + sp, 146, 15 * c + 4, 10, CHERRY);
    ellipse(ctx, hx + s * 26, 178, 10 * c + 2, 4, "#a1323f");
  } else {
    ellipse(ctx, hx + s * 10, 138, 50, 60, SKIN_SHADE);
    ellipse(ctx, hx - s * 4, 124, 66, 74, HAIR);
  }
}

export function drawPlaceholder(
  ctx: CanvasRenderingContext2D,
  kind: "gaze" | "turn",
  frame: number,
  count: number,
) {
  const p = count > 1 ? frame / (count - 1) : 0;
  if (kind === "gaze") drawGaze(ctx, p * 2 - 1);
  else drawTurn(ctx, p * 360);
}
