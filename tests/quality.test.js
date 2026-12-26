import test from 'node:test'
import assert from 'node:assert/strict'
import { world } from '../site/cine/state.js'

// quality.js reads the browser once, on import; each case loads a fresh copy.
let n = 0
async function load({ cores = 8, search = '' } = {}) {
  const store = {}
  globalThis.matchMedia = () => ({ matches: false })
  globalThis.location = { search }
  globalThis.document = { createElement: () => ({ getContext: () => null }) }
  globalThis.sessionStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) }, removeItem: k => { delete store[k] } }
  Object.defineProperty(globalThis, 'navigator', { value: { hardwareConcurrency: cores, deviceMemory: 8 }, configurable: true })
  return { ...await import(`../site/cine/quality.js?${n++}`), store }
}
const run = (q, fps, seconds) => { for (let i = 0; i < fps * seconds; i++) q.govern(1 / fps) }

test('a fast device climbs to full sharpness', async () => {
  const q = await load(); run(q, 60, 12)
  assert.equal(q.quality().dpr, 2)
})
test('a slow device steps down and stays there', async () => {
  const q = await load(); run(q, 30, 3); assert.ok(q.quality().dpr < 1.5)
  run(q, 60, 20); assert.ok(q.quality().dpr < 1.5); assert.ok('quality' in q.store)
})
test('a screen capped at 30 keeps its sharpness', async () => {
  world.refresh = 30
  const q = await load(); run(q, 30, 20)
  assert.ok(q.quality().dpr >= 1.5)
  world.refresh = 60
})
test('a weak processor starts lower, and ?q= fixes the level', async () => {
  assert.equal((await load({ cores: 2 })).quality().fx, false)
  const q = await load({ search: '?q=0' }); run(q, 60, 20)
  assert.equal(q.quality().dpr, 0.75)
})
