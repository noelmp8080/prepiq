import { useState } from 'react'
import Sheet, { SheetHeader } from '../components/Sheet'
import { byId, est1RM, PEOPLE } from './exercises'
import { useWorkout, setText, amount } from './store'
import Clip from './Clip'
import { MONO, SUB, Star, Segment, LineChart, swipe, pic } from './ui'

const H = { fontFamily: 'var(--pq-display)', fontSize: 19, fontWeight: 700, margin: '24px 0 10px', letterSpacing: '-.01em' }
const Dot = ({ c }) => <span style={{ width: 11, height: 11, borderRadius: '50%', background: c, flexShrink: 0, marginTop: 5 }} />

const f = at => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const AREA = { flex: 1, width: '100%', boxSizing: 'border-box', minHeight: 84, padding: 14, borderRadius: 16, border: '1px solid var(--pq-rule-strong)', background: 'var(--pq-page)', color: 'var(--pq-text)', font: '16px var(--pq-sans)' }

/** The page behind every exercise: how to do it, and how you are doing. */
export default function ExerciseSheet({ id, onClose }) {
  const { s, patch } = useWorkout()
  const [tab, setTab] = useState('how')
  const x = byId[id]
  if (!x) return null
  return <Sheet open onClose={onClose} title={x.name}>
    <SheetHeader onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center' }}><span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', fontSize: 18, fontWeight: 700, letterSpacing: '-.01em', lineHeight: 1.2 }}>{x.name}</span><span style={SUB}>{x.gear}</span></span><Star id={id} /></div>
    </SheetHeader>
    <div style={{ padding: '12px var(--pq-gutter) 0' }}><Segment label="Exercise page" value={tab} onChange={setTab} options={[['how', 'How to'], ['perf', 'Performance']]} /></div>
    <div data-exercise-body {...swipe(d => setTab(d > 0 ? 'perf' : 'how'))} style={{ touchAction: 'pan-y', flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', padding: '14px var(--pq-gutter) 28px' }}>
      {tab === 'perf' ? <Performance id={id} /> : <>
        {PEOPLE.includes(id) ? <Clip key={id} id={id} name={x.name} /> : <div data-noclip style={{ borderRadius: 22, overflow: 'hidden', background: '#2A2222' }}><img src={pic(id)} alt={`Muscles worked in ${x.name}`} style={{ display: 'block', width: '100%', maxHeight: 420, objectFit: 'contain' }} /></div>}
        <h2 style={{ ...H, marginTop: 20 }}>Muscles worked</h2>
        <div style={{ display: 'grid', gridTemplateColumns: x.also ? '1fr 1fr' : '1fr', gap: 12, marginTop: 12, fontSize: 15, lineHeight: 1.4 }}>
          <div style={{ display: 'flex', gap: 9 }}><Dot c="#D02A20" /><span><b style={{ display: 'block' }}>Primary</b>{x.main}</span></div>
          {x.also && <div style={{ display: 'flex', gap: 9 }}><Dot c="#E07B39" /><span><b style={{ display: 'block' }}>Secondary</b>{x.also}</span></div>}</div>
        <h2 style={H}>Instructions</h2>
        <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 12 }}>
          {x.how.map((t, i) => <li key={i} style={{ display: 'flex', gap: 12, fontSize: 15.5, lineHeight: 1.5 }}>
            <span style={{ ...MONO, width: 26, height: 26, borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 600, background: 'var(--pq-accent-grad)', color: 'var(--pq-on-accent-ink)' }}>{i + 1}</span><span>{t}</span></li>)}</ol>
        <div style={{ display: 'grid', gap: 10, marginTop: 18, fontSize: 15, lineHeight: 1.5 }}><div><b>You should feel it:</b> {x.feel}</div><div><b>Avoid:</b> {x.avoid}</div></div>
        <h2 style={H}>Your notes</h2>
        <textarea data-notes aria-label="Your notes" value={s.notes[id] || ''} onChange={e => { const t = e.target.value; patch(o => ({ notes: { ...o.notes, [id]: t } })) }} placeholder="Seat height, grip, anything to remember" style={AREA} />
      </>}
    </div>
  </Sheet>
}

const SHOW = { max: ['Est. max', 'Estimated one-rep max', l => Math.max(...l.sets.map(q => est1RM(q.w, q.r)))], top: ['Weight', 'Heaviest weight', l => Math.max(...l.sets.map(q => q.w))], vol: ['Volume', 'Total volume', l => l.sets.reduce((t, q) => t + q.w * q.r, 0)] }
function Performance({ id }) {
  const { s, history, best } = useWorkout()
  const [k, setK] = useState('max')
  const log = history(id), x = byId[id]
  if (!log.length) return <p style={{ fontSize: 15.5, lineHeight: 1.5 }}>Nothing logged yet. Your records and chart show up here after you do {x.name.toLowerCase()} once.</p>
  const top = m => Math.max(...log.map(SHOW[m][2])), u = best(id).u, pts = log.map(l => ({ at: l.at, v: x.w ? SHOW[k][2](l) : Math.max(...l.sets.map(q => q.r)) }))
  return <div data-performance>
    <h2 style={{ ...H, marginTop: 6 }}>Personal records</h2>
    {x.w ? <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>{[['top', 'Heaviest weight'], ['max', 'Estimated max'], ['vol', 'Most volume']].map(([m, n]) => <div key={m} style={{ padding: '12px 10px', borderRadius: 16, background: 'var(--pq-well-bg)', border: '1px solid var(--pq-rule-soft)' }}><b style={{ ...MONO, fontSize: 19, whiteSpace: 'nowrap' }}>{top(m).toLocaleString('en-US')} <span style={{ fontSize: 12 }}>lb</span></b><span style={{ ...SUB, marginTop: 0 }}>{n}</span></div>)}</div>
      : <div><b style={{ ...MONO, fontSize: 25 }}>{setText(best(id))}</b><span style={SUB}>Best set</span></div>}
    <h2 style={H}>{x.w ? SHOW[k][1] : u ? 'Best time' : 'Most reps in a set'}</h2>
    {x.w > 0 && <Segment label="Chart" value={k} onChange={setK} options={Object.entries(SHOW).map(([a, b]) => [a, b[0]])} />}
    <LineChart points={pts} goal={k === 'max' && x.w ? s.goals[id] : undefined} unit={x.w ? 'lb' : u || 'reps'} label={SHOW[k][1]} />
    <h2 style={H}>History</h2>
    {[...log].reverse().slice(0, 10).map((l, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderTop: '1px solid var(--pq-rule-row)', fontSize: 14 }}><span>{f(l.at)}</span><span style={{ ...MONO, textAlign: 'right' }}>{l.sets[0].w ? `${l.sets[0].w} lb` : 'Bodyweight'} × {l.sets.map(amount).join(', ')}</span></div>)}
  </div>
}
