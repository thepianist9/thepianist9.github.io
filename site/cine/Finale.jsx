import { useMemo, useRef } from 'react'
import { CircleGeometry, PlaneGeometry, RepeatWrapping, TextureLoader, Vector2, Vector3, Vector4 } from 'three'
import { useFrame, useLoader } from '@react-three/fiber'
import { Water } from 'three/examples/jsm/objects/Water.js'
import { LAYOUT, SHOT_COUNT } from './path'
import { EXP_FIRST, EXP_OVERVIEW, CASE_FIRST, SKILLS_SHOT } from './shots'
import { shot, REDUCED } from './scroll'
import { world } from './state'
import { SMALL } from './stage'
import { START, LOW, quality } from './quality'

const RES = SMALL ? 256 : START.water

const smooth = x => x * x * (3 - 2 * x)

/* Water, from the three.js ocean shader: ripples from a scrolling normal
   map, a real mirror of whatever hangs above it, and a faint cold specular
   from a high, unseen moon. Used two ways: open water under the contact
   details, and small puddles under each subject, so the thing a section is
   about is the thing you see reflected. Only one surface renders at a time. */
function makeWater(normals, geometry, { res = 512, edge = null, reflect = 0.3, ripple = 3.4, bright = false } = {}) {
  const w = new Water(geometry, {
    textureWidth: res, textureHeight: res,
    waterNormals: normals,
    sunDirection: new Vector3(0.1, 0.6, -1).normalize(),
    sunColor: 0x404040,
    waterColor: 0x000000,
    distortionScale: ripple,
    fog: true,
  })
  const m = w.material
  // the stock shader lifts every reflection by a flat 10% grey, which turns
  // black water grey at grazing angles; keep it near black on this stage
  m.fragmentShader = m.fragmentShader.replace('vec3( 0.1 ) + reflectionSample', 'vec3( 0.008 ) + reflectionSample')
    // how mirror-like the surface is when looked at from above (stock 0.3)
    .replace('float rf0 = 0.3;', `float rf0 = ${reflect.toFixed(2)};`)
  if (edge) {
    // a puddle: fade out towards a ragged rim instead of a hard circle
    m.uniforms.uCenter = { value: new Vector2(edge.x, edge.z) }
    m.uniforms.uRadius = { value: edge.r }
    m.uniforms.uBright = { value: 1 }
    m.fragmentShader = m.fragmentShader
      .replace('varying vec4 worldPosition;', 'varying vec4 worldPosition;\nuniform vec2 uCenter;\nuniform float uRadius;\nuniform float uBright;')
      .replace('gl_FragColor = vec4( outgoingLight, alpha );', `
        float d = length( worldPosition.xz - uCenter ) / uRadius;
        float rim = d + 0.12 * sin( atan( worldPosition.z - uCenter.y, worldPosition.x - uCenter.x ) * 5.0 + uRadius ) + 0.05 * noise.x;
        float a = 1.0 - smoothstep( 0.62, 0.98, rim );
        gl_FragColor = vec4( outgoingLight * uBright, alpha * a );`)
    m.transparent = true
    m.depthWrite = false
  } else if (bright) {
    // open water whose overall light can be dimmed, for the opening shot
    // and only a soft oval around bright.x/z keeps its light; the rest of the
    // surface falls to near black
    m.uniforms.uBright = { value: 1 }
    m.uniforms.uSpot = { value: new Vector4(bright.x, bright.z, bright.rx, bright.rz) }
    // a black point: the faint grey the surface picks up everywhere is cut to
    // black, so only real reflections (bright things above it) show, and the
    // shape of the lit area itself never does
    m.uniforms.uFloor = { value: bright.floor ?? 0 }
    m.fragmentShader = m.fragmentShader
      .replace('varying vec4 worldPosition;', 'varying vec4 worldPosition;\nuniform float uBright;\nuniform vec4 uSpot;\nuniform float uFloor;')
      .replace('gl_FragColor = vec4( outgoingLight, alpha );', `
        float sd = length( ( worldPosition.xz - uSpot.xy ) / uSpot.zw );
        float spot = 1.0 - smoothstep( 0.2, 0.85, sd + 0.04 * noise.x );
        vec3 lit = outgoingLight * uBright;
        gl_FragColor = vec4( max( lit - uFloor, 0.0 ) / ( 1.0 - uFloor ) * spot, alpha );`)
  }
  // the mirror redraws the whole scene: slower devices do it every other frame
  const mirror = w.onBeforeRender
  let n = 0
  w.onBeforeRender = (...args) => { if (n++ % quality().waterEvery === 0) mirror(...args) }
  m.uniforms.size.value = 1.6
  m.needsUpdate = true
  w.rotation.x = -Math.PI / 2
  return w
}

function useNormals() {
  const t = useLoader(TextureLoader, 'textures/waternormals.jpg')
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

// Open water across the whole bottom of the contact shot.
export function Ocean() {
  const normals = useNormals()
  const water = useMemo(() => {
    const w = makeWater(normals, new PlaneGeometry(320, 320), { res: RES })
    w.position.set(0, 0.03, -260)
    // nothing hangs above this water to reflect, so a low, bright moon ahead
    // of the camera lights the waves; without it the surface is pure black
    w.material.uniforms.sunColor.value.setScalar(LOW ? 1.5 : 2.6)
    w.material.uniforms.sunDirection.value.set(0.1, 0.18, -1).normalize()
    return w
  }, [normals])
  const g = useRef()
  useFrame((_, dt) => {
    if (g.current) g.current.visible = Math.round(shot.t) === SHOT_COUNT - 1
    if (g.current?.visible && !REDUCED) water.material.uniforms.time.value += dt * 0.35
  })
  return <group ref={g}><primitive object={water} /></group>
}

// Where the puddles lie, and which shot each belongs to.
function puddleSpots() {
  // (the name and the skills cluster stand on open water instead, below)
  const out = []
  LAYOUT.frames.forEach((f, i) => {                                   // in front of each tile
    const p = f.pos.clone().addScaledVector(f.normal, 1.1)
    out.push({ shot: EXP_FIRST + i, x: p.x, z: p.z, r: 1.9 })
  })
  out.push({ shot: EXP_OVERVIEW, x: LAYOUT.overview.x, z: LAYOUT.overview.z + 1.5, r: 6.5, reflect: 0.35, ripple: 0.3 })   // one wide pool under the overview
  LAYOUT.screens.forEach((s, i) => out.push({ shot: CASE_FIRST + i, x: s.x, z: s.z + 0.8, r: 2.8 })) // under each screen
  return out
}

export function Puddles() {
  const normals = useNormals()
  const puddles = useMemo(() => puddleSpots().map(p => {
    const w = makeWater(normals, new CircleGeometry(p.r, 64), { res: RES, edge: p, reflect: p.reflect, ripple: p.ripple })
    w.position.set(p.x, 0.04, p.z)
    // drawn before everything else, so subjects always stand on the water, never under it
    w.renderOrder = -1
    return { ...p, w }
  }), [normals])

  useFrame((_, dt) => {
    for (const p of puddles) {
      // one water surface at a time: only the puddle of the shot in view renders
      p.w.visible = Math.round(shot.t) === p.shot
      if (p.w.visible && !REDUCED) p.w.material.uniforms.time.value += dt * 0.3
    }
  })

  return <>{puddles.map((p, i) => <primitive key={i} object={p.w} />)}</>
}

/* Open water across the whole floor, black except for a soft oval of light
   around the subject, so only the water near it shows. */
function useOpenWater({ spot, reflect, ripple, y = 0.03 }) {
  const normals = useNormals()
  return useMemo(() => {
    const w = makeWater(normals, new PlaneGeometry(240, 240), { res: RES, reflect, ripple, bright: spot })
    w.position.set(0, y, -80)
    // drawn before everything else, so subjects always stand on the water
    w.renderOrder = -1
    return w
  }, [normals])
}

/* Under the name, a little below it, so the letters hover over their
   reflection. It is there from the first frame but near black; the
   letters light it as they form (PointCloud assembles over 4 s), so DAVID's
   reflection fades in with the name, and fades out again as the points
   scatter on scroll. */
export function HeroWater() {
  const water = useOpenWater({ spot: { x: 0, z: 3.4, rx: 5.2, rz: 4.4 }, reflect: 0.35, ripple: 0.8, y: -0.32 })
  useFrame((_, dt) => {
    water.visible = Math.round(shot.t) === 0
    if (!water.visible) return
    if (!REDUCED) water.material.uniforms.time.value += dt * 0.3
    const since = world.started ? (performance.now() - world.started) / 1000 : 0
    // black while the points swirl in, so the water never mirrors them as a
    // smeared haze; the light only rises once the letters have nearly landed
    // and settles with a small swell as the name completes
    const landing = REDUCED ? 1 : smooth(Math.min(1, Math.max(0, (since - 3.6) / 1.6)))
    const swell = REDUCED ? 0 : Math.exp(-Math.pow((since - 4.9) / 0.6, 2)) * 0.1
    const lit = (landing + swell) * (1 - smooth(Math.min(1, Math.max(0, (shot.t - 0.02) / 0.3))))
    water.material.uniforms.uBright.value = 0.5 * Math.min(1, lit)
    // the reflection arrives still and sharp, and the ripple only stirs it
    // once the name has settled
    const stir = REDUCED ? 1 : smooth(Math.min(1, Math.max(0, (since - 5.2) / 3)))
    water.material.uniforms.distortionScale.value = 0.15 + 0.65 * stir
  })
  return <primitive object={water} />
}

/* Under the skills cluster: still and mirror-like so the words stay legible,
   lit only where the sphere's reflection falls. */
export function SkillsWater() {
  const k = LAYOUT.skills
  const water = useOpenWater({ spot: { x: k.x, z: k.z + 4, rx: 8.5, rz: 7.5, floor: 0.12 }, reflect: 0.8, ripple: 0.12 })
  useFrame((_, dt) => {
    water.visible = Math.round(shot.t) === SKILLS_SHOT
    if (water.visible && !REDUCED) water.material.uniforms.time.value += dt * 0.3
  })
  return <primitive object={water} />
}
