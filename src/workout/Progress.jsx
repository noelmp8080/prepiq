import { useState } from 'react'
import { ChevronLeft, ChevronRight, Trophy, Dumbbell, Flame, CalendarCheck, Medal, Weight } from 'lucide-react'
import Card, { CARD_CELL_RULE } from '../components/Card'
import ScreenHeader from '../components/ScreenHeader'
import { useAppStore } from '../store/useAppStore'
import { EXERCISES, byId, est1RM } from './exercises'
import { useWorkout } from './store'
import { MONO, SUB, Btn, Page, Label, Panel, Segment, IconBtn, LineChart, row } from './ui'

const DAY = 864e5, day = at => new Date(at).toDateString()
const date = (at, o = { month: 'short', day: 'numeric' }) => new Date(at).toLocaleDateString('en-US', o)
const short = n => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${(n / 1e3).toFixed(1)}K` : Math.round(n).toLocaleString('en-US'))
const field = { flex: 1, minWidth: 0, minHeight: 46, boxSizing: 'border-box', padding: '0 16px', borderRadius: 999, border: '1px solid var(--pq-rule-strong)', background: 'var(--pq-page)', color: 'var(--pq-text)', font: '16px var(--pq-sans)' }

/** One number and a button. */
export function NumForm({ label, min, max, onSave, button = 'Save', start = '' }) {
  const [v, setV] = useState(start), n = parseFloat(v), ok = n >= min && n <= max
  return <form onSubmit={e => { e.preventDefault(); if (ok) { onSave(n); setV('') } }} style={{ display: 'flex', gap: 8 }}><input value={v} onChange={e => setV(e.target.value)} inputMode="decimal" placeholder={label} aria-label={label} style={field} /><Btn disabled={!ok}>{button}</Btn></form>
}

export default function WProgress({ surface, onOpen, onFood }) {
  const [tab, setTab] = useState('activity')
  return <>
    <ScreenHeader surface={surface} title="Progress" />
    <Page>
      <Segment label="Progress view" value={tab} onChange={setTab} options={[['activity', 'Activity'], ['body', 'Body']]} style={{ marginTop: 16 }} />
      {tab === 'activity' ? <Activity onOpen={onOpen} /> : <Body onFood={onFood} />}
    </Page>
  </>
}

const RANGE = [['7', '7D'], ['30', '30D'], ['182', '6M'], ['365', '1Y'], ['99999', 'All']]
function Activity({ onOpen }) {
  const { s, patch, week, today, history, max } = useWorkout()
  const [range, setRange] = useState('30')
  const [m, setM] = useState(0)
  const [t0] = useState(() => Date.now())
  const [sel, setSel] = useState(() => day(Date.now()))
  const [lift, setLift] = useState('bench-press')
  const [pick, setPick] = useState(false)
  const [goal, setGoal] = useState(false)
  const inR = s.past.filter(p => p.at > t0 - range * DAY)
  const hours = inR.reduce((t, p) => t + p.min, 0) / 60
  /* calendar */
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + m)
  const n = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate(), lead = base.getDay()
  const did = new Set(s.past.map(p => day(p.at)))
  const plan = new Set(week.filter(w => !w.done && w.day >= today).map(w => day(t0 + (w.day - today) * DAY)))
  const onDay = s.past.filter(p => day(p.at) === sel)
  /* best sets of one lift */
  const logs = history(lift), top = logs.flatMap(l => l.sets.map(q => ({ ...q, at: l.at }))).filter(q => q.w).sort((a, b) => b.w - a.w || b.r - a.r).filter((q, i, l) => l.findIndex(z => z.w === q.w && z.r === q.r) === i).slice(0, 3)
  const pts = logs.map(l => ({ at: l.at, v: Math.max(...l.sets.map(q => est1RM(q.w, q.r))) })), g = s.goals[lift], now = max(lift)
  const lbs = s.past.reduce((t, p) => t + p.lbs, 0), wk = new Set(s.past.map(p => Math.floor((p.at + (3 - today) * DAY) / DAY / 7)))
  const wins = [[Medal, 'First workout', s.past.length, 1], [Dumbbell, '10 workouts', s.past.length, 10], [CalendarCheck, '50 workouts', s.past.length, 50], [Weight, '100,000 lb lifted', lbs, 1e5], [Flame, '4 active weeks', wk.size, 4], [Trophy, 'Reach a lift goal', Object.entries(s.goals).filter(([id, v]) => max(id) >= v).length, 1]]
  const lifts = EXERCISES.filter(x => x.w && history(x.id).length)
  return <>
    <Label>Total activity</Label>
    <Card data-totals>
      <div style={{ padding: 8 }}><Segment label="Time range" value={range} onChange={setRange} options={RANGE} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderTop: CARD_CELL_RULE }}>{[[inR.length, 'workouts'], [hours < 10 ? hours.toFixed(1) : Math.round(hours), 'hours'], [short(inR.reduce((t, p) => t + p.lbs, 0)), 'lb lifted']].map(([a, b], i) => <div key={b} style={{ padding: '14px 8px', textAlign: 'center', borderLeft: i ? CARD_CELL_RULE : 'none' }}><b style={{ ...MONO, fontSize: 27, color: 'var(--pq-accent)' }}>{a}</b><span style={{ ...SUB, marginTop: 0 }}>{b}</span></div>)}</div></Card>

    <Label>Your workouts</Label>
    <Card style={{ padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center' }}><b style={{ flex: 1, paddingLeft: 6, fontSize: 16 }}>{base.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</b><IconBtn label="Earlier month" Icon={ChevronLeft} onClick={() => setM(m - 1)} /><IconBtn label="Later month" Icon={ChevronRight} style={{ marginLeft: 6 }} onClick={() => setM(m + 1)} /></div>
      <div data-calendar style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginTop: 8, textAlign: 'center', ...MONO }}>
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <span key={d} style={{ fontSize: 12, color: 'var(--pq-text-3)', padding: '4px 0' }}>{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: n }, (_, i) => { const k = new Date(base.getFullYear(), base.getMonth(), i + 1), id = k.toDateString(), done = did.has(id), next = plan.has(id)
          return <button key={i} aria-pressed={sel === id} aria-label={`${date(k)}${done ? ', trained' : next ? ', planned' : ''}`} onClick={() => setSel(id)} style={{ height: 44, padding: 0, background: 'none', border: 'none', cursor: 'pointer', ...MONO, fontSize: 14, fontWeight: 600 }}><span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, maxWidth: '100%', margin: '0 auto', boxSizing: 'border-box', borderRadius: '50%', background: done ? 'var(--pq-accent)' : 'transparent', color: done ? 'var(--pq-page)' : 'var(--pq-text)', border: sel === id ? '2px solid var(--pq-text)' : next ? '1.5px dashed var(--pq-accent)' : '2px solid transparent' }}>{i + 1}</span></button> })}</div>
      <div style={{ borderTop: '1px solid var(--pq-rule-row)', marginTop: 8, padding: '10px 6px 2px', fontSize: 14.5 }}><b>{date(new Date(sel), { weekday: 'long', month: 'short', day: 'numeric' })}</b>{onDay.length ? onDay.map(p => <span key={p.at} style={{ ...SUB, fontSize: 13 }}>{p.name} · {p.min} min · {p.sets} {p.sets === 1 ? 'set' : 'sets'}{p.lbs ? ` · ${Math.round(p.lbs).toLocaleString('en-US')} lb` : ''}</span>) : <span style={{ ...SUB, fontSize: 13 }}>{plan.has(sel) ? 'Workout planned' : 'No workout'}</span>}</div></Card>

    <Label right={<Btn small ghost data-lift onClick={() => setPick(true)}>Change lift</Btn>}>Exercise graph</Label>
    <Card style={{ padding: 16 }}>
      <button onClick={() => onOpen(lift)} style={{ display: 'block', background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', color: 'var(--pq-text)', fontFamily: 'var(--pq-sans)', fontSize: 16, fontWeight: 700 }}>{byId[lift].name}</button>
      <div style={{ display: 'flex', gap: 28, marginTop: 8 }}>{[['Estimated max', `${now} lb`], ['Goal', g ? `${g} lb` : 'Not set']].map(([a, b]) => <span key={a}><b style={{ ...MONO, fontSize: 23 }}>{b}</b><span style={{ ...SUB, marginTop: 0 }}>{a}</span></span>)}</div>
      <LineChart points={pts} goal={g} label={`${byId[lift].name} estimated max`} />
      <div style={{ marginTop: 12 }}>{goal ? <NumForm key={lift} label="Goal in lb" min={5} max={1500} button="Set goal" onSave={v => { patch(o => ({ goals: { ...o.goals, [lift]: v } })); setGoal(false) }} /> : <Btn ghost data-goal style={{ width: '100%' }} onClick={() => setGoal(true)}>{g ? 'Change goal' : 'Set a goal'}</Btn>}</div></Card>
    <Label>Your top three sets</Label>
    <Card>{top.map((q, i) => <div key={i} style={{ ...row(i === top.length - 1), cursor: 'default' }}><b style={{ ...MONO, width: 22, fontSize: 19, color: i ? 'var(--pq-text-3)' : 'var(--pq-accent)' }}>{i + 1}</b><span style={{ flex: 1 }}><b>{q.w} lb × {q.r}</b><span style={SUB}>{byId[lift].name}</span></span><span style={{ ...MONO, fontSize: 13 }}>{date(q.at)}</span></div>)}</Card>

    <Label>Achievements</Label>
    <div data-wins style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>{wins.map(([I, name, a, b]) => { const on = a >= b
      return <Card key={name} style={{ padding: '14px 8px', textAlign: 'center' }}><span style={{ display: 'grid', placeItems: 'center', width: 48, height: 48, margin: '0 auto 8px', borderRadius: '50%', background: on ? 'var(--pq-accent)' : 'var(--pq-track-bg)', color: on ? 'var(--pq-page)' : 'var(--pq-text-3)' }}><I size={24} aria-hidden="true" /></span><b style={{ fontSize: 13, lineHeight: 1.25, display: 'block' }}>{name}</b><span style={SUB}>{on ? 'Earned' : `${short(a)} of ${short(b)}`}</span></Card> })}</div>
    {pick && <Panel title="Choose a lift" onClose={() => setPick(false)} pad={false}>{lifts.map((x, i) => <button key={x.id} data-pick-lift={x.id} style={{ ...row(i === lifts.length - 1), padding: '12px var(--pq-gutter)' }} onClick={() => { setLift(x.id); setPick(false); setGoal(false) }}><span style={{ flex: 1 }}>{x.name}</span><span style={{ ...MONO, fontSize: 13, color: 'var(--pq-text-3)' }}>{max(x.id)} lb</span></button>)}</Panel>}
  </>
}

const PARTS = [['biceps', 'Biceps', .30, '#A8326E'], ['waist', 'Waist', .62, '#B5622A'], ['chest', 'Chest', .84, '#2F6E9E'], ['shoulders', 'Shoulders', .96, '#5B4FA8'], ['hips', 'Hips', .78, '#2E7D55'], ['thigh', 'Thigh', .46, '#22787A'], ['calf', 'Calf', .32, '#7A7320']]
function Body({ onFood }) {
  const { s, patch } = useWorkout()
  const { goals, consumed } = useAppStore()
  const [part, setPart] = useState(null)
  const ws = s.weights.slice(-12), first = ws[0], last = ws.at(-1), diff = last ? (last.w - first.w).toFixed(1) : 0
  /* Shrunk to a small picture, so it fits on the phone. */
  const photo = (k, file) => { if (!file) return; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), z = Math.min(1, 700 / Math.max(im.width, im.height)); c.width = im.width * z; c.height = im.height * z; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); patch(o => ({ photos: { ...o.photos, [k]: { src: c.toDataURL('image/jpeg', .8), at: Date.now() } } })) }; im.src = URL.createObjectURL(file) }
  const P = PARTS.find(p => p[0] === part), log = part ? s.size[part] || [] : []
  return <>
    <Label>Body weight</Label>
    <Card style={{ padding: 16 }}>{last ? <div style={MONO}><b style={{ fontSize: 31 }}>{last.w}</b> lb {ws.length > 1 && <span style={{ color: 'var(--pq-text-3)', fontSize: 13 }}>{diff > 0 ? '+' : ''}{diff} lb since {date(first.at)}</span>}</div> : <p style={{ margin: 0, fontSize: 15 }}>No weight logged yet. Add today’s to start the chart.</p>}
      {last && <LineChart points={ws.map(w => ({ at: w.at, v: w.w }))} label="Body weight" />}
      <div style={{ marginTop: 12 }}><NumForm label="Today's weight in lb" min={50} max={700} button="Add" onSave={n => patch(o => ({ weights: [...o.weights, { at: Date.now(), w: n }] }))} /></div></Card>
    <Label>Measurements</Label>
    <Card style={{ padding: '14px 8px 10px' }}><div data-parts style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>{PARTS.map(([id, name, h, c]) => { const v = s.size[id]?.at(-1)?.v
      return <button key={id} data-part={id} aria-label={`${name}: ${v ? `${v} inches` : 'add'}`} onClick={() => setPart(id)} style={{ minWidth: 0, padding: 0, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--pq-text)', ...MONO }}>
        <span style={{ display: 'flex', alignItems: 'flex-end', height: 130 }}><span style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', width: '100%', height: 130 * h, borderRadius: 10, background: v ? c : 'var(--pq-track-bg)', color: v ? '#fff' : 'var(--pq-text)', paddingBottom: 8, boxSizing: 'border-box', fontSize: v ? 13 : 20, fontWeight: 700 }}>{v || '+'}</span></span>
        <span style={{ display: 'block', fontSize: 10.5, fontWeight: 600, marginTop: 6, overflow: 'hidden', textOverflow: 'clip' }}>{name === 'Shoulders' ? 'Shldrs' : name}</span></button> })}</div>
      <p style={{ margin: '10px 8px 0', fontSize: 13, color: 'var(--pq-text-3)' }}>In inches. Tap one to add a number.</p></Card>
    <Label right={<Btn small ghost onClick={onFood}>Open Food</Btn>}>Nutrition today</Label>
    <Card style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>{[['Calories', consumed.calories, goals.calories, ''], ['Protein', consumed.protein, goals.protein, ' g']].map(([n, a, b, u], i) => <div key={n} style={{ padding: '16px 14px', borderLeft: i ? CARD_CELL_RULE : 'none' }}><b style={{ ...MONO, fontSize: 27 }}>{Math.round(b).toLocaleString('en-US')}{u}</b><span style={{ ...SUB, fontSize: 13, marginTop: 0 }}>{n} goal</span><span style={{ display: 'block', height: 8, borderRadius: 4, background: 'var(--pq-track-bg)', margin: '10px 0 6px' }}><span style={{ display: 'block', height: 8, borderRadius: 4, width: `${Math.min(100, a / b * 100)}%`, background: 'var(--pq-accent)' }} /></span><span style={{ ...SUB, marginTop: 0 }}>{Math.round(a).toLocaleString('en-US')}{u} eaten</span></div>)}</Card>
    <Label>Before and after</Label>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{[['before', 'Before'], ['after', 'After']].map(([k, n]) => { const p = s.photos[k]
      return <label key={k} data-photo={k} style={{ position: 'relative', display: 'grid', placeItems: 'center', aspectRatio: '3/4', borderRadius: 20, overflow: 'hidden', cursor: 'pointer', background: 'var(--pq-panel)', border: p ? 'none' : 'var(--pq-rule-dashed)', textAlign: 'center' }}>
        <input type="file" accept="image/*" aria-label={`${n} photo`} onChange={e => photo(k, e.target.files[0])} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />
        {p ? <><img src={p.src} alt={`${n} photo`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /><span style={{ position: 'absolute', left: 10, bottom: 10, background: '#17171A', color: '#F6F4EF', borderRadius: 999, padding: '5px 11px', ...MONO, fontSize: 12, fontWeight: 600 }}>{n} · {date(p.at)}</span></>
          : <span><b style={{ display: 'block', fontSize: 16 }}>{n}</b><span style={{ ...SUB, fontSize: 13 }}>Tap to add a photo</span></span>}</label> })}</div>
    <p style={{ margin: '10px 0 0', fontSize: 13, color: 'var(--pq-text-3)' }}>Photos stay on this phone.</p>
    {part && <Panel title={P[1]} sub="Measured in inches" onClose={() => setPart(null)}>
      <NumForm label={`${P[1]} in inches`} min={4} max={100} onSave={v => { patch(o => ({ size: { ...o.size, [part]: [...(o.size[part] || []), { at: Date.now(), v }] } })); setPart(null) }} />
      {log.length > 1 && <LineChart points={log} unit="inches" label={P[1]} />}
      {[...log].reverse().map((l, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: '1px solid var(--pq-rule-row)', fontSize: 15 }}><span>{date(l.at)}</span><b style={MONO}>{l.v} in</b></div>)}
    </Panel>}
  </>
}
