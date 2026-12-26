/* Ambient sound, made live with Web Audio, nothing downloaded: a low bed of
   water (filtered noise that swells like slow waves), a soft open chord
   breathing underneath, droplets falling at random into a long reverb, and
   now and then a quiet chime from a pentatonic scale. On by default, and
   turning it off is remembered. Most browsers only allow sound after a
   click, tap or key press, so until then it waits for the first one. */

const KEY = 'sound'
const VOLUME = 0.8
let ctx, master, verb, on = false
const listeners = new Set()

export const soundOn = () => on
export function onSound(cb) { listeners.add(cb); return () => listeners.delete(cb) }

function remember(v) { try { localStorage.setItem(KEY, v ? '1' : '0') } catch {} }
// on unless the visitor has turned it off before
function remembered() { try { return localStorage.getItem(KEY) !== '0' } catch { return true } }

export function toggleSound() { setSound(!on) }

export function setSound(v) {
  on = v
  remember(v)
  listeners.forEach(l => l(v))
  if (v) {
    if (!ctx) build()
    ctx.resume()
    ramp(0.9, 2.5)
  } else if (ctx) {
    ramp(0, 1.2)
  }
}

function ramp(to, secs) {
  const t = ctx.currentTime
  master.gain.cancelScheduledValues(t)
  master.gain.setValueAtTime(master.gain.value, t)
  master.gain.linearRampToValueAtTime(to, t + secs)
}

function build() {
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0
  const comp = ctx.createDynamicsCompressor()
  // overall volume, set after the compressor so it scales exactly
  const volume = ctx.createGain()
  volume.gain.value = VOLUME
  master.connect(comp).connect(volume).connect(ctx.destination)

  verb = ctx.createConvolver()
  verb.buffer = impulse(5, 2.6)
  const wet = ctx.createGain()
  wet.gain.value = 0.55
  verb.connect(wet).connect(master)

  water()
  pad()
  droplets()
  chimes()
}

// A stereo reverb tail: decaying noise.
function impulse(secs, decay) {
  const n = ctx.sampleRate * secs
  const b = ctx.createBuffer(2, n, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c)
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay)
  }
  return b
}

// Loopable brown-ish noise, the raw material for water.
function noise(secs = 6) {
  const n = ctx.sampleRate * secs
  const b = ctx.createBuffer(2, n, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c)
    let last = 0
    for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5 }
  }
  const s = ctx.createBufferSource()
  s.buffer = b
  s.loop = true
  return s
}

function lfo(freq, depth, target, offset = 0) {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.frequency.value = freq
  g.gain.value = depth
  o.connect(g).connect(target)
  o.start(ctx.currentTime + offset)
}

// Slow waves: low noise swelling in and out, and a faint wash on top.
function water() {
  const deep = noise()
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.4
  const g = ctx.createGain()
  g.gain.value = 0.32
  lfo(0.07, 0.16, g.gain)
  lfo(0.05, 260, lp.frequency)
  deep.connect(lp).connect(g).connect(master)
  deep.start()

  const wash = noise(5)
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 0.7
  const wg = ctx.createGain()
  wg.gain.value = 0.018
  lfo(0.11, 0.012, wg.gain, 1.3)
  wash.connect(bp).connect(wg)
  wg.connect(master)
  wg.connect(verb)
  wash.start()
}

// An open chord (A, E, B, C♯) that breathes, voices slightly detuned.
function pad() {
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.3
  const g = ctx.createGain()
  g.gain.value = 0.05
  lfo(0.04, 0.025, g.gain)
  lp.connect(g)
  g.connect(master)
  g.connect(verb)
  ;[110, 164.81, 246.94, 277.18].forEach((f, i) => {
    for (const det of [-5, 5]) {
      const o = ctx.createOscillator()
      o.type = i ? 'sine' : 'triangle'
      o.frequency.value = f
      o.detune.value = det + (Math.random() * 4 - 2)
      o.connect(lp)
      o.start()
    }
  })
}

// A droplet is a tiny sine that bends upwards as it lands, panned at random.
function droplets() {
  const drop = () => {
    if (on) {
      const t = ctx.currentTime
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      const p = ctx.createStereoPanner()
      const f = 500 + Math.random() * 900
      o.frequency.setValueAtTime(f, t)
      o.frequency.exponentialRampToValueAtTime(f * (1.8 + Math.random()), t + 0.05)
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.05, t + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
      p.pan.value = Math.random() * 1.6 - 0.8
      o.connect(g).connect(p)
      p.connect(master)
      p.connect(verb)
      o.start(t)
      o.stop(t + 0.15)
    }
    setTimeout(drop, 500 + Math.random() * 2600)
  }
  drop()
}

// Now and then one soft note from A major pentatonic, mostly into the reverb.
function chimes() {
  const scale = [440, 493.88, 554.37, 659.25, 739.99, 880, 987.77]
  const chime = () => {
    if (on) {
      const t = ctx.currentTime
      const f = scale[Math.floor(Math.random() * scale.length)]
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.025, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.5)
      for (const m of [1, 2.01]) {
        const o = ctx.createOscillator()
        o.frequency.value = f * m
        const og = ctx.createGain()
        og.gain.value = m === 1 ? 1 : 0.25
        o.connect(og).connect(g)
        o.start(t)
        o.stop(t + 3.6)
      }
      g.connect(verb)
      const dry = ctx.createGain()
      dry.gain.value = 0.3
      g.connect(dry).connect(master)
    }
    setTimeout(chime, 4000 + Math.random() * 7000)
  }
  setTimeout(chime, 3000)
}

// A remembered "on" starts at the first click or key; hidden tabs go quiet.
if (remembered()) {
  on = true
  // some browsers allow sound straight away (e.g. after earlier visits);
  // the rest start it at the first click, tap or key
  try {
    build()
    if (ctx.state === 'running') ramp(0.9, 2.5)
    else ctx.resume().then(() => { if (on) ramp(0.9, 2.5) }).catch(() => {})
  } catch {}
  const start = () => { removeEventListener('pointerdown', start); removeEventListener('keydown', start); removeEventListener('touchend', start); if (on) setSound(true) }
  addEventListener('pointerdown', start)
  addEventListener('keydown', start)
  addEventListener('touchend', start)
}
document.addEventListener('visibilitychange', () => {
  if (!ctx) return
  if (document.hidden) ctx.suspend()
  else if (on) ctx.resume()
})
