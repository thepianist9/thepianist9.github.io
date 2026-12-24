import { useSyncExternalStore } from 'react'

/* The bridge between the page and the 3D world. The page has plain DOM boxes
   (anchors); the 3D world reads where they are every frame and places its
   objects there, so the 3D follows the layout and the scroll exactly.

   Each anchor also carries its drag state and whether it is near the
   viewport, so far-away scenes can unmount. */

const near = {}
const drags = {}
const listeners = new Set()
const emit = () => listeners.forEach(l => l())
const subscribe = l => { listeners.add(l); return () => listeners.delete(l) }

export const setNear = (id, v) => { if (near[id] !== v) { near[id] = v; emit() } }
export const useNear = id => useSyncExternalStore(subscribe, () => !!near[id])

export const getDrag = id => (drags[id] ||= { vx: 0, vy: 0, down: false, lx: 0, ly: 0 })

/* Convert a DOM rect into world space on the plane at depth z, for a camera
   looking down -z from (0, 0, camera.position.z). Returns world units per
   pixel at that depth, and writes the rect's centre into `out`. */
export function rectToWorld(rect, camera, size, z, out) {
  const visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - z)
  const k = visH / size.height
  out.set(
    (rect.left + rect.width / 2 - size.width / 2) * k,
    -(rect.top + rect.height / 2 - size.height / 2) * k,
    z
  )
  return k
}

/* Hover state for the WebGL project cards, written by the DOM card and read
   by its 3D plane: where the pointer is (uv) and whether it is over it. */
const cards = {}
export const getCard = i => (cards[i] ||= { hover: false, u: 0.5, v: 0.5 })
