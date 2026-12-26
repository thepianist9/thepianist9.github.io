import { useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, CanvasTexture } from 'three'
import { useFrame } from '@react-three/fiber'
import { SKILLS_SHOT } from './shots'
import { REDUCED, shot } from './scroll'
import { near } from './path'
import { SMALL } from './stage'
import { LOW } from './quality'

/* Background texture: a sparse field of monospace characters hanging in the
   dark around the camera, drifting slowly upward and scrambling from one
   glyph to the next, like a terminal thinking. One draw call: every point
   picks its glyph from an 8 × 8 atlas in the shader. */
const GLYPHS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz*+'
const COUNT = SMALL || LOW ? 450 : 900
const BOX = { x: 16, yMin: 0.4, yMax: 9.5, zFrom: 2, zTo: -28 }   // relative to the camera

export function GlyphField() {
  const mat = useRef()
  const atlas = useMemo(makeAtlas, [])
  const geo = useMemo(() => {
    const pos = new Float32Array(COUNT * 3)
    const rand = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      pos.set([
        (Math.random() * 2 - 1) * BOX.x,
        BOX.yMin + Math.random() * (BOX.yMax - BOX.yMin),
        BOX.zFrom + Math.random() * (BOX.zTo - BOX.zFrom),
      ], i * 3)
      rand[i] = Math.random()
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aRand', new BufferAttribute(rand, 1))
    return g
  }, [])

  useFrame((state) => {
    const m = mat.current
    if (!m) return
    m.uniforms.uTime.value = REDUCED ? 0 : state.clock.elapsedTime
    m.uniforms.uPx.value = 210 * state.viewport.dpr
    m.uniforms.uCam.value = state.camera.position.z
    // the field thins out around the skills shot, so the words read clearly
    m.uniforms.uCalm.value = near(shot.t, SKILLS_SHOT)
  })

  return (
    <points geometry={geo} frustumCulled={false} layers={1}>
      <shaderMaterial ref={mat} transparent depthWrite={false}
        uniforms={{ uTime: { value: 0 }, uPx: { value: 30 }, uCam: { value: 0 }, uCalm: { value: 0 }, uAtlas: { value: atlas },
          uSpan: { value: [BOX.yMin, BOX.yMax - BOX.yMin] } }}
        vertexShader={VERT} fragmentShader={FRAG} />
    </points>
  )
}

const VERT = /* glsl */ `
  attribute float aRand;
  uniform float uTime, uPx, uCam, uCalm;
  uniform vec2 uSpan;
  varying float vGlyph, vA, vHot;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    vec3 p = position;
    // slow upward drift, wrapping inside the box
    p.y = uSpan.x + mod(p.y - uSpan.x + uTime * (0.05 + aRand * 0.12), uSpan.y);
    // the field travels with the camera: depth wraps within the 30 units ahead
    p.z = uCam + 2.0 - mod(uCam + 2.0 - p.z, 30.0);
    // each glyph changes on its own clock; most are calm, a few scramble fast
    float rate = 0.4 + pow(aRand, 3.0) * 9.0;
    float tick = floor(uTime * rate + aRand * 50.0);
    vGlyph = floor(hash(tick * 1.37 + aRand * 91.7) * 64.0);
    // a soft flicker, plus distance fade in place of fog
    float flick = 0.45 + 0.55 * step(0.3, hash(tick * 2.11 + aRand * 13.1));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float d = -mv.z;
    vA = flick * smoothstep(28.0, 14.0, d) * smoothstep(3.0, 7.0, d) * 0.3;
    vA *= 1.0 - 0.9 * uCalm;
    vHot = step(0.965, aRand) * (1.0 - uCalm);
    // twinkle: every glyph now and then flares briefly, each on its own beat
    float tw = pow(max(0.0, sin(uTime * (0.5 + fract(aRand * 37.0) * 1.3) + aRand * 211.0)), 40.0);
    vA *= 1.0 + tw * 2.2;
    vHot = max(vHot, tw);
    gl_PointSize = uPx / d;
    gl_Position = projectionMatrix * mv;
  }
`
const FRAG = /* glsl */ `
  uniform sampler2D uAtlas;
  varying float vGlyph, vA, vHot;
  void main() {
    vec2 cell = vec2(mod(vGlyph, 8.0), floor(vGlyph / 8.0));
    vec2 uv = vec2((cell.x + gl_PointCoord.x) / 8.0, 1.0 - (cell.y + gl_PointCoord.y) / 8.0);
    float a = texture2D(uAtlas, uv).a * vA;
    if (a < 0.01) discard;
    vec3 col = mix(vec3(0.95), vec3(1.0) * 1.3, vHot);
    gl_FragColor = vec4(col, a * (1.0 + vHot * 1.5));
    #include <colorspace_fragment>
  }
`

export function makeAtlas() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.font = '500 40px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let i = 0; i < 64; i++) g.fillText(GLYPHS[i], (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 34)
  const t = new CanvasTexture(c)
  t.anisotropy = 4
  return t
}
