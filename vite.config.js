import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { profile } from './site/content.js'

/* The opening frame (title card + hero copy) is written into index.html at
   build time from content.js, so it paints before any JavaScript runs.
   React then renders the same markup over it. Keep the classes in step
   with TitleCard and Hero in site/cine/Page.jsx. */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function openingFrame() {
  return {
    name: 'opening-frame',
    transformIndexHtml(html) {
      const frame = `
<div class="title-card" aria-hidden="true"><div class="bar bar-top"></div><div class="bar bar-bottom"></div>
<div class="title-card-inner"><p class="title-card-name">${esc(profile.name)}</p><div class="title-card-progress"><span></span></div></div></div>
<main><section class="beat beat-hero is-active" id="top" data-shot><div class="frame">
<h1 class="headline">${esc(profile.hook)}</h1>
<p class="cap"><b>${esc(profile.role)}</b>${esc(profile.sub)}</p>
<p class="note">${esc(profile.open)}</p></div></section></main>`
      return html.replace('<div id="root"></div>', `<div id="root">${frame}</div>`)
    },
  }
}

export default defineConfig({
  plugins: [react(), openingFrame()],
  base: './',
  // tunnel-rat (drei's <View>) once pulled in a second React; package.json
  // overrides fix that, and this keeps it from ever coming back.
  resolve: { dedupe: ['react', 'react-dom'] },
  build: { outDir: 'dist', chunkSizeWarningLimit: 2000 },
})
