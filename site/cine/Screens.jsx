import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, SRGBColorSpace, Vector3 } from 'three'
import { useFrame } from '@react-three/fiber'
import { Image, useVideoTexture } from '@react-three/drei'
import { easing } from 'maath'
import { caseStudies } from '../content'
import { LAYOUT, near, CASE_FIRST } from './path'
import { shot } from './scroll'
import { C, Glow, NeonEdge, setNeon } from './stage'

/* Beat 5, "Case studies": three screens stacked in a column over the water, each
   showing its headset capture. A capture shows its poster and a play mark, and
   plays only while hovered (or after a tap/click, which toggles it). Without a
   capture, the screen shows a still or a titled placeholder card. The current
   one leans in and lights up. */
const CAMERA_STOP = new Vector3(0.2, 2.15, -66.5)
const W = 3.6, H = 2.1

export function Screens() {
  return caseStudies.map((c, i) => <Screen key={c.id} i={i} study={c} />)
}

function Screen({ i, study }) {
  const group = useRef()
  const halo = useRef()
  const edge = useRef()
  const pos = LAYOUT.screens[i]
  const face = useMemo(() => Math.atan2(CAMERA_STOP.x - pos.x, CAMERA_STOP.z - pos.z), [pos])

  useFrame((_, dt) => {
    const on = near(shot.t, CASE_FIRST + i)
    const g = group.current
    if (!g) return
    g.visible = shot.t > CASE_FIRST - 2.5
    easing.damp3(g.scale, [1 + on * 0.12, 1 + on * 0.12, 1], 0.3, dt)
    easing.damp(g.position, 'y', pos.y + on * 0.15, 0.3, dt)
    if (halo.current) halo.current.material.opacity = on * 0.12
    setNeon(edge.current, on)
  })

  return (
    <group ref={group} position={pos} rotation-y={face}>
      <Glow ref={halo} color={C.sand} scale={6} opacity={0} position={[0, 0, -0.6]} />
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[W + 0.14, H + 0.14, 0.08]} />
        <meshPhysicalMaterial color="#0b0b0b" metalness={1} roughness={0.3} clearcoat={1} />
      </mesh>
      <NeonEdge w={W + 0.14} h={H + 0.14} z={0.0} edgeRef={edge} />
      <Suspense fallback={<Placeholder study={study} />}>
        {study.video ? <VideoFace url={study.video} poster={study.image} />
          : study.platforms ? <PlatformGrid platforms={study.platforms} />
          : study.image ? <Image url={study.image} scale={[W, H]} toneMapped={false} />
          : <Placeholder study={study} />}
      </Suspense>
    </group>
  )
}

function VideoFace({ url, poster }) {
  const tex = useVideoTexture(url, { muted: true, loop: true, start: false, crossOrigin: 'anonymous', playsInline: true, preload: 'auto' })
  const [hover, setHover] = useState(false)
  const [pinned, setPinned] = useState(false) // toggled by tap/click
  const playing = hover || pinned
  const started = useRef(false)
  if (playing) started.current = true

  useEffect(() => {
    const v = tex.image
    if (playing) v.play().catch(() => {})
    else v.pause()
  }, [playing, tex])

  useEffect(() => {
    if (!hover) return
    document.body.style.cursor = 'pointer'
    return () => { document.body.style.cursor = '' }
  }, [hover])

  return (
    <group>
      <mesh
        onPointerOver={e => { e.stopPropagation(); if (e.pointerType === 'mouse') setHover(true) }}
        onPointerOut={() => setHover(false)}
        onClick={e => { e.stopPropagation(); setPinned(p => !p) }}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* the poster covers the video until it has played once */}
      {poster && !started.current && <Image url={poster} scale={[W, H]} position={[0, 0, 0.002]} toneMapped={false} raycast={() => null} />}
      {!playing && <PlayMark />}
    </group>
  )
}

// One labelled tile per platform, 2 × 2, drawn into a single texture.
function PlatformGrid({ platforms }) {
  const [tex, setTex] = useState(null)
  useEffect(() => {
    let live = true
    const load = src => new Promise((ok, no) => { const im = new window.Image(); im.onload = () => ok(im); im.onerror = no; im.src = src })
    Promise.all(platforms.map(p => load(p.image))).then(imgs => {
      if (!live) return
      const cw = 2048, ch = Math.round(cw * H / W), gap = 12
      const c = document.createElement('canvas'); c.width = cw; c.height = ch
      const g = c.getContext('2d')
      g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, cw, ch)
      const tw = (cw - gap) / 2, th = (ch - gap) / 2
      imgs.forEach((im, i) => {
        const x = (i % 2) * (tw + gap), y = Math.floor(i / 2) * (th + gap)
        // cover-crop each figure into its tile
        const s = Math.max(tw / im.width, th / im.height), sw = tw / s, sh = th / s
        g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, tw, th)
        // big, solid label in the tile's lower-left corner, readable from a distance
        const label = platforms[i].name.toUpperCase()
        g.font = '700 84px "Barlow Condensed", Inter, sans-serif'
        const padX = 28, bh = 104, bx = x + 24, by = y + th - bh - 24
        const lw = g.measureText(label).width + padX * 2
        g.fillStyle = 'rgba(0,0,0,.88)'; g.fillRect(bx, by, lw, bh)
        g.fillStyle = '#f2f2f2'; g.fillRect(bx, by, 8, bh)
        g.textBaseline = 'middle'; g.fillText(label, bx + padX + 4, by + bh / 2 + 4)
      })
      const t = new CanvasTexture(c)
      t.colorSpace = SRGBColorSpace
      setTex(t)
    }).catch(() => {})
    return () => { live = false }
  }, [platforms])
  if (!tex) return null
  return (
    <mesh>
      <planeGeometry args={[W, H]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  )
}

// A round play button in the middle of a paused screen.
function PlayMark() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.fill()
    g.strokeStyle = 'rgba(242,242,242,.9)'; g.lineWidth = 6; g.stroke()
    g.fillStyle = '#f2f2f2'; g.beginPath(); g.moveTo(104, 82); g.lineTo(104, 174); g.lineTo(180, 128); g.closePath(); g.fill()
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    return t
  }, [])
  return (
    <mesh position={[0, 0, 0.004]} raycast={() => null}>
      <planeGeometry args={[0.5, 0.5]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

// A plain titled plate, standing in for a capture that isn't in yet.
function Placeholder({ study }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 1024; c.height = 600
    const g = c.getContext('2d')
    g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, 1024, 600)
    g.fillStyle = 'rgba(242,242,242,.55)'; g.font = '400 24px Inter, sans-serif'
    g.fillText(study.platform, 72, 470)
    g.fillStyle = '#f2f2f2'; g.font = '500 54px Inter, sans-serif'
    g.fillText(study.title, 72, 530)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    return t
  }, [study])
  return (
    <mesh>
      <planeGeometry args={[W, H]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  )
}
