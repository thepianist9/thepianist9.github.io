import { useSyncExternalStore } from 'react'

/* Which domain is open in the Experience explorer (-1 = overview). Shared by
   the 3D objects and the HTML panel, so either can change it. */
let selected = -1
const listeners = new Set()

export const getSelected = () => selected
export function select(i) {
  selected = i === selected ? -1 : i
  listeners.forEach(l => l())
}
export function clear() {
  if (selected === -1) return
  selected = -1
  listeners.forEach(l => l())
}

/* Clicking anywhere that isn't an object, the panel or another control
   goes back to the overview. 3D objects report their clicks first (they are
   handled on #root, before the click reaches document), so a click that
   picks an object isn't mistaken for a click on empty space. */
let lastObjectClick = 0
export const noteObjectClick = () => { lastObjectClick = performance.now() }
export function installClickAwayReset() {
  const onClick = e => {
    if (selected === -1 || performance.now() - lastObjectClick < 300) return
    if (e.target instanceof Element && e.target.closest('.domain-panel, a, button, input, textarea, label, .nav')) return
    clear()
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}

export const useSelected = () =>
  useSyncExternalStore(l => { listeners.add(l); return () => listeners.delete(l) }, getSelected)
