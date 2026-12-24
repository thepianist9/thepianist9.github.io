import { Suspense, useEffect, useRef, useState } from 'react'
import { Vector3 } from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, PerspectiveCamera, Sparkles } from '@react-three/drei'
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode, BlendFunction, KernelSize } from 'postprocessing'
import { along, setAspect, INTRO_FROM, SHOT_COUNT } from './path'
import { shot, REDUCED } from './scroll'
import { world } from './state'
import { bufferType } from './gpu'
import { C, Studio, SMALL } from './stage'
import { PointCloud } from './PointCloud'
import { WordSphere } from './WordSphere'
import { Gallery } from './Gallery'
import { Screens } from './Screens'
import { GlyphField } from './GlyphField'
import { Ocean, Puddles, HeroWater, SkillsWater } from './Finale'

/* One world, one camera, one continuous shot, on a pitch-black stage,
   lit only by a soft studio environment that the metal and water reflect. */
export const STAGE = '#000000'
const TOUCH = matchMedia('(pointer: coarse)').matches

export function World() {
  const [dpr, setDpr] = useState(1.5)
  // nothing to draw while a case study covers the page: rest the GPU
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const on = e => setPaused(e.detail)
    addEventListener('world-pause', on)
    return () => removeEventListener('world-pause', on)
  }, [])
  const top = TOUCH ? 1.5 : 2   // phones have dense screens and small GPUs
  return (
    <Canvas className="world" dpr={dpr} flat frameloop={paused ? 'demand' : 'always'}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: import.meta.env.DEV }}
      eventSource={document.getElementById('root')} eventPrefix="client">
      {!paused && <PerformanceMonitor onIncline={() => setDpr(Math.min(top, devicePixelRatio))} onDecline={() => setDpr(1)} />}
      <color attach="background" args={[STAGE]} />
      <fog attach="fog" args={[STAGE, 8, 30]} />
      <Rig />
      <Studio warm={0.35} cool={0.35} />

      <GlyphField />
      <Suspense fallback={null}><PointCloud /></Suspense>
      <WordSphere />
      <Gallery />
      <Suspense fallback={null}><Screens /></Suspense>

      <Sparkles count={REDUCED ? 0 : SMALL ? 70 : 140} scale={[30, 7, 180]} position={[0, 2.6, -70]} size={1.1} speed={0.12} opacity={0.2} color={C.sand} />
      <Suspense fallback={null}><Ocean /><Puddles /><HeroWater /><SkillsWater /></Suspense>

      <Post />
    </Canvas>
  )
}

// Bloom, vignette, grain, neutral tone mapping. Float buffers where the GPU allows, so
// emissive materials glow in their own colour.
function Post() {
  const gl = useThree(s => s.gl)
  const [type] = useState(() => bufferType(gl))
  return (
      <EffectComposer multisampling={0} disableNormalPass frameBufferType={type}>
        {/* threshold above the text colour: only the scan line and the sun bloom, never type */}
        <Bloom intensity={0.65} luminanceThreshold={0.97} luminanceSmoothing={0.02} kernelSize={KernelSize.LARGE} />
        <Vignette offset={0.3} darkness={0.7} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.2} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      </EffectComposer>
  )
}

// The camera: intro dolly on first load, then the scroll-driven path, with
// a little lean towards the pointer.
const P = new Vector3(), T = new Vector3(), look = new Vector3()
function Rig() {
  const cam = useRef()
  const frames = useRef(0)
  const lookRef = useRef(new Vector3(0, 1.8, 0))
  useFrame((state, dt) => {
    const c = cam.current
    if (!c) return
    // the floating glyphs live on layer 1: the eye sees them, the water's
    // mirror camera (layer 0 only) does not, so they never smear in reflections
    c.layers.enable(1)
    if (++frames.current === 3 && !world.ready) { world.ready = true; dispatchEvent(new Event('world-ready')) }
    if (import.meta.env.DEV) { window.__cam = c; window.__r3f = state }
    setAspect(state.size.width / state.size.height)
    along(Math.min(shot.t, SHOT_COUNT - 1), P, T)
    if (!world.started) { P.copy(INTRO_FROM); T.set(0, 2, 0) }
    // Portrait screens: step back along the view so the subject fits the width.
    if (state.size.width < state.size.height) P.sub(T).multiplyScalar(1.62).add(T)
    // a finger has no resting place, so only a mouse leans the camera
    if (!TOUCH) { P.x += state.pointer.x * 0.35; P.y += state.pointer.y * 0.18 }
    const k = REDUCED ? 0.0001 : world.started && performance.now() - world.started < 4000 ? 0.9 : 0.28
    c.position.x += (P.x - c.position.x) * Math.min(1, dt / k)
    c.position.y += (P.y - c.position.y) * Math.min(1, dt / k)
    c.position.z += (P.z - c.position.z) * Math.min(1, dt / k)
    lookRef.current.lerp(T, Math.min(1, dt / k))
    c.lookAt(look.copy(lookRef.current))
  })
  return <PerspectiveCamera ref={cam} makeDefault fov={42} near={0.1} far={400} position={INTRO_FROM} />
}
