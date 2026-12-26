import { useSyncExternalStore } from 'react'
import { world } from './state.js'

/* How much the 3D world draws, matched to the device. It starts from a guess
   (graphics chip, processor, memory), then the governor in World.jsx watches
   the real frame rate and steps down if the device can't keep up. The page
   looks the same at every level; what changes is sharpness, the soft glow and
   film grain, and how finely the water mirrors.

   `?q=0` … `?q=4` in the address fixes a level, for testing. */
const LEVELS = [
  { dpr: 0.75, fx: false, water: 256, waterEvery: 2 },
  { dpr: 1, fx: false, water: 256, waterEvery: 2 },
  { dpr: 1, fx: true, water: 256, waterEvery: 1 },
  { dpr: 1.5, fx: true, water: 512, waterEvery: 1 },
  { dpr: 2, fx: true, water: 512, waterEvery: 1 },
]
const TOUCH = matchMedia('(pointer: coarse)').matches
const TOP = TOUCH ? 3 : 4   // phones have dense screens and small GPUs

function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return name
  } catch { return '' }
}

function guess() {
  const name = gpuName()
  if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return 0
  // older integrated and phone chips
  if (/intel.*(hd graphics|uhd graphics|gma)|mali-(4|t|g3|g5[127])|adreno \(tm\) [3-5]\d\d|powervr/i.test(name)) return 1
  const cores = navigator.hardwareConcurrency || 8, memory = navigator.deviceMemory || 8
  if (cores <= 2 || memory <= 2) return 1
  if (cores <= 4 || memory <= 4) return 2
  return 3
}

const forced = Number(new URLSearchParams(location.search).get('q') ?? NaN)
const fixed = Number.isInteger(forced) && forced >= 0 && forced < LEVELS.length
const remembered = (() => { try { return sessionStorage.getItem('quality') } catch { return null } })()
let level = fixed ? forced : remembered !== null && LEVELS[+remembered] ? +remembered : guess()
let fell = remembered !== null   // once a device has struggled, don't push it again

/* Set once, when the world is built. */
export const START = LEVELS[level]
export const LOW = level <= 1

const listeners = new Set()
function set(next) {
  level = next
  listeners.forEach(l => l())
}
export const quality = () => LEVELS[level]
export function useQuality() {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb) }, quality)
}

/* Feed it every frame's length in seconds. It judges two seconds at a time,
   against the pace the screen itself runs at (up to 60): a phone in low-power
   mode draws 30 frames however little there is to draw, and that isn't slow. */
let time = 0, frames = 0, good = 0
export function govern(dt) {
  if (fixed || dt > 0.5) { time = frames = 0; return }   // a hidden tab or a pause, not a slow device
  time += dt; frames++
  if (time < 2) return
  const pace = frames / time / Math.min(60, world.refresh)   // 1 = keeping up
  time = frames = 0
  if (pace < 0.75 && level > 0) {
    fell = true; good = 0
    set(level - (pace < 0.37 && level > 1 ? 2 : 1))
    try { sessionStorage.setItem('quality', level) } catch {}
  } else if (pace > 0.93 && !fell && level >= 3 && level < TOP && ++good >= 2) {
    good = 0
    set(level + 1)
  }
}
