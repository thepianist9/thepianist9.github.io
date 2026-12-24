import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { SRGBColorSpace, Vector2, Vector3 } from 'three'
import { projects } from '../content'
import { lenis, REDUCED } from '../lib/motion'
import { getCard, rectToWorld } from './anchors'

/* Bendy project cards, after pmndrs' "image gallery" / "cards with border
   radius" examples. Each screenshot is a WebGL plane pinned to its HTML
   card (.work-media); the HTML keeps the layout, the label and the text.
   Scrolling fast bows the cards; hovering sends a ripple from the pointer
   and zooms the image a touch. */

const vertex = /* glsl */ `
  uniform float uBend;
  uniform vec2 uHover;
  uniform float uHoverAmt;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += sin(uv.y * 3.14159) * uBend;
    float d = distance(uv, uHover);
    p.z += sin(d * 20.0 - uTime * 7.0) * 0.035 * uHoverAmt * smoothstep(0.7, 0.0, d);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uPlane;     // card size in px
  uniform vec2 uImage;     // image size in px
  uniform float uRadius;   // corner radius in px
  uniform float uHoverAmt;
  uniform float uBend;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    // object-fit: cover, then a slight zoom on hover
    vec2 ratio = vec2(
      min((uPlane.x / uPlane.y) / (uImage.x / uImage.y), 1.0),
      min((uPlane.y / uPlane.x) / (uImage.y / uImage.x), 1.0)
    );
    vec2 uv = (vUv - 0.5) * ratio * (1.0 - 0.06 * uHoverAmt) + 0.5;
    // a whisper of colour split while the card is bending
    float s = uBend * 0.012;
    vec3 col = vec3(
      texture2D(uMap, uv + vec2(0.0, s)).r,
      texture2D(uMap, uv).g,
      texture2D(uMap, uv - vec2(0.0, s)).b
    );
    // rounded corners, matching the CSS radius
    vec2 px = vUv * uPlane;
    vec2 q = abs(px - uPlane * 0.5) - (uPlane * 0.5 - uRadius);
    float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    float a = 1.0 - smoothstep(-1.0, 1.0, sd);
    gl_FragColor = vec4(col, a * uOpacity);
    #include <colorspace_fragment>
  }
`

export function ProjectCards() {
  const maps = useTexture(projects.map(p => p.image))
  useEffect(() => {
    maps.forEach(t => { t.colorSpace = SRGBColorSpace; t.anisotropy = 4 })
    // The WebGL cards now cover the HTML images, so hide those.
    document.documentElement.classList.add('has-gl')
    return () => document.documentElement.classList.remove('has-gl')
  }, [maps])
  return maps.map((map, i) => <Card key={i} index={i} map={map} />)
}

const centre = new Vector3()
let bend = 0, bendTime = -1

function Card({ index, map }) {
  const mesh = useRef()
  const card = getCard(index)
  const uniforms = useMemo(() => ({
    uMap: { value: map },
    uPlane: { value: new Vector2(1, 1) },
    uImage: { value: new Vector2(map.image.width, map.image.height) },
    uRadius: { value: 6 },           // the photo inside a polaroid has small corners
    uHover: { value: new Vector2(0.5, 0.5) },
    uHoverAmt: { value: 0 },
    uBend: { value: 0 },
    uTime: { value: 0 },
    uOpacity: { value: 0 },
  }), [map])

  useFrame((state, delta) => {
    const m = mesh.current
    const el = document.getElementById(`card-${index}`)
    if (!m || !el) return
    const r = el.getBoundingClientRect()
    const { size, camera, clock } = state
    m.visible = r.bottom > -200 && r.top < size.height + 200
    if (!m.visible) return

    // One shared bend, eased from Lenis' scroll velocity (px per frame).
    if (bendTime !== clock.elapsedTime) {
      bendTime = clock.elapsedTime
      const target = REDUCED || !lenis ? 0 : Math.max(-0.5, Math.min(0.5, lenis.velocity * -0.012))
      bend += (target - bend) * Math.min(1, delta * 8)
    }

    // The polaroid around the image is tilted (CSS rotate on .work), so use
    // the image's own size and the tilt rather than its axis-aligned rect.
    const w = el.offsetWidth, h = el.offsetHeight
    const tilt = parseFloat(getComputedStyle(el.closest('.work') || el).rotate) || 0
    const k = rectToWorld(r, camera, size, 0, centre)
    m.position.copy(centre)
    m.scale.set(w * k, h * k, 1)
    m.rotation.z = (-tilt * Math.PI) / 180

    // The material holds its own copy of the uniform entries, so write there.
    const u = m.material.uniforms
    u.uPlane.value.set(w, h)
    u.uBend.value = bend
    u.uTime.value = clock.elapsedTime
    u.uHover.value.set(card.u, card.v)
    u.uHoverAmt.value += ((card.hover && !REDUCED ? 1 : 0) - u.uHoverAmt.value) * Math.min(1, delta * 6)
    // Follow the HTML card's reveal (it fades in when scrolled to).
    const shown = el.closest('.work')?.classList.contains('is-in') ? 1 : 0
    u.uOpacity.value += (shown - u.uOpacity.value) * Math.min(1, delta * 5)
  })

  return (
    <mesh ref={mesh} frustumCulled={false}>
      <planeGeometry args={[1, 1, 24, 24]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent toneMapped={false} />
    </mesh>
  )
}
