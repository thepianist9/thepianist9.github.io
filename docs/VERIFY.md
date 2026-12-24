# Verification

Checks against `docs/BRIEF.md` §3 and §6. Re-run after every content or 3D change.

## 1. Budget report (2026-10-16, local production build)

Lighthouse 12, mobile emulation (simulated slow 4G, 4× CPU), Chrome headless with **software WebGL** (SwiftShader).

| Metric | Budget | Simulated | Observed in the same run | Status |
|---|---|---|---|---|
| First Contentful Paint | – | 3.8 s | 1.3 s | – |
| Largest Contentful Paint | ≤ 2.5 s | 5.1 s | 2.1 s | **unproven**, see caveat |
| Cumulative Layout Shift | ≤ 0.05 | 0 | 0 | pass |
| Initial JS (gzip) | ≤ 350 KB | 84 KB page + 0 KB 3D | – | pass |
| 3D chunk (gzip, after first paint) | – | 528 KB | – | loaded lazily |
| Total transfer, first view | ≤ 8 MB | 1.0 MB | – | pass |
| Accessibility / Best practices / SEO | – | 100 / 100 / 100 | – | pass |

**Caveat.** Software WebGL runs the GPU work on the CPU, so the simulation charges it as main-thread time (TBT 6.6 s). That inflates the simulated LCP. The budget is only proven by running **WebPageTest on a real mid-range Android** (e.g. Moto G Power, 4G):

```text
https://www.webpagetest.org/ → URL: https://thepianist9.github.io/
Test location: a real-device Android profile · Connection: 4G · Repeat view on
Record: LCP, CLS, TBT, and the filmstrip at 1 s / 2.5 s
```

Frame-rate budget (≥ 55 fps desktop, ≥ 30 fps phone): check on real hardware with the DevTools FPS meter while scrolling the full page. `PerformanceMonitor` drops the pixel ratio to 1 when frames fall, and phones get half the points and a lower-resolution reflection.

## 2. Accessibility

- Lighthouse accessibility (axe rules): **100**.
- All content is real HTML in the page. The 3D is decoration only (`aria-hidden` title card; the canvas has no content of its own).
- Without WebGL, the 3D never loads and the same eight beats render as a static page (`.no-webgl`).
- With reduced motion: no smooth scroll, no intro dolly, instant point-cloud assembly, no sparkles.
- Still to do by hand **[needs you]**: a keyboard-only pass (Tab through nav → buttons → case-study dialog → form) and a VoiceOver pass (Cmd+F5 on macOS).

## 3. Five-second test (run with 3–5 people who hire or supervise in XR / CV)

1. Open the site full screen on a laptop. Say: *"I'll show you a page for five seconds."*
2. After 5 s, close it. Ask:
   - **Q1** "What does this person do?"
   - **Q2** "What would you remember about them?"
3. Reopen it and let them use it freely for 60 s. Then ask:
   - **Q3** "Name two things he has built."
   - **Q4** "What would you do next, if anything?"
4. Record answers verbatim.

| Person (role) | Q1 | Q2 | Q3 | Q4 |
|---|---|---|---|---|
| | | | | |

**Pass:** at least 4 of 5 answer Q1 with *XR + computer vision* (or equivalent), and name at least one real project in Q3. Anything below that means the hero copy or the case studies need work, not the 3D.

## 4. After launch

- Add privacy-friendly analytics (e.g. Plausible). Track scroll depth to the case studies, case-study opens, and contact / CV clicks.
- Log replies and interview / supervisor conversations for 8 weeks.
