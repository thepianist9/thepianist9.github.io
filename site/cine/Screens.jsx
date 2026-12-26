import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, SRGBColorSpace, Vector3, VideoTexture } from 'three'
import { useFrame } from '@react-three/fiber'
import { Image } from '@react-three/drei'
import { easing } from 'maath'
import { caseStudies } from '../content'
import { LAYOUT, near } from './path'
import { CASE_FIRST, SKILLS_SHOT } from './shots'
import { shot, useActiveShot } from './scroll'
import { C, Glow, NeonEdge, setNeon } from './stage'

/* Case studies: screens stacked in a column over the water, each
   showing its headset capture. A capture shows its poster and a play mark, and
   plays only while hovered (or after a tap/click, which toggles it). Without a
   capture, the screen shows a still or a titled placeholder card. The current
   one leans in and lights up. */
const CAMERA_STOP = new Vector3(0.2, 2.15, -66.5)
const W = 3.6, H = 2.1
const TOUCH = matchMedia('(pointer: coarse)').matches // on phones a video loads when tapped, not up front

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
    g.visible = shot.t > CASE_FIRST - 0.6 && shot.t < SKILLS_SHOT + 0.5
    if (!g.visible) return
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
        {study.video ? <group>
              <VideoFace i={i} url={study.video} poster={study.image} />
              {study.overlay && <TextOverlay {...study.overlay} />}
            </group>
          : study.platforms ? <PlatformGrid platforms={study.platforms} />
          : study.image ? <group>
              <Image url={study.image} scale={[W, H]} toneMapped={false} />
              {study.overlay && <TextOverlay {...study.overlay} />}
            </group>
          : <Placeholder study={study} />}
      </Suspense>
    </group>
  )
}

// The poster is there from the start; the video itself is fetched only once its
// screen is the one in view (on phones: once tapped), so nobody downloads
// captures they never reach.
function VideoFace({ i, url, poster }) {
  const active = useActiveShot() === CASE_FIRST + i
  const [hover, setHover] = useState(false)
  const [pinned, setPinned] = useState(false) // toggled by tap/click
  const playing = hover || pinned
  const wanted = useRef(false)
  if (playing || (active && !TOUCH)) wanted.current = true

  useEffect(() => {
    if (!hover) return
    document.body.style.cursor = 'pointer'
    return () => { document.body.style.cursor = '' }
  }, [hover])

  return (
    <group>
      <Image url={poster} scale={[W, H]} toneMapped={false} raycast={() => null} />
      <mesh visible={false}
        onPointerOver={e => { e.stopPropagation(); if (e.pointerType === 'mouse') setHover(true) }}
        onPointerOut={() => setHover(false)}
        onClick={e => { e.stopPropagation(); setPinned(p => !p) }}>
        <planeGeometry args={[W, H]} />
      </mesh>
      {wanted.current && <Video url={url} playing={playing} />}
      {!playing && <PlayMark />}
    </group>
  )
}

// A muted, looping video as a texture. (drei's useVideoTexture does the same,
// but brings a 1.4 MB streaming library along.)
function useVideo(url) {
  const [tex, setTex] = useState(null)
  useEffect(() => {
    const v = document.createElement('video')
    Object.assign(v, { crossOrigin: 'anonymous', muted: true, loop: true, playsInline: true, preload: 'auto', src: url })
    const t = new VideoTexture(v)
    t.colorSpace = SRGBColorSpace
    setTex(t)
    return () => { v.pause(); v.removeAttribute('src'); v.load(); t.dispose() }
  }, [url])
  return tex
}

function Video({ url, playing }) {
  const tex = useVideo(url)
  const [started, setStarted] = useState(false) // the poster shows until a frame has played
  useEffect(() => {
    if (!tex) return
    const v = tex.image
    const on = () => setStarted(true)
    v.addEventListener('timeupdate', on, { once: true })
    if (playing) v.play().catch(() => {})
    else v.pause()
    return () => v.removeEventListener('timeupdate', on)
  }, [playing, tex])
  if (!tex) return null
  return (
    <mesh visible={started} position={[0, 0, 0.002]} raycast={() => null}>
      <planeGeometry args={[W, H]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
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
        // a thin label on a dark tab in the tile's lower-left corner
        const label = platforms[i].name.toUpperCase()
        g.font = '300 44px Inter, sans-serif'
        g.letterSpacing = '6px'
        const padX = 22, bh = 68, bx = x + 22, by = y + th - bh - 22
        const lw = g.measureText(label).width + padX * 2
        g.fillStyle = 'rgba(0,0,0,.78)'; g.fillRect(bx, by, lw, bh)
        g.fillStyle = '#f2f2f2'; g.fillRect(bx, by, 3, bh)
        g.textBaseline = 'middle'; g.fillText(label, bx + padX + 2, by + bh / 2 + 3)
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

// Thin HUD-style text over a still: kicker, title and one underlined stat in
// a dark band at the top, facts as outlined tabs along the bottom.
const NONE = []
function TextOverlay({ kicker, title, label, facts = NONE, stat }) {
  const tex = useMemo(() => {
    const cw = 2048, ch = Math.round(cw * H / W), m = 72
    const c = document.createElement('canvas'); c.width = cw; c.height = ch
    const g = c.getContext('2d')
    let grad
    if (kicker || title || stat) {
      grad = g.createLinearGradient(0, 0, 0, 360)
      grad.addColorStop(0, 'rgba(0,0,0,.82)'); grad.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = grad; g.fillRect(0, 0, cw, 360)
    }
    // label: the same thin tab as the platform grid, bottom left
    if (label) {
      g.font = '300 44px Inter, sans-serif'; g.letterSpacing = '6px'
      const text = label.toUpperCase(), padX = 22, bh = 68, bx = 22 + 12, by = ch - bh - 34
      const lw = g.measureText(text).width + padX * 2
      g.fillStyle = 'rgba(0,0,0,.78)'; g.fillRect(bx, by, lw, bh)
      g.fillStyle = '#f2f2f2'; g.fillRect(bx, by, 3, bh)
      g.textBaseline = 'middle'; g.fillText(text, bx + padX + 2, by + bh / 2 + 3)
      g.textBaseline = 'alphabetic'
    }
    if (facts.length) {
      grad = g.createLinearGradient(0, ch - 300, 0, ch)
      grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,.85)')
      g.fillStyle = grad; g.fillRect(0, ch - 300, cw, 300)
    }

    g.textBaseline = 'alphabetic'
    g.fillStyle = 'rgba(242,242,242,.7)'; g.font = '300 36px Inter, sans-serif'; g.letterSpacing = '8px'
    if (kicker) g.fillText(kicker.toUpperCase(), m, m + 36)
    g.fillStyle = '#f2f2f2'; g.font = '300 68px Inter, sans-serif'; g.letterSpacing = '0px'
    if (title) g.fillText(title, m, kicker ? m + 130 : m + 66)

    // facts as thin outlined tabs, bottom left
    g.font = '300 34px Inter, sans-serif'; g.letterSpacing = '2px'
    let x = m
    const y = ch - m - 58
    facts.forEach(f => {
      const w = g.measureText(f).width + 44
      g.strokeStyle = 'rgba(242,242,242,.55)'; g.lineWidth = 2; g.strokeRect(x, y, w, 58)
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, w, 58)
      g.fillStyle = '#f2f2f2'; g.fillText(f, x + 22, y + 40)
      x += w + 16
    })
    // the stat, top right corner
    if (stat) {
      g.font = '300 44px Inter, sans-serif'; g.letterSpacing = '2px'
      const w = g.measureText(stat).width
      g.fillStyle = '#f2f2f2'; g.fillText(stat, cw - m - w, m + 40)
      g.fillRect(cw - m - w, m + 60, w, 2)
    }
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    return t
  }, [kicker, title, label, facts, stat])
  return (
    <mesh position={[0, 0, 0.003]} raycast={() => null}>
      <planeGeometry args={[W, H]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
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
