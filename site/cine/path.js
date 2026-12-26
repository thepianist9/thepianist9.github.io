import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from 'three'
import { stops, caseStudies } from '../content'
import { OVERVIEW_COUNT } from './shots'

/* The set: one world laid out along -z, and the camera's path through it.
   Order matches the `data-shot` elements on the page:

   hero · experience gallery (the latest roles together, then one
   frame per role) · case studies (a vertical descent) · skills · references · contact. shots.js has the indices. */

const v = (x, y, z) => new Vector3(x, y, z)

// Experience frames stand in a concave arc facing a point in front of them.
const ARC = { centre: v(0, 0, -38), radius: 7.5, step: 0.3 }
const frames = stops.map((_, i) => {
  const a = (i - (stops.length - 1) / 2) * ARC.step
  const pos = v(Math.sin(a) * ARC.radius, 0, ARC.centre.z - Math.cos(a) * ARC.radius)
  return { pos, rot: -a, normal: v(-Math.sin(a), 0, Math.cos(a)) }
})

// The overview looks at the latest roles together, from just behind the arc's
// centre: far enough back for all of them to fit the width of the screen.
const MID = ((OVERVIEW_COUNT - 1) / 2 - (stops.length - 1) / 2) * ARC.step
const SPREAD = (OVERVIEW_COUNT - 1) / 2 * ARC.step
const overviewFrom = aspect => {
  const halfWidth = Math.sin(SPREAD) * ARC.radius + 1.3
  const back = Math.max(0.4, halfWidth / (Math.tan(21 * Math.PI / 180) * Math.max(aspect, 1)) - Math.cos(SPREAD) * ARC.radius)
  return v(ARC.centre.x - Math.sin(MID) * back, 1.7, ARC.centre.z + Math.cos(MID) * back)
}
const overviewAt = v(Math.sin(MID) * ARC.radius, 1.45, ARC.centre.z - Math.cos(MID) * ARC.radius)

export const LAYOUT = {
  overview: overviewAt,
  building: v(0, 0, 0),
  skills: v(0, 3.4, -110),
  frames,
  // projects hang in one column, first at the top: after the left-to-right
  // sweep of the experience arc, the camera descends through them
  screens: caseStudies.map((_, i) => v(2.2, 2.3 + (caseStudies.length - 1 - i) * 3.0, -74)),
  voices: v(0, 1.8, -96),
  sun: v(0, -2.6, -150),
}

/* Every shot that has a subject frames it the same way: the subject's
   centre sits in the middle of the right half of the screen, level with the
   middle of the text block on the left (which is set at 58% down the page,
   see cinema.css). The camera keeps its position; the point it looks at is
   solved per shot so the subject lands on that spot, for the current aspect
   ratio. Portrait screens centre the subject above the text instead. */
const FOV = 42
const ANCHOR = { wide: [0.4, -0.16], tall: [0, 0.3], tallCase: [0, 0.68] }   // case text is longer, so its screen sits higher

const TILE_MID = 1.5 * 1.61803398875 / 2
const keys = [
  { p: v(-0.8, 1.1, 10.5), subject: v(0, 0.55, 0) },                            // hero: the name
  { p: overviewFrom, subject: overviewAt, anchor: [0, -0.14] },                 // experience: the latest roles together
  ...frames.map(f => ({                                                         // experience
    p: f.pos.clone().addScaledVector(f.normal, 4.6).add(v(0, 1.45, 0)),
    subject: f.pos.clone().add(v(0, TILE_MID, 0)),
  })),
  ...LAYOUT.screens.map(s => ({ p: v(0.2, s.y + 0.35, -66.5), subject: s, study: true })),   // case studies, top to bottom
  { p: v(-2.3, 3.7, -92.6), subject: LAYOUT.skills },                             // skills: the sphere
  { p: v(0, 6, -98), t: v(0, 5.4, -108) },                                     // references: up and over the sphere
  { p: v(0, 2.4, -104), t: v(0, 1.4, -150) },                                  // contact: water fills the bottom half
]

// The look-at point that puts `subject` at screen position `ndc` from `p`.
const solver = new PerspectiveCamera(FOV, 1, 0.1, 400)
const ndc = new Vector3(), right = new Vector3(), up = new Vector3()
function aim(p, subject, [x, y], aspect) {
  solver.aspect = aspect
  solver.updateProjectionMatrix()
  solver.position.copy(p)
  const t = subject.clone()
  const dist = p.distanceTo(subject)
  const tanV = Math.tan((FOV / 2) * Math.PI / 180)
  for (let i = 0; i < 6; i++) {
    solver.lookAt(t)
    solver.updateMatrixWorld()
    ndc.copy(subject).project(solver)
    right.setFromMatrixColumn(solver.matrixWorld, 0)
    up.setFromMatrixColumn(solver.matrixWorld, 1)
    // moving the look-at point right slides the subject left on screen
    t.addScaledVector(right, (ndc.x - x) * dist * tanV * aspect)
    t.addScaledVector(up, (ndc.y - y) * dist * tanV)
  }
  return t
}

export const SHOT_COUNT = keys.length
export let camCurve, lookCurve
let lastAspect = 0
export function setAspect(aspect) {
  if (Math.abs(aspect - lastAspect) < 0.01) return
  lastAspect = aspect
  const from = keys.map(k => typeof k.p === 'function' ? k.p(aspect) : k.p)
  const looks = keys.map((k, i) => k.subject ? aim(from[i], k.subject, k.anchor || (aspect >= 1 ? ANCHOR.wide : k.study ? ANCHOR.tallCase : ANCHOR.tall), aspect) : k.t)
  camCurve = new CatmullRomCurve3(from, false, 'centripetal')
  lookCurve = new CatmullRomCurve3(looks, false, 'centripetal')
}
setAspect(typeof innerWidth === 'number' ? innerWidth / innerHeight : 16 / 10)
export const INTRO_FROM = v(0, 3.2, 24)

// Camera position and target for a point along the shot list (0..count-1).
export function along(t, outP, outT) {
  const u = Math.min(1, Math.max(0, t / (SHOT_COUNT - 1)))
  camCurve.getPoint(u, outP)
  lookCurve.getPoint(u, outT)
}

// How much shot i is "on" (1 when centred, 0 one shot away).
export const near = (t, i) => Math.max(0, 1 - Math.abs(t - i))
