import { useEffect, useRef, useState } from 'react'
import { nav, profile } from '../content'
import { scrollToId } from '../lib/motion'
import { toggleTheme, useTheme } from '../lib/theme'
import { Icon } from './ui'

/* The webild glass pill. On wide screens the section links sit right in the
   pill (one click, nothing hidden); on phones they fold into the + menu. */
export function Nav({ ready }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const pill = useRef(null)
  const theme = useTheme()

  // Highlight the section you are looking at.
  useEffect(() => {
    const io = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    ;['top', ...nav.map(n => n.id)].forEach(id => {
      const el = document.getElementById(id)
      el && io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const outside = e => pill.current && !pill.current.contains(e.target) && setOpen(false)
    const esc = e => e.key === 'Escape' && setOpen(false)
    document.addEventListener('click', outside)
    addEventListener('keydown', esc)
    return () => { document.removeEventListener('click', outside); removeEventListener('keydown', esc) }
  }, [])

  const go = id => e => { e.preventDefault(); setOpen(false); scrollToId(id) }

  return (
    <header className={`nav ${ready ? 'is-ready' : ''}`}>
      <div ref={pill} className={`nav-pill ${open ? 'is-open' : ''}`}>
        <div className="nav-bar">
          <a className="nav-id" href="#top" onClick={go('top')}>
            <span className="nav-avatar"><img src={profile.photo} alt="" /></span>
            <span className="nav-name">{profile.name}</span>
          </a>
          <nav className="nav-inline" aria-label="Sections">
            {nav.map(n => (
              <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className={active === n.id ? 'is-active' : ''}>{n.label}</a>
            ))}
          </nav>
          <button className="nav-toggle theme-toggle" type="button" onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            <Icon name="moon" className="i-moon" /><Icon name="sun" className="i-sun" />
          </button>
          <button className="nav-toggle" id="navToggle" type="button" aria-expanded={open} aria-controls="navMenu"
            aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
            <Icon name="plus" />
          </button>
        </div>
        <div className="nav-menu" id="navMenu">
          <div className="nav-menu-inner">
            <nav className="nav-links" aria-label="Sections">
              {nav.map(n => (
                <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} tabIndex={open ? 0 : -1}>
                  <span>{n.label}</span><Icon name="out" />
                </a>
              ))}
            </nav>
            <a className="btn btn-dark nav-cta" href="#contact" onClick={go('contact')} tabIndex={open ? 0 : -1}>Get in touch</a>
          </div>
        </div>
      </div>
    </header>
  )
}
