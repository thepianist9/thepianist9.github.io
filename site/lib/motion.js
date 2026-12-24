/* Motion layer, ported from portfolio-webild/js/app.js.
   Lenis owns smooth scrolling, so this keeps only the effects:
   reveal · word-by-word ink · magnetic hover. */
import Lenis from 'lenis'

export const REDUCED =
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)

export const lenis = REDUCED ? null : new Lenis({ autoRaf: true, lerp: 0.1 })

// Anchor jumps leave room for the floating nav.
export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: id === 'top' ? 0 : -70, duration: 1.2 })
  else el.scrollIntoView()
}

/* Reveal — content starts 11px low and eases up while fading (see CSS).
   Children of [data-stagger] step in 90ms apart. Elements React adds or
   re-creates later (hot reload, state changes) are picked up too, so
   nothing is ever left invisible. */
function initReveal() {
  const seen = new WeakSet()
  const io = !REDUCED && 'IntersectionObserver' in window
    ? new IntersectionObserver(
        entries => entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
        }),
        { rootMargin: '0px 0px -12% 0px' }
      )
    : null

  const scan = () => document.querySelectorAll('[data-reveal]:not(.is-in)').forEach(el => {
    if (seen.has(el)) return
    seen.add(el)
    let d = parseFloat(el.dataset.revealDelay || 0)
    const group = el.closest('[data-stagger]')
    if (group && !el.dataset.revealDelay) {
      d = [...group.querySelectorAll('[data-reveal]')].indexOf(el) * 90
    }
    el.style.setProperty('--d', d + 'ms')
    if (io) io.observe(el)
    else el.classList.add('is-in')
  })

  scan()
  const mo = new MutationObserver(scan)
  mo.observe(document.body, { childList: true, subtree: true })
  return () => { mo.disconnect(); io?.disconnect() }
}

/* Word-by-word — grey headings ink in as they cross the viewport. The words
   are rendered by <Split>; this only toggles their `on` class. The headings
   are looked up on each pass, so re-rendered ones keep working. */
function initSplit() {
  const lit = new WeakMap()
  const update = () => {
    const vh = innerHeight
    document.querySelectorAll('[data-split]').forEach(el => {
      const spans = el.querySelectorAll('.wi')
      const r = el.getBoundingClientRect()
      const p = clamp((vh * 0.86 - r.top) / Math.max(r.height + vh * 0.44, 1))
      const n = REDUCED ? spans.length : Math.floor(p * (spans.length + 1.6))
      if (lit.get(el) === n) return
      spans.forEach((s, i) => s.classList.toggle('on', i < n))
      lit.set(el, n)
    })
  }
  update()
  addEventListener('scroll', update, { passive: true })
  addEventListener('resize', update)
  return () => { removeEventListener('scroll', update); removeEventListener('resize', update) }
}

/* Magnetic hover. Springs rather than a fixed-rate lerp, so letting go
   mid-move carries its velocity instead of stopping dead. */
const SPRING = { follow: { zeta: 1.0, response: 0.35 }, release: { zeta: 0.78, response: 0.45 } }
function springStep(x, v, target, { zeta, response }, dt) {
  const w = (2 * Math.PI) / response
  v += (w * w * (target - x) - 2 * zeta * w * v) * dt
  return [x + v * dt, v]
}

function initMagnetic() {
  if (REDUCED || !matchMedia('(hover:hover)').matches) return () => {}
  const offs = [...document.querySelectorAll('[data-magnetic]')].map(el => {
    let raf = 0, last = 0, engaged = false
    let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0
    const tick = now => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      const cfg = engaged ? SPRING.follow : SPRING.release
      ;[x, vx] = springStep(x, vx, tx, cfg, dt)
      ;[y, vy] = springStep(y, vy, ty, cfg, dt)
      el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`
      const moving = Math.abs(x - tx) > 0.05 || Math.abs(y - ty) > 0.05 || Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05
      raf = moving ? requestAnimationFrame(tick) : 0
      if (!raf) el.style.transform = `translate3d(${tx}px,${ty}px,0)`
    }
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    const move = e => {
      const r = el.getBoundingClientRect()
      engaged = true
      tx = (e.clientX - (r.left + r.width / 2)) * 0.26
      ty = (e.clientY - (r.top + r.height / 2)) * 0.34
      run()
    }
    const leave = () => { engaged = false; tx = 0; ty = 0; run() }
    el.addEventListener('mousemove', move)
    el.addEventListener('mouseleave', leave)
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); cancelAnimationFrame(raf) }
  })
  return () => offs.forEach(f => f())
}

export function startMotion() {
  const offs = [initReveal(), initSplit(), initMagnetic()]
  return () => offs.forEach(f => f())
}
