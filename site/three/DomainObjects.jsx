import { useMemo, useRef, useState } from 'react'
import { CanvasTexture, Color, MeshBasicMaterial, Vector3 } from 'three'
import { useFrame } from '@react-three/fiber'
import { Html, useCursor } from '@react-three/drei'
import { activeDomains } from '../content'
import { select, useSelected, noteObjectClick } from '../lib/selection'
import { Icon } from '../components/ui'
import { REDUCED } from '../lib/motion'
import { MODELS } from './models'
import { glassSet } from './glass'

/* The Experience explorer: one chunky glass object per domain (a car, a
   cross, a cap, a crane, a pin…), sized by how much work it holds. They use
   the page's glass (glass.js) and its pill labels, so they belong to the
   same family as the hero's glass name and the frosted panels. Tap one and it
   spins to the front while the rest drift back; tap it again to see them
   all. The HTML panel beside it follows along. */

// A loose cluster, in the order of `activeDomains` (room for seven).
const SLOTS = [
  [-1.8, 1.05], [0.35, 1.45], [2.4, 0.85], [-0.9, -1.45], [1.5, -1.5], [-2.9, -1.1], [3.3, -1.7],
]
const sizeOf = d => 0.72 + 0.18 * (d.work.length - 1)

export function DomainObjects() {
  const selected = useSelected()
  return activeDomains.map((d, i) => (
    <DomainObject key={d.name} index={i} domain={d} selected={selected} />
  ))
}

const target = new Vector3()
// drei's <Html> would otherwise attach to #root, which scrolls with the page;
// this layer is fixed like the canvas, so the labels line up with it.
const labelLayer = { get current() { return document.getElementById('obj-labels') } }
const hitMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })

// A soft round glow, drawn once and tinted per object.
let haloTexture
function getHalo() {
  if (haloTexture) return haloTexture
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.35, 'rgba(255,255,255,.45)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return (haloTexture = new CanvasTexture(c))
}

function DomainObject({ index, domain, selected }) {
  const group = useRef()
  const spin = useRef()
  const label = useRef()
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  // One glass set per object, so the whole thing can fade as one.
  const mats = useMemo(() => {
    const m = glassSet(domain.tint)
    m.main.emissive = new Color(domain.tint)          // lit from inside when picked
    m.main.emissiveIntensity = 0
    return m
  }, [domain.tint])
  const halo = useRef()
  const haloMat = useMemo(() => new MeshBasicMaterial({
    map: getHalo(), color: new Color(domain.tint), transparent: true, opacity: 0, depthWrite: false,
  }), [domain.tint])

  const Model = MODELS[domain.icon]
  const home = SLOTS[index % SLOTS.length]
  const size = sizeOf(domain)
  const isOn = selected === index
  const isOff = selected !== -1 && !isOn

  useFrame((state, delta) => {
    const g = group.current, s = spin.current
    if (!g || !s) return
    const k = Math.min(1, delta * 6)
    const t = state.clock.elapsedTime
    const bob = REDUCED ? 0 : Math.sin(t * 0.9 + index * 1.7) * 0.08

    if (isOn) target.set(0, 0.2, 0.6)                                   // to the front
    else if (isOff) target.set(home[0] * 1.35, home[1] * 1.35 + bob, -1.2) // drift back
    else target.set(home[0], home[1] + bob, 0)
    g.position.lerp(target, k)

    const sc = isOn ? 1.7 : isOff ? 0.6 : hovered ? 1.1 : 1
    g.scale.setScalar(g.scale.x + (sc - g.scale.x) * k)

    // Idle: a gentle sway. Hover: it turns all the way round. Picked: a slow
    // turn, so its own animation (models.jsx) is easy to watch.
    if (REDUCED) s.rotation.y = 0
    else if (isOn || hovered) s.rotation.y += delta * (isOn ? 0.35 : 2.2)
    else {
      const sway = Math.sin(t * 0.6 + index) * 0.5
      s.rotation.y += (sway - wrapAngle(s.rotation.y)) * k * 0.5
      s.rotation.y = wrapAngle(s.rotation.y)
    }
    s.rotation.x = 0.28                                                 // seen a little from above

    const o = isOff ? 0.3 : 1
    for (const m of Object.values(mats)) m.opacity += (o - m.opacity) * k
    if (label.current) {
      const cur = parseFloat(label.current.style.opacity || 1)
      label.current.style.opacity = (cur + (o - cur) * k).toFixed(3)
    }

    // The picked one glows: lit from inside, with a soft breathing halo.
    const glow = isOn ? 1 : 0
    mats.main.emissiveIntensity += (glow * 0.35 - mats.main.emissiveIntensity) * k
    haloMat.opacity += (glow * 0.75 - haloMat.opacity) * k
    if (halo.current) halo.current.scale.setScalar(size * (3 + (REDUCED ? 0 : Math.sin(t * 2) * 0.15)))
  })

  return (
    <group ref={group} position={[home[0], home[1], 0]}>
      <mesh ref={halo} position={[0, 0, -0.9]} material={haloMat} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group scale={size}>
        <group ref={spin}>{Model && <Model m={mats} active={isOn} />}</group>
      </group>
      {/* a simple invisible sphere catches taps on the whole object */}
      <mesh
        scale={size * 1.05}
        material={hitMaterial}
        onClick={e => { e.stopPropagation(); noteObjectClick(); select(index) }}
        onPointerOver={e => { e.stopPropagation(); setHovered(true) }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[1, 16, 16]} />
      </mesh>
      {/* the page's own glass pill, not 3D text; above the object once it's
          picked and enlarged, so it doesn't land on the labels below */}
      <Html ref={label} position={[0, isOn ? size + 0.32 : -size - 0.28, 0]} center zIndexRange={[1, 0]} portal={labelLayer}
        className="obj-label" style={{ pointerEvents: 'none' }}>
        <span className={`pill obj-pill ${isOn ? 'is-on' : ''}`} style={{ '--tint': domain.tint }}>
          <Icon name={domain.icon} />{domain.name}
        </span>
      </Html>
    </group>
  )
}

// Keep an angle in (-π, π], so the idle sway eases back the short way round.
function wrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a))
}
