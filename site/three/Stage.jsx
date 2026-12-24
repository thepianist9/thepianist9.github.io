import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerspectiveCamera, Environment, Lightformer, Preload } from '@react-three/drei'
import { Vector3 } from 'three'
import { WASH } from '../lib/theme'
import { setNear, useNear, getDrag, rectToWorld } from './anchors'
import { GlassName } from './GlassName'
import { SkillCloud } from './SkillCloud'
import { DomainObjects } from './DomainObjects'
import { ProjectCards } from './Cards'
import { Sky } from './Sky'

/* One 3D world behind the whole page. The canvas is fixed full-screen under
   the content, so the webild glass panels frost whatever 3D sits behind
   them. Objects are pinned to DOM anchors and follow the layout as it
   scrolls; the sky (clouds or stars) drifts far behind everything. */
export function Canvas3D() {
  return (
    <Canvas
      className="canvas3d"
      eventSource={document.getElementById('root')}
      eventPrefix="client"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
    >
      <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={35} />
      <Look />
      <Pinned id="hero-stage" fit={(w, h) => Math.min(w / 5.2, h / 2.2)}><GlassName /></Pinned>
      <Pinned id="cloud-stage" fit={(w, h) => Math.min(w, h) / 10}><SkillCloud /></Pinned>
      <Pinned id="domain-stage" fit={(w, h) => Math.min(w / 7.8, h / 5.6)}><DomainObjects /></Pinned>
      <Suspense fallback={null}><ProjectCards /></Suspense>
      <Preload all />
    </Canvas>
  )
}

/* The far sky (clouds by day, stars by night) on its own canvas, *under*
   the paper pages, so it drifts round the sheets instead of over them. */
export function SkyCanvas() {
  return (
    <Canvas className="canvas-sky" dpr={[1, 1.25]} gl={{ antialias: false, alpha: true }}>
      <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={35} />
      <Sky />
    </Canvas>
  )
}

/* Places its children over a DOM anchor every frame, scaled to the anchor's
   size, and only mounts them while the anchor is near the viewport. */
const centre = new Vector3()
function Pinned({ id, fit, children }) {
  const group = useRef()
  const near = useNear(id)
  useFrame(({ camera, size }) => {
    const el = document.getElementById(id)
    if (!el || !group.current) return
    const r = el.getBoundingClientRect()
    const k = rectToWorld(r, camera, size, 0, centre)
    group.current.position.copy(centre)
    group.current.scale.setScalar(fit(r.width * k, r.height * k))
  })
  return <group ref={group}><Suspense fallback={null}>{near && children}</Suspense></group>
}

/* A DOM box that a 3D object is pinned to. It is empty apart from the hint;
   dragging it spins the object (on touch the page still scrolls vertically). */
export function Stage({ id, className = '', hint, hintIcon = 'drag' }) {
  const wrap = useRef(null)
  const drag = getDrag(id)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(id, e.isIntersecting), { rootMargin: '30% 0px' })
    io.observe(wrap.current)
    return () => { io.disconnect(); setNear(id, false) }
  }, [id])

  const down = e => { drag.down = true; drag.lx = e.clientX; drag.ly = e.clientY }
  const move = e => {
    if (!drag.down) return
    drag.vx = (e.clientX - drag.lx) * 0.008
    drag.vy = (e.clientY - drag.ly) * 0.006
    drag.lx = e.clientX; drag.ly = e.clientY
  }
  const up = () => { drag.down = false }

  return (
    <div ref={wrap} id={id} className={`stage ${className}`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      {hint && (
        <span className="stage-hint" aria-hidden="true">
          {hintIcon === 'tap'
            ? <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5" /><circle cx="12" cy="12" r="8" /></svg>
            : <svg viewBox="0 0 24 24"><path d="M8 9 4 12l4 3M16 9l4 3-4 3M4 12h16" /></svg>}
          {hint}
        </span>
      )}
    </div>
  )
}

/* The shared look: studio light in the page's four wash colours, so every
   glass and glossy surface reflects the same teal/sand/orange/brandy field
   the CSS paints behind the page. */
function Look() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={6} color="#ffffff" position={[0, 5, 3]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[0, 0, 9]} scale={[8, 4, 1]} />
        <Lightformer form="ring" intensity={5} color={WASH.teal} position={[-5, 2, -4]} scale={5} />
        <Lightformer form="rect" intensity={4} color={WASH.sand} position={[5, 3, -3]} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={4} color={WASH.orange} position={[4, -3, 3]} scale={[4, 4, 1]} />
        <Lightformer form="circle" intensity={4} color={WASH.brandy} position={[-5, -2, 3]} scale={4} />
      </Environment>
    </>
  )
}
