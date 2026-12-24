import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import * as content from '../site/content.js'
import { CASE_FIRST, EXP_FIRST, REF_SHOT, SHOT_LAST } from '../site/cine/shots.js'

const strings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []

test('every picture and video in content.js exists', () => {
  const files = strings({ ...content }).filter(s => /^(img|video)\//.test(s))
  assert.ok(files.length > 10)
  assert.deepEqual(files.filter(f => !existsSync(new URL(`../public/${f}`, import.meta.url))), [])
})

test('sections on the page are in the same order as the camera shots', () => {
  const app = readFileSync(new URL('../site/App.jsx', import.meta.url), 'utf8')
  const order = [...app.matchAll(/<(Hero|Skills|Work|Road|Voices|Contact) \/>/g)].map(m => m[1])
  assert.deepEqual(order, ['Hero', 'Skills', 'Work', 'Road', 'Voices', 'Contact'])
  assert.equal(EXP_FIRST - CASE_FIRST, content.caseStudies.length)
  assert.equal(REF_SHOT - EXP_FIRST, content.stops.length)
  assert.equal(SHOT_LAST, REF_SHOT + 1)
})

test('a case study with numbers says how they were measured', () => {
  for (const c of content.caseStudies) if (c.numbers) assert.ok(c.measured, c.id)
})
