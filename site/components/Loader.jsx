import { useEffect, useRef, useState } from 'react'
import { profile } from '../content'
import { REDUCED } from '../lib/motion'

/* The webild curtain: the name fills in, then the dark panel lifts to
   uncover the page. It also waits for the hero's 3D to draw, so the stage
   never appears empty — but never longer than maxWait. */
const T = { wipe: 500, minLift: 2100, maxWait: 8000 }

export function Loader({ onDone }) {
  const [sceneReady, setSceneReady] = useState(false)
  const [phase, setPhase] = useState('loading')       // loading → done → gone
  const [filled, setFilled] = useState(false)
  const [started, setStarted] = useState(false)          // next frame, so the bar animates from 0
  const [minTime, setMinTime] = useState(REDUCED)
  const done = useRef(false)

  useEffect(() => {
    const r = requestAnimationFrame(() => setStarted(true))
    const ready = () => setTimeout(() => setSceneReady(true), 150)   // let the first frames land
    addEventListener('hero-ready', ready, { once: true })
    const a = setTimeout(() => setFilled(true), T.wipe)
    const b = setTimeout(() => setMinTime(true), T.minLift)
    const c = setTimeout(() => lift(), T.maxWait)
    return () => { removeEventListener('hero-ready', ready); cancelAnimationFrame(r); clearTimeout(a); clearTimeout(b); clearTimeout(c) }
  }, [])

  useEffect(() => { if (minTime && sceneReady) lift() }, [minTime, sceneReady])

  function lift() {
    if (done.current) return
    done.current = true
    setPhase('done')
    onDone()
    setTimeout(() => setPhase('gone'), 900)
  }

  if (phase === 'gone') return null
  return (
    <div className={`loader ${started ? 'is-loading' : ''} ${phase === 'done' ? 'is-done' : ''}`} aria-hidden="true">
      <div className="loader-inner">
        <div className="loader-avatar"><img src={profile.photo} alt="" /></div>
        <div className={`loader-name ${filled ? 'is-filled' : ''}`} data-text={profile.name}>{profile.name}</div>
      </div>
      <div className="loader-bar" />
    </div>
  )
}
