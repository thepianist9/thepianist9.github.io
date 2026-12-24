import { contactForm } from '../content'

/* Sends a message from the contact form. With a Formspree ID (content.js)
   it posts there and Formspree emails it on; otherwise it hands back a
   mailto: link that opens the visitor's own email app, pre-filled.

   Resolves to { ok: true } when sent, or { ok: false, mailto } when the
   visitor should finish in their email app instead. */
export function mailtoFor({ name, email, message }) {
  const subject = encodeURIComponent(`Hello from ${name || 'your website'}`)
  const body = encodeURIComponent(`${message}\n\nFrom: ${name}${email ? ` (${email})` : ''}`)
  return `mailto:${contactForm.email}?subject=${subject}&body=${body}`
}

export async function sendMessage(data) {
  const mailto = mailtoFor(data)
  if (!contactForm.formspreeId) return { ok: false, mailto, unconfigured: true }
  try {
    const res = await fetch(`https://formspree.io/f/${contactForm.formspreeId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: data.name, email: data.email, message: data.message,
        _subject: `Website message from ${data.name}`,
      }),
    })
    if (!res.ok) throw new Error(`Formspree ${res.status}`)
    return { ok: true }
  } catch {
    return { ok: false, mailto }
  }
}
