import { useSyncExternalStore } from 'react'

// The theme lives on <html data-theme>, set before first paint in index.html.
const read = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'

function subscribe(cb) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => mo.disconnect()
}

export const useTheme = () => useSyncExternalStore(subscribe, read)

export function toggleTheme() {
  const next = read() === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = next
  try { localStorage.setItem('theme', next) } catch (e) {}
}

// The 3D scenes take their colours from the same tokens as the CSS.
export const PALETTE = {
  dark:  { bg: '#001524', ink: '#ffecd1', muted: '#8fa3ad', glass: '#ffffff' },
  light: { bg: '#ffecd1', ink: '#001524', muted: '#6b6259', glass: '#ffe6c7' },
}
// The "Sunny Beach Day" palette behind the page (body::before), reused as light.
// ink #001524 · teal #15616D · sand #FFECD1 · orange #FF7D00 · brandy #78290F
export const WASH = { teal: '#15616d', orange: '#ff7d00', brandy: '#78290f', sand: '#ffecd1', ink: '#001524' }

// Skill groups (content.js order): languages, tools, fields. null = ink.
const GROUP = [WASH.teal, null, WASH.brandy]
export const groupColor = i => GROUP[i] ?? null
