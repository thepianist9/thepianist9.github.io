import { useMemo, useRef, useState } from 'react'
import { Vector3 } from 'three'
import { useFrame } from '@react-three/fiber'
import { Billboard, Text, useCursor } from '@react-three/drei'
import { useSpin } from './spin'
import { skills } from '../content'
import { useTheme, PALETTE, WASH, groupColor } from '../lib/theme'

// The original word cloud, calmed down: each word is coloured by its group
// (matching the legend beside it) instead of flickering random colours.
export function SkillCloud() {
  const group = useRef()
  useSpin(group, 'cloud-stage', { mode: 'spin', speed: 0.08 })
  const theme = useTheme()
  const r = 3.3

  // Even spread over a sphere (Fibonacci lattice).
  const words = useMemo(() => {
    const all = skills.flatMap((g, gi) => g.items.map(w => ({ w, gi })))
    const n = all.length, golden = Math.PI * (3 - Math.sqrt(5))
    return all.map((it, i) => {
      const y = 1 - (i / (n - 1)) * 2
      const rad = Math.sqrt(1 - y * y)
      return { ...it, p: new Vector3(Math.cos(golden * i) * rad, y, Math.sin(golden * i) * rad) }
    })
  }, [])

  return (
    <group ref={group}>
      {words.map(({ w, gi, p }) => (
        <Word key={w} position={p.clone().multiplyScalar(r)} size={0.32} radius={r}
          color={groupColor(gi) || PALETTE[theme].ink}>
          {w}
        </Word>
      ))}
    </group>
  )
}

const tmp = new Vector3()
function Word({ children, size, color, radius, ...props }) {
  const [hovered, setHovered] = useState(false)
  const text = useRef()
  useCursor(hovered)
  // Words at the back fade, so the front of the cloud stays readable.
  useFrame(() => {
    if (!text.current) return
    const z = text.current.getWorldPosition(tmp).z
    text.current.fillOpacity = 0.25 + 0.75 * Math.min(1, Math.max(0, (z + radius) / (2 * radius)))
  })
  return (
    <Billboard {...props}>
      <Text
        ref={text}
        font="fonts/Inter-Bold.woff" fontSize={size * 0.98} letterSpacing={-0.02}
        anchorX="center" anchorY="middle" color={hovered ? WASH.orange : color}
        scale={hovered ? 1.15 : 1}
        material-toneMapped={false}
        onPointerOver={e => { e.stopPropagation(); setHovered(true) }}
        onPointerOut={() => setHovered(false)}
      >
        {children}
      </Text>
    </Billboard>
  )
}
