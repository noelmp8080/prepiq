import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db, cloudEnabled } from '../firebase'
import { useAppStore } from '../store/useAppStore'
import { lsKey, loadLS, saveLS } from '../store/storeLogic'
import { byId, planById, plansFor, scheduleFor, idsFor, goalOf, round5, est1RM, phasesOf, LEVELS, minutesFor } from './exercises'
import { CALI, minePlan } from './cali'
import { FAMILIES, HOME, familyOf, homePlan, moveAt, stepBy } from './home'
import { changedParts, fromCloud, fromLocal, historyOf, hydrate, mainOf, resolvePart, toCloud, toLocal } from './persist'

const Ctx = createContext(null)
/* NOT `log_…`: Reset removes every key on the device that starts with it. */
export const WORKOUT_KEY = 'workout'
export const PHOTOS_KEY = 'workout_photos'
const dowNow = () => (new Date().getDay() + 6) % 7
export const DEFAULTS = { level: 'mid', smart: true, rest: 0, warm: true, stretch: true, sounds: true, showMin: true, showCal: true, showMuscle: true }
const T0 = (plan, days, week = 1, done = {}) => ({ plan, days, week, done, moved: {}, swaps: {}, custom: {} })
/* A NEW ACCOUNT STARTS EMPTY: no lifts, no workouts, no body weight.
   The plans below are only where each kind of training begins. */
export const fresh = () => ({
  section: 'food', track: 'gym',
  t: { gym: T0('muscle', 4), cali: T0('mine', 4), mil: T0('army', 3), home: T0('house', 4) },
  notes: {}, logs: {}, session: null, summary: null, fav: [], set: DEFAULTS, goals: {}, size: {}, photos: {},
  cali: CALI, follow: null, home: HOME, house: null, weights: [], past: [],
})
const readLocal = uid => fromLocal(fresh(), loadLS(lsKey(uid, WORKOUT_KEY), null), loadLS(lsKey(uid, PHOTOS_KEY), null))
/* Used for calories until a body weight has been logged. */
const ASSUMED_LB = 180

/* A longer hold wins, but a run is better when it is shorter. */
const beats = (a, b) => a.w > b.w || (a.w === b.w && (a.u === 'min' ? a.r < b.r : a.r > b.r))
export const bestOf = (sets = []) => sets.reduce((b, s) => (!b || beats(s, b) ? s : b), null)
export const amount = s => (s.u ? `${s.r} ${s.u}` : `${s.r}`)
export const setText = s => (!s ? 'Not done yet' : s.w ? `${s.w} lb × ${amount(s)}` : s.u ? amount(s) : `${s.r} reps`)

/** The plan a section is on, including the two that are built from your choices. */
export const planFor = (t, s) => (t.plan === 'mine' ? minePlan(s.cali, s.set.level) : t.plan === 'house' ? homePlan(s.home, s.set.level, t.week, t.days) : planById[t.plan])

export function WorkoutProvider({ children }) {
  const { user, bootScope, cloudWrite } = useAppStore()
  /* Whose data this is. Before sign-in resolves, the device's last answer. */
  const scope = user === undefined ? bootScope : (user?.uid ?? null)
  const [boot] = useState(() => ({ scope, ...readLocal(scope) }))
  const [s, setS] = useState(boot.state)
  const [today, setToday] = useState(dowNow)

  /* ── SAVING ──────────────────────────────────────────────────────
     Device first, on every change. The cloud a moment later, so ticking
     five sets in a row is one write, not five. See persist.js. */
  const mem = useRef({ scope: boot.scope, state: boot.state, stamps: boot.stamps, adopting: false, dirty: {}, timer: null })
  const flush = useCallback(() => {
    const m = mem.current
    clearTimeout(m.timer); m.timer = null
    if (!m.scope) { m.dirty = {}; return }
    if (m.dirty.main) cloudWrite(m.scope, ['workout', 'main'], toCloud(mainOf(m.state), m.stamps.main), 'workout plan')
    if (m.dirty.history) cloudWrite(m.scope, ['workout', 'history'], toCloud(historyOf(m.state), m.stamps.history), 'workout history')
    m.dirty = {}
  }, [cloudWrite])

  useEffect(() => {
    const m = mem.current
    if (m.state === s) return
    const ch = changedParts(m.state, s), now = Date.now()
    m.state = s
    if (m.adopting) m.adopting = false              // came from the cloud or another scope: already stamped
    else {
      if (ch.main) { m.stamps = { ...m.stamps, main: now }; m.dirty.main = true }
      if (ch.history) { m.stamps = { ...m.stamps, history: now }; m.dirty.history = true }
    }
    if (ch.main || ch.history || ch.device) saveLS(lsKey(m.scope, WORKOUT_KEY), toLocal(s, m.stamps))
    if (ch.photos) saveLS(lsKey(m.scope, PHOTOS_KEY), s.photos)
    if (m.dirty.main || m.dirty.history) { clearTimeout(m.timer); m.timer = setTimeout(flush, 1200) }
  }, [s, flush])

  /* Read the account's copy and keep whichever is newer, part by part. */
  const syncCloud = useCallback(async uid => {
    if (!uid || !cloudEnabled) return
    try {
      const [a, b] = await Promise.all([getDoc(doc(db, 'users', uid, 'workout', 'main')), getDoc(doc(db, 'users', uid, 'workout', 'history'))])
      const m = mem.current
      if (m.scope !== uid) return                     // signed out while reading
      const cloud = { main: fromCloud(a.exists() ? a.data() : null), history: fromCloud(b.exists() ? b.data() : null) }
      const pull = {}
      for (const part of ['main', 'history']) {
        const what = resolvePart(m.stamps[part], cloud[part])
        if (what === 'pull') { Object.assign(pull, cloud[part].data); m.stamps = { ...m.stamps, [part]: cloud[part].at } }
        else if (what === 'push') m.dirty[part] = true
      }
      if (Object.keys(pull).length) {
        m.adopting = true
        setS(o => hydrate(fresh(), { ...o, ...pull, section: o.section, session: o.session, photos: o.photos, follow: o.follow, house: o.house, summary: o.summary }))
      }
      if (m.dirty.main || m.dirty.history) flush()
    } catch (e) { console.error('[workout sync]', e) }
  }, [flush])

  /* Signing in or out changes whose data this is. */
  useEffect(() => {
    const m = mem.current
    if (m.scope !== scope) {
      flush()
      const next = readLocal(scope)
      m.scope = scope; m.stamps = next.stamps; m.adopting = true; m.dirty = {}
      setS(o => ({ ...next.state, section: o.section }))
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the account's copy, which may replace this one
    if (user) syncCloud(user.uid)
  }, [scope, user, flush, syncCloud])

  /* Coming back to the app: the day may have changed, and another device
     may have logged a workout. Leaving it: send what is waiting. */
  useEffect(() => {
    const seen = () => {
      if (document.visibilityState === 'hidden') return flush()
      setToday(dowNow())
      if (mem.current.scope && !mem.current.timer) syncCloud(mem.current.scope)
    }
    document.addEventListener('visibilitychange', seen)
    window.addEventListener('pagehide', flush)
    return () => { document.removeEventListener('visibilitychange', seen); window.removeEventListener('pagehide', flush) }
  }, [flush, syncCloud])

  const patch = useCallback(p => setS(o => ({ ...o, ...(typeof p === 'function' ? p(o) : p) })), [])

  /* Each section keeps its own plan, week and swaps. The history is shared. */
  const T = s.t[s.track], plan = useMemo(() => planFor(T, s), [T, s])
  const patchT = useCallback(p => setS(o => ({ ...o, t: { ...o.t, [o.track]: { ...o.t[o.track], ...(typeof p === 'function' ? p(o.t[o.track]) : p) } } })), [])
  const S = s.set, phases = phasesOf(plan), phase = phases[T.week - 1] || phases[0], push = S.smart ? phase : phases[0]
  /* One set less on a day when the check-in said to go easy. */
  const easy = s.track === 'cali' && s.cali.check?.day === new Date().toDateString() && s.cali.check.advice === 'easy' ? 1 : 0
  const restSec = S.rest || plan.rest
  const goal = useCallback(id => {
    const g = goalOf(byId[id], plan)
    return g.unit === 'rep' ? { ...g, sets: Math.max(2, g.sets + push.sets + LEVELS[S.level][2] - easy) } : g
  }, [plan, push, S.level, easy])
  const week = useMemo(() => scheduleFor(plan, T.days).map(([d, id], i) => ({
    i, id, day: T.moved[i] ?? d, done: !!T.done[i], ids: T.custom?.[i] || (plan.ids ? [...new Set(plan.ids[i].map(k => T.swaps[k] || k))] : idsFor(id, T.swaps)),
  })), [T, plan])
  const next = week.find(w => !w.done) || null

  const history = id => s.logs[id] || []
  const best = id => bestOf(history(id).flatMap(l => l.sets))
  const last = id => history(id).at(-1)?.sets
  /* Last time's numbers, moved up when every set hit the top of the range,
     then scaled for the week of the plan. */
  const weightFor = useCallback(id => {
    const x = byId[id], g = goalOf(x, plan), prev = (s.logs[id] || []).at(-1)
    if (!x.w) return 0
    if (!S.smart && prev) return Math.max(...prev.sets.map(q => q.w))
    let w = prev ? Math.max(...prev.sets.map(q => q.w)) / (prev.f || 1) : x.w * LEVELS[S.level][3]
    if (prev?.planId === plan.id) { if (g.unit === 'rep' && prev.sets.every(q => q.r >= g.hi)) w += x.up } else w *= plan.scale || 1
    return Math.max(5, round5(w * push.f))
  }, [s.logs, plan, S.smart, S.level, push])
  const startSets = useCallback(id => {
    const g = goal(id), u = g.unit === 'rep' ? {} : { u: g.unit }
    return Array.from({ length: g.sets }, () => ({ w: weightFor(id), r: Math.round((g.lo + g.hi) / 2), ...u, ok: false }))
  }, [goal, weightFor])
  const minutes = ids => minutesFor(ids, { ...plan, rest: restSec }, goal) + (S.warm ? 4 : 0) + (S.stretch ? 5 : 0)
  /* About 5 METs for lifting, at the latest body weight. */
  const calories = (min, met = 5) => Math.round(min * met * 3.5 * ((s.weights.at(-1)?.w ?? ASSUMED_LB) / 2.2046) / 200 / 5) * 5

  const start = (w, name, short) => {
    const ids = short ? w.ids.slice(0, 3) : w.ids
    patch({ session: { wi: w.i, name, track: s.track, rest: restSec, prep: { warm: S.warm ? 0 : null, stretch: S.stretch ? 0 : null }, at: Date.now(), cur: null, items: ids.map(id => ({ id, goal: goal(id), sets: startSets(id) })) } })
  }
  const startSingle = q => patch({ session: { wi: null, name: q.name, note: q.note, track: q.track, rest: S.rest || q.rest, prep: { warm: S.warm ? 0 : null, stretch: S.stretch ? 0 : null }, at: Date.now(), cur: null, items: q.items.map(a => {
    const unit = goalOf(byId[a.id], plan).unit
    return { id: a.id, goal: { unit, lo: a.r, hi: a.r, sets: a.sets }, sets: Array.from({ length: a.sets }, () => ({ w: a.w, r: a.r, ...(unit === 'rep' ? {} : { u: unit }), ok: false })) }
  }) } })
  const finish = () => patch(o => {
    const ss = o.session, logs = { ...o.logs }, bests = [], ups = []
    let sets = 0, reps = 0, lbs = 0
    for (const it of ss.items) {
      const ok = it.sets.filter(q => q.ok).map(({ w, r, u }) => (u ? { w, r, u } : { w, r }))
      if (!ok.length) continue
      const was = bestOf((logs[it.id] || []).flatMap(l => l.sets)), now = bestOf(ok)
      if (was && beats(now, was)) bests.push({ id: it.id, now, was })
      if (ss.wi != null && it.goal.unit === 'rep' && byId[it.id].up && now.w && ok.length === it.sets.length && ok.every(q => q.r >= it.goal.hi)) ups.push({ id: it.id, from: now.w, to: now.w + byId[it.id].up })
      sets += ok.length; ok.forEach(q => { if (!q.u) { reps += q.r; lbs += q.w * q.r } })
      logs[it.id] = [...(logs[it.id] || []), { at: Date.now(), planId: plan.id, f: ss.wi == null ? 1 : push.f, sets: ok }]
    }
    const min = Math.max(1, Math.round((Date.now() - ss.at) / 6e4)), name = ss.name
    if (!sets) return { session: null }
    return {
      logs, session: null, t: ss.wi == null ? o.t : { ...o.t, [ss.track]: { ...o.t[ss.track], done: { ...o.t[ss.track].done, [ss.wi]: true } } },
      past: [{ at: Date.now(), name, min, sets, lbs }, ...o.past], summary: { name, min, sets, reps, lbs, bests, ups },
    }
  })
  const fav = id => patch(o => ({ fav: o.fav.includes(id) ? o.fav.filter(a => a !== id) : [...o.fav, id] }))
  const setting = p => patch(o => ({ set: { ...o.set, ...p } }))
  /* Start a program from the library, or from the top. */
  const choose = (p, days) => patch(o => ({ track: p.track, t: { ...o.t, [p.track]: T0(p.id, days) } }))
  const cali = p => patch(o => ({ cali: { ...o.cali, ...(typeof p === 'function' ? p(o.cali) : p) } }))
  /* A follow-along workout, on its own or as a day of a challenge. */
  const endFollow = min => patch(o => {
    const { c, ch } = o.follow, was = ch && o.cali.joined[ch]
    return { follow: null, past: [{ at: Date.now(), name: c.name, min, sets: c.ids.length * c.rounds, lbs: 0 }, ...o.past], cali: was == null ? o.cali : { ...o.cali, joined: { ...o.cali.joined, [ch]: was + 1 } } }
  })
  /* Home workouts run in their own player, on the steps you're on. */
  const runHouse = (name, blocks, wi = null) => patch(o => ({ house: { name, blocks, wi, at0: Object.fromEntries(FAMILIES.map(f => [f.id, moveAt(o.home, o.set.level, f.id)])) } }))
  const setStep = (fam, i) => patch(o => ({ home: { ...o.home, steps: { ...o.home.steps, [fam]: i } } }))
  const endHouse = (min, log, feel) => patch(o => {
    const { name, wi } = o.house, logs = { ...o.logs }, steps = { ...o.home.steps }, ids = [...new Set(log.map(a => a.id))]
    if (!log.length) return { house: null }
    ids.forEach(id => { logs[id] = [...(logs[id] || []), { at: Date.now(), planId: 'house', f: 1, sets: log.filter(a => a.id === id).map(({ w, r, u }) => (u ? { w, r, u } : { w, r })) }] })
    for (const id in feel) { const to = feel[id] === 'ok' ? null : stepBy(o.home, id, feel[id] === 'easy' ? 1 : -1); if (to != null) steps[familyOf(id).id] = to }
    return { house: null, logs, home: { ...o.home, steps }, past: [{ at: Date.now(), name, min, sets: log.length, lbs: log.reduce((t, a) => t + (a.u ? 0 : a.w * a.r), 0) }, ...o.past],
      t: wi == null ? o.t : { ...o.t, home: { ...o.t.home, done: { ...o.t.home.done, [wi]: true } } } }
  })
  const value = {
    runHouse, setStep, endHouse,
    s, S, T, phase, phases, cali, endFollow, goal, weightFor, minutes, calories, fav, setting, choose, patch, patchT, plan, plans: plansFor(s.track), week, next, today, history, best, last, startSets, start, startSingle, finish,
    max: id => { const m = history(id).flatMap(l => l.sets).map(q => est1RM(q.w, q.r)); return m.length ? Math.max(...m) : 0 },
    reset: () => setS(o => ({ ...fresh(), section: o.section })),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useWorkout = () => useContext(Ctx)
