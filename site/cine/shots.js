import { stops, caseStudies } from '../content.js'

/* Where each section starts in the shot list (the `data-shot` elements, in
   page order): hero, skills, case studies, experience, references, contact.
   Free of three.js, so the page text doesn't have to wait for the 3D library. */
export const CASE_FIRST = 2
export const EXP_FIRST = CASE_FIRST + caseStudies.length
export const REF_SHOT = EXP_FIRST + stops.length
export const SHOT_LAST = REF_SHOT + 1
