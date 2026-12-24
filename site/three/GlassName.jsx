import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { useThree } from '@react-three/fiber'
import { Text3D, Center, MeshTransmissionMaterial } from '@react-three/drei'
import { useSpin } from './spin'
import { useTheme, PALETTE, WASH } from '../lib/theme'

// The signature piece from the original hero: the name in glass, now
// refracting the page's colour washes and the marbles drifting behind it.
export function GlassName({ text = 'David' }) {
  const group = useRef()
  useSpin(group, 'hero-stage', { mode: 'swing' })
  const theme = useTheme()
  const pal = PALETTE[theme]
  const backdrop = useMemo(() => washTexture(theme), [theme])
  const small = useThree(s => s.size.width) < 520

  // Mounted means the font has loaded and the glass is drawing: lift the loader.
  useEffect(() => { dispatchEvent(new Event('hero-ready')) }, [])

  return (
    <group ref={group}>
      <Center>
        <Text3D
          font="fonts/Inter_Medium_Regular.json"
          size={1.2} depth={0.42} curveSegments={10}
          bevelEnabled bevelSize={0.025} bevelThickness={0.04} bevelSegments={4}
          letterSpacing={-0.03}
        >
          {text}
          <MeshTransmissionMaterial
            background={backdrop}
            backside backsideThickness={0.25}
            color={pal.glass}
            samples={small ? 4 : 8}
            resolution={small ? 256 : 512}
            transmission={1}
            thickness={0.8}
            roughness={0.06}
            ior={1.25}
            chromaticAberration={0.35}
            anisotropy={0.2}
            distortion={0.12}
            distortionScale={0.3}
            temporalDistortion={0.05}
            clearcoat={1}
          />
        </Text3D>
      </Center>
    </group>
  )
}

/* What the glass refracts: the page's four colour washes, painted onto a
   texture. Refraction alone would only show the flat page colour. */
function washTexture(theme) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  const dark = theme === 'dark'
  g.fillStyle = dark ? '#04202f' : '#ffefd9'
  g.fillRect(0, 0, 512, 512)
  const a = dark ? 'cc' : '88'
  ;[[WASH.teal, 0.78, 0.2], [WASH.sand, 0.16, 0.28], [WASH.orange, 0.86, 0.8], [WASH.brandy, 0.2, 0.86]].forEach(([col, x, y]) => {
    const r = g.createRadialGradient(x * 512, y * 512, 0, x * 512, y * 512, 300)
    r.addColorStop(0, col + a)
    r.addColorStop(1, col + '00')
    g.fillStyle = r
    g.fillRect(0, 0, 512, 512)
  })
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}
