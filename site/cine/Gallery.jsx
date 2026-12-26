import { useEffect, useRef, useState } from 'react'
import { CanvasTexture, Color, SRGBColorSpace } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Text, useCursor } from '@react-three/drei'
import { easing } from 'maath'
import { stops } from '../content'
import { LAYOUT, near } from './path'
import { EXP_FIRST, EXP_OVERVIEW, OVERVIEW_COUNT } from './shots'
import { shot, scrollToShot } from './scroll'
import { C } from './stage'

/* Experience as the pmndrs image gallery: portrait golden-ratio tiles in a
   dark metal frame with a lit inner border, standing on the wet floor.
   Each tile's face is drawn as a high-resolution card: the logo fitted
   whole (never cropped) on its own background colour, with the company and
   role set underneath. The current tile is bright and its border glows;
   the rest sit dim in the dark. The section opens on the latest roles
   together, all lit, with role and years above each. Clicking a tile jumps to it. */
const GOLDEN = 1.61803398875
const W = 1.5, H = W * GOLDEN

export function Gallery() {
  const g = useRef()
  // portrait screens are too narrow for the overview: the page lists the roles instead
  useFrame(({ size }) => { if (g.current) g.current.visible = shot.t > (size.width < size.height ? EXP_FIRST - 0.5 : EXP_OVERVIEW - 0.7) && shot.t < EXP_FIRST + stops.length - 0.4 })
  return <group ref={g}>{LAYOUT.frames.map((f, i) => <Tile key={stops[i].company} i={i} stop={stops[i]} frame={f} />)}</group>
}

const idleBorder = new Color('#161616'), hotBorder = new Color(1, 0.97, 0.92).multiplyScalar(1.15), tmp = new Color()

function Tile({ i, stop, frame }) {
  const face = useRef()
  const border = useRef()
  const label = useRef()
  const root = useRef()
  const [hovered, setHovered] = useState(false)
  const card = useCard(stop)
  useCursor(hovered)

  useFrame((_, dt) => {
    const together = i < OVERVIEW_COUNT ? near(shot.t, EXP_OVERVIEW) : 0
    const on = Math.min(1, Math.max(near(shot.t, EXP_FIRST + i), together * 0.8) + (hovered ? 0.35 : 0))
    // the older roles wait out of the overview, however wide the screen
    if (root.current) root.current.visible = i < OVERVIEW_COUNT || shot.t > EXP_OVERVIEW + 0.25
    if (label.current) {
      const o = Math.max(0, together * 2 - 1)   // gone halfway to the first role
      label.current.visible = o > 0
      label.current.children.forEach(t => { t.fillOpacity = o })
    }
    if (face.current) {
      // capped well below the bloom threshold: AgX tone mapping washes bright
      // colours toward white, so logos keep their colour when the card lights up.
      // Neighbours sit well back in the dark, so they never compete with the text.
      const b = 0.1 + on * 0.85
      easing.dampC(face.current.material.color, tmp.setScalar(b), 0.2, dt)
    }
    if (border.current) easing.dampC(border.current.material.color, tmp.copy(idleBorder).lerp(hotBorder, on), 0.2, dt)
  })

  return (
    <group ref={root} position={frame.pos} rotation-y={frame.rot}>
      {i < OVERVIEW_COUNT && (
        <group ref={label} position={[0, H + 0.16, 0]} visible={false}>
          <Text font="fonts/BarlowCondensed-SemiBold.ttf" letterSpacing={-0.01} fontSize={0.215} color="#e4e4e4" anchorY="bottom" position-y={0.21} material-toneMapped={false}>{stop.role.toUpperCase()}</Text>
          <Text font="fonts/BarlowCondensed-SemiBold.ttf" letterSpacing={-0.01} fontSize={0.17} color="#a8a8a8" anchorY="bottom" material-toneMapped={false}>{stop.when.toUpperCase()}</Text>
        </group>
      )}
      <mesh position={[0, H / 2, 0]} scale={[W, H, 0.06]} castShadow receiveShadow
        onClick={e => { e.stopPropagation(); scrollToShot(EXP_FIRST + i) }}
        onPointerOver={e => { e.stopPropagation(); setHovered(true) }} onPointerOut={() => setHovered(false)}>
        <boxGeometry />
        <meshStandardMaterial color="#151515" metalness={0.6} roughness={0.45} envMapIntensity={1.5} />
        <mesh ref={border} raycast={() => null} scale={[0.92, 0.95, 0.9]} position={[0, 0, 0.06]}>
          <boxGeometry />
          <meshBasicMaterial color={idleBorder} toneMapped={false} />
        </mesh>
        {card && (
          <mesh ref={face} raycast={() => null} scale={[0.88, 0.92, 1]} position={[0, 0, 0.52]}>
            <planeGeometry />
            <meshBasicMaterial map={card} toneMapped={false} />
          </mesh>
        )}
      </mesh>
    </group>
  )
}

/* The card texture: 1024 wide, golden portrait. Top: the logo's own
   background with the logo auto-cropped to its content and fitted inside a
   margin. Bottom band: company in Barlow Condensed, role in Inter. */
function useCard(stop) {
  const gl = useThree(s => s.gl)
  const [tex, setTex] = useState(null)
  useEffect(() => {
    let alive = true
    const img = new Image()
    img.src = stop.logo
    Promise.all([
      img.decode(),
      document.fonts?.load('600 120px "Barlow Condensed"').catch(() => {}),
      document.fonts?.load('600 44px Inter').catch(() => {}),
    ]).then(() => {
      if (!alive) return
      const cw = 1024, ch = Math.round(cw * (H * 0.92) / (W * 0.88))
      const c = document.createElement('canvas')
      c.width = cw; c.height = ch
      const g = c.getContext('2d')
      const { bg, box } = analyse(img)
      const band = Math.round(ch * 0.27)

      g.fillStyle = bg
      g.fillRect(0, 0, cw, ch - band)
      const areaW = cw * 0.72, areaH = (ch - band) * 0.5
      const k = Math.min(areaW / box.w, areaH / box.h)
      const dw = box.w * k, dh = box.h * k
      g.imageSmoothingQuality = 'high'
      // pre-compensate for the AgX tone mapping, which flattens and whitens
      // bright colours: draw the logo richer so it reads true on screen
      g.filter = 'saturate(1.15)'
      g.drawImage(img, box.x, box.y, box.w, box.h, (cw - dw) / 2, (ch - band - dh) / 2, dw, dh)
      g.filter = 'none'

      g.fillStyle = '#0b0b0b'
      g.fillRect(0, ch - band, cw, band)
      g.fillStyle = '#f2f2f2'
      g.textBaseline = 'alphabetic'
      g.font = '600 112px "Barlow Condensed", "Arial Narrow", sans-serif'
      g.fillText(stop.company.toUpperCase(), 64, ch - band + 160, cw - 128)
      g.font = '500 44px Inter, sans-serif'
      g.fillStyle = 'rgba(242,242,242,.72)'
      g.fillText(stop.role, 68, ch - band + 240, cw - 136)

      const t = new CanvasTexture(c)
      t.colorSpace = SRGBColorSpace
      t.anisotropy = gl.capabilities.getMaxAnisotropy()
      setTex(t)
    })
    return () => { alive = false }
  }, [stop, gl])
  return tex
}

// The logo's background colour (top-left pixel) and the box of its content.
function analyse(img) {
  const c = document.createElement('canvas')
  c.width = img.naturalWidth; c.height = img.naturalHeight
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, 0, 0)
  const { data, width, height } = g.getImageData(0, 0, c.width, c.height)
  const [r0, g0, b0] = data
  let x0 = width, y0 = height, x1 = 0, y1 = 0
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const p = (y * width + x) * 4
    if (Math.abs(data[p] - r0) + Math.abs(data[p + 1] - g0) + Math.abs(data[p + 2] - b0) > 60) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
    }
  }
  if (x1 <= x0 || y1 <= y0) { x0 = 0; y0 = 0; x1 = width - 1; y1 = height - 1 }
  return { bg: `rgb(${r0},${g0},${b0})`, box: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } }
}
