import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Info, Pause, Play } from 'lucide-react'
import { byId, WIDE } from './exercises'
import { METS, PREP, SIDES } from './cali'
import { useWorkout } from './store'
import { MONO, SUB, Btn, chime, clock, live, pic, poster, src, wake } from './ui'

/* Every step in order: get ready, warm-up, main with rests, cool-down. */
function stepsOf(w) {
  const out = [{ kind: 'rest', part: 'Get ready', sec: 8 }], n = w.rounds * w.ids.length
  w.warm.forEach((id, i) => out.push({ id, part: `Warm-up ${i + 1} of ${w.warm.length}`, sec: PREP }))
  for (let r = 0; r < w.rounds; r++) w.ids.forEach((id, i) => {
    out.push({ id, part: w.rounds > 1 ? `Round ${r + 1} of ${w.rounds} · ${i + 1} of ${w.ids.length}` : `${i + 1} of ${w.ids.length}`, sec: w.work })
    if (r * w.ids.length + i < n - 1) out.push({ kind: 'rest', part: 'Rest', sec: w.rest })
  })
  w.cool.forEach((id, i) => out.push({ id, part: `Cool-down ${i + 1} of ${w.cool.length}`, sec: PREP }))
  return out
}

export function Demo({ id, play }) {
  const v = useRef(null), p = poster(id)
  useEffect(() => { const e = v.current; if (e) { if (play) e.play().catch(() => {}); else e.pause() } }, [play, id])
  const box = { width: '100%', height: '100%', objectFit: WIDE.includes(id) ? 'contain' : 'cover', display: 'block' }
  return p ? <video ref={v} key={id} data-demo={id} src={`/people/${id}.mp4`} poster={p} muted loop playsInline aria-label={`${byId[id].name}, shown by a person`} style={box} /> : <img data-demo={id} src={live(id) ? src(id) : pic(id)} alt={`Muscles used in ${byId[id].name.toLowerCase()}`} style={{ ...box, objectFit: 'contain' }} />
}

/** A timed workout to follow: one move at a time, with the next one shown during rest. */
export default function Follow({ onOpen, paused }) {
  const { s, S, patch, endFollow, calories } = useWorkout()
  const w = s.follow.c, steps = useMemo(() => stepsOf(w), [w])
  const [i, setI] = useState(0)
  const [left, setLeft] = useState(steps[0].sec * 1000)     // what was left when the clock last stopped
  const [from, setFrom] = useState(null)                     // when the clock last started; null is paused
  const [now, setNow] = useState(0)
  const [spent, setSpent] = useState(0)                      // training time, without pauses
  const [leaving, setLeaving] = useState(false)
  const over = i >= steps.length, q = steps[i], ms = over ? 0 : Math.max(0, left - (from ? Math.max(0, now - from) : 0))
  const go = (n, run = !!from) => {
    const t = Date.now(); if (from) setSpent(a => a + t - from)
    setI(n); setLeft((steps[n]?.sec || 0) * 1000); setNow(t); setFrom(run && n < steps.length ? t : null)
  }
  const hold = () => { if (!from) return; const t = Date.now(); setSpent(a => a + t - from); setLeft(l => Math.max(0, l - (t - from))); setFrom(null) }
  const start = () => { wake(); const t = Date.now(); setNow(t); setFrom(t) }
  const act = useRef({ go, hold })
  useEffect(() => { act.current = { go, hold } })
  useEffect(() => { if (!from) return; const t = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(t) }, [from])
  useEffect(() => { if (from && now && ms <= 0) { if (S.sounds) chime(); act.current.go(i + 1, true) } }, [from, now, ms, i, S.sounds])
  useEffect(() => { if (paused || leaving) act.current.hold() }, [paused, leaving])
  /* Keep the screen on while the clock runs, where the phone allows it. */
  useEffect(() => { if (!from) return; let lock; navigator.wakeLock?.request('screen').then(l => { lock = l }).catch(() => {}); return () => { lock?.release().catch(() => {}) } }, [from, i])

  const page = { position: 'fixed', top: 0, left: 0, right: 0, height: '100dvh', zIndex: 150, background: 'var(--pq-page)', color: 'var(--pq-text)', fontFamily: 'var(--pq-sans)', overflowY: 'auto' }
  const col = { width: '100%', maxWidth: 560, minHeight: '100%', margin: '0 auto', boxSizing: 'border-box', padding: 'calc(10px + env(safe-area-inset-top)) var(--pq-gutter) calc(18px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column' }
  if (over) { const min = Math.max(1, Math.round(spent / 6e4)); return <div data-follow-done style={page}><div style={{ ...col, justifyContent: 'center' }}>
    <h1 style={{ fontFamily: 'var(--pq-display)', fontSize: 36, letterSpacing: '-.02em', lineHeight: 1.05, margin: 0 }}>{w.name} done</h1>
    <p style={{ fontSize: 17, lineHeight: 1.5, margin: '12px 0 22px' }}>{min} {min === 1 ? 'minute' : 'minutes'}, {w.ids.length * w.rounds} sets, about {Math.max(5, calories(min, METS[w.cat]))} calories.{s.follow.ch ? ' That day of your challenge is checked off.' : ''}</p>
    <Btn data-save-follow style={{ minHeight: 54, width: '100%' }} onClick={() => endFollow(min)}>Save workout</Btn></div></div> }
  const rest = q.kind === 'rest', id = rest ? steps[i + 1].id : q.id, x = byId[id], next = steps.slice(i + 1).find(a => a.id)
  const round = { width: 56, height: 56, borderRadius: '50%', display: 'grid', placeItems: 'center', cursor: 'pointer', padding: 0, background: 'var(--pq-panel)', color: 'var(--pq-text)', border: '1px solid var(--pq-rule-strong)' }
  return <div data-follow-run data-step={i} style={page}><div style={col}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}><Btn small ghost data-stop onClick={() => (leaving ? patch({ follow: null }) : i ? setLeaving(true) : patch({ follow: null }))}>{leaving ? 'Tap again to stop' : 'Stop'}</Btn><b style={{ fontSize: 15, textAlign: 'right' }}>{w.name}</b></div>
    <span aria-hidden="true" style={{ display: 'block', height: 6, borderRadius: 3, background: 'var(--pq-track-bg)', margin: '12px 0', flexShrink: 0 }}><span style={{ display: 'block', height: 6, borderRadius: 3, width: `${i / steps.length * 100}%`, background: 'var(--pq-accent)' }} /></span>
    <div style={{ position: 'relative', flex: '1 1 260px', minHeight: 220, maxHeight: 480, borderRadius: 24, overflow: 'hidden', background: '#2A2222' }}><div style={{ position: 'absolute', inset: 0 }}><Demo id={id} play={!!from} /></div>
      <button data-how aria-label={`How to do ${x.name}`} onClick={() => onOpen(id)} style={{ position: 'absolute', right: 10, top: 10, width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', border: 'none', background: '#17171A', color: '#F6F4EF', cursor: 'pointer' }}><Info size={20} aria-hidden="true" /></button></div>
    <div style={{ textAlign: 'center', padding: '14px 0 4px' }}>
      <div style={{ ...MONO, fontSize: 14, fontWeight: 600, color: 'var(--pq-accent)' }}>{q.part}</div>
      <h1 style={{ fontFamily: 'var(--pq-display)', fontSize: 27, letterSpacing: '-.02em', lineHeight: 1.1, margin: '4px 0 0' }}>{rest ? `Next: ${x.name}` : x.name}</h1>
      <div data-left role="timer" style={{ ...MONO, fontSize: 68, fontWeight: 700, lineHeight: 1.1 }}>{clock(ms)}</div>
      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45, minHeight: 44 }}>{!rest && SIDES.includes(id) ? (ms > q.sec * 500 ? 'Switch sides halfway.' : 'Other side now.') : x.how[rest ? 0 : Math.min(1, x.how.length - 1)]}</p></div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 8 }}>
      <button aria-label="Previous" disabled={!i} onClick={() => go(i - 1)} style={{ ...round, opacity: i ? 1 : .4 }}><ChevronLeft size={24} /></button>
      <button data-run aria-label={from ? 'Pause' : 'Start the clock'} onClick={() => { setLeaving(false); if (from) hold(); else start() }} style={{ ...round, width: 76, height: 76, background: 'var(--pq-accent)', color: 'var(--pq-page)', border: 'none' }}>{from ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" />}</button>
      <button data-skip aria-label="Skip to the next one" onClick={() => go(i + 1)} style={round}><ChevronRight size={24} /></button></div>
    <div style={{ ...SUB, fontSize: 13, textAlign: 'center', minHeight: 18, marginTop: 10 }}>{!rest && next ? `Next: ${byId[next.id].name}` : ''}</div>
  </div></div>
}
