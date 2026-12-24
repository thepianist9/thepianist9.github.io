import { lazy, Suspense, useEffect, useState } from 'react'
import { TitleCard, Nav, HUD, Hero, Skills, Road, Work, Voices, Contact, useBeatFocus } from './cine/Page'
import { hasWebGL } from './cine/gl'
import { enableSnap } from './cine/scroll'

// The 3D world is its own chunk, so the page text paints first.
const World = lazy(() => import('./cine/World').then(m => ({ default: m.World })))
const GL = hasWebGL()

export function App() {
  const [mount3D, setMount3D] = useState(false)
  useBeatFocus()
  useEffect(() => { enableSnap() }, [])
  // Let the page text paint first, then fetch and start the 3D world.
  useEffect(() => {
    if (!GL) return
    const start = () => (window.requestIdleCallback || setTimeout)(() => setMount3D(true), { timeout: 600 })
    if (document.readyState === 'complete') start()
    else addEventListener('load', start, { once: true })
  }, [])
  return (
    <>
      {mount3D && <Suspense fallback={null}><World /></Suspense>}
      {GL && <TitleCard />}
      <Nav />
      <HUD />
      <main>
        <Hero />
        <Skills />
        <Work />
        <Road />
        <Voices />
        <Contact />
      </main>
    </>
  )
}
