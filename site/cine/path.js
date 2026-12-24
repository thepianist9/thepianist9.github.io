import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from 'three'
import { stops, caseStudies } from '../content'

/* The set: one world laid out along -z, and the camera's path through it.
   Order matches the `data-shot` elements on the page:

   0 hero · 1 skills · 2–6 experience gallery (one frame per role)
   7–9 case studies (a vertical descent) · 10 references · 11 contact                       */

const v = (x, y, z) => new Vector3(x, y, z)

// Experience frames stand in a concave arc facing a point in front of them.
const ARC = { centre: v(0, 0, -38), radius: 7.5, step: 0.4 }
const frames = stops.map((_, i) => {
  const a = (i - (stops.length - 1) / 2) * ARC.step
  const pos = v(Math.sin(a) * ARC.radius, 0, ARC.centre.z - Math.cos(a) * ARC.radius)
  return { pos, rot: -a, normal: v(-Math.sin(a), 0, Math.cos(a)) }
})

export const LAYOUT = {
  building: v(0, 0, 0),
  skills: v(0, 3.4, -22),
  frames,
  // projects hang in one column, first at the top: after the left-to-right
  // sweep of the experience arc, the camera turns and descends through them
  screens: caseStudies.map((_, i) => v(2.2, 2.3 + (caseStudies.length - 1 - i) * 3.0, -74)),
  voices: v(0, 1.8, -96),
  sun: v(0, -2.6, -150),
}

export const EXP_FIRST = 2
export const CASE_FIRST = EXP_FIRST + stops.length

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
  { p: v(-2.3, 3.7, -4.6), subject: LAYOUT.skills },                             // skills: the sphere
  ...frames.map(f => ({                                                         // experience
    p: f.pos.clone().addScaledVector(f.normal, 4.6).add(v(0, 1.45, 0)),
    subject: f.pos.clone().add(v(0, TILE_MID, 0)),
  })),
  ...LAYOUT.screens.map(s => ({ p: v(0.2, s.y + 0.35, -66.5), subject: s, study: true })),   // case studies, top to bottom
  { p: v(0, 1.5, -86), t: v(0, 1.9, -96) },                                    // references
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
  const looks = keys.map(k => k.subject ? aim(k.p, k.subject, aspect >= 1 ? ANCHOR.wide : k.study ? ANCHOR.tallCase : ANCHOR.tall, aspect) : k.t)
  camCurve = new CatmullRomCurve3(keys.map(k => k.p), false, 'centripetal')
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
