import { useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Mesh, Vector3 } from 'three'
import { useFrame } from '@react-three/fiber'
import { useDisplayFont } from './font3d'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js'
import { LAYOUT, near } from './path'
import { SKILLS_SHOT } from './shots'
import { REDUCED, shot } from './scroll'
import { world } from './state'
import { makeAtlas } from './GlyphField'
import { LOW } from './quality'

/* The opening shot: the name, captured as a point cloud. Points drift in
   from a loose shell and settle onto the letters as a scan line passes,
   the way a depth sensor fills in a surface. Pass `scanPoints` to show a
   real scan instead. The loose points are part of the background dust:
   the name gathers out of it, scrolling on releases it back, and scrolling
   home gathers it again. */

const COUNT = LOW || matchMedia('(max-width: 760px)').matches ? 16000 : 30000

export function PointCloud({ scanPoints, text = 'DAVID' }) {
  const font = useDisplayFont()
  const mat = useRef()
  const points = useRef()
  // made once: an inline object would be swapped in on every re-render,
  // resetting the formation mid-scroll
  const uniforms = useMemo(() => ({ uT: { value: 0 }, uTime: { value: 0 }, uScan: { value: -1 }, uPx: { value: 18 },
    uDisperse: { value: 0 }, uDpr: { value: 1 }, uCalm: { value: 0 }, uAtlas: { value: makeAtlas() } }), [])
  const geo = useMemo(() => buildGeometry(scanPoints || sampleText(font, text, COUNT)), [scanPoints, font, text])

  useFrame((state, dt) => {
    const m = mat.current
    if (!m) return
    // behind the camera from the first section on: nothing to draw or update
    points.current.visible = shot.t < 1
    if (!points.current.visible) { m.uniforms.uDisperse.value = 1; return }
    const since = world.started ? (performance.now() - world.started) / 1000 : 0
    m.uniforms.uTime.value = state.clock.elapsedTime
    m.uniforms.uT.value = REDUCED ? 1 : Math.min(1, since / 4)
    // one pass of the scan line while the points settle, then it rests above
    m.uniforms.uScan.value = REDUCED ? -10 : -0.4 + Math.min(1, since / 4) * 2.6
    m.uniforms.uPx.value = 18 * state.viewport.dpr
    m.uniforms.uDpr.value = state.viewport.dpr
    m.uniforms.uCalm.value = near(shot.t, SKILLS_SHOT)
    // the dust follows the scroll itself, so it moves exactly as fast as
    // you do; scroll.js finishes the trip once you let go
    const target = Math.min(1, Math.max(0, (shot.t - 0.02) / 0.3))   // gone before the camera nears the letters
    const d = m.uniforms.uDisperse
    d.value += (target * target * (3 - 2 * target) - d.value) * Math.min(1, dt * 6)
  })

  return (
    <points ref={points} geometry={geo} position={LAYOUT.building} frustumCulled={false} renderOrder={1}>
      <shaderMaterial ref={mat} transparent depthWrite={false}
        uniforms={uniforms}
        vertexShader={VERT} fragmentShader={FRAG} />
    </points>
  )
}

/* Loose, a point is one of the background's terminal glyphs: same atlas,
   same scramble, same distance fade, so the name is visibly made of the
   field around it. Only one in twenty-five shows while loose, at the field's own
   density; the rest are invisible until they arrive. As a point gathers
   in, its glyph shrinks and settles into a round dot of the scan. */
const VERT = /* glsl */ `
  attribute vec3 aStart;
  attribute float aRand;
  uniform float uT, uTime, uScan, uPx, uDisperse, uDpr, uCalm;
  varying vec3 vColor;
  varying float vA, vGlyph, vK;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    // one formation value for both directions: the intro gathers the field
    // into the name, scrolling away releases it back into the field
    float form = uT * (1.0 - uDisperse);
    float k = smoothstep(aRand * 0.5, aRand * 0.5 + 0.5, form);
    vec3 loose = aStart + vec3(
      sin(uTime * 0.13 + aRand * 31.0) * 0.5,
      sin(uTime * 0.09 + aRand * 17.0) * 0.35,
      cos(uTime * 0.11 + aRand * 23.0) * 0.5);
    vec3 p = mix(loose, position, k);
    p += 0.006 * sin(uTime * 1.1 + aRand * 40.0);

    // glyph scramble, as in GlyphField; it calms as the point settles
    float rate = (0.4 + pow(aRand, 3.0) * 9.0) * (1.0 - k);
    float tick = floor(uTime * rate + aRand * 50.0);
    vGlyph = floor(hash(tick * 1.37 + aRand * 91.7) * 64.0);
    float flick = 0.45 + 0.55 * step(0.3, hash(tick * 2.11 + aRand * 13.1));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float d = -mv.z;
    float shown = step(fract(aRand * 7919.0), 0.04);
    float looseA = shown * flick * smoothstep(28.0, 14.0, d) * smoothstep(3.0, 7.0, d) * 0.3 * (1.0 - 0.92 * uCalm);
    vA = mix(looseA, 0.85, smoothstep(0.0, 0.6, k));
    vK = smoothstep(0.35, 0.85, k);
    // nothing comes right up to the lens: points fade out close to the camera
    vA *= smoothstep(1.2, 4.0, d);

    float scan = 1.0 - smoothstep(0.0, 0.06, abs(p.y - uScan));
    // twinkle: brief flares on each point's own beat; loose glyphs flare
    // like the field, and a sparse few dots glint on the formed name
    float tw = pow(max(0.0, sin(uTime * (0.5 + fract(aRand * 37.0) * 1.3) + aRand * 211.0)), 40.0);
    tw *= mix(1.0, step(0.92, fract(aRand * 113.0)), vK);
    vA = min(1.0, vA * (1.0 + tw * 2.2));
    vColor = mix(vec3(0.95), vec3(1.0) * 1.8, max(scan, tw));
    // the field's glyph size while loose, the scan's dot size once formed
    // (hidden points stay dot-sized, so 27k invisible glyphs cost no fill)
    gl_PointSize = min(mix(mix(uPx, 210.0 * uDpr, shown), uPx, vK) / d, 48.0 * uDpr);
    vK = max(vK, 1.0 - shown);
    gl_Position = projectionMatrix * mv;
  }
`
const FRAG = /* glsl */ `
  uniform sampler2D uAtlas;
  varying vec3 vColor;
  varying float vA, vGlyph, vK;
  void main() {
    vec2 cell = vec2(mod(vGlyph, 8.0), floor(vGlyph / 8.0));
    vec2 uv = vec2((cell.x + gl_PointCoord.x) / 8.0, 1.0 - (cell.y + gl_PointCoord.y) / 8.0);
    float glyph = texture2D(uAtlas, uv).a;
    float dot = smoothstep(0.5, 0.2, length(gl_PointCoord - 0.5));
    float a = mix(glyph, dot, vK) * vA;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
    #include <colorspace_fragment>
  }
`

// Points spread over the surface of the extruded letters.
export function sampleText(font, text, n, { size = 1.5, depth = 0.35 } = {}) {
  const g = new TextGeometry(text, { font, size, depth, curveSegments: 8, bevelEnabled: false })
  g.computeBoundingBox()
  const bb = g.boundingBox
  g.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -(bb.max.z + bb.min.z) / 2)
  const sampler = new MeshSurfaceSampler(new Mesh(g)).build()
  const out = new Float32Array(n * 3)
  const v = new Vector3()
  for (let i = 0; i < n; i++) {
    sampler.sample(v)
    out.set([v.x, v.y, v.z], i * 3)
  }
  g.dispose()
  return out
}

function buildGeometry(target) {
  const n = target.length / 3
  const start = new Float32Array(n * 3)
  const rand = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    // loose dust filling the space the camera looks through, hero to skills
    start.set([(Math.random() * 2 - 1) * 14, 0.2 + Math.random() * 8, -14 + Math.random() * 21], i * 3)
    rand[i] = Math.random()
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(target, 3))
  g.setAttribute('aStart', new BufferAttribute(start, 3))
  g.setAttribute('aRand', new BufferAttribute(rand, 1))
  return g
}
