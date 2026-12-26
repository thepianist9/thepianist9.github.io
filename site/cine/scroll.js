import { useEffect, useState } from 'react'
import Lenis from 'lenis'

/* Smooth scrolling, and where the camera is in the shot list.

   Every beat on the page is an element with `data-shot`. The camera has one
   keyframe per shot (path.js) and arrives at it when that element is
   centred in the viewport. `shot.k` is the last keyframe passed and
   `shot.f` how far it is towards the next, so the 3D reads one number,
   k + f, every frame. */

export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches
export const lenis = REDUCED ? null : new Lenis({ autoRaf: true, lerp: 0.08 })

export function scrollToId(id) {
  const sec = document.getElementById(id)
  if (!sec) return
  // a section made of several shots opens on its first one, not its middle
  const el = sec.matches('[data-shot]') ? sec : sec.querySelector('[data-shot]') || sec
  // centred, unless it is taller than the screen (contact on a phone): then from its top
  const y = el.getBoundingClientRect().top + scrollY + Math.min(el.offsetHeight / 2 - innerHeight / 2, 0)
  if (lenis) lenis.scrollTo(Math.max(0, y), { duration: 2 })
  else window.scrollTo({ top: Math.max(0, y), behavior: REDUCED ? 'auto' : 'smooth' })
}

export const shot = { k: 0, f: 0, t: 0, active: 0, count: 0 }
const listeners = new Set()
if (import.meta.env.DEV) window.__shot = shot

function measure() {
  const els = document.querySelectorAll('[data-shot]')
  const n = els.length
  if (n) {
    const y = scrollY
    let k = 0, f = 0, prev = null
    for (let i = 0; i < n; i++) {
      const r = els[i].getBoundingClientRect()
      const a = r.top + y + r.height / 2 - innerHeight / 2
      if (i === 0 && y <= a) { k = 0; f = 0; break }
      if (prev !== null && y < a) { k = i - 1; f = (y - prev) / (a - prev || 1); break }
      k = i; f = 0; prev = a
    }
    shot.k = k; shot.f = f; shot.t = k + f; shot.count = n
    const active = Math.round(k + f)
    if (active !== shot.active) { shot.active = active; listeners.forEach(l => l(active)) }
    progressListeners.forEach(l => l(n > 1 ? shot.t / (n - 1) : 0))
  }
}

// Measure only when something moved: on scroll and resize, not every frame.
let queued = false
const request = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; measure() }) } }
addEventListener('scroll', request, { passive: true })
addEventListener('resize', request)
addEventListener('load', request)
requestAnimationFrame(measure)

const progressListeners = new Set()
// Calls back with overall progress (0..1) whenever it changes.
export function onProgress(cb) { progressListeners.add(cb); return () => progressListeners.delete(cb) }

// The shot currently on screen, as React state.
export function useActiveShot() {
  const [a, setA] = useState(shot.active)
  useEffect(() => { listeners.add(setA); return () => listeners.delete(setA) }, [])
  return a
}

// Scroll so that shot i is centred. `lock` ignores the wheel until it lands.
export function scrollToShot(i, { lock = false } = {}) {
  const el = document.querySelectorAll('[data-shot]')[i]
  if (!el) return
  const y = el.getBoundingClientRect().top + scrollY + el.offsetHeight / 2 - innerHeight / 2
  if (lenis) lenis.scrollTo(Math.max(0, y), { duration: 1.4, lock })
  else window.scrollTo({ top: Math.max(0, y), behavior: REDUCED ? 'auto' : 'smooth' })
}

/* Gentle section lock: when scrolling settles near a beat, ease it to the
   framing the camera was designed for. Proximity only, so long blocks
   (the project archive) still scroll freely. The opening and the
   experience overview are left to `glide` instead, which never pulls back against you. */
let snap
export async function enableSnap() {
  if (!lenis || snap) return
  const { default: Snap } = await import('lenis/snap')
  snap = new Snap(lenis, {
    type: 'proximity', distanceThreshold: '50%', debounce: 140,
    duration: 0.9, easing: t => 1 - Math.pow(1 - t, 3),
  })
  document.querySelectorAll('[data-shot]').forEach((el, i) => { if (i > 1 && el.offsetHeight <= innerHeight + 4) snap.addElement(el, { align: ['center'] }) })
  glide()
}

/* Between the name and the experience overview the dust is mid-flight, so stopping there
   leaves the shot unfinished; stopping a little past it cuts
   the cards off. Both are settled here. When the wheel or finger lets go in that
   stretch, carry on the way you were going: the glide picks up at roughly
   the speed you left it and takes longer the further it has to go, and any
   new input takes over again at once. */
function glide() {
  let dir = 1, speed = 0, timer = 0, gliding = false
  const centre = i => {
    const el = document.querySelectorAll('[data-shot]')[i]
    return Math.max(0, el.getBoundingClientRect().top + scrollY + el.offsetHeight / 2 - innerHeight / 2)
  }
  lenis.on('scroll', l => {
    if (Math.abs(l.velocity) > 0.3) { dir = Math.sign(l.velocity); speed = Math.abs(l.velocity) }
    if (gliding) return
    clearTimeout(timer)
    timer = setTimeout(() => {
      const t = shot.t
      if (t <= 0.03 || t >= 1.5) return
      // between the name and the overview: carry on the way you were going;
      // just past it: settle back so all its cards are in frame
      const to = t >= 0.97 ? centre(1) : dir > 0 ? centre(1) : 0
      if (Math.abs(to - scrollY) < 3) return
      const dist = Math.abs(to - scrollY)
      // px per frame at release → seconds; slow hands get a slow glide
      const duration = Math.min(2.6, Math.max(1.1, dist / Math.max(speed * 60, 250) * 1.8))
      gliding = true
      lenis.scrollTo(to, {
        duration, easing: x => 1 - Math.pow(1 - x, 2.4),
        onComplete: () => { gliding = false },
      })
      // a new wheel or touch cancels the glide in Lenis; stop waiting for it
      setTimeout(() => { gliding = false }, duration * 1000 + 100)
    }, 160)
  })
}
