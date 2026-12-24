import { Fragment } from 'react'

// Heading whose words ink in one by one as it scrolls into view (motion.js),
// ending in a blinking typewriter cursor.
export function Split({ as: Tag = 'h2', className = 'h2', caret = true, children }) {
  const words = String(children).trim().split(/\s+/)
  return (
    <Tag className={className} data-split aria-label={words.join(' ')}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden="true"><span className="wi">{w}</span></span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
      {caret && <span className="type-caret" aria-hidden="true" />}
    </Tag>
  )
}

export function Chips({ items }) {
  return <ul className="chips">{items.map(t => <li className="chip" key={t}>{t}</li>)}</ul>
}

const PATHS = {
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M7.5 10.5v6M7.5 7.5v.01M11.5 16.5v-6M11.5 13a2.5 2.5 0 0 1 5 0v3.5" /></>,
  github: <path d="M9 19c-4 1.4-4-2.5-6-3m12 5v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.2-1.5 6.2-6.7A5.2 5.2 0 0 0 18.9 3a4.9 4.9 0 0 0-.1-3.7s-1.1-.3-3.6 1.4a12.3 12.3 0 0 0-6.4 0C6.3-1 5.2-.7 5.2-.7A4.9 4.9 0 0 0 5.1 3 5.2 5.2 0 0 0 3.7 6.8c0 5.2 3.2 6.4 6.2 6.7a3.4 3.4 0 0 0-.9 2.6V20" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 5 8-5" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  out: <path d="M7 17 17 7M9 7h8v8" />,
  moon: <path d="M20.2 13.9A8.2 8.2 0 1 1 10.1 3.8a6.4 6.4 0 0 0 10.1 10.1Z" />,
  sun: <><circle cx="12" cy="12" r="4.1" /><path d="M12 2.5v2.3M12 19.2v2.3M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  // Domains
  car: <><path d="M5 16V11.5L7 7h10l2 4.5V16" /><path d="M3 16h18v2.5H3z" /><circle cx="7.5" cy="13" r="1" /><circle cx="16.5" cy="13" r="1" /><path d="M5 11.5h14" /></>,
  medical: <><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M12 8v8M8 12h8" /></>,
  education: <><path d="m2.5 9.5 9.5-5 9.5 5-9.5 5z" /><path d="M6.5 11.6V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.4M21.5 9.5v5" /></>,
  construction: <><path d="M4 20h16M6 20V10M6 10l12-5v4M6 10h14M18 9v4" /><path d="M16.5 13h3l-1.5 3z" /></>,
  tourism: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>,
  fitness: <path d="M3 12h2M19 12h2M7 7v10M17 7v10M5 9v6M19 9v6M7 12h10" />,
  gaming: <><path d="M7 8h10a4 4 0 0 1 3.9 4.9l-.8 3.4a2.2 2.2 0 0 1-3.8 1L14.5 15h-5l-1.8 2.3a2.2 2.2 0 0 1-3.8-1l-.8-3.4A4 4 0 0 1 7 8z" /><path d="M8 10.5v3M6.5 12h3M15.5 11h.01M17.5 13h.01" /></>,
}

export function Icon({ name, className }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true">{PATHS[name]}</svg>
}

/* ───────── Scrapbook bits ─────────
   Little hand-made touches: margin notes in pastel pen with a doodled
   arrow, marker scribbles under headings, washi tape, stickers, stars. */

// A handwritten margin note. `arrow` says which way its doodled arrow points.
export function Note({ children, arrow = 'down', className = '', tint = 'violet' }) {
  return (
    <span className={`note note-${tint} note-arrow-${arrow} ${className}`} aria-hidden="true">
      <span className="note-text">{children}</span>
      <svg className="note-arrow" viewBox="0 0 60 50">
        <path d="M6 6 C 22 4, 40 14, 44 38" />
        <path d="M34 32 L44 40 L50 28" />
      </svg>
    </span>
  )
}

// A marker scribble to underline a heading.
export function Scribble({ tint = 'ribbon' }) {
  return (
    <svg className={`scribble scribble-${tint}`} viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 15 C 40 6, 80 20, 120 12 S 200 6, 240 14 S 286 16, 296 9" />
    </svg>
  )
}

export function Tape({ tint = 'violet', className = '' }) {
  return <span className={`tape tape-${tint} ${className}`} aria-hidden="true" />
}

export function Sticker({ children, tint = 'blue', className = '' }) {
  return <span className={`sticker sticker-${tint} ${className}`} aria-hidden="true">{children}</span>
}

export function Star({ className = '' }) {
  return (
    <svg className={`doodle-star ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5 14.6 9l6.9.4-5.3 4.4 1.8 6.7L12 16.8 6 20.5l1.8-6.7L2.5 9.4 9.4 9z" />
    </svg>
  )
}
