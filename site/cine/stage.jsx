import { useMemo } from 'react'
import { AdditiveBlending, CanvasTexture, Color, SRGBColorSpace } from 'three'
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'

/* Shared pieces of the film set: the "Sunny Beach Day" palette as light,
   a wet reflective floor, the studio light rig every metal surface
   reflects, and a soft glow sprite for suns and halos. */

export const SMALL = matchMedia('(max-width: 760px)').matches

// Black and white only. The names are kept so call sites read the same.
export const C = {
  ink: '#000000', teal: '#3a3a3a', sand: '#f2f2f2', orange: '#ffffff', brandy: '#444444',
  tealLight: '#bdbdbd', orangeLight: '#e6e6e6',
}

export function Floor({ y = -1, z = -90, size = 420, color = '#050505', strength = 50 }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, z]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <MeshReflectorMaterial
        blur={[400, 120]} resolution={SMALL ? 512 : 1024} mixBlur={1} mixStrength={strength}
        roughness={1} depthScale={1.2} minDepthThreshold={0.4} maxDepthThreshold={1.4}
        color={color} metalness={0.7}
      />
    </mesh>
  )
}

// Neutral key from above, a white strip to one side, a cool rim light behind.
export function Studio({ warm = 1, cool = 1 }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2 * warm} color={C.sand} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={5 * warm} color="#ffffff" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 1.2, 1]} />
        <Lightformer form="rect" intensity={6 * cool} color={C.teal} position={[6, 1.5, -3]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={3 * warm} color="#ffffff" position={[0, 2, -8]} scale={6} />
      </Environment>
    </>
  )
}

let glowTex
export function glowTexture() {
  if (glowTex) return glowTex
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.25, 'rgba(255,255,255,.55)')
  r.addColorStop(0.6, 'rgba(255,255,255,.12)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 256, 256)
  glowTex = new CanvasTexture(c)
  glowTex.colorSpace = SRGBColorSpace
  return glowTex
}

// A soft additive glow, always facing the camera.
export function Glow({ color = C.orange, scale = 10, opacity = 0.8, fog = true, ...props }) {
  const map = useMemo(glowTexture, [])
  return (
    <sprite scale={scale} {...props}>
      <spriteMaterial map={map} color={color} transparent opacity={opacity}
        blending={AdditiveBlending} depthWrite={false} toneMapped={false} fog={fog} />
    </sprite>
  )
}

/* A thin neon outline around a w × h panel. Its colour is pushed past 1.0
   (tone mapping off), so the bloom pass picks it up while ordinary text,
   which never exceeds white, stays crisp. `strength` can be animated. */
export function NeonEdge({ w, h, t = 0.03, z = 0.06, edgeRef }) {
  const bars = [
    [0, h / 2, w + t, t], [0, -h / 2, w + t, t],
    [-w / 2, 0, t, h + t], [w / 2, 0, t, h + t],
  ]
  return (
    <group ref={edgeRef}>
      {bars.map(([x, y, bw, bh], i) => (
        <mesh key={i} position={[x, y, z]}>
          <planeGeometry args={[bw, bh]} />
          <meshBasicMaterial color={C.teal} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

const _hot = new Color(), _cold = new Color()
// Set a NeonEdge group's colour: dim grey when idle, bright white when `on` is 1.
export function setNeon(group, on, idle = 0.6, hot = 2.2) {
  if (!group) return
  _cold.set(C.teal).multiplyScalar(idle)
  _hot.set('#ffffff').multiplyScalar(hot * 0.7)
  _cold.lerp(_hot, on)
  group.children.forEach(m => m.material.color.copy(_cold))
}
