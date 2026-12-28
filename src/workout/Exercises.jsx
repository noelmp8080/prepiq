import { useEffect, useState, useRef } from 'react'
import { Star as StarIcon, Timer, RefreshCcw, ChevronLeft } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import { EXERCISES, TRACKS, MUSCLE } from './exercises'
import { useWorkout } from './store'
import { MONO, SUB, Btn, Page, Panel, IconBtn, Star, Segment, swipe, muscle, src, live, clock, wake, chime } from './ui'

const cap = t => t[0].toUpperCase() + t.slice(1)
/* Label side and height, then the dot, all as shares of the picture. */
const FRONT = [['delt', 0, .15, .352, .265], ['chest', 0, .25, .435, .30], ['obliques', 0, .36, .42, .39], ['forearms', 0, .47, .286, .418], ['quads', 0, .60, .40, .55], ['cardio', 1, .08], ['biceps', 1, .25, .672, .343], ['abs', 1, .36, .522, .385], ['full', 1, .60]]
const BACK = [['traps', 0, .15, .455, .235], ['triceps', 0, .27, .302, .336], ['lowback', 0, .40, .478, .415], ['hamstrings', 0, .60, .433, .60], ['calves', 0, .74, .415, .74], ['cardio', 1, .08], ['reardelt', 1, .17, .65, .27], ['midback', 1, .27, .55, .295], ['lats', 1, .37, .575, .355], ['glutes', 1, .50, .559, .466]]
const nameOf = k => (k === 'cardio' ? 'Cardio' : k === 'full' ? 'Full body' : cap(MUSCLE[k]))
const has = (x, k) => (k === 'cardio' ? x.area === 'Cardio' : k === 'full' ? x.area === 'Full body' : x.mk.includes(k))

export default function WExercises({ surface, onOpen }) {
  const { s } = useWorkout()
  const [q, setQ] = useState('')
  const [k, setK] = useState(null)                    // a muscle, or "fav"
  const [kind, setKind] = useState('all')
  const [back, setBack] = useState(false)
  const [timer, setTimer] = useState(false)
  const t = q.trim().toLowerCase(), listing = t || k
  const pool = EXERCISES.filter(x => kind === 'all' || x.tr.includes(TRACKS.find(a => a.id === kind).k))
  const list = pool.filter(x => (t ? `${x.name} ${x.main} ${x.also} ${x.gear} ${x.area}`.toLowerCase().includes(t) : k === 'fav' ? s.fav.includes(x.id) : has(x, k)))
  const title = t ? 'Search' : k === 'fav' ? 'Favorites' : k ? nameOf(k) : 'Exercises'
  const face = back ? BACK : FRONT
  return <>
    <ScreenHeader surface={surface} eyebrow={listing ? `${list.length} ${list.length === 1 ? 'EXERCISE' : 'EXERCISES'}` : `${pool.length} EXERCISES`} title={title}
      actions={listing ? <IconBtn label="Back to the body" Icon={ChevronLeft} data-back onClick={() => { setK(null); setQ('') }} />
        : <><IconBtn label="Favorites" Icon={StarIcon} data-favs onClick={() => setK('fav')} /><IconBtn label="Timer" Icon={Timer} data-timer onClick={() => setTimer(true)} /></>} />
    <Page>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder={`Search all ${EXERCISES.length} exercises`} aria-label="Search exercises" style={{ width: '100%', boxSizing: 'border-box', minHeight: 46, marginTop: 14, padding: '0 16px', borderRadius: 999, border: '1px solid var(--pq-rule-soft)', background: 'var(--pq-panel)', color: 'var(--pq-text)', font: '16px var(--pq-sans)' }} />
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', margin: '10px calc(-1 * var(--pq-gutter)) 14px', padding: '0 var(--pq-gutter)', scrollbarWidth: 'none' }}>{[{ id: 'all', name: 'All' }, ...TRACKS].map(a => <Btn key={a.id} small data-kind={a.id} ghost={kind !== a.id} aria-pressed={kind === a.id} onClick={() => setKind(a.id)} style={{ flexShrink: 0 }}>{a.name}</Btn>)}</div>
      {!listing ? <><div data-body {...swipe(() => setBack(b => !b))} style={{ position: 'relative', touchAction: 'pan-y', maxWidth: 460, margin: '0 auto', aspectRatio: '760/1100', borderRadius: 24, overflow: 'hidden', background: '#2A2222' }}>
        <img src={muscle(`map-${back ? 180 : 0}`)} alt={`The ${back ? 'back' : 'front'} of the body. Tap a muscle to see its exercises.`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(20,14,14,.62), transparent 30%, transparent 70%, rgba(20,14,14,.62))' }} />
        <svg viewBox="0 0 760 1100" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>{face.filter(f => f[3]).map(([id, side, ly, x, y]) => <g key={id}><path d={`M${side ? 748 : 12},${ly * 1100 + 30}H${side ? 748 - 150 : 162}L${x * 760},${y * 1100}`} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" /><circle cx={x * 760} cy={y * 1100} r="11" fill="#fff" /><circle cx={x * 760} cy={y * 1100} r="7" fill="#B3261E" /></g>)}</svg>
        {face.map(([id, side, ly, x, y]) => <span key={id}>
          <button data-muscle={id} onClick={() => setK(id)} style={{ position: 'absolute', top: `calc(${ly * 100}% - 22px)`, [side ? 'right' : 'left']: 0, height: 44, minWidth: 72, padding: '0 11px', textAlign: side ? 'right' : 'left', background: 'none', border: 'none', cursor: 'pointer', color: '#fff', ...MONO, fontSize: 13, fontWeight: 600, textShadow: '0 1px 4px rgba(0,0,0,.8)' }}>{nameOf(id)}</button>
          {x && <button tabIndex={-1} aria-hidden="true" onClick={() => setK(id)} style={{ position: 'absolute', left: `calc(${x * 100}% - 16px)`, top: `calc(${y * 100}% - 16px)`, width: 32, height: 32, background: 'none', border: 'none', cursor: 'pointer' }} />}</span>)}
        <button data-flip onClick={() => setBack(!back)} style={{ position: 'absolute', left: 12, bottom: 12, minHeight: 44, padding: '0 14px', borderRadius: 999, border: 'none', background: '#17171A', color: '#F6F4EF', display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer', ...MONO, fontSize: 13, fontWeight: 600 }}><RefreshCcw size={16} aria-hidden="true" />{back ? 'Front' : 'Back'}</button>
      </div>
      <p style={{ ...SUB, textAlign: 'center', margin: '10px 0 0' }}>Swipe to turn the body around. Tap a muscle to see its exercises.</p></>
      : list.length ? <div data-grid style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))', gap: 12 }}>{list.map(x => <div key={x.id} style={{ position: 'relative', background: 'var(--pq-card-bg)', border: 'var(--pq-card-border)', borderRadius: 18, overflow: 'hidden' }}>
        <button data-move={x.id} onClick={() => onOpen(x.id)} style={{ display: 'block', width: '100%', height: '100%', padding: 0, background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', color: 'var(--pq-text)', fontFamily: 'var(--pq-sans)' }}>
          <span style={{ display: 'block', position: 'relative', background: '#2A2222', aspectRatio: '4/3' }}><img src={src(x.id)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%', display: 'block' }} />{live(x.id) && <span style={{ position: 'absolute', left: 8, bottom: 8, background: '#17171A', color: '#F6F4EF', borderRadius: 999, padding: '3px 9px', ...MONO, fontSize: 11, fontWeight: 600 }}>3D</span>}</span>
          <span style={{ display: 'block', padding: '10px 12px 13px' }}><b style={{ fontSize: 14.5, lineHeight: 1.25, display: 'block' }}>{x.name}</b><span style={SUB}>{x.gear}</span></span></button>
        <span style={{ position: 'absolute', top: 2, right: 2 }}><Star id={x.id} light /></span></div>)}</div>
      : <p>{k === 'fav' && !t ? 'No favorites yet. Tap the star on any exercise to keep it here.' : `Nothing here in ${kind === 'all' ? 'the library' : TRACKS.find(a => a.id === kind).name.toLowerCase()}. Try All.`}</p>}
    </Page>
    {timer && <TimerPanel onClose={() => setTimer(false)} />}
  </>
}

function TimerPanel({ onClose }) {
  const { S } = useWorkout()
  const [mode, setMode] = useState('down')
  const [len, setLen] = useState(60)
  const [run, setRun] = useState(null)                // when it started
  const [held, setHeld] = useState(0)                 // time already on the clock
  const [now, setNow] = useState(0)
  const tick = useRef({})
  useEffect(() => { tick.current = { mode, run, held, len, sounds: S.sounds } })
  useEffect(() => {
    if (!run) return
    const t = setInterval(() => {
      const n = Date.now(), q = tick.current
      setNow(n)
      if (q.mode === 'down' && q.run && q.len * 1000 - (q.held + n - q.run) <= 0) { q.run = null; setRun(null); setHeld(0); if (q.sounds) chime() }
    }, 200)
    return () => clearInterval(t)
  }, [run])
  const past = held + (run ? Math.max(0, now - run) : 0), left = len * 1000 - past
  const clear = () => { setRun(null); setHeld(0) }
  return <Panel title="Timer" onClose={onClose}>
    <Segment label="Timer type" value={mode} onChange={m => { setMode(m); clear() }} options={[['down', 'Countdown'], ['up', 'Stopwatch']]} />
    <div data-clock style={{ ...MONO, fontSize: 76, fontWeight: 700, textAlign: 'center', margin: '18px 0' }}>{mode === 'down' ? clock(left) : `${Math.floor(past / 60000)}:${String(Math.floor(past / 1000) % 60).padStart(2, '0')}`}</div>
    {mode === 'down' && <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>{[30, 60, 90, 120, 300].map(n => <Btn key={n} small ghost={len !== n} style={{ flex: 1, padding: 0 }} onClick={() => { setLen(n); clear() }}>{clock(n * 1000)}</Btn>)}</div>}
    <div style={{ display: 'flex', gap: 8 }}><Btn style={{ flex: 2 }} onClick={() => { wake(); if (run) { setHeld(past); setRun(null) } else { setNow(Date.now()); setRun(Date.now()) } }}>{run ? 'Pause' : held ? 'Continue' : 'Start'}</Btn><Btn ghost style={{ flex: 1 }} onClick={clear}>Reset</Btn></div>
  </Panel>
}
