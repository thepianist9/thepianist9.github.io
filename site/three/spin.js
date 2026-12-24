import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { REDUCED } from '../lib/motion'
import { getDrag } from './anchors'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/* Drag-to-spin for a group pinned to anchor `id`. 'spin' keeps turning;
   'swing' sways gently and drifts back to face the viewer, so text never
   ends up backwards. */
export function useSpin(ref, id, { mode = 'spin', speed = 0.15 } = {}) {
  const drag = getDrag(id)
  const st = useRef({ x: 0, y: 0 }).current
  useFrame((state, dt) => {
    const g = ref.current
    if (!g) return
    const k = Math.min(dt * 60, 2)               // frame-rate independent decay
    st.y += drag.vx
    st.x += drag.vy
    drag.vx *= Math.pow(0.9, k)
    drag.vy *= Math.pow(0.9, k)
    if (!drag.down) {
      st.x *= Math.pow(0.95, k)
      if (mode === 'swing') st.y *= Math.pow(0.965, k)
    }
    const t = state.clock.elapsedTime
    const auto = REDUCED ? 0 : mode === 'swing' ? Math.sin(t * 0.5) * 0.28 : t * speed
    g.rotation.y = auto + st.y
    g.rotation.x = clamp(st.x, -0.6, 0.6) + (mode === 'swing' && !REDUCED ? Math.sin(t * 0.7) * 0.05 : 0)
  })
}
