import { useMemo, useRef, useState } from 'react'
import { Color, Vector3 } from 'three'
import { useFrame } from '@react-three/fiber'
import { Billboard, Text, useCursor } from '@react-three/drei'
import { easing } from 'maath'
import { capabilities } from '../content'
import { LAYOUT, near } from './path'
import { SKILLS_SHOT } from './shots'
import { shot, REDUCED } from './scroll'

/* Skills, as on the original site: every tool on one slowly turning sphere
   of words. Only the front half shows, fading at the edges, so words never
   overlap. Words brighten and twinkle as they turn towards you; the pointer
   tilts it; hovering a word lifts it. */
const R = 3

export function WordSphere() {
  const root = useRef()
  const spin = useRef()
  const words = useMemo(() => {
    const all = capabilities.flatMap(c => c.items)
    const n = all.length, golden = Math.PI * (3 - Math.sqrt(5))
    return all.map((w, i) => {
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      return { w, p: new Vector3(Math.cos(golden * i) * r, y, Math.sin(golden * i) * r).multiplyScalar(R) }
    })
  }, [])

  useFrame((state, dt) => {
    if (!root.current) return
    root.current.visible = near(shot.t, SKILLS_SHOT) > 0.02
    if (!root.current.visible) return
    if (spin.current && !REDUCED) spin.current.rotation.y += dt * 0.1
    if (root.current) {
      easing.damp(root.current.rotation, 'x', state.pointer.y * -0.2, 0.5, dt)
      easing.damp(root.current.rotation, 'z', state.pointer.x * -0.1, 0.5, dt)
    }
  })

  return (
    <group ref={root} position={LAYOUT.skills}>
      <group ref={spin}>
        {words.map(({ w, p }) => <Word key={w} position={p}>{w}</Word>)}
      </group>
    </group>
  )
}

const tmp = new Vector3()
function Word({ children, ...props }) {
  const [hovered, setHovered] = useState(false)
  const text = useRef()
  const colour = useMemo(() => new Color(), [])
  const phase = useMemo(() => Math.random() * 100, [])
  const rate = useMemo(() => 0.6 + Math.random() * 1.2, [])
  useCursor(hovered)
  useFrame((state, dt) => {
    const t = text.current
    if (!t || near(shot.t, SKILLS_SHOT) <= 0.02) return
    const z = t.getWorldPosition(tmp).z - LAYOUT.skills.z
    // only the front of the sphere shows, so words never stack into a smudge
    const depth = Math.min(1, Math.max(0, (z + R) / (2 * R)))
    const front = Math.min(1, Math.max(0, (depth - 0.5) / 0.35))
    t.fillOpacity = front * front * (3 - 2 * front)
    t.visible = depth > 0.48
    // brighter as it nears the viewer, with an occasional twinkle up front;
    // only the closest words pass white, so the glow stays on a few at a time
    const close = Math.pow(front, 3)
    const twinkle = REDUCED ? 0 : Math.pow(Math.max(0, Math.sin(state.clock.elapsedTime * rate + phase)), 24) * close
    t.color = colour.setScalar(hovered ? 1.5 : 0.9 + close * 0.35 + twinkle * 0.9)
    const s = hovered ? 1.25 : 1
    easing.damp3(t.scale, [s, s, s], 0.15, dt)
  })
  return (
    <Billboard {...props}>
      <Text ref={text} font="fonts/Inter-Bold.woff" fontSize={0.2} letterSpacing={0}
        anchorX="center" anchorY="middle"
        material-toneMapped={false} material-transparent material-depthWrite={false}
        onPointerOver={e => { e.stopPropagation(); setHovered(true) }}
        onPointerOut={() => setHovered(false)}>
        {children}
      </Text>
    </Billboard>
  )
}
