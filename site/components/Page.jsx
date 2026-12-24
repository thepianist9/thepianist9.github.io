import { useState } from 'react'
import { profile, links, skills, experience, projects, activeDomains } from '../content'
import { sendMessage } from '../lib/sendMessage'

export function Intro() {
  return (
    <section className="intro" id="top">
      <div className="container intro-grid">
        <div className="intro-copy">
          <p className="eyebrow">{profile.role} · {profile.badge}</p>
          <h1 className="name">{profile.name}</h1>
          <p className="statement">{profile.statement}</p>
          <p className="summary">{profile.summary}</p>
          <ul className="link-list">
            {links.map(l => (
              <li key={l.label}><a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{l.label}</a></li>
            ))}
          </ul>
        </div>
        <img className="portrait" src={profile.photo} alt={`Portrait of ${profile.name}`} width="320" height="400" />
      </div>
    </section>
  )
}

function SectionHead({ index, title, children }) {
  return (
    <header className="section-head">
      <span className="section-index">{index}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  )
}

export function Work() {
  return (
    <section className="section" id="work">
      <div className="container">
        <SectionHead index="01" title="Selected work">
          AR and VR applications, data visualisation, machine learning and 3D for the web.
        </SectionHead>
        <div className="project-grid">
          {projects.map(p => (
            <article className="project" key={p.title}>
              <div className="project-media">
                <img src={p.image} alt={`Screenshot of ${p.title}`} loading="lazy" />
              </div>
              <p className="meta">{p.tag}</p>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <p className="tech">{p.tags.join(' · ')}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Experience() {
  return (
    <section className="section" id="experience">
      <div className="container">
        <SectionHead index="02" title="Experience" />
        <ol className="timeline">
          {experience.map(x => (
            <li className="role" key={x.company + x.position}>
              <p className="role-when">{x.duration}</p>
              <div className="role-body">
                <h3>
                  {x.position},{' '}
                  {x.link ? <a href={x.link} target="_blank" rel="noreferrer">{x.company}</a> : x.company}
                </h3>
                <ul>{x.tasks.map(t => <li key={t}>{t}</li>)}</ul>
                <p className="tech">{x.tags.join(' · ')}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Skills() {
  const rows = [...skills, { group: 'Sectors', items: activeDomains.map(d => d.name) }]
  return (
    <section className="section" id="skills">
      <div className="container">
        <SectionHead index="03" title="Skills" />
        <dl className="skill-table">
          {rows.map(g => (
            <div key={g.group}>
              <dt>{g.group}</dt>
              <dd>{g.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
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
    const data = Object.fromEntries(new FormData(form))
    setStatus({ state: 'sending' })
    const res = await sendMessage(data)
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
      <div className="container contact-grid">
        <div>
          <SectionHead index="04" title="Contact">
            For project enquiries, collaborations or roles in XR and real-time 3D, email me or use the form.
          </SectionHead>
          {email && <a className="email-link" href={email.href}>{email.href.replace('mailto:', '')}</a>}
          <ul className="link-list">
            {links.filter(l => l !== email).map(l => (
              <li key={l.label}><a href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>
            ))}
          </ul>
        </div>
        <form className="contact-form" onSubmit={submit}>
          <label>
            <span>Name</span>
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            <span>Email</span>
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            <span>Message</span>
            <textarea name="message" rows="6" required />
          </label>
          <div className="form-foot">
            <button type="submit" className="button" disabled={status.state === 'sending'}>
              {status.state === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <p className="form-status" role="status">
              {status.state === 'sent' && 'Thanks — your message has been sent.'}
              {status.state === 'fallback' && <>Couldn't send from here. <a href={status.mailto}>Open it in your email app</a>.</>}
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-row">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  )
}
