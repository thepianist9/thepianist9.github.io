import { stops, caseStudies } from '../content.js'

/* Where each section starts in the shot list (the `data-shot` elements, in
   page order): hero, experience (an overview, then each role),
   case studies, skills, references, contact.
   Free of three.js, so the page text doesn't have to wait for the 3D library. */
export const EXP_OVERVIEW = 1
export const OVERVIEW_COUNT = 4   // the latest roles, shown together before the walk past each one
export const EXP_FIRST = EXP_OVERVIEW + 1
export const CASE_FIRST = EXP_FIRST + stops.length
export const SKILLS_SHOT = CASE_FIRST + caseStudies.length
export const REF_SHOT = SKILLS_SHOT + 1
export const SHOT_LAST = REF_SHOT + 1
