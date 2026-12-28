import { useState } from 'react'
import Card from '../components/Card'
import ScreenHeader from '../components/ScreenHeader'
import { PLANS, SINGLES, TRACKS, DAYS, MUSCLE, byId, scheduleFor, dayOptions, minutesFor, trackById, goalText, goalOf } from './exercises'
import { useWorkout } from './store'
import { MONO, SUB, Btn, Tick, Page, Label, Panel, MoveRow, muscle, row } from './ui'

const cap = t => t[0].toUpperCase() + t.slice(1)
const daysOf = p => scheduleFor(p, p.d).map(d => d[1])
const PLAN = PLANS.map(p => {
  const ds = [...new Set(daysOf(p))], mins = ds.map(d => minutesFor(DAYS[d].ids, p) + 9), n = {}
  ds.forEach(d => DAYS[d].ids.forEach(id => byId[id].mk.forEach(m => { n[m] = (n[m] || 0) + 1 })))
  return { ...p, kind: 'plan', lo: Math.min(...mins), hi: Math.max(...mins), mus: Object.keys(n).filter(m => n[m] > 1), opts: dayOptions(p) }
})
const ONE = SINGLES.map(q => { const m = Math.max(5, Math.round(q.items.reduce((t, a) => { const g = goalOf(byId[a.id], { reps: [8, 12], sets: 3 }); return t + a.sets * (g.unit === 'min' ? a.r * 60 : g.unit === 'sec' ? a.r + q.rest / 2 : a.r * 3 + q.rest) }, 0) / 60 / 5) * 5); return { ...q, kind: 'one', lo: m, hi: m, mus: [...new Set(q.items.flatMap(a => byId[a.id].mk))] } })
const LEN = { s: ['Under 30 min', a => a.lo < 30], m: ['30 to 45 min', a => a.hi >= 30 && a.lo <= 45], l: ['Over 45 min', a => a.hi > 45] }
const FILTERS = {
  kind: ['Kind', TRACKS.map(t => [t.id, t.name]), (a, v) => a.track === v],
  days: ['Days a week', [2, 3, 4, 5, 6].map(n => [n, `${n} days`]), (a, v) => a.kind === 'one' || a.opts.includes(v)],
  gear: ['Equipment', ['No equipment', 'Dumbbells', 'Pull-up bar', 'Full gym'].map(g => [g, g]), (a, v) => (a.kind === 'one' ? v === 'Full gym' || a.items.every(q => { const g = byId[q.id].gear; return /^No equipment$/.test(g) || g.includes(v.replace('Dumbbells', 'Dumbbell')) }) : a.gear === v)],
  mus: ['Muscles', Object.entries(MUSCLE).map(([k, n]) => [k, cap(n)]), (a, v) => a.mus.includes(v)],
  len: ['Length', Object.entries(LEN).map(([k, v]) => [k, v[0]]), (a, v) => LEN[v][1](a)],
}
const span = p => (p.hi - p.lo < 5 ? `about ${p.hi} min` : `${p.lo} to ${p.hi} min`)

export default function WLibrary({ surface, onTab, onOpen }) {
  const { s, startSingle } = useWorkout()
  const [f, setF] = useState({})
  const [ask, setAsk] = useState(null)
  const [show, setShow] = useState(null)
  const fits = a => Object.entries(f).every(([k, v]) => v == null || FILTERS[k][2](a, v))
  const plans = PLAN.filter(fits), ones = ONE.filter(fits), any = Object.values(f).some(v => v != null)
  return <>
    <ScreenHeader surface={surface} eyebrow={`${plans.length} PROGRAMS · ${ones.length} ONE-OFF WORKOUTS`} title="Library" />
    <Page>
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', margin: '14px calc(-1 * var(--pq-gutter)) 0', padding: '0 var(--pq-gutter)', scrollbarWidth: 'none' }}>
        {any && <Btn small ghost style={{ flexShrink: 0 }} onClick={() => setF({})}>Clear</Btn>}
        {Object.entries(FILTERS).map(([k, [name, opts]]) => <Btn key={k} small data-filter={k} ghost={f[k] == null} style={{ flexShrink: 0 }} onClick={() => setAsk(k)}>{f[k] == null ? name : opts.find(o => o[0] === f[k])[1]} ▾</Btn>)}</div>
      <Label>Programs</Label>
      {plans.length ? <div style={{ display: 'grid', gap: 12 }}>{plans.map(p => { const on = s.t[p.track].plan === p.id
        return <button key={p.id} data-program={p.id} onClick={() => setShow(p)} style={{ position: 'relative', display: 'block', width: '100%', aspectRatio: '16/8.2', minHeight: 158, borderRadius: 22, overflow: 'hidden', border: on ? '3px solid var(--pq-accent)' : 'none', padding: 0, cursor: 'pointer', background: '#2A2222', textAlign: 'left', color: '#fff', fontFamily: 'var(--pq-sans)' }}>
          <img src={muscle(`cover-${p.cover}`)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(20,14,14,.82) 25%, rgba(20,14,14,.1) 75%)' }} />
          <span style={{ position: 'absolute', left: 14, top: 14, display: 'flex', gap: 6, ...MONO, fontSize: 12, fontWeight: 600 }}><span style={{ background: 'rgba(255,255,255,.18)', borderRadius: 999, padding: '4px 10px' }}>{trackById[p.track].name}</span><span style={{ background: on ? '#B3261E' : 'rgba(255,255,255,.18)', borderRadius: 999, padding: '4px 10px' }}>{on ? 'Your plan' : `${p.d} days a week`}</span></span>
          <span style={{ position: 'absolute', left: 14, bottom: 14, width: '62%' }}><b style={{ display: 'block', fontFamily: 'var(--pq-display)', fontSize: 23, lineHeight: 1.08, letterSpacing: '-.02em' }}>{p.name}</b><span style={{ display: 'block', fontSize: 13, lineHeight: 1.35, marginTop: 4 }}>{p.gear}, {span(p)}</span></span></button> })}</div>
        : <p>No program fits all of those filters.</p>}
      <Label>One-off workouts</Label>
      {ones.length ? <Card>{ones.map((q, i) => <div key={q.id} style={{ ...row(i === ones.length - 1), cursor: 'default' }}><span style={{ flex: 1, minWidth: 0 }}><b>{q.name}</b><span style={SUB}>{trackById[q.track].name} · about {q.lo} min · {q.about}</span></span><Btn small ghost data-lib-single={q.id} onClick={() => startSingle(q)}>Start</Btn></div>)}</Card> : <p>No one-off workout fits all of those filters.</p>}
    </Page>
    {ask && <Panel title={FILTERS[ask][0]} onClose={() => setAsk(null)} pad={false}>{[[null, 'Any'], ...FILTERS[ask][1]].map(([v, n], i, l) => <button key={n} data-opt={v ?? 'any'} style={{ ...row(i === l.length - 1), padding: '12px var(--pq-gutter)' }} onClick={() => { setF({ ...f, [ask]: v }); setAsk(null) }}><span style={{ flex: 1 }}>{n}</span><Tick on={(f[ask] ?? null) === v} /></button>)}</Panel>}
    {show && <Program p={show} onOpen={onOpen} onClose={() => setShow(null)} onDone={() => { setShow(null); onTab('wtoday') }} />}
  </>
}

function Program({ p, onOpen, onClose, onDone }) {
  const { s, choose } = useWorkout()
  const [n, setN] = useState(p.d)
  const [ask, setAsk] = useState(false)
  const on = s.t[p.track].plan === p.id, busy = !on && Object.keys(s.t[p.track].done).length > 0
  return <Panel title={p.name} sub={`${trackById[p.track].name} · ${p.weeks} weeks · ${p.gear}`} onClose={onClose}>
    <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.5 }}>{p.about}. Each workout takes {span(p)}, with warm-up and stretch.</p>
    <Label>Days a week</Label>
    <div style={{ display: 'flex', gap: 8 }}>{p.opts.map(d => <Btn key={d} ghost={n !== d} aria-label={`${d} days`} aria-pressed={n === d} style={{ flex: 1, padding: 0 }} onClick={() => setN(d)}>{d}</Btn>)}</div>
    <Btn data-begin style={{ width: '100%', marginTop: 14, minHeight: 50 }} onClick={() => { if (busy && !ask) return setAsk(true); choose(p, n); onDone() }}>{ask ? 'Tap again to replace your current plan' : on ? 'Start over from week 1' : 'Start this program'}</Btn>
    {[...new Set(scheduleFor(p, n).map(d => d[1]))].map(d => <div key={d}><Label>{DAYS[d].name}</Label><Card>{DAYS[d].ids.map((id, i, l) => <MoveRow key={id} x={byId[id]} last={i === l.length - 1} onOpen={onOpen} sub={goalText(goalOf(byId[id], p))} />)}</Card></div>)}
  </Panel>
}
