import icon from './icon.svg'
import { useEffect, useRef, useState } from 'react'
import Sheet, { SheetHeader } from '../components/Sheet'
import { useWorkout } from './store'
import { byId, LIVE, PEOPLE, TRACKS } from './exercises'

export const MONO = { fontFamily: 'var(--pq-mono)' }
export const EYE = { ...MONO, fontSize: 'var(--pq-size-eyebrow)', fontWeight: 500, color: 'var(--pq-text-muted)', letterSpacing: 'var(--pq-track-section)' }
export const SUB = { ...MONO, display: 'block', fontSize: 12, color: 'var(--pq-text-3)', marginTop: 3, lineHeight: 1.4 }

export function Btn({ ghost, small, style, ...p }) {
  return <button {...p} style={{
    minHeight: 'var(--pq-tap-min)', padding: small ? '0 14px' : '0 18px', borderRadius: 999, cursor: 'pointer',
    ...MONO, fontSize: 13, fontWeight: 600, letterSpacing: '.02em', whiteSpace: 'nowrap',
    background: ghost ? 'transparent' : 'var(--pq-accent-grad)', color: ghost ? 'var(--pq-text)' : 'var(--pq-on-accent-ink)',
    border: ghost ? '1px solid var(--pq-rule-strong)' : '1px solid transparent', opacity: p.disabled ? .4 : 1, ...style,
  }} />
}
export function Tick({ on, size = 28 }) {
  return <span aria-hidden="true" style={{
    width: size, height: size, borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center',
    background: on ? 'var(--pq-accent-grad)' : 'transparent', border: on ? 'none' : '1.5px solid var(--pq-check-border)',
  }}>{on && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--pq-on-accent-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>}</span>
}
export const live = id => LIVE.includes(id)
/* Pictures of the muscles worked, the body map and the program covers: public/muscles. */
export const muscle = key => `/muscles/${key}.jpg`
export const pic = id => muscle(byId[id].pic)
export const poster = id => (PEOPLE.includes(id) ? `/people/${id}.jpg` : null)
export const src = id => poster(id) || muscle(`${byId[id].pic}-t`)
export function Still({ id, w = 76 }) {
  const p = poster(id)
  return <span style={{ position: 'relative', width: w, height: w * .75, flexShrink: 0, borderRadius: 12, overflow: 'hidden', background: '#2A2222', display: 'block' }}>
    <img src={p || src(id)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%', display: 'block' }} />
    {!p && live(id) && <span aria-hidden="true" style={{ position: 'absolute', right: 5, bottom: 5, borderRadius: 999, padding: '1px 6px', background: '#17171A', color: '#F6F4EF', ...MONO, fontSize: 10.5, fontWeight: 600 }}>3D</span>}
  </span>
}
/** A row that opens the exercise page. `right` sits outside the button. */
export function MoveRow({ x, sub, onOpen, right, last, badge, person }) {
  return <div style={{ display: 'flex', alignItems: 'center', borderBottom: last ? 'none' : '1px solid var(--pq-rule-row)' }}>
    <button onClick={() => onOpen(x.id)} data-move={x.id} aria-label={`How to do ${x.name}`} style={{
      flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'none', border: 'none',
      cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--pq-sans)', color: 'var(--pq-text)',
    }}>
      <Still id={x.id} person={person} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontWeight: 600, fontSize: 'var(--pq-size-row)', lineHeight: 1.25 }}>{x.name}</span>
        <span style={SUB}>{sub}</span>
      </span>
      {badge && (live(x.id) || (person && poster(x.id))) && <img src={muscle(`${x.pic}-t`)} alt="" style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover', flexShrink: 0, background: '#2A2222' }} />}
    </button>
    {right && <span style={{ paddingRight: 12, flexShrink: 0 }}>{right}</span>}
  </div>
}
/** The PrepFit mark and name. `mark` alone is the collapsed rail's tile. */
export function Brand({ size = 32, mark = false }) {
  const tile = <img src={icon} alt={mark ? 'PrepFit' : ''} style={{ display: 'block', width: size, height: size }} />
  if (mark) return tile
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
    {tile}
    <span style={{ fontWeight: 700, fontSize: 19, letterSpacing: '-.03em', color: 'var(--pq-text)' }}>PrepFit</span>
  </span>
}
export function SectionSwitch({ stacked }) {
  const { s, patch } = useWorkout()
  return <div role="tablist" aria-label="App section" style={{
    display: 'flex', flexDirection: stacked ? 'column' : 'row', gap: 2, padding: 3, borderRadius: stacked ? 24 : 999,
    background: 'var(--pq-panel)', border: '1px solid var(--pq-rule-soft)',
  }}>
    {[['food', 'Food'], ['workout', 'Workout']].map(([id, label]) => {
      const on = s.section === id
      return <button key={id} role="tab" aria-selected={on} data-section={id} onClick={() => patch({ section: id })} style={{
        minHeight: 'var(--pq-tap-min)', flex: 1, padding: stacked ? 0 : '0 16px', border: 'none', borderRadius: 999, cursor: 'pointer',
        ...MONO, fontSize: stacked ? 11 : 13, fontWeight: 600,
        background: on ? 'var(--pq-accent-grad)' : 'transparent', color: on ? 'var(--pq-on-accent-ink)' : 'var(--pq-text-3)',
      }}>{label}</button>
    })}
  </div>
}
/** Gym, Calisthenics, Military, Home. Each has its own plan and week. */
export function TrackBar() {
  const { s, patch } = useWorkout()
  return <div role="tablist" aria-label="Kind of training" style={{ display: 'flex', gap: 6, overflowX: 'auto', margin: '16px calc(-1 * var(--pq-gutter)) 0', padding: '0 var(--pq-gutter)', scrollbarWidth: 'none' }}>
    {TRACKS.map(t => <Btn key={t.id} small role="tab" aria-selected={s.track === t.id} data-track={t.id} ghost={s.track !== t.id} onClick={() => patch({ track: t.id })} style={{ flexShrink: 0 }}>{t.name}</Btn>)}
  </div>
}
export function TopBar() {
  return <div data-topbar style={{
    flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
    padding: 'calc(10px + env(safe-area-inset-top)) var(--pq-gutter) 10px', borderBottom: '1px solid var(--pq-rule-soft)',
  }}><Brand /><SectionSwitch /></div>
}

export const Page = ({ children, style }) => <div style={{ padding: '0 var(--pq-gutter) 24px', maxWidth: 760, ...style }}>{children}</div>
export const Label = ({ children, right }) => <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 28, margin: '24px 0 10px' }}><h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, letterSpacing: '-.01em' }}>{children}</h2>{right}</div>
export const row = last => ({ width: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, padding: '13px 14px', background: 'none', border: 'none', borderBottom: last ? 'none' : '1px solid var(--pq-rule-row)', textAlign: 'left', cursor: 'pointer', color: 'var(--pq-text)', fontFamily: 'var(--pq-sans)', fontSize: 'var(--pq-size-row)' })
export const Chevron = () => <svg aria-hidden="true" width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="var(--pq-text-3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="m1 1 6 6-6 6" /></svg>
export function IconBtn({ label, Icon, on, ...p }) {
  return <button {...p} aria-label={label} title={label} style={{ width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', cursor: 'pointer', padding: 0, background: on ? 'var(--pq-accent-grad)' : 'var(--pq-panel)', color: on ? 'var(--pq-on-accent-ink)' : 'var(--pq-text)', border: '1px solid var(--pq-rule-soft)', ...p.style }}><Icon size={20} aria-hidden="true" /></button>
}
export function Star({ id, light }) {
  const { s, fav } = useWorkout(), on = s.fav.includes(id)
  return <button data-star={id} aria-pressed={on} aria-label={`${on ? 'Remove from' : 'Add to'} favorites: ${byId[id].name}`} onClick={() => fav(id)} style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: 0, flexShrink: 0 }}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill={on ? (light ? '#FFC53D' : 'var(--pq-accent)') : 'none'} stroke={on ? (light ? '#FFC53D' : 'var(--pq-accent)') : light ? '#fff' : 'var(--pq-text-3)'} strokeWidth="2" strokeLinejoin="round"><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" /></svg></button>
}
/** Two or more choices side by side. */
export function Segment({ value, options, onChange, label, style }) {
  return <div role="tablist" aria-label={label} style={{ display: 'flex', padding: 3, borderRadius: 999, background: 'var(--pq-track-bg)', ...style }}>
    {options.map(([id, name]) => <button key={id} role="tab" aria-selected={value === id} data-seg={id} onClick={() => onChange(id)} style={{ flex: 1, minWidth: 0, minHeight: 40, padding: '0 8px', border: 'none', borderRadius: 999, cursor: 'pointer', ...MONO, fontSize: 13, fontWeight: 600, background: value === id ? 'var(--pq-accent-grad)' : 'transparent', color: value === id ? 'var(--pq-on-accent-ink)' : 'var(--pq-text-2)' }}>{name}</button>)}</div>
}
/** Sideways swipe. Leaves alone anything that already uses a sideways drag. */
let from = null
export const swipe = onSwipe => ({
  onTouchStart: e => { const t = e.touches[0]; from = e.touches.length > 1 || e.target.closest('canvas, input, textarea, video') ? null : [t.clientX, t.clientY] },
  onTouchEnd: e => {
    if (!from) return
    const t = e.changedTouches[0], x = t.clientX - from[0], y = t.clientY - from[1]
    from = null
    if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) onSwipe(x < 0 ? 1 : -1)
  },
  onTouchCancel: () => { from = null },
})
export function Switch({ on, label, onChange }) {
  return <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} style={{ width: 56, height: 44, padding: '7px 2px', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0 }}>
    <span style={{ display: 'block', height: 30, borderRadius: 15, position: 'relative', background: on ? 'var(--pq-accent)' : 'var(--pq-check-border)', transition: 'background .15s' }}><span style={{ position: 'absolute', top: 3, left: on ? 25 : 3, width: 24, height: 24, borderRadius: '50%', background: '#fff', transition: 'left .15s' }} /></span></button>
}
/** A sheet with a title, a line under it, and a scrolling body. */
export function Panel({ title, sub, onClose, children, pad = true }) {
  return <Sheet open onClose={onClose} title={title}>
    <SheetHeader onClose={onClose}><div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-.01em' }}>{title}</div>{sub && <div style={SUB}>{sub}</div>}</SheetHeader>
    <div data-panel style={{ overflowY: 'auto', minHeight: 0, overscrollBehavior: 'contain', padding: pad ? '16px var(--pq-gutter) 24px' : 0 }}>{children}</div></Sheet>
}
export const clock = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }
let audio
export const wake = () => { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume() } catch { /* no sound */ } }
export const chime = () => { try { [0, .22, .44].forEach(d => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.value = .18; o.connect(g).connect(audio.destination); o.start(audio.currentTime + d); o.stop(audio.currentTime + d + .13) }) } catch { /* silent phone */ } }
/** Warm-up or stretch: one move at a time with a countdown. */
export function Guided({ title, moves, onClose, onDone }) {
  const { S } = useWorkout()
  const [i, setI] = useState(-1)
  const [end, setEnd] = useState(0)
  const [now, setNow] = useState(0)
  const go = n => { wake(); if (n >= moves.length) { onDone?.(); onClose(); return } setI(n); setNow(Date.now()); setEnd(Date.now() + moves[n][1] * 1000) }
  const step = useRef(go)
  useEffect(() => { step.current = go })
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t) }, [])
  useEffect(() => { if (i >= 0 && now && now >= end) { if (S.sounds) chime(); step.current(i + 1) } }, [now, end, i, S.sounds])
  const total = Math.round(moves.reduce((a, m) => a + m[1], 0) / 60)
  return <Panel title={title} sub={`${moves.length} moves · about ${total} minutes`} onClose={onClose}>
    {i >= 0 && <div data-guided style={{ textAlign: 'center', padding: '4px 0 18px' }}>
      <div style={{ ...MONO, fontSize: 64, fontWeight: 700, lineHeight: 1.05, color: 'var(--pq-accent)' }}>{clock(end - now)}</div>
      <div style={{ fontFamily: 'var(--pq-display)', fontSize: 25, fontWeight: 700 }}>{moves[i][0]}</div>
      <div style={{ fontSize: 15, lineHeight: 1.45, margin: '4px auto 14px', maxWidth: 320 }}>{moves[i][2]}</div>
      <Btn onClick={() => go(i + 1)}>{i < moves.length - 1 ? 'Next move' : 'Finish'}</Btn></div>}
    <ol style={{ margin: 0, padding: 0, listStyle: 'none' }}>{moves.map((m, k) => <li key={m[0]} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderTop: k || i >= 0 ? '1px solid var(--pq-rule-row)' : 'none', opacity: k < i ? .5 : 1 }}>
      <span style={{ flex: 1 }}><b style={{ fontSize: 15 }}>{m[0]}</b><span style={{ ...SUB, fontSize: 13 }}>{m[2]}</span></span><span style={{ ...MONO, fontSize: 14, fontWeight: 600 }}>{m[1]} sec</span></li>)}</ol>
    {i < 0 && <Btn data-guided-start style={{ width: '100%', marginTop: 14, minHeight: 50 }} onClick={() => go(0)}>Start</Btn>}
  </Panel>
}
/** A line of numbers over time, with an optional goal line. */
export function LineChart({ points, goal, label, unit = 'lb' }) {
  if (points.length < 2) return <p style={{ margin: '10px 0 0', fontSize: 14.5, color: 'var(--pq-text-3)' }}>Log this twice to see a chart.</p>
  const vs = points.map(p => p.v).concat(goal || []), pad = Math.max(1, (Math.max(...vs) - Math.min(...vs)) * .12), lo = Math.min(...vs) - pad, hi = Math.max(...vs) + pad
  const y = v => 118 - (v - lo) / (hi - lo) * 104, P = points.map((p, i) => [10 + i / (points.length - 1) * 262, y(p.v)])
  const f = at => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), T = { fontSize: 11, fill: 'var(--pq-text-3)', fontFamily: 'var(--pq-mono)' }
  return <svg viewBox="0 0 320 142" role="img" aria-label={`${label}: ${points[0].v} to ${points.at(-1).v} ${unit}`} style={{ display: 'block', width: '100%', marginTop: 8 }}>
    <path d={`M${P.map(p => p.join()).join('L')}L${P.at(-1)[0]},122L10,122Z`} fill="var(--pq-accent)" opacity=".1" />
    {goal && <><line x1="10" x2="272" y1={y(goal)} y2={y(goal)} stroke="var(--pq-text-3)" strokeDasharray="4 4" /><text x="278" y={y(goal) + 4} {...T}>Goal</text></>}
    <polyline points={P.map(p => p.join()).join(' ')} fill="none" stroke="var(--pq-accent)" strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx={P.at(-1)[0]} cy={P.at(-1)[1]} r="4.5" fill="var(--pq-accent)" />
    <text x={P.at(-1)[0] + 8} y={P.at(-1)[1] + 4} {...T} fontWeight="700" fill="var(--pq-text)">{goal && Math.abs(y(goal) - P.at(-1)[1]) < 12 ? '' : points.at(-1).v}</text>
    <text x="10" y="138" {...T}>{f(points[0].at)}</text><text x="272" y="138" textAnchor="end" {...T}>{f(points.at(-1).at)}</text></svg>
}
