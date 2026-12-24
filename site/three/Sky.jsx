import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clouds, Cloud, Stars } from '@react-three/drei'
import { Color, MeshBasicMaterial } from 'three'
import { useTheme, WASH } from '../lib/theme'
import { REDUCED } from '../lib/motion'

/* The far background, behind everything else in the world: pastel clouds
   in light mode, a starfield in dark mode (pmndrs' "clouds" and "stars"
   examples). Both drift slower than the page as you scroll, for depth.
   The clouds wrap around, so every section has the same gentle cover. */
export function Sky() {
  const theme = useTheme()
  const group = useRef()

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)
    if (theme === 'dark') {
      g.position.y = 0
      g.rotation.x += ((REDUCED ? 0 : p * 0.9) - g.rotation.x) * Math.min(1, delta * 4)
      if (!REDUCED) g.rotation.y += delta * 0.01
    } else {
      g.rotation.set(0, 0, 0)                     // the clouds place themselves
      g.position.y = 0
    }
  })

  return (
    <group ref={group}>
      {theme === 'dark' ? <Starfield /> : <Cloudscape />}
    </group>
  )
}

function Starfield() {
  return <Stars radius={40} depth={50} count={4000} factor={3} saturation={0} fade speed={REDUCED ? 0 : 0.6} />
}

// Flat pastel puffs in the wash colours (unlit, so they never turn grey).
// Instead of fixed spots down the page, each cloud has a slot in a loop a
// bit taller than the screen: scrolling slides the loop up at a third of the
// page's speed, and a cloud leaving the top re-enters, unseen, at the bottom.
// Every section therefore gets the same cover. The texture is drawn here,
// not fetched.
const pale = c => '#' + new Color(c).lerp(new Color('#ffffff'), 0.82).getHexString()
const TINTS = [pale(WASH.teal), pale(WASH.sand), pale(WASH.orange), pale(WASH.brandy)]
const Z = -23
const PARALLAX = 0.35                              // fraction of page speed
// [side, how far toward the edge (0 = centre, 1 = edge), depth jitter]
const SLOTS = [
  [-1, 0.78, 0], [1, 0.7, -1], [-1, 0.55, 1], [1, 0.88, 0],
  [-1, 0.9, -1], [1, 0.5, 1], [-1, 0.68, 0], [1, 0.8, -1],
]
const wrap = (v, span) => ((v % span) + span) % span

function Cloudscape() {
  const texture = useMemo(puffTexture, [])
  const refs = useRef([])
  const off = useRef(0)

  useFrame(({ camera, size }, delta) => {
    const visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - Z)
    const visW = visH * (size.width / size.height)
    const span = visH + 8                          // room for a cloud to leave fully
    const target = REDUCED ? 0 : scrollY * (visH / size.height) * PARALLAX
    off.current += (target - off.current) * Math.min(1, delta * 5)
    refs.current.forEach((g, i) => {
      if (!g) return
      const [side, edge, dz] = SLOTS[i]
      g.position.set(
        side * (visW / 2) * edge,
        wrap((i / SLOTS.length) * span + off.current, span) - span / 2,
        Z + dz * 1.5
      )
    })
  })

  return (
    <Clouds material={MeshBasicMaterial} texture={texture} limit={240}>
      {SLOTS.map((_, i) => (
        <group key={i} ref={el => (refs.current[i] = el)}>
          <Cloud seed={i + 1} segments={18} bounds={[4, 1.2, 1.5]} volume={3.5}
            color={TINTS[i % TINTS.length]} opacity={0.6} fade={40} speed={REDUCED ? 0 : 0.1} growth={3} />
        </group>
      ))}
    </Clouds>
  )
}

function puffTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  // A few overlapping soft blobs read as a cotton puff rather than a disc.
  for (const [x, y, r] of [[64, 64, 56], [44, 70, 34], [84, 62, 36], [64, 46, 32]]) {
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, 'rgba(255,255,255,0.9)')
    grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 128, 128)
  }
  return c.toDataURL()
}
