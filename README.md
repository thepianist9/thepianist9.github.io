# David Anthony: portfolio

A cinematic, scroll-driven 3D portfolio: one continuous camera shot through a single world.
Plan and decisions: [`docs/BRIEF.md`](docs/BRIEF.md). Checks and results: [`docs/VERIFY.md`](docs/VERIFY.md).

```bash
npm install
npm run dev       # local dev server
npm test          # content files exist, page order matches the camera
npm run build     # production build to dist/
npm run deploy    # build and publish to the gh-pages branch
```

## Layout

```
index.html              entry; fonts self-hosted; opening frame injected at build (vite.config.js)
site/content.js         all copy: profile, capabilities, stops, case studies, archive, references
site/cinema.css         the whole look (Sunny Beach Day palette on Ink Black)
site/App.jsx            page + lazy 3D world
site/cine/Page.jsx      the eight beats as real HTML (each beat is a `data-shot`)
site/cine/scroll.js     Lenis smooth scroll; which shot the camera is on
site/cine/shots.js      where each section starts in the shot list
site/cine/path.js       world layout + camera keyframes (one per data-shot, same order)
site/cine/World.jsx     canvas, camera rig, follow spotlight, post-processing
site/cine/*.jsx         PointCloud (the name), WordSphere (skills), Gallery (experience), Screens (case studies), Finale (sun)
```

## Swapping in real material (BRIEF §2)

- **Headset captures**: set `video` on a case study in `content.js` (an mp4 path in `public/`). The screen and the case-study dialog play it.
- **Real scan for the hero**: pass decoded points to `<PointCloud scanPoints={Float32Array} />` in `World.jsx`.
- **CV**: put the PDF in `public/` and set `profile.cv`. The nav and contact show a download link.
- Adding or removing a beat means adding or removing its keyframe in `path.js` too.
