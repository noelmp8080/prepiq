import { describe, it, expect } from 'vitest'
import { changedParts, fromCloud, fromLocal, historyOf, hydrate, mainOf, resolvePart, toCloud, toLocal } from '../workout/persist'

const fresh = () => ({
  section: 'food', track: 'gym', t: { gym: { plan: 'muscle', days: 4, week: 1, done: {} }, home: { plan: 'house', days: 4, week: 1, done: {} } },
  notes: {}, logs: {}, session: null, summary: null, fav: [], set: { level: 'mid', sounds: true }, goals: {}, size: {}, photos: {},
  cali: { goal: 'lose' }, follow: null, home: { steps: {} }, house: null, weights: [], past: [],
})

describe('the three parts', () => {
  it('puts every logged thing in history and nothing else', () => {
    expect(Object.keys(historyOf(fresh())).sort()).toEqual(['logs', 'past', 'size', 'weights'])
  })
  it('keeps the phone-only and on-screen things out of the synced part', () => {
    const main = mainOf({ ...fresh(), session: { at: 1 }, summary: {}, photos: { before: {} } })
    for (const k of ['section', 'session', 'summary', 'follow', 'house', 'photos', 'logs', 'past']) expect(main, k).not.toHaveProperty(k)
    expect(main).toHaveProperty('t')
    expect(main).toHaveProperty('set')
  })
  it('sees which part a change belongs to', () => {
    const a = fresh()
    expect(changedParts(a, { ...a, logs: { squat: [] } })).toMatchObject({ main: false, history: true, device: false })
    expect(changedParts(a, { ...a, fav: ['squat'] })).toMatchObject({ main: true, history: false, device: false })
    expect(changedParts(a, { ...a, session: { at: 1 } })).toMatchObject({ main: false, history: false, device: true })
    expect(changedParts(a, { ...a, summary: {} })).toEqual({ main: false, history: false, device: false, photos: false })
  })
})

describe('newest wins, part by part', () => {
  it('takes the cloud copy only when it is strictly newer', () => {
    expect(resolvePart(100, { at: 200, data: {} })).toBe('pull')
    expect(resolvePart(200, { at: 200, data: {} })).toBe('same')
  })
  /* The case the meal side would lose: a workout logged with no signal. */
  it('sends a workout the account has not seen instead of dropping it', () => {
    expect(resolvePart(300, { at: 200, data: {} })).toBe('push')
    expect(resolvePart(300, null)).toBe('push')
  })
  it('does nothing for a new account on a new phone', () => {
    expect(resolvePart(0, null)).toBe('same')
  })
})

describe('round trips', () => {
  it('survives the device', () => {
    const s = { ...fresh(), section: 'workout', logs: { squat: [{ at: 5, sets: [{ w: 225, r: 5 }] }] }, fav: ['squat'], session: { at: 9 } }
    const back = fromLocal(fresh(), JSON.parse(JSON.stringify(toLocal(s, { main: 7, history: 8 }))), null)
    expect(back.stamps).toEqual({ main: 7, history: 8 })
    expect(back.state.logs.squat[0].sets[0]).toEqual({ w: 225, r: 5 })
    expect(back.state.fav).toEqual(['squat'])
    expect(back.state.session).toEqual({ at: 9 })
    expect(back.state.section).toBe('workout')
  })
  it('survives the cloud, lists inside lists included', () => {
    const part = { cali: { grid: [[1, 2], [3]] } }
    const doc = toCloud(part, 42)
    expect(typeof doc.json).toBe('string')
    expect(fromCloud(doc)).toEqual({ at: 42, data: part })
  })
  it('treats a damaged cloud document as missing', () => {
    expect(fromCloud({ at: 1, json: '{oops' })).toBe(null)
    expect(fromCloud(null)).toBe(null)
    expect(fromCloud({ at: 1 })).toBe(null)
  })
  it('starts empty when the device has nothing', () => {
    const { state, stamps } = fromLocal(fresh(), null, null)
    expect(state.past).toEqual([])
    expect(state.logs).toEqual({})
    expect(stamps).toEqual({ main: 0, history: 0 })
  })
})

describe('hydrate', () => {
  it('fills a setting added after the data was saved', () => {
    const out = hydrate(fresh(), { set: { level: 'new' } })
    expect(out.set).toEqual({ level: 'new', sounds: true })
  })
  it('fills a kind of training added after the data was saved', () => {
    const out = hydrate(fresh(), { t: { gym: { week: 3 } } })
    expect(out.t.gym).toMatchObject({ plan: 'muscle', week: 3 })
    expect(out.t.home.plan).toBe('house')
  })
  it('never restores an open player or a summary', () => {
    const out = hydrate(fresh(), { follow: { c: 1 }, house: { name: 'x' }, summary: { sets: 3 } })
    expect([out.follow, out.house, out.summary]).toEqual([null, null, null])
  })
  it('replaces a broken list or map with an empty one', () => {
    const out = hydrate(fresh(), { past: 'x', logs: [], fav: null })
    expect(out.past).toEqual([])
    expect(out.logs).toEqual({})
    expect(out.fav).toEqual([])
  })
})
