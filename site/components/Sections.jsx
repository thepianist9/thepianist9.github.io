import { useEffect, useState } from 'react'
import { profile, links, skills, activeDomains, projects } from '../content'
import { scrollToId } from '../lib/motion'
import { getCard } from '../three/anchors'
import { groupColor } from '../lib/theme'
import { select, useSelected, installClickAwayReset } from '../lib/selection'
import { sendMessage } from '../lib/sendMessage'
import { Chips, Icon, Note } from './ui'
import { Stage } from '../three/Stage'

const jump = id => e => { e.preventDefault(); scrollToId(id) }

// Text between *asterisks* is set in italic.
const emphasis = text => text.split('*').map((t, i) => i % 2 ? <em key={i}>{t}</em> : t)

function SectionHead({ index, label, title, children }) {
  return (
    <header className="sec-head">
      <span className="sec-index" data-reveal>{index} · {label}</span>
      <h2 className="h2" data-reveal>{title}</h2>
      {children && <p className="sub" data-reveal>{children}</p>}
    </header>
  )
}

export function Hero() {
  return (
    <section className="hero section" id="top">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="hero-eyebrow" data-reveal>{profile.name} · {profile.role}</p>
          <h1 className="display" data-reveal data-reveal-delay="60">{emphasis(profile.statement)}</h1>
          <p className="lede" data-reveal data-reveal-delay="120">{profile.summary}</p>
          <div className="hero-actions" data-reveal data-reveal-delay="180">
            <a className="btn btn-dark btn-lg" href="#projects" onClick={jump('projects')}>
              View selected work <Icon name="arrow" />
            </a>
            <a className="btn btn-soft" href="#contact" onClick={jump('contact')}>Get in touch</a>
          </div>
          <ul className="hero-links" data-reveal data-reveal-delay="220">
            {links.map(l => (
              <li key={l.label}>
                <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="hero-art">
          <Note arrow="down-right" className="note-hero">psst… drag me!</Note>
          <Stage id="hero-stage" className="hero-stage" hint="Drag to tilt" />
        </div>
      </div>
    </section>
  )
}

export function Experience() {
  return (
    <section className="section has-paper" id="experience">
      <div className="wrap">
        <div className="paper-sheet" aria-hidden="true" />
        <SectionHead index="01" label="Experience" title="Industries I've built for">
          Immersive software for automotive, healthcare, education, construction and tourism.
          Select an industry to see the work.
        </SectionHead>
        <div className="explorer" data-stagger>
          <div className="domain-art">
            <Stage id="domain-stage" className="domain-stage" hint="Select an object" hintIcon="tap" />
          </div>
          <DomainPanel />
        </div>
      </div>
    </section>
  )
}

/* The HTML half of the explorer. With nothing picked it lists every domain
   as a button; with one picked it shows that domain's projects. */
function DomainPanel() {
  const sel = useSelected()
  useEffect(installClickAwayReset, [])
  const d = activeDomains[sel]
  return (
    <div className="panel domain-panel" data-reveal aria-live="polite">
      {!d ? (
        <>
          <h3 className="domain-panel-title">Industries</h3>
          <p className="domain-panel-sub">Select an object or an industry below.</p>
          <ul className="domain-picks">
            {activeDomains.map((x, i) => (
              <li key={x.name}>
                <button type="button" className="domain-pick" style={{ '--tint': x.tint }} onClick={() => select(i)}>
                  <span className="domain-icon"><Icon name={x.icon} /></span>
                  <span className="domain-pick-name">{x.name}</span>
                  <span className="domain-pick-count">{x.work.length} {x.work.length === 1 ? 'project' : 'projects'}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="domain" style={{ '--tint': d.tint }} key={d.name}>
          <button type="button" className="domain-back" onClick={() => select(-1)}>
            <Icon name="arrow" /> All industries
          </button>
          <div className="domain-head">
            <span className="domain-icon"><Icon name={d.icon} /></span>
            <div>
              <h3>{d.name}</h3>
              <p>{d.blurb}</p>
            </div>
          </div>
          <ul className="domain-work">
            {d.work.map(w => (
              <li key={w.title}>
                <div className="work-head">
                  <span className="work-logo">
                    {w.logo ? <img src={w.logo} alt={`${w.org} logo`} /> : <Icon name={d.icon} />}
                  </span>
                  <div>
                    <h4>{w.title}</h4>
                    <p className="domain-org">{w.org}{w.when && <> · {w.when}</>}</p>
                  </div>
                </div>
                <p>{w.text}</p>
                <Chips items={w.tags} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export function Projects() {
  return (
    <section className="section has-paper" id="projects">
      <div className="wrap">
        <div className="paper-sheet" aria-hidden="true" />
        <SectionHead index="02" label="Work" title="Selected work">
          AR and VR applications, data visualisation, machine learning and 3D for the web.
        </SectionHead>
        <div className="work-grid" data-stagger>
          {projects.map((p, i) => (
            <article className="work" key={p.title} data-reveal>
              <div className="work-media" id={`card-${i}`}
                onPointerMove={e => cardHover(i, e, true)} onPointerLeave={e => cardHover(i, e, false)}>
                <img src={p.image} alt={`Screenshot of ${p.title}`} loading="lazy" />
                <span className="tag">{p.tag}</span>
              </div>
              <div className="work-body">
                <h3 className="work-title">{p.title}</h3>
                <p className="work-copy">{p.description}</p>
                <Chips items={p.tags} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Toolset() {
  return (
    <section className="section has-paper" id="toolset">
      <div className="wrap">
        <div className="paper-sheet" aria-hidden="true" />
        <SectionHead index="03" label="Skills" title="Skills and tools">
          Languages, frameworks and fields I work in. Colours match the 3D word cloud.
        </SectionHead>
        <div className="tool-grid" data-stagger>
          <div className="tool-art">
            <Stage id="cloud-stage" className="tool-stage" hint="Drag to rotate" />
          </div>
          <div className="panel tool-list" data-reveal>
            {skills.map((g, i) => (
              <div key={g.group}>
                <h3><i className="key" style={{ background: groupColor(i) || 'var(--ink)' }} />{g.group}</h3>
                <Chips items={g.items} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const [status, setStatus] = useState({ state: 'idle' })
  const email = links.find(l => l.icon === 'mail')

  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus({ state: 'sending' })
    const res = await sendMessage(Object.fromEntries(new FormData(form)))
    if (res.ok) {
      form.reset()
      setStatus({ state: 'sent' })
    } else {
      setStatus({ state: 'fallback', mailto: res.mailto })
      location.href = res.mailto
    }
  }

  return (
    <section className="section" id="contact">
      <div className="wrap">
        <div className="panel contact-panel" data-reveal>
          <div className="contact-info">
            <span className="sec-index">04 · Contact</span>
            <h2 className="h2">Let's talk</h2>
            <p className="sub">
              For project enquiries, collaborations or roles in XR and real-time 3D, email me or use the form.
            </p>
            {email && <a className="contact-email" href={email.href}>{email.href.replace('mailto:', '')}</a>}
            <ul className="hero-links">
              {links.filter(l => l !== email).map(l => (
                <li key={l.label}><a href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>
              ))}
            </ul>
          </div>
          <form className={`form contact-form${status.state === 'sent' ? ' is-sent' : ''}`} onSubmit={submit}>
            <label><span>Name</span><input name="name" autoComplete="name" required /></label>
            <label><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
            <label><span>Message</span><textarea name="message" rows="5" required /></label>
            <div className="form-foot">
              <button type="submit" className="btn btn-dark" disabled={status.state === 'sending'}>
                {status.state === 'sending' ? 'Sending…' : status.state === 'sent' ? 'Sent' : 'Send message'}
              </button>
              <p className="form-status" role="status">
                {status.state === 'sent' && 'Thanks, your message has been sent.'}
                {status.state === 'fallback' && <>Couldn't send from here. <a href={status.mailto}>Open it in your email app</a>.</>}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <a href="#top" onClick={jump('top')}>Back to top</a>
      </div>
    </footer>
  )
}

// Tell the WebGL card where the pointer is, so its ripple starts there.
function cardHover(i, e, on) {
  const r = e.currentTarget.getBoundingClientRect()
  const c = getCard(i)
  c.hover = on
  c.u = (e.clientX - r.left) / r.width
  c.v = 1 - (e.clientY - r.top) / r.height
}
