/**
 * Noir Mesh (Scrolltide shader)
 * The same drift with the colour taken out. Graphite through to paper white,
 * carried entirely by the dither. Used behind Jaji's black sections.
 *
 *   <NoirMesh className="absolute inset-0" />
 *
 * It pauses itself when scrolled out of view and holds a still frame for
 * visitors who ask for reduced motion. Browser only (WebGL2); renders nothing
 * where WebGL2 is unavailable, so the section's black background shows.
 */
import { useEffect, useRef } from "react";

const PERIOD = 12;
const SEED = 13;

const VERTEX_SHADER = `#version 300 es
void main() {
  float x = float((gl_VertexID & 1) << 2);
  float y = float((gl_VertexID & 2) << 1);
  gl_Position = vec4(x - 1.0, y - 1.0, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp int;

/* Noir Mesh — Scrolltide */

uniform vec2  u_resolution;
uniform float u_time;
uniform float u_progress;
uniform float u_period;
uniform float u_seed;

out vec4 fragColor;

#define PAL_0 vec3(0.031373, 0.031373, 0.039216)
#define PAL_1 vec3(0.956863, 0.956863, 0.964706)
#define PAL_2 vec3(0.090196, 0.090196, 0.105882)
#define PAL_3 vec3(0.850980, 0.850980, 0.870588)
#define PAL_4 vec3(0.368627, 0.368627, 0.400000)
#define SCALE 1.00
#define LOOP_RADIUS 0.55
#define SPREAD 1.05
#define ORBIT 0.30
#define FALLOFF 3.80
#define WARP_SCALE 0.70
#define WARP 0.68
#define SATURATION 1.12
#define CONTRAST 1.14
#define GRAIN 0.055
#define GRAIN_SCALE 1.0
#define DITHER_LEVELS 10.0
#define DITHER_SCALE 1.0

#define PI  3.141592653589793
#define TAU 6.283185307179586

/* Integer hashes: every point hashed is a lattice corner, so hashing it as an
   integer avoids the float-precision seams of the usual fract() hashes. */
uint hashU(uvec4 v) {
  uint h = v.x * 0x9E3779B1u;
  h ^= v.y + 0x85EBCA6Bu + (h << 6) + (h >> 2);
  h ^= v.z + 0xC2B2AE35u + (h << 6) + (h >> 2);
  h ^= v.w + 0x27D4EB2Fu + (h << 6) + (h >> 2);
  h ^= h >> 15; h *= 0x2C1B3C6Du;
  h ^= h >> 12; h *= 0x297A2D39u;
  h ^= h >> 15;
  return h;
}

float hash41(vec4 p) {
  return float(hashU(uvec4(ivec4(p) + 0x8000))) * (1.0 / 4294967296.0);
}

float hash21(vec2 p) {
  return float(hashU(uvec4(ivec4(vec4(p, 0.0, 0.0)) + 0x8000))) * (1.0 / 4294967296.0);
}

/* 4D value noise: sixteen corners, quintic interpolation, roughly -1..1. */
float vnoise4(vec4 x) {
  vec4 i = floor(x);
  vec4 f = fract(x);
  vec4 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float n0000 = hash41(i + vec4(0.0, 0.0, 0.0, 0.0));
  float n1000 = hash41(i + vec4(1.0, 0.0, 0.0, 0.0));
  float n0100 = hash41(i + vec4(0.0, 1.0, 0.0, 0.0));
  float n1100 = hash41(i + vec4(1.0, 1.0, 0.0, 0.0));
  float n0010 = hash41(i + vec4(0.0, 0.0, 1.0, 0.0));
  float n1010 = hash41(i + vec4(1.0, 0.0, 1.0, 0.0));
  float n0110 = hash41(i + vec4(0.0, 1.0, 1.0, 0.0));
  float n1110 = hash41(i + vec4(1.0, 1.0, 1.0, 0.0));
  float n0001 = hash41(i + vec4(0.0, 0.0, 0.0, 1.0));
  float n1001 = hash41(i + vec4(1.0, 0.0, 0.0, 1.0));
  float n0101 = hash41(i + vec4(0.0, 1.0, 0.0, 1.0));
  float n1101 = hash41(i + vec4(1.0, 1.0, 0.0, 1.0));
  float n0011 = hash41(i + vec4(0.0, 0.0, 1.0, 1.0));
  float n1011 = hash41(i + vec4(1.0, 0.0, 1.0, 1.0));
  float n0111 = hash41(i + vec4(0.0, 1.0, 1.0, 1.0));
  float n1111 = hash41(i + vec4(1.0, 1.0, 1.0, 1.0));

  float a0 = mix(n0000, n1000, u.x);
  float a1 = mix(n0100, n1100, u.x);
  float a2 = mix(n0010, n1010, u.x);
  float a3 = mix(n0110, n1110, u.x);
  float b0 = mix(n0001, n1001, u.x);
  float b1 = mix(n0101, n1101, u.x);
  float b2 = mix(n0011, n1011, u.x);
  float b3 = mix(n0111, n1111, u.x);

  float c0 = mix(a0, a1, u.y);
  float c1 = mix(a2, a3, u.y);
  float d0 = mix(b0, b1, u.y);
  float d1 = mix(b2, b3, u.y);

  return mix(mix(c0, c1, u.z), mix(d0, d1, u.z), u.w) * 2.0 - 1.0;
}

const mat2 FBM_ROT = mat2(0.80, 0.60, -0.60, 0.80);

float fbm4(vec4 p, int octaves, float lacunarity, float gain) {
  float amp = 0.5;
  float sum = 0.0;
  float norm = 0.0;
  for (int i = 0; i < 8; i++) {
    if (i >= octaves) break;
    sum += amp * vnoise4(p);
    norm += amp;
    p = vec4(FBM_ROT * p.xy, p.zw) * lacunarity + 19.19;
    amp *= gain;
  }
  return sum / max(norm, 1e-5);
}

/* The loop travels a circle through two extra noise dimensions, so frame N is
   frame 0 and the animation loops seamlessly. */
vec2 loopAxis(float progress, float radius) {
  float a = TAU * fract(progress);
  return vec2(cos(a), sin(a)) * radius;
}

float fbmL(vec2 p, vec2 loop, int octaves) {
  return fbm4(vec4(p, loop), octaves, 2.0, 0.5);
}

vec3 saturation(vec3 c, float amount) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(vec3(l), c, amount);
}

vec3 contrast(vec3 c, float amount) {
  return clamp((c - 0.5) * amount + 0.5, 0.0, 1.0);
}

float bayer2(vec2 a) {
  a = mod(floor(a), 2.0);
  return fract(a.x / 2.0 + a.y * a.y * 0.75);
}
#define bayer4(a) (bayer2(0.5 * (a)) * 0.25 + bayer2(a))
#define bayer8(a) (bayer4(0.5 * (a)) * 0.25 + bayer2(a))

vec3 ditherTo(vec3 c, vec2 fragCoord, float levels, float scale) {
  float d = bayer8(fragCoord / max(scale, 0.001)) - 0.5;
  return clamp(floor(c * levels + d + 0.5) / levels, 0.0, 1.0);
}

vec3 addGrain(vec3 c, vec2 fragCoord, float amount, float scale) {
  float g = hash21(floor(fragCoord / max(scale, 0.001))) - 0.5;
  return clamp(c + g * amount, 0.0, 1.0);
}

vec2 orbit(float progress, float phase, float radius, float lobes) {
  float a = TAU * fract(progress * lobes + phase);
  return vec2(cos(a), sin(a)) * radius;
}

vec2 aspectUV(vec2 fragCoord, vec2 res) {
  return (fragCoord - 0.5 * res) / res.y;
}

/* Mesh Drift — soft spots drifting and blending, heavily dithered. */
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 p = aspectUV(fragCoord, u_resolution) * SCALE;
  vec2 loop = loopAxis(u_progress, LOOP_RADIUS);

  vec2 w = vec2(
    fbmL(p * WARP_SCALE, loop, 2),
    fbmL(p * WARP_SCALE + vec2(7.30, 2.10), loop, 2)
  );
  vec2 sp = p + w * WARP;

  vec3 cols[5] = vec3[5](PAL_0, PAL_1, PAL_2, PAL_3, PAL_4);

  vec3 acc = vec3(0.0);
  float wsum = 0.0;

  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    vec2 base = vec2(
      hash21(vec2(fi, u_seed)),
      hash21(vec2(fi + 100.0, u_seed))
    ) * 2.0 - 1.0;

    float phase = hash21(vec2(fi + 200.0, u_seed));
    vec2 c = base * SPREAD + orbit(u_progress, phase, ORBIT, 1.0);

    float d = length(sp - c) + 0.001;
    float wi = 1.0 / pow(d, FALLOFF);

    acc += wi * cols[i];
    wsum += wi;
  }

  vec3 col = acc / max(wsum, 1e-5);
  col = saturation(col, SATURATION);
  col = contrast(col, CONTRAST);
  col = addGrain(col, fragCoord, GRAIN, GRAIN_SCALE);
  col = ditherTo(col, fragCoord, DITHER_LEVELS, DITHER_SCALE);

  fragColor = vec4(col, 1.0);
}

void main() { mainImage(fragColor, gl_FragCoord.xy); }
`;

export default function NoirMesh({ className, style, speed = 1, maxDpr = 1.5 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uProgress = gl.getUniformLocation(program, "u_progress");
    const uPeriod = gl.getUniformLocation(program, "u_period");
    const uSeed = gl.getUniformLocation(program, "u_seed");

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let start = performance.now();
    let visible = true;
    let disposed = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    const draw = (progress) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, progress * PERIOD);
      gl.uniform1f(uProgress, progress);
      gl.uniform1f(uPeriod, PERIOD);
      gl.uniform1f(uSeed, SEED);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now) => {
      if (disposed) return;
      resize();
      const elapsed = ((now - start) / 1000) * speed;
      draw((elapsed % PERIOD) / PERIOD);
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const play = () => {
      if (raf || disposed) return;
      // Rebase the clock so a pause does not jump the animation forward.
      start = performance.now() - ((performance.now() - start) % (PERIOD * 1000));
      raf = requestAnimationFrame(frame);
    };
    const update = () => {
      if (motion.matches) {
        stop();
        resize();
        draw(0);
      } else if (!visible) stop();
      else play();
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (!raf) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      update();
    });
    io.observe(canvas);
    motion.addEventListener("change", update);
    update();

    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      motion.removeEventListener("change", update);
      gl.deleteProgram(program);
      gl.deleteVertexArray(vao);
    };
  }, [speed, maxDpr]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: "block", width: "100%", height: "100%", ...style }}
      aria-hidden="true"
    />
  );
}
