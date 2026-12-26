import { useEffect, useRef, useState } from 'react'
import { profile, links, contactForm, capabilities, stops, caseStudies, specialProjects, archive, references } from '../content'
import { sendMessage } from '../lib/sendMessage'
import { lenis, scrollToId, onProgress, useActiveShot, REDUCED } from './scroll'
import { world } from './state'
import { EXP_FIRST, CASE_FIRST, REF_SHOT, SHOT_LAST } from './shots'
import { soundOn, onSound, toggleSound } from './sound'

const email = links.find(l => l.icon === 'mail')
const go = id => e => { e.preventDefault(); scrollToId(id) }

// Intro phase on <html data-intro>: name → text → scroll → done (CSS stages the reveal).
const intro = phase => { document.documentElement.dataset.intro = phase }

// The full opening plays once; people coming back get the page straight away.
const SEEN = (() => { try { return !!localStorage.getItem('intro-seen') } catch { return false } })()
const QUICK = REDUCED || SEEN

/* ── Opening: "Hi, I'm…" on black, then the frame opens on the name ── */
export function TitleCard() {
  const [phase, setPhase] = useState('in')            // in → out → gone
  const [minDone, setMinDone] = useState(QUICK)
  const [ready, setReady] = useState(world.ready)
  const done = useRef(false)

  useEffect(() => {
    lenis?.stop()
    intro(QUICK ? 'done' : 'name')
    const onReady = () => setReady(true)
    addEventListener('world-ready', onReady)
    const a = setTimeout(() => setMinDone(true), 1800)
    const b = setTimeout(finish, 9000)
    return () => { removeEventListener('world-ready', onReady); clearTimeout(a); clearTimeout(b) }
  }, [])
  useEffect(() => { if (minDone && ready) finish() }, [minDone, ready])

  function finish() {
    if (done.current) return
    done.current = true
    world.started = performance.now()
    setPhase('out')
    lenis?.start()
    setTimeout(() => setPhase('gone'), 1600)
    try { localStorage.setItem('intro-seen', '1') } catch {}
    if (QUICK) return
    // the dust gathers into the name (~3 s), then the line under it, then the scroll cue
    setTimeout(() => intro('text'), 2900)
    setTimeout(() => intro('scroll'), 4600)
    setTimeout(() => intro('done'), 9000)
  }

  if (phase === 'gone') return null
  return (
    <div className={`title-card ${phase === 'out' ? 'is-out' : ''}`} aria-hidden="true">
      <div className="bar bar-top" /><div className="bar bar-bottom" />
      <div className="title-card-inner">
        <p className="title-card-name">Hi, I'm<span className="title-card-dots"><i>.</i><i>.</i><i>.</i></span></p>
        <div className={`title-card-progress ${ready ? 'is-ready' : ''}`}><span /></div>
      </div>
    </div>
  )
}

/* ── Navigation ── */
const NAV = [
  { id: 'work', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]
export function Nav() {
  const bar = useRef()
  const [open, setOpen] = useState(false)
  useEffect(() => onProgress(p => { if (bar.current) bar.current.style.transform = `scaleX(${p})` }), [])
  return (
    <header className={`nav ${open ? 'is-open' : ''}`}>
      <div className="nav-progress"><span ref={bar} /></div>
      <a className="nav-name" href="#top" onClick={go('top')}>{profile.name}</a>
      <SoundToggle />
      <button className="nav-menu" type="button" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(o => !o)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="nav-links" aria-label="Sections">
        {NAV.map(n => <a key={n.id} href={`#${n.id}`} onClick={e => { setOpen(false); go(n.id)(e) }}>{n.label}</a>)}
        {profile.cv && <a href={profile.cv} download>CV</a>}
      </nav>
    </header>
  )
}

// Sound on/off: three small bars that ripple while it plays.
function SoundToggle() {
  const [on, setOn] = useState(soundOn())
  useEffect(() => onSound(setOn), [])
  return (
    <button className={`sound ${on ? 'is-on' : ''}`} type="button" aria-pressed={on} onClick={toggleSound}
      aria-label={on ? 'Turn ambient sound off' : 'Turn ambient sound on'}
      title={on ? 'Sound off' : 'Sound on'}>
      <span className="sound-bars" aria-hidden="true"><i /><i /><i /><i /></span>
    </button>
  )
}

/* ── Hero ── */
export function Hero() {
  return (
    <section className="beat beat-hero" id="top" data-shot>
      <div className="frame">
        <h1 className="headline">{profile.hook}</h1>
        <p className="cap"><b>{profile.role}</b></p>
      </div>
    </section>
  )
}

/* ── Skills ── */
export function Skills() {
  return (
    <section className="beat beat-skills" id="skills" data-shot>
      <div className="frame frame-wide">
        <h2 className="h2">Skills</h2>
        <dl className="caps">
          {capabilities.map(c => (
            <div key={c.name}>
              <dt>{c.name}</dt>
              <dd>{c.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ── Experience: one stop on the road per role ── */
export function Road() {
  return (
    <section className="road" id="experience" aria-labelledby="exp-title">
      <h2 id="exp-title" className="sr-only">Experience</h2>
      {stops.map((s, i) => (
        <article key={s.company} className="beat beat-stop" data-shot>
          <div className="frame entry">
            <h3 className="h3">{s.role}</h3>
            <p className="cap"><b>{s.company}</b>{s.when}</p>
            <p>{s.line}</p>
          </div>
          <p className="index" aria-hidden="true">{s.when.match(/\d{4}/)?.[0]}</p>
        </article>
      ))}
    </section>
  )
}

/* ── Work ── */
export function Work() {
  const [openId, setOpenId] = useState(null)
  const study = caseStudies.find(c => c.id === openId)
  const archiveRef = useRef()
  const [shown, setShown] = useState(0)
  const [showOthers, setShowOthers] = useState(false)
  // The case-study text is pinned on screen; hide it while the project
  // list scrolls through, so the two never overlap.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      document.documentElement.classList.toggle('archive-in-view', e.isIntersecting && e.intersectionRatio > 0.08)
    }, { threshold: [0, 0.08, 0.2] })
    io.observe(archiveRef.current)
    return () => { io.disconnect(); document.documentElement.classList.remove('archive-in-view') }
  }, [])
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <h2 id="work-title" className="sr-only">Projects</h2>
      {caseStudies.map((c, i) => (
        <article key={c.id} className="beat beat-case" data-shot>
          <div className="frame entry">
            <h3 className="h3">{c.title}</h3>
            <p className="cap"><b>{c.kicker}</b>{[c.platform, c.year].filter(Boolean).join(', ')}</p>
            <p>{c.problem}</p>
            {c.result && <p className="result">{c.result}</p>}
            <button className="text-link" type="button" onClick={() => setOpenId(c.id)}>Read the case study</button>
          </div>
        </article>
      ))}
      <div className="archive" id="projects" ref={archiveRef}>
        <ul className="specials">
          {specialProjects.map(p => <ProjectCard key={p.title} p={p} />)}
        </ul>
        <button className="text-link others-toggle" type="button" aria-expanded={showOthers} aria-controls="other-projects"
          onClick={() => setShowOthers(o => !o)}>
          {showOthers ? 'Show fewer projects' : 'View more projects'}
        </button>
        <div className="archive-body" id="other-projects" hidden={!showOthers}>
          <ul>
            {archive.map((a, i) => (
              <li key={a.title} tabIndex={0} className={i === shown ? 'is-shown' : ''}
                onPointerEnter={() => setShown(i)} onFocus={() => setShown(i)}>
                {a.image && <img className="archive-thumb" src={a.image} alt="" loading="lazy" />}
                <strong>{a.title}</strong><span>{a.line}</span><span className="kind">{a.kind}</span>
              </li>
            ))}
          </ul>
          {/* the hovered project's picture, beside the list (wide screens) */}
          <figure className="archive-preview" aria-hidden="true">
            {archive.map((a, i) => a.image
              ? <img key={a.title} src={a.image} alt="" loading="lazy" className={i === shown ? 'is-on' : ''} />
              : <p key={a.title} className={i === shown ? 'is-on' : ''}>{a.kind}</p>)}
          </figure>
        </div>
      </div>
      <CaseDialog study={study} onClose={() => setOpenId(null)} />
    </section>
  )
}

// An other-project card: a still, the kind, title, one line and a note.
function ProjectCard({ p }) {
  return (
    <li className="special">
      <div className="special-media"><img src={p.image} alt="" loading="lazy" /></div>
      <p className="special-kind">{p.kind}</p>
      <h4>{p.title}</h4>
      <p>{p.line}</p>
      {p.note && <p className="special-note">{p.note}</p>}
      {p.credit && <p className="special-note"><a href={p.credit.href} target="_blank" rel="noreferrer">{p.credit.label}</a></p>}
      {p.link && <a className="text-link special-link" href={p.link.href} target="_blank" rel="noreferrer">{p.link.label}</a>}
    </li>
  )
}

function CaseDialog({ study, onClose }) {
  const ref = useRef()
  useEffect(() => {
    const d = ref.current
    if (!d) return
    dispatchEvent(new CustomEvent('world-pause', { detail: !!study }))
    if (study && !d.open) { d.showModal(); lenis?.stop() }
    if (!study && d.open) d.close()
  }, [study])
  return (
    <dialog ref={ref} className="case-dialog" onClose={() => { lenis?.start(); onClose() }}
      onClick={e => { if (e.target === ref.current) ref.current.close() }}>
      {study && (
        <article>
          <button className="text-link dialog-close" type="button" onClick={() => ref.current.close()}>Close</button>
          <p className="when">{[study.org, study.platform, study.year].filter(Boolean).join(', ')}</p>
          <h3 className="h2">{study.title}</h3>
          {study.video
            ? (study.full
              // a full video with sound: the visitor presses play
              ? <video src={study.full} poster={study.image} playsInline controls preload="metadata" className="case-media" />
              : <video src={study.video} poster={study.image} muted loop playsInline controls preload="metadata" className="case-media"
                  onMouseEnter={e => e.currentTarget.play().catch(() => {})} onMouseLeave={e => e.currentTarget.pause()} />)
            : study.image && !study.platforms && <img src={study.image} alt={`${study.title} screenshot`} className="case-media" />}
          {study.platforms && (
            <div className={study.wide ? 'case-platforms is-wide' : 'case-platforms'}>
              {study.platforms.map(pl => (
                <figure key={pl.name}>
                  <img src={pl.image} alt={pl.alt ?? `${study.title} on ${pl.name}`} loading="lazy" />
                  <figcaption><b>{pl.name}</b>{pl.caption}</figcaption>
                </figure>
              ))}
            </div>
          )}
          {study.numbers && (
            <div className="case-numbers">
              <dl>{study.numbers.map(n => <div key={n.value}><dt>{n.value}</dt><dd>{n.label}</dd></div>)}</dl>
              <p>{study.measured}</p>
            </div>
          )}
          <div className="case-grid">
            <section><h4>Problem</h4><p>{study.problem}</p></section>
            <section><h4>Constraints</h4><ul>{study.constraints.map(c => <li key={c}>{c}</li>)}</ul></section>
            <section><h4>Approach</h4><ul>{study.approach.map(c => <li key={c}>{c}</li>)}</ul></section>
            {study.mine && <section><h4>My part</h4><p>{study.mine}</p></section>}
            {study.result && !study.numbers && <section><h4>Result</h4><p>{study.result}</p></section>}
            {study.limits && <section><h4>Limits</h4><p>{study.limits}</p></section>}
          </div>
          <p className="tech">{study.tags.join(', ')}</p>
          {study.code && <a className="text-link" href={study.code} target="_blank" rel="noreferrer">See the code</a>}
        </article>
      )}
    </dialog>
  )
}

/* ── References ── */
export function Voices() {
  return (
    <section className="beat beat-voices" id="references" data-shot>
      <div className="frame frame-wide">
        <h2 className="h2">References</h2>
        <div className="quotes">
          {references.map(r => (
            <figure key={r.name}>
              <blockquote>“{r.quote}”</blockquote>
              <figcaption>{r.name}, {r.title}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Contact ── */
export function Contact() {
  const [status, setStatus] = useState({ state: 'idle' })
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (data._gotcha) return
    setStatus({ state: 'sending' })
    const res = await sendMessage(data)
    if (res.ok) { form.reset(); setStatus({ state: 'sent' }) }
    else { setStatus({ state: 'fallback', mailto: res.mailto }); location.href = res.mailto }
  }
  return (
    <section className="beat beat-contact" id="contact" data-shot>
      <div className="frame frame-wide contact">
        <div>
          <h2 className="h2">Contact</h2>
          <a className="contact-email" href={email.href}>{contactForm.email}</a>
          <p className="links">
            {links.filter(l => l !== email).map(l => <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
            {profile.cv && <a href={profile.cv} download>CV (PDF)</a>}
          </p>
          <p className="note">{profile.open}</p>
        </div>
        <form className="contact-form" onSubmit={submit}>
          <label><span>Name</span><input name="name" autoComplete="name" required /></label>
          <label><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
          <label><span>Message</span><textarea name="message" rows="4" required /></label>
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
          <div className="form-foot">
            <button className="send" type="submit" disabled={status.state === 'sending'}>
              {status.state === 'sending' ? 'Sending…' : 'Send'}
            </button>
            <p className="note" role="status">
              {status.state === 'sent' && 'Thanks, your message has been sent.'}
              {status.state === 'fallback' && <>Couldn't send from here. <a href={status.mailto}>Open it in your email app</a>.</>}
            </p>
          </div>
        </form>
      </div>
      <footer className="credits">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>{profile.location}</span>
      </footer>
    </section>
  )
}

// Marks the beat on screen, so CSS can fade the others.
export function useBeatFocus() {
  const active = useActiveShot()
  useEffect(() => {
    document.querySelectorAll('[data-shot]').forEach((el, i) => el.classList.toggle('is-active', i === active))
  }, [active])
}

/* ── HUD: the fixed frame around every shot ── */
// True once the page has sat still for `ms`; any scroll, key or touch resets it.
function useIdle(ms) {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    let timer
    const poke = () => { setIdle(false); clearTimeout(timer); timer = setTimeout(() => setIdle(true), ms) }
    const evs = ['scroll', 'wheel', 'touchstart', 'keydown']
    evs.forEach(e => addEventListener(e, poke, { passive: true }))
    poke()
    return () => { clearTimeout(timer); evs.forEach(e => removeEventListener(e, poke)) }
  }, [ms])
  return idle
}
// The section name in the bottom bar, from the shot index (counts follow content.js).
const SECTION = i => i === 0 ? profile.role : i < CASE_FIRST ? 'Skills' : i < EXP_FIRST ? 'Projects'
  : i < REF_SHOT ? 'Experience' : i === REF_SHOT ? 'References' : 'Contact'

export function HUD() {
  const active = useActiveShot()
  const idle = useIdle(2600)
  const hint = idle && active < SHOT_LAST
  return (
    <div className="hud" aria-hidden="true">
      <p className={`hud-vert ${hint ? 'is-idle' : ''} ${active === 0 ? 'is-first' : ''}`}>Scroll<span className="hud-track"><i /></span></p>
      <p className="hud-title" key={SECTION(active)}>{SECTION(active)}</p>
      <p className="hud-links">
        {links.map(l => <a key={l.label} href={l.href} tabIndex={-1} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{l.label.toLowerCase()}</a>)}
      </p>
    </div>
  )
}
