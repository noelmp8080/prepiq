import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Info, Pause, Play } from 'lucide-react'
import Card from '../components/Card'
import { byId, WARM, STRETCH } from './exercises'
import { FORMATS, RANKS, SUITS, cardReps, familyOf, gapOf, loopReps, stepBy } from './home'
import { SIDES } from './cali'
import { Demo } from './Follow'
import { useWorkout } from './store'
import { MONO, SUB, Btn, Guided, Label, chime, clock, wake } from './ui'

const ONE_SIDE = [...SIDES, 'one-arm-incline-push-up', 'one-arm-door-row', 'one-leg-chair-squat', 'one-leg-hinge', 'towel-curl']
/* One block's starting point. el is the time in it so far, at is when this part of it began. */
const begin = b => ({ on: 'intro', el: 0, at: 0, part: 'go', n: 1, dir: 1, top: 0, rest: 0, set: 0, half: 0, win: 0, i: 0, round: 1, card: 0, b })

/** What to do right now: the move and how much of it. */
function askOf(q, b, M) {
  if (b.kind === 'ladder') { const id = b.ids[0], t = M[id].unit !== 'rep'; return { id, sec: t, n: t ? q.n * 5 : q.n } }
  if (b.kind === 'sets') { const m = M[b.ids[0]]; return { id: b.ids[0], sec: m.unit !== 'rep', n: m.hi, lo: m.lo } }
  if (b.kind === 'pair') { const id = b.ids[q.half], m = M[id], t = m.unit !== 'rep'; return t ? { id, sec: true, n: 20 } : q.half ? { id, n: m.hi, lo: m.lo } : { id, n: 5, lo: 3, slow: true } }
  if (b.kind === 'loop') { const id = b.ids[q.i], m = M[id]; return { id, sec: m.unit !== 'rep', n: loopReps(m) } }
  if (b.kind === 'deck') { const c = b.cards[q.card], id = b.ids[c / 13 | 0], t = M[id].unit !== 'rep'; return { id, card: c, sec: t, n: cardReps(c % 13) * (t ? 3 : 1) } }
  return { id: b.ids[0], sec: true, n: 20 }
}
/** One set is finished. Returns the next state; `over` ends the block. */
function after(q, b, top) {
  const spent = q.el - q.at, end = b.sec && q.el >= b.sec * 1000
  if (b.kind === 'ladder') {
    const dir = top ? -1 : q.dir, next = q.n + dir
    const p = next < 1 ? { n: 2, dir: 1 } : { n: next, dir }
    return end ? { ...q, over: true } : { ...q, ...p, top: Math.max(q.top, q.n), part: 'rest', at: q.el, rest: Math.min(45e3, Math.max(4e3, spent)) }
  }
  if (b.kind === 'loop') { const i = (q.i + 1) % b.ids.length; return end ? { ...q, over: true } : { ...q, i, round: q.round + (i ? 0 : 1), at: q.el } }
  if (b.kind === 'deck') return q.card + 1 >= b.cards.length ? { ...q, over: true } : { ...q, card: q.card + 1, at: q.el }
  if (b.kind === 'pair' && !q.half) return { ...q, half: 1, at: q.el }
  if (q.set + 1 >= b.n) return { ...q, over: true }
  /* The next set starts when this one's window closes, or in 15 seconds if it ran long. */
  return { ...q, set: q.set + 1, half: 0, part: 'rest', at: q.el, rest: Math.max(15e3, b.every * 1000 - (q.el - q.win)) }
}

const big = { ...MONO, fontSize: 60, fontWeight: 700, lineHeight: 1.05 }
/* The climb: one bar per rung. */
function Rungs({ q }) {
  const n = Math.max(5, q.top, q.n)
  return <span aria-hidden="true" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 4, height: 34 }}>{Array.from({ length: Math.min(n, 14) }, (_, i) => <span key={i} style={{ width: 13, height: 7 + (i + 1) / Math.min(n, 14) * 27, borderRadius: 4, background: i + 1 === q.n ? 'var(--pq-accent)' : i < q.top ? 'var(--pq-text)' : 'var(--pq-track-bg)' }} />)}</span>
}
function PlayingCard({ c }) {
  const s = SUITS[c / 13 | 0], red = s[0] === '♥' || s[0] === '♦'
  return <span role="img" aria-label={`${RANKS[c % 13]} of ${s[1].toLowerCase()}`} style={{ position: 'absolute', left: 12, top: 12, width: 78, height: 108, borderRadius: 12, background: '#fff', color: red ? '#B3261E' : '#17171A', display: 'grid', placeItems: 'center', alignContent: 'center', boxShadow: '0 4px 14px rgba(0,0,0,.3)', ...MONO, fontWeight: 700, lineHeight: 1 }}><b style={{ fontSize: 34 }}>{RANKS[c % 13]}</b><span style={{ fontSize: 34, marginTop: 4 }}>{s[0]}</span></span>
}

/** Runs a Home workout: ladders, steady sets, pairs, sprints, nonstop rounds or the deck of cards. */
export default function HomePlay({ onOpen, paused }) {
  const { s, S, patch, goal, weightFor, endHouse, calories } = useWorkout()
  const w = s.house, all = w.blocks
  const [M] = useState(() => Object.fromEntries(all.flatMap(b => b.ids).map(id => [id, { ...goal(id), w: weightFor(id) }])))
  const [k, setK] = useState(0)
  const [q, setQ] = useState(() => begin(all[0]))
  const [want, setRun] = useState(false)
  const [spent, setSpent] = useState(0)
  const [log, setLog] = useState([])
  const [reps, setReps] = useState(null)               // reps typed for this set; null is the target
  const [leaving, setLeaving] = useState(false)
  const [guide, setGuide] = useState(null)
  const [feel, setFeel] = useState({})
  const run = want && !paused && !leaving && !guide
  const b = all[k], over = k >= all.length
  const live = useRef(null)
  const nextBlock = () => { setK(k + 1); if (k + 1 < all.length) setQ(begin(all[k + 1])); else setRun(false); setReps(null); if (S.sounds) chime() }
  const done = top => {
    const a = askOf(q, b, M), n = b.kind === 'sets' || b.kind === 'pair' ? reps ?? a.n : a.n
    setLog(l => [...l, { id: a.id, r: n, w: M[a.id].w, ...(a.sec ? { u: 'sec' } : {}) }]); setReps(null)
    const p = after(q, b, top)
    if (p.over) nextBlock(); else setQ(p)
  }
  const tick = dt => {
    setSpent(t => t + dt)
    const e = { ...q, el: q.el + dt }, ring = () => { if (S.sounds) chime() }
    if (b.kind === 'sprint') {
      const r = Math.floor(e.el / 3e4), was = Math.floor(q.el / 3e4)
      if (r > was) setLog(l => [...l, { id: b.ids[0], r: 20, w: 0, u: 'sec' }])
      if (r >= b.n) return nextBlock()
      if (r > was || (e.el % 3e4 >= 2e4 && q.el % 3e4 < 2e4)) ring()
      return setQ(e)
    }
    if (e.part === 'rest') {
      if (b.kind === 'ladder' && e.el >= b.sec * 1000) return nextBlock()
      if (e.el - e.at >= e.rest) { ring(); return setQ({ ...e, part: 'go', at: e.el, win: e.el }) }
    } else { const a = askOf(e, b, M); if (a.sec && e.el - e.at >= a.n * 1000) { ring(); setQ(e); return live.current.finish() } }
    setQ(e)
  }
  useEffect(() => { live.current = { tick, finish: () => done(false) } })
  useEffect(() => { if (!run || q.on === 'intro') return; let t0 = Date.now(); const t = setInterval(() => { const n = Date.now(); live.current.tick(Math.min(n - t0, 5e3)); t0 = n }, 200); return () => clearInterval(t) }, [run, q.on])
  useEffect(() => { if (!run) return; let lock; navigator.wakeLock?.request('screen').then(l => { lock = l }).catch(() => {}); return () => { lock?.release().catch(() => {}) } }, [run])

  const page = { position: 'fixed', top: 0, left: 0, right: 0, height: '100dvh', zIndex: 150, background: 'var(--pq-page)', color: 'var(--pq-text)', fontFamily: 'var(--pq-sans)', overflowY: 'auto' }
  const col = { width: '100%', maxWidth: 560, minHeight: '100%', margin: '0 auto', boxSizing: 'border-box', padding: 'calc(10px + env(safe-area-inset-top)) var(--pq-gutter) calc(18px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column' }

  if (over) {
    const min = Math.max(1, Math.round(spent / 6e4)), n = log.filter(a => !a.u).reduce((t, a) => t + a.r, 0)
    /* Only the step you're on can move. */
    const mine = [...new Set(log.map(a => a.id))].filter(id => { const f = familyOf(id); return f && w.at0[f.id] === id })
    const note = id => { const v = feel[id]; if (!v) return 'Tap one to set your next step'; const to = v === 'ok' ? null : stepBy(s.home, id, v === 'easy' ? 1 : -1); return v === 'ok' ? 'You stay on this step' : to == null ? (v === 'easy' ? 'This is your hardest step here. Slow it down.' : 'This is the first step. Do fewer reps.') : `Next time: ${byId[familyOf(id).ids[to]].name}` }
    return <div data-house-done style={page}><div style={{ ...col, paddingTop: 'calc(28px + env(safe-area-inset-top))' }}>
      <h1 style={{ fontFamily: 'var(--pq-display)', fontSize: 34, letterSpacing: '-.02em', lineHeight: 1.05, margin: 0 }}>{w.name} done</h1>
      <p style={{ fontSize: 16, lineHeight: 1.5, margin: '10px 0 0' }}>{min} {min === 1 ? 'minute' : 'minutes'}, {log.length} {log.length === 1 ? 'set' : 'sets'}{n ? `, ${n} reps` : ''}, about {Math.max(5, calories(min, 6))} calories.</p>
      {mine.length > 0 && <><Label>How did each one feel?</Label><Card>{mine.map((id, i) => <div key={id} style={{ padding: 14, borderBottom: i < mine.length - 1 ? '1px solid var(--pq-rule-row)' : 'none' }}><b style={{ fontSize: 16 }}>{byId[id].name}</b><span data-note={id} style={{ ...SUB, fontSize: 13, margin: '2px 0 9px' }}>{note(id)}</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>{[['hard', 'Too hard'], ['ok', 'Just right'], ['easy', 'Too easy']].map(([v, t]) => <Btn key={v} small data-feel={`${id}-${v}`} ghost={feel[id] !== v} aria-pressed={feel[id] === v} style={{ padding: 0 }} onClick={() => setFeel({ ...feel, [id]: v })}>{t}</Btn>)}</div></div>)}</Card></>}
      <div style={{ marginTop: 'auto', paddingTop: 20, display: 'grid', gap: 10 }}><Btn ghost onClick={() => setGuide('stretch')}>Stretch for five minutes</Btn><Btn data-save-house style={{ minHeight: 54 }} onClick={() => endHouse(min, log, feel)}>Save workout</Btn></div></div>
      {guide && <Guided title="Stretch" moves={STRETCH} onClose={() => setGuide(null)} />}</div>
  }

  const top = <><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}><Btn small ghost data-stop onClick={() => (leaving || (!k && q.on === 'intro') ? patch({ house: null }) : (setRun(false), setLeaving(true)))}>{leaving ? 'Tap again to stop' : 'Stop'}</Btn><b style={{ fontSize: 15, textAlign: 'right' }}>{w.name}</b></div>
    <span aria-hidden="true" style={{ display: 'flex', gap: 4, margin: '12px 0', flexShrink: 0 }}>{all.map((_, i) => <span key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i < k ? 'var(--pq-accent)' : i === k ? 'var(--pq-text)' : 'var(--pq-track-bg)' }} />)}</span></>
  const demo = (id, play, extra) => <div style={{ position: 'relative', flex: '1 1 200px', minHeight: 170, maxHeight: 400, borderRadius: 24, overflow: 'hidden', background: '#2A2222' }}><div style={{ position: 'absolute', inset: 0 }}><Demo id={id} play={play} /></div>{extra}
    <button data-how aria-label={`How to do ${byId[id].name}`} onClick={() => onOpen(id)} style={{ position: 'absolute', right: 10, top: 10, width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', border: 'none', background: '#17171A', color: '#F6F4EF', cursor: 'pointer' }}><Info size={20} aria-hidden="true" /></button></div>

  if (q.on === 'intro') {
    const [name, how] = b.kind === 'deck' ? ['Deck of cards', 'Turn a card over and do that many reps. The suit picks the move. An ace is 11 and face cards are 10.'] : FORMATS[b.kind]
    return <div data-house-intro={b.kind} style={page}><div style={col}>{top}{demo(b.ids[0], true)}
      <div style={{ padding: '16px 0' }}><div style={{ ...MONO, fontSize: 14, fontWeight: 600, color: 'var(--pq-accent)' }}>{all.length > 1 ? `Part ${k + 1} of ${all.length} · ` : ''}{name}{b.sec ? ` · ${clock(b.sec * 1000)}` : ''}</div>
        <h1 style={{ fontFamily: 'var(--pq-display)', fontSize: 27, letterSpacing: '-.02em', lineHeight: 1.12, margin: '4px 0 8px' }}>{b.kind === 'deck' ? b.ids.map((id, i) => <span key={id} style={{ display: 'block', fontSize: 20, lineHeight: 1.35 }}><span style={{ color: i % 3 ? 'var(--pq-accent)' : undefined }}>{SUITS[i][0]}</span> {byId[id].name}</span>) : b.ids.map(id => byId[id].name).join(b.kind === 'pair' ? ', then ' : ', ')}</h1>
        <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.5 }}>{how}</p>
        {k > 0 && <p style={{ ...SUB, fontSize: 13.5, marginTop: 8 }}>Take about {gapOf(b)} seconds, then start.</p>}</div>
      <div style={{ display: 'grid', gap: 10 }}>{!k && S.warm && <Btn ghost onClick={() => setGuide('warm')}>Warm up first, 4 minutes</Btn>}<Btn data-begin style={{ minHeight: 54, fontSize: 16 }} onClick={() => { wake(); setLeaving(false); setQ({ ...q, on: 'run' }); setRun(true) }}>Start</Btn></div></div>
      {guide && <Guided title="Warm-up" moves={WARM} onClose={() => setGuide(null)} />}</div>
  }

  const a = askOf(q, b, M), x = byId[a.id], resting = b.kind === 'sprint' ? q.el % 3e4 >= 2e4 : q.part === 'rest'
  const left = b.kind === 'sprint' ? (resting ? 3e4 : 2e4) - q.el % 3e4 : resting ? q.rest - (q.el - q.at) : a.sec ? a.n * 1000 - (q.el - q.at) : 0
  const counted = (b.kind === 'sets' || b.kind === 'pair') && !a.sec && !resting
  const where = { ladder: () => `${clock(b.sec * 1000 - q.el)} left`, sets: () => `Set ${q.set + 1} of ${b.n}`, pair: () => `Round ${q.set + 1} of ${b.n} · ${q.half ? 'second' : 'first'} move`, sprint: () => `Sprint ${Math.min(b.n, Math.floor(q.el / 3e4) + 1)} of ${b.n}`, loop: () => `Round ${q.round} · ${clock(b.sec * 1000 - q.el)} left`, deck: () => `Card ${q.card + 1} of ${b.cards.length}` }[b.kind]()
  const amount = a.sec ? `${a.n} seconds` : `${a.lo ? `${a.lo} to ${a.n}` : a.n} ${a.n === 1 ? 'rep' : 'reps'}`
  const lb = M[a.id].w, side = ONE_SIDE.includes(a.id)
  const tip = resting ? `Rest. Next: ${amount}${b.kind === 'pair' ? ` of ${x.name.toLowerCase()}` : ''}` : a.slow ? 'Three seconds down, then up with control.' : b.kind === 'ladder' && q.dir > 0 && q.n > 2 ? 'If the next set would be a struggle, turn around now.' : side ? (a.sec ? 'Switch sides halfway.' : 'Do this many on each side.') : x.how[Math.min(1, x.how.length - 1)]
  const round = { width: 52, height: 52, borderRadius: '50%', display: 'grid', placeItems: 'center', cursor: 'pointer', padding: 0, background: 'var(--pq-panel)', color: 'var(--pq-text)', border: '1px solid var(--pq-rule-strong)', flexShrink: 0 }
  const tall = { flex: 1, minWidth: 0, minHeight: 54, padding: '0 8px', fontSize: 15 }
  return <div data-house-run={b.kind} data-part={resting ? 'rest' : 'go'} style={page}><div style={col}>{top}{demo(a.id, run && !resting, a.card != null && <PlayingCard c={a.card} />)}
    <div style={{ textAlign: 'center', padding: '12px 0 6px' }}>
      <div data-where style={{ ...MONO, fontSize: 14, fontWeight: 600, color: 'var(--pq-accent)' }}>{where}</div>
      <h1 style={{ fontFamily: 'var(--pq-display)', fontSize: 25, letterSpacing: '-.02em', lineHeight: 1.1, margin: '4px 0 6px' }}>{x.name}</h1>
      {counted ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}><button aria-label="One rep fewer" style={{ ...round, fontSize: 24 }} onClick={() => setReps(Math.max(1, (reps ?? a.n) - 1))}>−</button><span data-count style={{ ...big, minWidth: 92 }}>{reps ?? a.n}</span><button aria-label="One rep more" style={{ ...round, fontSize: 24 }} onClick={() => setReps((reps ?? a.n) + 1)}>+</button></div>
        : <div data-count role={resting || a.sec ? 'timer' : undefined} style={{ ...big, color: resting ? 'var(--pq-text-3)' : undefined }}>{resting || a.sec ? clock(left) : a.n}<span style={{ fontSize: 17, fontWeight: 600 }}>{resting || a.sec ? '' : a.n === 1 ? ' rep' : ' reps'}</span></div>}
      {b.kind === 'ladder' && <div style={{ marginTop: 6 }}><Rungs q={q} /></div>}
      {counted && <div style={{ ...SUB, fontSize: 13.5 }}>Aim for {amount}{lb ? ` with ${lb} lb` : ''}. Change it to what you did.</div>}
      <p data-tip style={{ margin: '6px 0 0', fontSize: 15, lineHeight: 1.4, minHeight: 42 }}>{tip}</p></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
      <button data-run aria-label={run ? 'Pause' : 'Start the clock'} onClick={() => { setLeaving(false); wake(); setRun(!run) }} style={{ ...round, width: 54, height: 54 }}>{run ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}</button>
      {resting && b.kind !== 'sprint' ? <Btn data-norest ghost style={tall} onClick={() => setQ({ ...q, part: 'go', at: q.el, win: q.el })}>Skip the rest</Btn>
        : b.kind === 'sprint' ? <span style={{ ...tall, display: 'grid', placeItems: 'center', ...MONO, fontWeight: 600 }}>{resting ? 'Breathe' : 'Go fast'}</span>
          : <><Btn data-done style={tall} onClick={() => done(false)}>{b.kind === 'deck' ? 'Next card' : 'Done'}</Btn>{b.kind === 'ladder' && q.dir > 0 && q.n > 1 && <Btn data-top ghost style={tall} onClick={() => done(true)}>Turn around</Btn>}</>}
      <button data-next-block aria-label={k + 1 < all.length ? 'Skip to the next part' : 'Finish now'} onClick={nextBlock} style={{ ...round, width: 54, height: 54 }}><ChevronRight size={24} /></button></div>
  </div></div>
}
