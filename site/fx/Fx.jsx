import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei'
import { BufferAttribute, BufferGeometry, Color, Object3D, Vector2 } from 'three'
import { WASH, useTheme } from '../lib/theme'
import { REDUCED } from '../lib/motion'

/* A second, very light 3D layer above the page for the playful bits that
   must not hide under cards: the cursor's glass exhaust and confetti. Orthographic at
   zoom 1, so one unit is one CSS pixel and screen maths stays simple. */
export function FxCanvas() {
  if (REDUCED) return null
  return (
    <Canvas
      className="canvas-fx"
      eventSource={document.getElementById('root')}
      eventPrefix="client"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
    >
      <OrthographicCamera makeDefault position={[0, 0, 100]} zoom={1} />
      <GlassExhaust />
      <Confetti />
    </Canvas>
  )
}

const COLORS = [WASH.teal, WASH.sand, WASH.orange, WASH.brandy].map(c => new Color(c))

/* A soft breath of glass behind the pointer, like a quiet rocket: moving
   the mouse (or dragging a finger) leaves a few small frosted-glass puffs
   behind it, opposite the direction of travel — just a hint, not a game. They take the page's pastel
   washes, swell a little, drift and fade in about half a second. More speed,
   a few more puffs; stand still and it stops. Kept faint on purpose. */
const PUFFS = 80
const LIFE = [0.3, 0.48]                           // seconds, min..max
const SIZE = [6, 22]                               // px, at birth..death
const MAX_ALPHA = 0.2
const WHITE = new Color('#ffffff')
// the four page washes, made pastel; each puff keeps one, cooling to lilac
const PASTELS = [WASH.teal, WASH.sand, WASH.orange, WASH.brandy].map(c => new Color(c).lerp(WHITE, 0.55))
const LILAC = new Color(WASH.sand).lerp(WHITE, 0.7)

const puffVertex = /* glsl */ `
  attribute float aSize;
  attribute vec4 aColor;
  uniform float uDpr;
  varying vec4 vColor;
  void main() {
    vColor = aColor;
    gl_PointSize = aSize * uDpr;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
// A tiny frosted-glass bubble: a faint tinted fill, a soft brighter rim and
// a small highlight up and to the left, like light on the glass panels.
// On the light page a white rim would vanish, so there the rim goes a shade
// deeper than the tint instead (uLight = 1), and the puff is a bit stronger.
const puffFragment = /* glsl */ `
  uniform float uLight;
  varying vec4 vColor;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    float disc = smoothstep(0.5, 0.44, d);
    float rim = smoothstep(0.30, 0.47, d) * disc;
    float spot = smoothstep(0.16, 0.0, length(p - vec2(-0.15, -0.17)));
    vec3 edge = mix(vec3(1.0), vColor.rgb * 0.72, uLight);
    vec3 col = mix(vColor.rgb, edge, 0.5 * rim);
    col = mix(col, vec3(1.0), 0.8 * spot);
    float a = (0.35 * disc + 0.65 * rim + 0.6 * spot) * vColor.a * (1.0 + 0.7 * uLight);
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`

function GlassExhaust() {
  const dpr = useThree(s => s.viewport.dpr)
  const sim = useMemo(() => ({
    p: Array.from({ length: PUFFS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, age: 1, life: 1, tint: 0 })),
    next: 0, last: new Vector2(), seen: false, carry: 0,
  }), [])
  const geo = useMemo(() => {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(PUFFS * 3), 3))
    g.setAttribute('aSize', new BufferAttribute(new Float32Array(PUFFS), 1))
    g.setAttribute('aColor', new BufferAttribute(new Float32Array(PUFFS * 4), 4))
    return g
  }, [])
  const uniforms = useMemo(() => ({ uDpr: { value: 1 }, uLight: { value: 1 } }), [])
  const light = useTheme() === 'light'
  const mat = useRef()
  const c = useMemo(() => new Color(), [])

  useFrame(({ pointer, size }, delta) => {
    const dt = Math.min(delta, 1 / 30)
    // the material keeps its own copy of the uniforms, so write to that one
    if (mat.current) {
      mat.current.uniforms.uDpr.value = dpr
      mat.current.uniforms.uLight.value = light ? 1 : 0
    }
    tmp.set((pointer.x * size.width) / 2, (pointer.y * size.height) / 2)
    if (!sim.seen) { sim.last.copy(tmp); sim.seen = true }

    // Engine: puffs per frame grow with pointer speed (px/s).
    const dx = tmp.x - sim.last.x, dy = tmp.y - sim.last.y
    const dist = Math.hypot(dx, dy)
    const speed = dist / Math.max(dt, 1e-3)
    sim.carry += speed > 60 ? Math.min(speed * 0.0025, 1.2) : 0
    const n = Math.floor(sim.carry)
    sim.carry -= n
    for (let i = 0; i < n; i++) {
      const q = sim.p[sim.next = (sim.next + 1) % PUFFS]
      const f = (i + Math.random()) / Math.max(n, 1)          // spread along this frame's path
      const ux = dist ? dx / dist : 0, uy = dist ? dy / dist : 0
      const back = 0.05 + Math.random() * 0.08           // a gentle push, not a blast
      const spread = (Math.random() - 0.5) * 0.7
      q.x = sim.last.x + dx * f; q.y = sim.last.y + dy * f
      // blown backwards, fanning out a little
      q.vx = (-ux + -uy * spread) * speed * back
      q.vy = (-uy + ux * spread) * speed * back
      q.age = 0
      q.life = LIFE[0] + Math.random() * (LIFE[1] - LIFE[0])
      q.tint = Math.floor(Math.random() * PASTELS.length)
    }
    sim.last.copy(tmp)

    const pos = geo.attributes.position.array, sz = geo.attributes.aSize.array, col = geo.attributes.aColor.array
    sim.p.forEach((q, i) => {
      q.age += dt
      const t = q.age / q.life
      if (t >= 1) { sz[i] = 0; col[i * 4 + 3] = 0; return }
      q.vx *= Math.pow(0.04, dt); q.vy *= Math.pow(0.04, dt)  // gas slows fast
      q.vy += 10 * dt                                         // and rises a touch
      q.x += q.vx * dt; q.y += q.vy * dt
      pos[i * 3] = q.x; pos[i * 3 + 1] = q.y
      sz[i] = SIZE[0] + (SIZE[1] - SIZE[0]) * Math.sqrt(t)
      c.copy(PASTELS[q.tint]).lerp(LILAC, t)
      col.set([c.r, c.g, c.b, MAX_ALPHA * Math.pow(1 - t, 1.5) * Math.min(1, t * 10)], i * 4)
    })
    geo.attributes.position.needsUpdate = true
    geo.attributes.aSize.needsUpdate = true
    geo.attributes.aColor.needsUpdate = true
  })

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial ref={mat} vertexShader={puffVertex} fragmentShader={puffFragment} uniforms={uniforms}
        transparent depthWrite={false} />
    </points>
  )
}

const tmp = new Vector2()

/* Confetti bursts: small spinning paper squares in the wash colours that
   fly up, tumble down under gravity and fade. */
const MAX = 240
const PER_BURST = 80
const dummy = new Object3D()
const PAPER = [...COLORS, new Color('#ffd166')]

function Confetti() {
  const mesh = useRef()
  const parts = useMemo(() => Array.from({ length: MAX }, () => ({
    life: 0, x: 0, y: 0, vx: 0, vy: 0, rx: 0, ry: 0, rz: 0, spin: 0, s: 0,
  })), [])
  const next = useRef(0)

  useEffect(() => {
    const fire = ({ detail: { x, y } }) => {
      const cx = x - innerWidth / 2, cy = innerHeight / 2 - y
      for (let n = 0; n < PER_BURST; n++) {
        const i = next.current = (next.current + 1) % MAX
        const p = parts[i]
        const ang = Math.PI / 2 + (Math.random() - 0.5) * 2.2
        const speed = 380 + Math.random() * 520
        Object.assign(p, {
          life: 1.6 + Math.random() * 1.2, x: cx, y: cy,
          vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
          rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6,
          spin: (Math.random() - 0.5) * 18, s: 7 + Math.random() * 7,
        })
        mesh.current.setColorAt(i, PAPER[i % PAPER.length])
      }
      mesh.current.instanceColor.needsUpdate = true
    }
    addEventListener('confetti', fire)
    return () => removeEventListener('confetti', fire)
  }, [parts])

  useFrame((_, delta) => {
    const m = mesh.current
    if (!m) return
    const dt = Math.min(delta, 1 / 30)
    parts.forEach((p, i) => {
      if (p.life > 0) {
        p.life -= dt
        p.vy -= 1100 * dt                       // gravity
        p.vx *= Math.pow(0.985, dt * 60)        // air
        p.vy = Math.max(p.vy, -260)             // paper flutters, it doesn't drop
        p.x += p.vx * dt; p.y += p.vy * dt
        p.rx += p.spin * dt; p.ry += p.spin * 0.7 * dt
      }
      const s = p.life > 0 ? p.s * Math.min(1, p.life * 2) : 0
      dummy.position.set(p.x, p.y, 0)
      dummy.rotation.set(p.rx, p.ry, p.rz)
      dummy.scale.set(s, s * 0.6, 1)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, MAX]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial side={2} toneMapped={false} />
    </instancedMesh>
  )
}
