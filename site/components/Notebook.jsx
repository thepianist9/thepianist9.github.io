import { useRef, useState } from 'react'
import { profile, links, contactForm } from '../content'
import { sendMessage } from '../lib/sendMessage'
import { confetti } from '../lib/confetti'
import { Icon, Split } from './ui'

/* The Contact section as an open ring-binder planner: a frosted-glass
   folder with glassy rings over dot-grid pages, a glass card of links on
   the left, and on the right a lined sheet that holds the form. */

export function Contact() {
  return (
    <section className="section" id="contact">
      <div className="wrap">
        <div className="notebook-glow" aria-hidden="true" />
        <div className="notebook" data-reveal>
          <div className="nb-page nb-left">
            <span className="pill sec-pill">Contact</span>
            <Split className="h2 h2-left nb-title" caret={false}>Contact me</Split>
            <p className="nb-lede">
              <strong>Have a project in mind?</strong> Send me a note and I'll get back to you.
            </p>

            <div className="nb-collage">
              <div className="nb-card">
                <span className="nb-tape nb-tape-a" aria-hidden="true" />
                <span className="nb-tape nb-tape-b" aria-hidden="true" />
                <p className="nb-card-label">Find me on</p>
                <div className="nb-links">
                  {links.filter(l => l.icon !== 'mail').map(l => (
                    <a key={l.label} className="glass" href={l.href} target="_blank" rel="noopener noreferrer" data-magnetic>
                      <Icon name={l.icon} />{l.label}
                    </a>
                  ))}
                </div>
                <a className="nb-email" href={`mailto:${contactForm.email}`}>
                  {/* let a long address wrap at the @ rather than mid-word */}
                  {contactForm.email.split('@')[0]}<wbr />@{contactForm.email.split('@')[1]}
                </a>
              </div>
            </div>
          </div>

          <div className="nb-spine" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => <span key={i} className="nb-ring" />)}
          </div>

          <div className="nb-page nb-right">
            <TypewriterForm />
          </div>
        </div>
        <small className="nb-colophon">&copy; {new Date().getFullYear()} {profile.name}. All rights reserved.</small>
      </div>
    </section>
  )
}

/* The form, typed on a sheet of paper. Two short steps
   (who you are, then the message); sending lifts the sheet away and a
   fresh one types the thank-you. */
function TypewriterForm() {
  const [step, setStep] = useState(0)            // 0 who · 1 message · 2 thanks
  const [busy, setBusy] = useState(false)
  const [out, setOut] = useState(false)          // sheet flying out of the roller
  const [result, setResult] = useState(null)     // after sending: { ok, mailto }
  const [name, setName] = useState('')
  const form = useRef()
  const feedEl = useRef()

  // Each new step rolls the paper up a line, like a typewriter's line feed.
  // (Animated in place: remounting would wipe what was already typed.)
  const go = n => {
    setStep(n)
    feedEl.current?.animate(
      [{ transform: 'translateY(26px)', opacity: 0.35 }, { transform: 'none', opacity: 1 }],
      { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }
    )
  }

  const stepValid = () => {
    const fields = [...form.current.querySelectorAll(`[data-step="${step}"] [required]`)]
    const bad = fields.find(f => !f.checkValidity())
    if (bad) { bad.reportValidity(); return false }
    return true
  }

  async function submit(e) {
    e.preventDefault()
    if (!stepValid()) return
    if (step === 0) { go(1); return }
    const data = Object.fromEntries(new FormData(form.current))
    if (data._gotcha) return
    setBusy(true)
    const res = await sendMessage(data)
    setBusy(false)
    setName(data.name)
    setResult(res)
    if (res.unconfigured) location.href = res.mailto  // no Formspree yet: use their email app
    if (res.ok || res.unconfigured) {
      const r = form.current.getBoundingClientRect()
      confetti(r.left + r.width / 2, r.top + r.height * 0.3)
      setOut(true)
      setTimeout(() => { form.current.reset(); setOut(false); go(2) }, 650)
    }
  }

  const again = () => { setResult(null); go(0) }

  return (
    <div className="tw">
      <form ref={form} className={`tw-sheet ${out ? 'is-out' : ''}`} onSubmit={submit}
        noValidate aria-live="polite">
        <div className="tw-feed" ref={feedEl}>
          <p className="tw-head">{step === 2 ? 'Message sent' : 'Say hello'}<span className="tw-caret" aria-hidden="true" /></p>

          <div data-step="0" hidden={step !== 0}>
            <label className="tw-label" htmlFor="tw-name">Name <i>*</i></label>
            <input id="tw-name" className="tw-input" name="name" autoComplete="name" required />
            <label className="tw-label" htmlFor="tw-email">Email <i>*</i></label>
            <input id="tw-email" className="tw-input" type="email" name="email" autoComplete="email" required />
            <div className="tw-actions">
              <button className="btn btn-dark btn-sm" type="submit">Next <Icon name="arrow" /></button>
            </div>
          </div>

          <div data-step="1" hidden={step !== 1}>
            <label className="tw-label" htmlFor="tw-message">Your message <i>*</i></label>
            <textarea id="tw-message" className="tw-input tw-area" name="message" rows="5" required
              placeholder="What would you like to build?" />
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
            <div className="tw-actions">
              <button className="btn btn-soft btn-sm" type="button" onClick={() => go(0)}>Back</button>
              <button className="btn btn-dark btn-sm" type="submit" disabled={busy}>
                {busy ? 'Sending…' : <>Send <Icon name="mail" /></>}
              </button>
            </div>
            {result && !result.ok && !result.unconfigured && (
              <p className="tw-error">
                The typewriter jammed. <a href={result.mailto}>Send it from your email app instead</a>.
              </p>
            )}
          </div>

          {step === 2 && (
            <div className="tw-thanks">
              <p className="tw-typed">Thank you{name ? `, ${name}` : ''}!</p>
              <p className="tw-typed tw-typed-2">
                {result?.unconfigured
                  ? 'Your email app should open with the message ready. Just press send there.'
                  : "Your message is on its way. I'll get back to you super soon."}
              </p>
              <div className="tw-actions">
                <button className="btn btn-soft btn-sm" type="button" onClick={again}>Write another</button>
              </div>
            </div>
          )}

          <p className="tw-sign">{profile.name.split(' ')[0]}</p>
        </div>
      </form>
    </div>
  )
}
