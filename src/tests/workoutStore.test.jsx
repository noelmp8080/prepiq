import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

/* A fake account: sign-in is driven by hand, and the cloud is a map. */
vi.mock('../firebase', () => ({ auth: {}, db: {}, cloudEnabled: true }))
let authCb = null
const cloud = new Map()
const getDoc = vi.fn(async ref => ({ exists: () => cloud.has(ref.path), data: () => cloud.get(ref.path) }))
const setDoc = vi.fn(async (ref, value) => { cloud.set(ref.path, value) })
vi.mock('firebase/firestore', () => ({
  doc: (_db, ...s) => ({ path: s.join('/') }),
  getDoc: (...a) => getDoc(...a),
  setDoc: (...a) => setDoc(...a),
  collection: vi.fn(), getDocs: vi.fn(async () => ({ docs: [] })), deleteDoc: vi.fn(),
}))
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_a, cb) => { authCb = cb; return () => {} },
  signInWithEmailAndPassword: vi.fn(), createUserWithEmailAndPassword: vi.fn(), signOut: vi.fn(),
}))

const { AppStoreProvider } = await import('../store/useAppStore')
const { WorkoutProvider, useWorkout, WORKOUT_KEY } = await import('../workout/store')
const { lsKey, removeLocalLogs } = await import('../store/storeLogic')
const { toCloud, toLocal } = await import('../workout/persist')

let host, root, W
function Probe() { W = useWorkout(); return null }
async function mount(user) {
  host = document.createElement('div'); document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<AppStoreProvider><WorkoutProvider><Probe /></WorkoutProvider></AppStoreProvider>) })
  await act(async () => { await authCb(user) })
  await act(async () => { await Promise.resolve() })
}
const local = uid => JSON.parse(localStorage.getItem(lsKey(uid, WORKOUT_KEY)))
const PLAN = 'users/u1/workout/main', HISTORY = 'users/u1/workout/history'

beforeEach(() => { localStorage.clear(); cloud.clear(); getDoc.mockClear(); setDoc.mockClear(); vi.useFakeTimers({ shouldAdvanceTime: true }) })
afterEach(() => { act(() => root?.unmount()); host?.remove(); root = null; vi.useRealTimers() })

/** Do the first workout of the week: tick every set, then finish. */
async function doWorkout() {
  await act(async () => { W.start(W.week[0], 'Push day') })
  const items = W.s.session.items
  await act(async () => { W.patch(o => ({ session: { ...o.session, items: o.session.items.map(it => ({ ...it, sets: it.sets.map(q => ({ ...q, ok: true })) })) } })) })
  await act(async () => { W.finish() })
  return items
}

describe('a new account', () => {
  it('starts with no lifts, no workouts and no body weight', async () => {
    await mount(null)
    expect(W.s.logs).toEqual({})
    expect(W.s.past).toEqual([])
    expect(W.s.weights).toEqual([])
    expect(W.s.fav).toEqual([])
    expect(W.week.every(d => !d.done)).toBe(true)
    /* and the calorie estimate still works without a body weight */
    expect(W.calories(45)).toBeGreaterThan(0)
  })
  it('opens in Food, where the app has always opened', async () => {
    await mount(null)
    expect(W.s.section).toBe('food')
  })
})

describe('logging a workout', () => {
  it('records every set in pounds, marks the day done and shows a summary', async () => {
    await mount(null)
    const items = await doWorkout()
    expect(W.s.session).toBe(null)
    expect(W.s.past).toHaveLength(1)
    expect(W.s.past[0].name).toBe('Push day')
    expect(W.week[0].done).toBe(true)
    expect(W.s.summary.sets).toBe(items.reduce((n, it) => n + it.sets.length, 0))
    for (const it of items) expect(W.history(it.id), it.id).toHaveLength(1)
    const lifted = items.find(it => it.sets[0].w > 0)
    expect(W.last(lifted.id)[0]).toEqual({ w: lifted.sets[0].w, r: lifted.sets[0].r })
  })

  it('is on the device at once, signed out', async () => {
    await mount(null)
    await doWorkout()
    const doc = local(null)
    expect(doc.history.past).toHaveLength(1)
    expect(doc.stamps.history).toBeGreaterThan(0)
    expect(setDoc).not.toHaveBeenCalled()
  })

  it('is still there after the app is closed and opened', async () => {
    await mount(null)
    const items = await doWorkout()
    act(() => root.unmount()); host.remove()
    await mount(null)
    expect(W.s.past).toHaveLength(1)
    expect(W.history(items[0].id)).toHaveLength(1)
    expect(W.week[0].done).toBe(true)
    expect(W.s.summary).toBe(null)                  // the summary is not shown twice
  })

  it('keeps a workout in progress through a reload', async () => {
    await mount(null)
    await act(async () => { W.start(W.week[0], 'Push day') })
    act(() => root.unmount()); host.remove()
    await mount(null)
    expect(W.s.session?.name).toBe('Push day')
  })

  /* Reset removes every key starting `log_`. Workouts must not be one. */
  it('is not wiped by clearing the meal logs', async () => {
    await mount(null)
    await doWorkout()
    removeLocalLogs(null)
    expect(local(null).history.past).toHaveLength(1)
  })
})

describe('the account', () => {
  it('gets the workout a moment later, in one write per part', async () => {
    await mount({ uid: 'u1' })
    await doWorkout()
    expect(cloud.has(HISTORY)).toBe(false)          // not on every tap
    await act(async () => { vi.advanceTimersByTime(1500) })
    expect(JSON.parse(cloud.get(HISTORY).json).past).toHaveLength(1)
    expect(JSON.parse(cloud.get(PLAN).json).t.gym.done).toEqual({ 0: true })
    expect(setDoc.mock.calls.filter(c => c[0].path === HISTORY)).toHaveLength(1)
  })

  it('never sends the photos or the workout in progress', async () => {
    await mount({ uid: 'u1' })
    await act(async () => { W.patch({ photos: { before: { src: 'data:x', at: 1 } }, fav: ['squat'] }) })
    await act(async () => { W.start(W.week[0], 'Push day') })
    await act(async () => { vi.advanceTimersByTime(1500) })
    const sent = JSON.parse(cloud.get(PLAN).json)
    expect(sent.fav).toEqual(['squat'])
    expect(sent).not.toHaveProperty('photos')
    expect(sent).not.toHaveProperty('session')
  })

  it('gives a second phone the history', async () => {
    cloud.set(HISTORY, toCloud({ logs: {}, past: [{ at: 5, name: 'Leg day', min: 50, sets: 15, lbs: 9000 }], weights: [{ at: 5, w: 186 }], size: {} }, 500))
    await mount({ uid: 'u1' })
    expect(W.s.past[0].name).toBe('Leg day')
    expect(W.s.weights[0].w).toBe(186)
    expect(local('u1').stamps.history).toBe(500)
    /* and it is not sent straight back */
    await act(async () => { vi.advanceTimersByTime(1500) })
    expect(setDoc).not.toHaveBeenCalled()
  })

  /* THE ONE THAT MATTERS. Logged with no signal, so the account still
     has the older copy. Opening the app must not put the old copy back. */
  it('keeps a workout logged offline and sends it up', async () => {
    const mine = [{ at: 900, name: 'Pull day', min: 48, sets: 16, lbs: 12000 }]
    const base = { section: 'workout', session: null, track: 'gym' }
    localStorage.setItem(lsKey('u1', WORKOUT_KEY), JSON.stringify(toLocal({ ...base, logs: {}, past: mine, weights: [], size: {} }, { main: 0, history: 900 })))
    localStorage.setItem('prepiq_last_uid', JSON.stringify('u1'))
    cloud.set(HISTORY, toCloud({ logs: {}, past: [], weights: [], size: {} }, 400))
    await mount({ uid: 'u1' })
    expect(W.s.past).toEqual(mine)
    expect(JSON.parse(cloud.get(HISTORY).json).past).toEqual(mine)
    expect(cloud.get(HISTORY).at).toBe(900)
  })

  it('shows a failed save in the app banner instead of hiding it', async () => {
    setDoc.mockRejectedValueOnce(Object.assign(new Error('offline'), { code: 'unavailable' }))
    let errors = null
    const { useAppStore } = await import('../store/useAppStore')
    function Banner() { errors = useAppStore().syncErrors; return null }
    host = document.createElement('div'); document.body.appendChild(host)
    root = createRoot(host)
    await act(async () => { root.render(<AppStoreProvider><WorkoutProvider><Probe /><Banner /></WorkoutProvider></AppStoreProvider>) })
    await act(async () => { await authCb({ uid: 'u1' }) })
    await act(async () => { W.fav('squat') })
    await act(async () => { vi.advanceTimersByTime(1500) })
    await act(async () => { await Promise.resolve() })
    expect(Object.keys(errors)).toEqual(['workout plan'])
    expect(local('u1').main.fav).toEqual(['squat'])   // and the phone still has it
  })

  it('keeps two accounts on one phone apart', async () => {
    await mount({ uid: 'u1' })
    await doWorkout()
    await act(async () => { await authCb({ uid: 'u2' }) })
    await act(async () => { await Promise.resolve() })
    expect(W.s.past).toEqual([])
    await act(async () => { await authCb({ uid: 'u1' }) })
    await act(async () => { await Promise.resolve() })
    expect(W.s.past).toHaveLength(1)
  })
})
