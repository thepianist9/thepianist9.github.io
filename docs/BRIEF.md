# Portfolio brief: cinematic, proof-first

Status: **approved** (2026-10-16). Building with placeholders; items marked **[needs you]** get swapped in when they arrive.

Changes after review (2026-10-16): live hand-tracking demo removed; career road replaced by the original site's logo gallery on a reflective floor; skills shown as the original word sphere; stage is pitch black with one follow spotlight casting shadows; the hero point cloud spells the name instead of a placeholder building.

Decisions: audience is **industry first, doctoral research second**; title **XR & Computer Vision Engineer**; storyboard approved as is.

## 1. Purpose

| | |
|---|---|
| **Who it's for** | (a) Supervisors and labs hiring for **doctoral research** in XR / computer vision; (b) leads and recruiters for **XR / CV engineering roles** (automotive, med-tech, digital twins). **[needs you]** confirm both, or pick one to lead with. |
| **The one sentence they should remember** | *"David builds XR systems at the intersection of 3D and computer vision, shipped to real headsets and tested with real users."* |
| **The one action** | Email / contact form (primary), CV download (secondary). |
| **What must be provable on the page** | He does CV + 3D (a live demo, not a claim), ships to hardware (captures from headsets), measures results (numbers), and others vouch for him (references). |

## 2. Raw material

### Already in hand

- Copy for 5 roles (`site/content.js`, old `src/store.js`).
- Newer CV text (`../portfolio-webild/index.html`): Prufibry (Quest 3), Smart-Site (point clouds + Netcode, VR/AR/tablet/desktop), Mercedes in-car VR (Pico Neo 3, procedural landscape, **~60% lower frame cost**), MSc TU Dresden (half ML/CV), thesis on cross-platform XR interface guidelines, Berlin, "open to doctoral research".
- Two references: Sylvain Renault (Fraunhofer HHI), Dr. Michael Rehme (Mercedes-Benz MBUX AR Navigation).
- 7 project stills (`public/img/projects/p1–p7.webp`), 5 employer logos, profile photo.

### Missing **[needs you]**, in priority order

1. **Screen / headset captures**, 10–30 s each, 1080p or better, no audio needed. Quest: *Camera → Record video*, or `scrcpy --record` over USB.
   - Prufibry (hand tracking + guidance cues)
   - Smart-Site (multi-device shared scene, point cloud)
   - Mercedes in-car VR (procedural road / landscape)
   - Geheim! / Histocaching (AR on a real building)
   - optional: Hybrid Spaces, Immigration VR, Door Configurator
2. **One real 3D capture for the hero**: a point cloud or scan (`.ply`, `.las`, `.splat`, or `.glb`). Best: a Smart-Site point cloud you're allowed to show, or a phone scan (Polycam / Scaniverse / Luma) of a Dresden building from the Geheim! / Histocaching work.
3. **Permission check**: which Fraunhofer / Mercedes / Prufibry material is public. Are the two references OK to quote by name?
4. **Numbers**: anything measured. Downloads (Geheim!, Compair), study participants, bird-song classifier accuracy / mAP, ANPR accuracy, fps on target headsets, thesis sample size.
5. **Links**: app store pages (Geheim!, Compair), GitHub repos per project, thesis or paper PDF.
6. **Prufibry details**: who it was for, your role, dates.
7. **Latest CV as PDF** (for the download button).
8. **2–3 target postings**: doctoral calls or job ads you'd actually apply to.

### Conflicts to resolve **[needs you]**

- Title: "XR Developer" (current site) vs "XR Software Engineer" (newer CV).
- Infosys was during your bachelor's (2019). The old store still says "Oct 2022 – Present".
- "Four years across industry and academic R&D": keep this line?

## 3. Performance and quality budget

| Metric | Target | Measured with |
|---|---|---|
| Largest Contentful Paint | ≤ 2.5 s, Moto G Power class, 4G | WebPageTest |
| Initial JS (gzipped) | ≤ 350 KB, 3D code split and lazy-loaded | `vite build` report |
| 3D + media payload | hero ≤ 1.5 MB, whole site ≤ 8 MB, streamed per scene | DevTools network |
| Frame rate | ≥ 55 fps mid desktop, ≥ 30 fps mid phone, adaptive DPR | r3f-perf, `PerformanceMonitor` |
| Layout shift | CLS ≤ 0.05 | Lighthouse |
| Accessibility | 0 serious axe violations; all content readable as HTML without WebGL; reduced-motion path | axe DevTools, keyboard + VoiceOver pass |

## 4. Storyboard: one continuous shot

One world, one camera on a scroll-driven path (Theatre.js keyframes). Stage: Ink Black `#001524`. Light: Harvest Orange / Brandy key, Stormy Teal rim, Papaya Whip text.
Theme: **from pixels to space**. Every beat turns flat capture into 3D, which is the CV + 3D story.

| # | Beat | What you see | What it proves | Needs |
|---|---|---|---|---|
| 0 | **Cold open** | Black frame, viewfinder ticks, a scan line sweeps; letterbox bars part. *David Anthony* in cursive. | Tone | – |
| 1 | **Capture** (hero) | Scattered points stream in and **reconstruct a real scanned building** as an orange laser line sweeps across it. Headline: *I work at the intersection of 3D and computer vision.* | 3D reconstruction is his medium | scan (item 2) |
| 2 | **See** (live demo) | Opt-in: *"Try it with your camera. Runs locally, nothing leaves your device."* MediaPipe hand landmarks become a glowing 21-point hand in the scene that pushes the point cloud. Without a camera, a recorded hand plays instead. | Real-time CV in the browser, built by him | – |
| 3 | **Toolkit** | Camera flies through the cloud into five constellations: *XR development · Multiplayer & digital twins · Graphics & performance · ML & computer vision · Research & user studies*. Each node is a skill; hover shows where he used it. | Skills, grouped by what they're for | – |
| 4 | **The road** (experience) | The camera drives a procedurally generated road (a nod to the Mercedes work), back through time. Each role is a roadside station: **Fraunhofer HHI (now) → Mercedes-Benz 2022 → TU Dresden 2021–22 → Infosys 2019 → Entransys 2018**, with one metric per stop. | Career, in order, with results | numbers (item 4) |
| 5 | **Case studies** | Three featured screens light up in the world: **Prufibry MR · Smart-Site · Mercedes in-car VR**, playing headset captures. Click opens a case study: problem, role, constraints, approach, result, video. Other projects sit in an archive list. | Ships to hardware, measured outcomes | captures (item 1), permission (item 3) |
| 6 | **Voices** | Reference quotes surface on the water, attributed. | Others vouch | permission (item 3) |
| 7 | **Sunset** (contact) | The sun sets over the sea. *Open to doctoral research and XR / CV roles.* Email, CV download, short form. | The action | CV PDF (item 7) |

Fallbacks: no WebGL or reduced motion → the same 8 beats as a static, readable page with stills and video posters. Mobile → same path, lower DPR, point budget halved, demo opt-in only.

## 5. Tools

> **As built** (2026-10-16): the camera path is a centripetal Catmull–Rom spline through one keyframe per beat, driven by scroll (Lenis), instead of Theatre.js. It's simpler, with no extra runtime, and keyframes live in `site/cine/path.js`. Post-processing ships bloom, vignette, grain and AgX; depth of field is left out for performance. The hero scan is a procedural placeholder until item 2 arrives.


- **Plan**: this brief plus a Figma storyboard frame per beat.
- **3D assets**: Blender, baked lightmaps, gltf-transform (Meshopt / Draco + KTX2).
- **Scans**: point cloud → decimated `.ply` / `.splat`.
- **Scene**: React Three Fiber + drei, `@react-three/postprocessing` (bloom, DOF, vignette, noise; AgX tone mapping).
- **Motion**: Theatre.js camera path, Lenis scroll.
- **Live CV**: MediaPipe Tasks Vision (HandLandmarker), lazy-loaded on opt-in.
- **Video**: ffmpeg → AV1 + H.264 loops, poster frames.
- **Performance**: r3f-perf, Spector.js, `PerformanceMonitor`, WebPageTest, Lighthouse.
- **Accessibility**: axe, keyboard, VoiceOver.

## 6. How we'll know it's right (not your opinion, not mine)

1. **Budget report**: WebPageTest + Lighthouse numbers against section 3, on a mid-range Android.
2. **Accessibility report**: axe results plus a keyboard and screen-reader pass.
3. **5-second test** with 3–5 people who hire or supervise in XR / CV. Show the site for 5 s, then for 60 s, and ask:
   - What does this person do?
   - Name two things he has built.
   - What would you do next?

   **Pass**: at least 4/5 say "XR + computer vision" and name a real project.
4. **Analytics** (privacy-friendly, e.g. Plausible): scroll depth to beat 5, case-study opens, contact / CV clicks.
5. **Outcome**: replies and interview / supervisor conversations over the following 8 weeks.
