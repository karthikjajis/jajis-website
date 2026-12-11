// Scrolltide "Depth Carousel" — a coverflow that turns its cards edge-on as
// they recede. Plain DOM + CSS 3D. Adapted for Jaji's: items can carry a
// title and a link, and the focused card opens its link when clicked.
import { useEffect, useMemo, useRef } from 'react'
import presets from './presets'
import './DepthCarousel.css'

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v)
const f = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d

/** Wraps `v` into [-m/2, m/2) — the loop, centred on the focused card. */
const wrap = (v, m) => ((((v + m / 2) % m) + m) % m) - m / 2

/**
 * Where a card sits, given `k` — its signed distance in places from the focus,
 * fractional while moving.
 *
 * The first place out is special: it is where a card stops being *the* card
 * and becomes one of the flock, so size, spacing and angle all change across
 * it at once. Past it the rule is simple — each place is one more step along,
 * one more step back, and turned one more notch toward edge-on, until it
 * reaches `maxAngle` and stacks up as a sliver at the side.
 */
function place(k, p) {
  const a = Math.abs(k)
  const s = Math.sign(k)
  const near = Math.min(1, a)
  return {
    x: s * (a <= 1 ? a * p.offset : p.offset + (a - 1) * p.step),
    z: -a * p.depthStep,
    ry: s * Math.min(p.maxAngle, a * p.angleStep),
    w: p.centerWidth + (p.sideWidth - p.centerWidth) * near,
    h: p.centerHeight + (p.sideHeight - p.centerHeight) * near,
    a,
  }
}

export default function DepthCarousel({
  items = [],
  preset = 'dusk',
  theme,
  label = 'Image carousel',

  /* --- layout. Lengths are fractions of the component's width, so the whole
     scene holds its proportions at any size. ----------------------------- */
  aspect = 1.75,
  centerWidth = 0.321,
  centerHeight = 0.214,
  sideWidth = 0.214,
  sideHeight = 0.179,
  radius = 18,
  /* Distance from the centre to the first card either side. */
  offset = 0.296,
  /* Distance between each card after that. */
  step = 0.206,
  /* How far back each place steps. */
  depthStep = 0.143,
  /* Degrees each place turns away, up to `maxAngle`. */
  angleStep = 35,
  maxAngle = 90,
  perspective = 0.393,
  /* Places drawn either side of the focus. */
  visible = 10,

  /* --- depth of field ---------------------------------------------------- */
  /* Frosted panels over each side; the cards dissolve into them. */
  edgeBlur = 25,
  edgeWidth = 0.25,

  /* --- motion ------------------------------------------------------------ */
  /* How quickly the carousel catches up with its target. */
  smoothing = 8,
  dragSensitivity = 1,
  /* How far a flick carries, in seconds of its release speed. */
  inertia = 0.18,
  /* Seconds between advances; 0 is off. */
  autoplay = 0,
  clickToFocus = true,
  keyboard = true,
  wheel = false,
  startIndex = 0,
  onChange,
  /* Jaji's: called with the item when the already-focused card is clicked. */
  onOpen,

  className = '',
  style,
  ...rest
}) {
  const list = useMemo(
    () =>
      items
        .filter(Boolean)
        .map((it) => (typeof it === 'string' ? { src: it, alt: '' } : it)),
    [items],
  )
  const n = list.length
  const slots = n ? n * Math.ceil((2 * visible + 1) / n) : 0
  const colours = { ...(presets[preset] || presets.dusk), ...theme }

  const rootRef = useRef(null)
  const cardRefs = useRef([])

  /* Live props for the frame loop — a prop change never restarts it. */
  const props = useRef(null)
  props.current = {
    offset, step, depthStep, angleStep, maxAngle,
    centerWidth, centerHeight, sideWidth, sideHeight,
    visible, smoothing, dragSensitivity, inertia, autoplay,
    clickToFocus, keyboard, wheel, slots, n, onChange, onOpen, list,
  }

  const motion = useRef(null)
  if (!motion.current) {
    motion.current = { pos: startIndex, target: startIndex, dirty: true, active: -1, idleAt: 0 }
  }

  useEffect(() => {
    motion.current.dirty = true
  }, [slots, offset, step, depthStep, angleStep, maxAngle, centerWidth,
    centerHeight, sideWidth, sideHeight, visible])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const m = motion.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const now = () => performance.now() / 1000
    m.idleAt = now()

    /* --- drag ------------------------------------------------------------ */
    let drag = null
    const onDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      drag = {
        id: e.pointerId, x: e.clientX, y: e.clientY, target: m.target,
        width: root.clientWidth || 1, moved: false, hist: [],
        card: e.target.closest?.('[data-slot]'),
      }
    }
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x
      if (!drag.moved) {
        if (Math.hypot(dx, e.clientY - drag.y) < 4) return
        /* Capture only once it is clearly a drag, or the click is lost. */
        drag.moved = true
        root.setPointerCapture?.(e.pointerId)
        root.classList.add('is-dragging')
      }
      const p = props.current
      m.target = drag.target - (dx / (drag.width * p.step)) * p.dragSensitivity
      const t = now()
      drag.hist.push([t, m.target])
      while (drag.hist.length > 2 && t - drag.hist[0][0] > 0.1) drag.hist.shift()
    }
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      root.classList.remove('is-dragging')
      const p = props.current
      if (drag.moved) {
        const h = drag.hist
        const dt = h.length > 1 ? h[h.length - 1][0] - h[0][0] : 0
        const v = dt > 0.005 ? (h[h.length - 1][1] - h[0][1]) / dt : 0
        m.target = Math.round(m.target + clamp(v, -30, 30) * p.inertia)
      } else if (drag.card && p.clickToFocus) {
        const k = Number(drag.card.dataset.slot)
        const d = wrap(k - m.target, p.slots)
        if (Math.abs(d) < 0.5 && p.onOpen) p.onOpen(p.list[k % p.n])
        else m.target = Math.round(m.target + d)
      } else {
        m.target = Math.round(m.target)
      }
      m.idleAt = now()
      drag = null
    }

    let wheelTimer = 0
    const onWheel = (e) => {
      const p = props.current
      if (!p.wheel) return
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY)
      const delta = horizontal ? e.deltaX : e.deltaY
      if (!delta) return
      e.preventDefault()
      m.target += (delta / ((root.clientWidth || 1) * p.step)) * 0.5
      m.idleAt = now()
      clearTimeout(wheelTimer)
      wheelTimer = setTimeout(() => (m.target = Math.round(m.target)), 140)
    }

    const onKey = (e) => {
      const p = props.current
      if (!p.keyboard) return
      if (e.key === 'Enter' && p.onOpen && p.n) {
        p.onOpen(p.list[(((Math.round(m.target) % p.slots) + p.slots) % p.slots) % p.n])
        return
      }
      const dir =
        e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1
        : 0
      if (!dir) return
      e.preventDefault()
      m.target = Math.round(m.target) + dir
      m.idleAt = now()
    }

    /* --- frame ------------------------------------------------------------ */
    const paint = () => {
      const p = props.current
      const S = p.slots
      for (let k = 0; k < S; k++) {
        const el = cardRefs.current[k]
        if (!el) continue
        const u = wrap(k - m.pos, S)
        if (Math.abs(u) > p.visible + 0.5) {
          if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'
          continue
        }
        const q = place(u, p)
        el.style.visibility = ''
        el.style.transform =
          `translate3d(${f(q.x * 100, 4)}cqw, 0, ${f(q.z * 100, 4)}cqw) rotateY(${f(q.ry)}deg)`
        /* Only the two cards crossing the first place change size, so this
           is at most a couple of cheap layouts per frame. */
        const w = `${f(q.w * 100, 4)}cqw`
        const h = `${f(q.h * 100, 4)}cqw`
        if (el.style.width !== w) el.style.width = w
        if (el.style.height !== h) el.style.height = h
        el.style.zIndex = String(1000 - Math.round(q.a * 10))
      }
      const active = p.n ? (((Math.round(m.target) % S) + S) % S) % p.n : -1
      if (active !== m.active) {
        m.active = active
        cardRefs.current.forEach((el, k) =>
          el?.setAttribute('aria-hidden', k % p.n === active ? 'false' : 'true'),
        )
        p.onChange?.(active)
      }
    }

    let raf = 0
    let last = performance.now()
    const frame = (t) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(1 / 30, (t - last) / 1000)
      last = t
      const p = props.current
      if (!p.slots) return

      if (p.autoplay > 0 && !drag && !reduce.matches && now() - m.idleAt > p.autoplay) {
        m.target = Math.round(m.target) + 1
        m.idleAt = now()
      }

      const before = m.pos
      const k = reduce.matches ? 40 : p.smoothing
      m.pos += (m.target - m.pos) * (1 - Math.exp(-dt * k))
      if (Math.abs(m.target - m.pos) < 1e-4) m.pos = m.target

      /* Keep the numbers small; a whole loop moves nothing. */
      if (Math.abs(m.pos) > p.slots * 50) {
        const shift = Math.round(m.pos / p.slots) * p.slots
        m.pos -= shift
        m.target -= shift
        if (drag) drag.target -= shift
      }

      if (m.dirty || m.pos !== before) {
        m.dirty = false
        paint()
      }
    }
    raf = requestAnimationFrame(frame)

    root.addEventListener('pointerdown', onDown)
    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerup', onUp)
    root.addEventListener('pointercancel', onUp)
    root.addEventListener('wheel', onWheel, { passive: false })
    root.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(wheelTimer)
      root.removeEventListener('pointerdown', onDown)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerup', onUp)
      root.removeEventListener('pointercancel', onUp)
      root.removeEventListener('wheel', onWheel)
      root.removeEventListener('keydown', onKey)
    }
  }, [])

  const vars = {
    '--dc-aspect': aspect,
    '--dc-radius': typeof radius === 'number' ? `${radius}px` : radius,
    '--dc-perspective': perspective,
    '--dc-bg': colours.background,
    '--dc-card': colours.card,
    '--dc-focus': colours.focus,
    '--dc-edge-blur': `${edgeBlur}px`,
    '--dc-edge-width': `${edgeWidth * 100}%`,
    ...style,
  }

  return (
    <div
      ref={rootRef}
      className={`dc ${className}`.trim()}
      style={vars}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={keyboard ? 0 : undefined}
      {...rest}
    >
      <div className="dc__view">
        <div className="dc__stage">
          {Array.from({ length: slots }, (_, k) => {
            const it = list[k % n]
            return (
              <div
                key={k}
                ref={(el) => (cardRefs.current[k] = el)}
                className="dc__card"
                data-slot={k}
              >
                <img src={it.src} alt={it.alt ?? ''} draggable={false} decoding="async" loading="lazy" />
                {it.title && <span className="dc__title">{it.title}</span>}
              </div>
            )
          })}
        </div>
      </div>
      {edgeBlur > 0 && edgeWidth > 0 && (
        <>
          <div className="dc__edge dc__edge--left" aria-hidden="true" />
          <div className="dc__edge dc__edge--right" aria-hidden="true" />
        </>
      )}
    </div>
  )
}
