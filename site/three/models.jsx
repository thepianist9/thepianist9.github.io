import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { REDUCED } from '../lib/motion'

/* Chunky toy-like models for the Experience explorer, built from primitives
   so there is nothing to download. Each fits roughly inside a unit sphere,
   centred on the origin. `m` is a glass set from glass.js: the domain's
   tint (main), a near-clear accent (light) and a deeper accent (deep).

   While `active` (the domain is picked) each model plays its own little
   idle animation — the car drives, the cross beats, the cap is tossed…
   It eases in when picked and settles back when another is chosen. */

const PI = Math.PI

/* Runs `fn(amount, time, delta)` every frame. `amount` eases 0 → 1 while
   active and back to 0 after; `time` only advances while it is above 0, so
   each animation starts from the beginning when the model is picked. */
function useIdle(active, fn) {
  const s = useRef({ amt: 0, t: 0 }).current
  useFrame((_, delta) => {
    const goal = active && !REDUCED ? 1 : 0
    s.amt += (goal - s.amt) * Math.min(1, delta * 4)
    if (s.amt > 0.002) s.t += delta
    else s.t = 0
    fn(s.amt, s.t, delta)
  })
}

const WHEELS = [[0.55, 0.42], [0.55, -0.42], [-0.55, 0.42], [-0.55, -0.42]]

function Car({ m, active }) {
  const body = useRef()
  const wheels = useRef([])
  useIdle(active, (a, t, dt) => {
    // drives in place: wheels turn, the body bounces on its springs
    wheels.current.forEach(w => w && (w.rotation.z -= dt * 9 * a))
    if (body.current) {
      body.current.position.y = Math.abs(Math.sin(t * 9)) * 0.035 * a
      body.current.rotation.z = Math.sin(t * 4.5) * 0.025 * a
    }
  })
  return (
    <group position={[0, -0.05, 0]}>
      <group ref={body}>
        <RoundedBox args={[1.8, 0.5, 0.9]} radius={0.18} smoothness={4} material={m.main} />
        <RoundedBox args={[1.0, 0.44, 0.8]} radius={0.16} smoothness={4} position={[-0.1, 0.42, 0]} material={m.main} />
        <RoundedBox args={[1.04, 0.24, 0.84]} radius={0.09} smoothness={4} position={[-0.1, 0.46, 0]} material={m.light} />
        {[0.42, -0.42].map(z => (
          <mesh key={z} position={[0.91, 0.02, z * 0.75]} material={m.light}>
            <sphereGeometry args={[0.08, 16, 16]} />
          </mesh>
        ))}
      </group>
      {WHEELS.map(([x, z], i) => (
        <group key={i} position={[x, -0.26, z]} ref={el => (wheels.current[i] = el)}>
          <mesh rotation-x={PI / 2} material={m.deep}>
            <cylinderGeometry args={[0.22, 0.22, 0.16, 28]} />
          </mesh>
          {/* hub marks, so you can see the wheel turn */}
          <mesh position={[0, 0, Math.sign(z) * 0.085]} material={m.light}>
            <boxGeometry args={[0.3, 0.06, 0.02]} />
          </mesh>
          <mesh position={[0, 0, Math.sign(z) * 0.085]} material={m.light}>
            <boxGeometry args={[0.06, 0.3, 0.02]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Cross({ m, active }) {
  const g = useRef()
  useIdle(active, (a, t) => {
    // heartbeat: a strong beat, a softer one, then a rest
    const p = t % 1.1
    const beat = Math.exp(-(((p - 0.08) / 0.06) ** 2)) + 0.6 * Math.exp(-(((p - 0.3) / 0.06) ** 2))
    g.current?.scale.setScalar(1 + 0.15 * beat * a)
  })
  return (
    <group ref={g}>
      <RoundedBox args={[1.45, 0.48, 0.48]} radius={0.14} smoothness={4} material={m.main} />
      <RoundedBox args={[0.48, 1.45, 0.48]} radius={0.14} smoothness={4} material={m.main} />
      <RoundedBox args={[0.9, 0.16, 0.5]} radius={0.06} smoothness={4} material={m.light} />
      <RoundedBox args={[0.16, 0.9, 0.5]} radius={0.06} smoothness={4} material={m.light} />
    </group>
  )
}

function Cap({ m, active }) {
  const cap = useRef()
  const tassel = useRef()
  useIdle(active, (a, t) => {
    // tossed into the air every couple of seconds, flipping once
    const p = (t % 2.2) / 2.2
    const q = Math.min(1, p / 0.45)
    if (cap.current) {
      cap.current.position.y = 0.1 + 4 * q * (1 - q) * 0.75 * a
      cap.current.rotation.x = p < 0.45 ? q * PI * 2 * a : 0
    }
    if (tassel.current) tassel.current.rotation.x = Math.sin(t * 5) * 0.3 * a
  })
  return (
    <group ref={cap} position={[0, 0.1, 0]}>
      <mesh position={[0, -0.12, 0]} material={m.deep}>
        <cylinderGeometry args={[0.46, 0.52, 0.42, 32]} />
      </mesh>
      <RoundedBox args={[1.45, 0.1, 1.45]} radius={0.04} smoothness={3} rotation-y={PI / 4} position={[0, 0.12, 0]} material={m.main} />
      <mesh position={[0, 0.2, 0]} material={m.light}>
        <sphereGeometry args={[0.08, 16, 16]} />
      </mesh>
      {/* tassel, hanging off one corner; it swings while tossed */}
      <mesh position={[0.5, 0.18, 0]} rotation-z={PI / 2} material={m.light}>
        <cylinderGeometry args={[0.025, 0.025, 1.0, 8]} />
      </mesh>
      <group ref={tassel} position={[1.0, 0.18, 0]}>
        <mesh position={[0, -0.3, 0]} material={m.light}>
          <cylinderGeometry args={[0.025, 0.025, 0.6, 8]} />
        </mesh>
        <mesh position={[0, -0.64, 0]} material={m.light}>
          <coneGeometry args={[0.09, 0.22, 16]} />
        </mesh>
      </group>
    </group>
  )
}

function Crane({ m, active }) {
  const jib = useRef()
  const cable = useRef()
  const hook = useRef()
  useIdle(active, (a, t) => {
    // the arm swings round the mast; the hook winds up and down
    if (jib.current) jib.current.rotation.y = Math.sin(t * 0.8) * 0.6 * a
    const len = 0.8 + Math.sin(t * 1.6) * 0.32 * a
    if (cable.current) { cable.current.scale.y = len / 0.8; cable.current.position.y = 0.78 - len / 2 }
    if (hook.current) hook.current.position.y = 0.78 - len - 0.11
  })
  return (
    <group position={[0.05, -0.05, 0]}>
      <RoundedBox args={[0.7, 0.16, 0.7]} radius={0.05} position={[-0.4, -0.82, 0]} material={m.deep} />
      <RoundedBox args={[0.2, 1.6, 0.2]} radius={0.05} position={[-0.4, 0, 0]} material={m.main} />
      {/* everything that turns, pivoting on the top of the mast */}
      <group ref={jib} position={[-0.4, 0, 0]}>
        <group position={[0.4, 0, 0]}>
          <RoundedBox args={[1.9, 0.16, 0.16]} radius={0.05} position={[0.1, 0.78, 0]} material={m.main} />
          <RoundedBox args={[0.34, 0.28, 0.3]} radius={0.06} position={[-0.92, 0.66, 0]} material={m.deep} />
          <RoundedBox args={[0.3, 0.26, 0.3]} radius={0.06} position={[-0.4, 0.62, 0]} material={m.light} />
          <mesh ref={cable} position={[0.82, 0.38, 0]} material={m.deep}>
            <cylinderGeometry args={[0.018, 0.018, 0.8, 6]} />
          </mesh>
          <group ref={hook} position={[0.82, -0.08, 0]}>
            <RoundedBox args={[0.3, 0.22, 0.3]} radius={0.05} material={m.light} />
          </group>
        </group>
      </group>
    </group>
  )
}

function Pin({ m, active }) {
  const pin = useRef()
  const ring = useRef()
  // the ripple has its own material, so it can fade on its own
  const rippleMat = useMemo(() => {
    const r = m.light.clone()
    r.transmission = 0
    r.opacity = 0
    return r
  }, [m.light])
  useIdle(active, (a, t) => {
    // bounces like a "you are here" marker; each landing sends a ripple out
    const phase = t * 2.4
    const up = Math.abs(Math.sin(phase))
    if (pin.current) {
      pin.current.position.y = 0.1 + up * 0.32 * a
      const squash = Math.pow(1 - up, 6) * 0.12 * a
      pin.current.scale.set(1 + squash, 1 - squash, 1 + squash)
    }
    const k = (phase / PI) % 1                    // 0 at each landing
    if (ring.current) ring.current.scale.setScalar(0.35 + k * 1.1)
    rippleMat.opacity = (1 - k) * 0.7 * a
  })
  return (
    <group>
      <group ref={pin} position={[0, 0.1, 0]}>
        <mesh position={[0, 0.32, 0]} material={m.main}>
          <sphereGeometry args={[0.55, 40, 40]} />
        </mesh>
        <mesh position={[0, -0.32, 0]} rotation-x={PI} material={m.main}>
          <coneGeometry args={[0.47, 0.95, 40]} />
        </mesh>
        <mesh position={[0, 0.34, 0.42]} material={m.light}>
          <sphereGeometry args={[0.22, 24, 24]} />
        </mesh>
      </group>
      <mesh ref={ring} position={[0, -0.72, 0]} rotation-x={PI / 2} material={rippleMat}>
        <torusGeometry args={[0.5, 0.035, 12, 48]} />
      </mesh>
    </group>
  )
}

function Dumbbell({ m, active }) {
  const g = useRef()
  useIdle(active, (a, t) => {
    // being lifted: up, hold, down
    if (!g.current) return
    g.current.position.y = Math.sin(t * 2.4) * 0.25 * a
    g.current.rotation.z = 0.15 + Math.sin(t * 2.4) * 0.12 * a
  })
  return (
    <group ref={g} rotation-z={0.15}>
      <mesh rotation-z={PI / 2} material={m.deep}>
        <cylinderGeometry args={[0.07, 0.07, 1.7, 16]} />
      </mesh>
      {[-1, 1].map(s => (
        <group key={s}>
          <mesh position={[s * 0.5, 0, 0]} rotation-z={PI / 2} material={m.main}>
            <cylinderGeometry args={[0.42, 0.42, 0.2, 32]} />
          </mesh>
          <mesh position={[s * 0.7, 0, 0]} rotation-z={PI / 2} material={m.main}>
            <cylinderGeometry args={[0.32, 0.32, 0.16, 32]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

const BUTTONS = [[0.38, 0.12], [0.52, 0], [0.38, -0.12], [0.24, 0]]

function Gamepad({ m, active }) {
  const g = useRef()
  const buttons = useRef([])
  useIdle(active, (a, t) => {
    // someone's playing: it wiggles and the buttons get pressed
    if (g.current) {
      g.current.rotation.z = Math.sin(t * 6) * 0.08 * a
      g.current.rotation.x = Math.sin(t * 3) * 0.06 * a
    }
    buttons.current.forEach((b, i) => {
      if (!b) return
      const press = Math.pow(Math.max(0, Math.sin(t * 7 + i * 1.6)), 8) * a
      b.scale.setScalar(1 - 0.45 * press)
    })
  })
  return (
    <group ref={g}>
      <RoundedBox args={[1.5, 0.55, 0.6]} radius={0.24} smoothness={4} material={m.main} />
      {[-1, 1].map(s => (
        <mesh key={s} position={[s * 0.55, -0.24, 0]} material={m.main}>
          <sphereGeometry args={[0.32, 28, 28]} />
        </mesh>
      ))}
      <RoundedBox args={[0.3, 0.09, 0.08]} radius={0.03} position={[-0.42, 0.04, 0.3]} material={m.deep} />
      <RoundedBox args={[0.09, 0.3, 0.08]} radius={0.03} position={[-0.42, 0.04, 0.3]} material={m.deep} />
      {BUTTONS.map(([x, y], i) => (
        <mesh key={i} ref={el => (buttons.current[i] = el)} position={[x, y + 0.04, 0.3]} material={m.light}>
          <sphereGeometry args={[0.06, 14, 14]} />
        </mesh>
      ))}
    </group>
  )
}

export const MODELS = {
  car: Car,
  medical: Cross,
  education: Cap,
  construction: Crane,
  tourism: Pin,
  fitness: Dumbbell,
  gaming: Gamepad,
}
