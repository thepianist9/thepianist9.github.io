// Fire confetti from a point on screen (client px). The FX layer listens.
export function confetti(x, y) {
  dispatchEvent(new CustomEvent('confetti', { detail: { x, y } }))
}

// For click handlers: burst from the middle of the clicked element.
export function confettiFrom(e) {
  const r = e.currentTarget.getBoundingClientRect()
  confetti(r.left + r.width / 2, r.top + r.height / 2)
}
