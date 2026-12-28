import { useState } from 'react'
import { Clock, Pencil, Repeat, Spade, TrendingUp, Zap } from 'lucide-react'
import Card from '../components/Card'
import { byId, LEVELS } from './exercises'
import { BLOCKS, FAMILIES, FORMATS, THINGS, blocksFor, can, familyById, moveAt, needsOf, shuffled, stepAt } from './home'
import { useWorkout } from './store'
import { MONO, SUB, Btn, Chevron, Label, Panel, Segment, Still, Switch, Tick, row } from './ui'

export const HomeViews = ({ value, onChange }) => <Segment label="Home" value={value} onChange={onChange} options={[['today', 'My plan'], ['steps', 'Steps'], ['quick', 'Quick ones']]} style={{ marginTop: 14 }} />

/* ---------- My plan ---------- */
export function HomeTop() {
  const { T, plan, week } = useWorkout()
  const [edit, setEdit] = useState(false)
  const all = T.days * plan.weeks, did = (T.week - 1) * T.days + week.filter(w => w.done).length
  return <>
    <Card data-home-plan style={{ marginTop: 16, padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ flex: 1, minWidth: 0 }}><b style={{ display: 'block', fontFamily: 'var(--pq-display)', fontSize: 21, letterSpacing: '-.02em', lineHeight: 1.15 }}>{plan.name}</b><span style={{ ...SUB, fontSize: 13 }}>{plan.about}</span></span><Btn small ghost data-home-edit onClick={() => setEdit(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Pencil size={15} aria-hidden="true" />{plan.house ? 'Edit plan' : 'Make a plan'}</Btn></div>
      {plan.house && <div data-blocks style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, margin: '14px 0 0' }}>{BLOCKS.map(b => { const on = b.w.includes(T.week), past = T.week > b.w[1]; return <span key={b.name}><span aria-hidden="true" style={{ display: 'block', height: 8, borderRadius: 4, background: on || past ? b.c : 'var(--pq-track-bg)' }} /><b style={{ display: 'block', fontSize: 13.5, marginTop: 6, color: on ? 'var(--pq-text)' : 'var(--pq-text-3)' }}>{b.name}</b><span style={{ ...SUB, marginTop: 0 }}>Weeks {b.w[0]}-{b.w[1]}</span></span> })}</div>}
      <div style={{ ...MONO, fontSize: 13, fontWeight: 600, marginTop: 12 }}><b style={{ fontSize: 22 }}>{did}</b> of {all} workouts</div></Card>
    {edit && <Setup onClose={() => setEdit(false)} />}
  </>
}
/** The day's format, above its list of moves. */
export function FormatCard({ f }) {
  const I = { ladder: TrendingUp, sets: Repeat, pair: Repeat, sprint: Zap, loop: Clock }[f]
  return <Card data-format={f} style={{ display: 'flex', gap: 12, padding: 14, marginBottom: 12 }}><span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', background: 'var(--pq-accent-tint)', color: 'var(--pq-accent)', flexShrink: 0 }}><I size={21} /></span><span><b style={{ fontSize: 16 }}>{FORMATS[f][0]}</b><span style={{ display: 'block', fontSize: 14.5, lineHeight: 1.45, marginTop: 2 }}>{FORMATS[f][1]}</span></span></Card>
}

function Setup({ onClose }) {
  const { s, S, T, patch } = useWorkout()
  const [d, setD] = useState({ things: s.home.things, quiet: s.home.quiet, min: s.home.min, level: S.level, days: [3, 4, 5].includes(T.days) ? T.days : 4 })
  const [ask, setAsk] = useState(false)
  const set = p => { setD({ ...d, ...p }); setAsk(false) }
  const fresh = T.plan !== 'house' || d.days !== T.days, busy = fresh && (T.week > 1 || Object.keys(T.done).length > 0)
  const save = () => {
    if (busy && !ask) return setAsk(true)
    const { level, days, ...h } = d
    /* New gear changes the moves and keeps your place. A new number of days starts over. */
    patch(o => ({ home: { ...o.home, ...h, steps: level === o.set.level ? o.home.steps : {} }, set: { ...o.set, level }, t: { ...o.t, home: fresh ? { plan: 'house', days, week: 1, done: {}, moved: {}, swaps: {}, custom: {} } : { ...o.t.home, custom: {} } } })); onClose()
  }
  const toggle = k => set({ things: d.things.includes(k) ? d.things.filter(a => a !== k) : [...d.things, k] })
  return <Panel title="Edit plan" sub="PrepFit picks moves you can do with what you have" onClose={onClose}>
    <div style={{ marginTop: -24 }}><Label>What do you have at home?</Label></div>
    <Card>{Object.entries(THINGS).map(([k, [n, about]], i, l) => <button key={k} data-thing={k} aria-pressed={d.things.includes(k)} style={row(i === l.length - 1)} onClick={() => toggle(k)}><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{n}</b><span style={SUB}>{about}</span></span><Tick on={d.things.includes(k)} /></button>)}</Card>
    <p style={{ margin: '10px 2px 0', fontSize: 14, lineHeight: 1.5, color: 'var(--pq-text-2)' }}>Test anything before you trust it. The table shouldn’t tip when you lean hard on its edge, chairs go against a wall, and the door should be solid, with tight knobs and wedged still.</p>
    <Card style={{ marginTop: 16 }}><div style={{ ...row(true), cursor: 'default' }}><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>Keep it quiet</b><span style={SUB}>No jumping, for downstairs neighbors</span></span><Switch on={d.quiet} label="Keep it quiet" onChange={quiet => set({ quiet })} /></div></Card>
    <Label>Level</Label>
    <Card>{Object.entries(LEVELS).map(([k, l], i) => <button key={k} data-home-level={k} aria-pressed={d.level === k} style={row(i === 2)} onClick={() => set({ level: k })}><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{l[0]}</b><span style={SUB}>{{ new: 'Starts with wall push-ups and chair squats', mid: 'Starts with push-ups and table rows', pro: 'Starts with one-arm rows and one-leg squats' }[k]}</span></span><Tick on={d.level === k} /></button>)}</Card>
    <Label>Time for each workout</Label>
    <Segment label="Time" value={d.min} onChange={min => set({ min })} options={[[20, 'About 20 min'], [30, 'About 30 min']]} />
    <p style={{ ...SUB, fontSize: 13 }}>Warm-up and stretch add nine minutes.</p>
    <Label>Days a week</Label><div style={{ display: 'flex', gap: 8 }}>{[3, 4, 5].map(n => <Btn key={n} data-home-days={n} ghost={d.days !== n} aria-pressed={d.days === n} aria-label={`${n} days`} style={{ flex: 1, padding: 0 }} onClick={() => set({ days: n })}>{n}</Btn>)}</div>
    <Btn data-home-save style={{ width: '100%', minHeight: 50, marginTop: 20 }} onClick={save}>{ask ? 'Tap again to start over at week 1' : 'Save my plan'}</Btn>
  </Panel>
}

/* ---------- Steps ---------- */
export function HomeSteps({ onOpen }) {
  const { s, S, setStep } = useWorkout()
  const [fam, setFam] = useState(null)
  const f = fam && familyById[fam], here = f && stepAt(s.home, S.level, f)
  return <div data-home-steps><Label>Where you are</Label>
    <p style={{ margin: '-4px 0 12px', fontSize: 14.5, lineHeight: 1.45 }}>At home you don’t add plates, you move to a harder version. Tell PrepFit how each move felt after a workout and it moves you up or down.</p>
    <Card>{FAMILIES.map((q, i) => { const at = stepAt(s.home, S.level, q), id = q.ids[at], ok = can(s.home, id)
      return <button key={q.id} data-family={q.id} onClick={() => setFam(q.id)} style={{ ...row(i === FAMILIES.length - 1), padding: 12 }}><Still id={id} person /><span style={{ flex: 1, minWidth: 0 }}><span style={{ ...SUB, marginTop: 0 }}>{q.name}</span><b style={{ display: 'block', fontWeight: 600, lineHeight: 1.25 }}>{ok ? byId[id].name : 'Nothing fits your setup'}</b>
        <span role="img" aria-label={`Step ${at + 1} of ${q.ids.length}`} style={{ display: 'flex', gap: 3, marginTop: 8 }}>{q.ids.map((m, j) => <span key={m} style={{ flex: 1, maxWidth: 24, height: 6, borderRadius: 3, background: j <= at ? 'var(--pq-accent)' : 'var(--pq-track-bg)' }} />)}</span></span><Chevron /></button> })}</Card>
    {f && <Panel title={f.name} sub={`${f.about} · easiest first`} onClose={() => setFam(null)}>
      <Card>{f.ids.map((id, i) => { const ok = can(s.home, id), miss = needsOf(id).filter(k => !s.home.things.includes(k))
        return <div key={id} style={{ display: 'flex', alignItems: 'center', borderBottom: i < f.ids.length - 1 ? '1px solid var(--pq-rule-row)' : 'none', background: i === here && ok ? 'var(--pq-accent-tint)' : 'none' }}>
          <button onClick={() => onOpen(id)} data-move={id} aria-label={`How to do ${byId[id].name}`} style={{ ...row(true), padding: 12, flex: 1, minWidth: 0, width: 'auto', opacity: ok ? 1 : .55 }}><Still id={id} person /><span style={{ flex: 1, minWidth: 0 }}><b style={{ fontWeight: 600, display: 'block', lineHeight: 1.25 }}>{byId[id].name}</b><span style={SUB}>{ok ? `Step ${i + 1}` : miss.length ? `Needs: ${miss.map(k => THINGS[k][0].toLowerCase()).join(', ')}` : 'Has jumping, so it’s off'}</span></span></button>
          <span style={{ paddingRight: 12 }}>{i === here && ok ? <b data-here style={{ ...MONO, fontSize: 13, color: 'var(--pq-accent)' }}>You’re here</b> : ok && <Btn small ghost data-step={id} onClick={() => setStep(fam, i)}>Go here</Btn>}</span></div> })}</Card>
      <p style={{ ...SUB, fontSize: 13, margin: '12px 2px 0' }}>A good time to move up: you can do 12 clean reps, or hold twice as long as asked, in every set.</p>
    </Panel>}
  </div>
}

/* ---------- Quick ones ---------- */
const QUICK = [
  ['sprint', Zap, 'Four-minute sprint', 'One move. 20 seconds fast, 10 off, eight times.', 'About 4 min'],
  ['ladder', TrendingUp, 'Ten-minute ladder', 'One move. Climb up and back down, never near your limit.', '10 min'],
  ['loop', Repeat, 'Fifteen nonstop', 'A push, a pull and a squat. Count your rounds.', '15 min'],
  ['deck', Spade, 'Deck of cards', 'Turn over a card and do that many reps. The suit picks the move.', 'About 12 or 25 min'],
]
export function HomeQuick() {
  const { s, S, runHouse } = useWorkout()
  const [ask, setAsk] = useState(null)
  const get = fam => moveAt(s.home, S.level, fam)
  const tap = k => { if (k === 'loop') runHouse('Fifteen nonstop', blocksFor(['push', 'row', 'squat'].map(f => get(f) || get('back')), 'loop', 20)); else setAsk(k) }
  const one = id => { setAsk(null); runHouse(ask === 'sprint' ? 'Four-minute sprint' : 'Ten-minute ladder', ask === 'sprint' ? blocksFor([id], 'sprint') : [{ kind: 'ladder', ids: [id], sec: 600 }]) }
  const deck = n => { setAsk(null); runHouse('Deck of cards', [{ kind: 'deck', ids: ['push', 'row', 'squat', 'abs'].map(f => get(f) || get('back')), cards: shuffled(n) }]) }
  const fams = FAMILIES.filter(f => get(f.id) && (ask !== 'sprint' || !['press', 'curl'].includes(f.id)))
  return <div data-home-quick><Label>No time today?</Label>
    <p style={{ margin: '-4px 0 12px', fontSize: 14.5, lineHeight: 1.45 }}>These use the steps you’re on now. They count in Progress and leave your plan alone.</p>
    <Card>{QUICK.map(([k, I, n, about, t], i) => <button key={k} data-quick={k} onClick={() => tap(k)} style={{ ...row(i === 3), padding: '16px 14px' }}><span aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 14, display: 'grid', placeItems: 'center', background: 'var(--pq-accent-tint)', color: 'var(--pq-accent)', flexShrink: 0 }}><I size={24} /></span><span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 17 }}>{n}</b><span style={{ display: 'block', fontSize: 14, lineHeight: 1.4, marginTop: 2 }}>{about}</span><span style={SUB}>{t}</span></span><Chevron /></button>)}</Card>
    {ask === 'deck' && <Panel title="Deck of cards" sub="Number cards are their number, face cards 10, aces 11" onClose={() => setAsk(null)}><div style={{ display: 'grid', gap: 10 }}><Btn data-deck="26" style={{ minHeight: 52 }} onClick={() => deck(26)}>Half a deck, about 12 minutes</Btn><Btn ghost data-deck="52" style={{ minHeight: 52 }} onClick={() => deck(52)}>The whole deck, about 25 minutes</Btn></div></Panel>}
    {(ask === 'sprint' || ask === 'ladder') && <Panel title="Pick a move" sub="The step you’re on in each group" onClose={() => setAsk(null)}><Card>{fams.map((f, i) => { const id = get(f.id); return <button key={f.id} data-quick-move={id} onClick={() => one(id)} style={{ ...row(i === fams.length - 1), padding: 12 }}><Still id={id} person /><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{byId[id].name}</b><span style={SUB}>{f.about}</span></span><Chevron /></button> })}</Card></Panel>}
  </div>
}
