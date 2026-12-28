import { useState } from 'react'
import { Pencil, Play, Lock, Medal, Droplets, HeartPulse, Clock, Flame, Check } from 'lucide-react'
import Card from '../components/Card'
import { byId, LEVELS, MUSCLE } from './exercises'
import { AREAS, CHALLENGES, FOLLOW, GOALS, GROUPS, LV, METS, PREP, TIMES, advise, challengeById, challengeDay, followById, fuelFor, minutesOf, picksFor, timeFor, usesBar, waterFor } from './cali'
import { NumForm } from './Progress'
import { useWorkout } from './store'
import { MONO, SUB, Btn, Chevron, Label, MoveRow, Panel, muscle, Segment, Switch, Tick, row } from './ui'

const img = k => `/people/${k}.jpg`
const TILE = { position: 'relative', display: 'block', width: '100%', overflow: 'hidden', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', color: '#fff', background: '#2A2222', fontFamily: 'var(--pq-sans)' }
const FILL = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }
const SHADE = { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(15,10,10,.05) 30%, rgba(15,10,10,.86) 100%)' }
const facts = (w, cal) => `${LV[w.lv]} · ${minutesOf(w)} min · about ${cal} cal`
const Bar = ({ v, light }) => <span aria-hidden="true" style={{ display: 'block', height: 8, borderRadius: 4, background: light ? 'rgba(255,255,255,.28)' : 'var(--pq-track-bg)', overflow: 'hidden' }}><span style={{ display: 'block', height: 8, borderRadius: 4, width: `${Math.min(100, v * 100)}%`, background: light ? '#fff' : 'var(--pq-accent)' }} /></span>

export const CaliViews = ({ value, onChange }) => <Segment label="Calisthenics" value={value} onChange={onChange} options={[['today', 'My plan'], ['workouts', 'Workouts'], ['challenges', 'Challenges']]} style={{ marginTop: 14 }} />

/* ---------- My plan ---------- */
export function CaliTop() {
  const { T, plan, week } = useWorkout()
  const [edit, setEdit] = useState(false)
  const all = T.days * plan.weeks, did = (T.week - 1) * T.days + week.filter(w => w.done).length
  return <>
    <Card data-cali-plan style={{ marginTop: 16, padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ flex: 1, minWidth: 0 }}><b style={{ display: 'block', fontFamily: 'var(--pq-display)', fontSize: 21, letterSpacing: '-.02em', lineHeight: 1.15 }}>{plan.name}</b><span style={{ ...SUB, fontSize: 13 }}>{plan.about}</span></span><Btn small ghost data-edit-plan onClick={() => setEdit(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Pencil size={15} aria-hidden="true" />Edit plan</Btn></div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '12px 0 6px', ...MONO, fontSize: 13, fontWeight: 600 }}><span><b style={{ fontSize: 22 }}>{did}</b> of {all} workouts</span><span>{Math.round(did / all * 100)}%</span></div>
      <Bar v={did / all} /></Card>
    {edit && <Personalize onClose={() => setEdit(false)} />}
  </>
}

const DOTS = { shoulders: [.352, .265], chest: [.435, .30], abs: [.522, .385], arms: [.672, .343], legs: [.40, .55], back: [.60, .235] }
const SIDE = { shoulders: [0, .17], chest: [0, .31], legs: [0, .56], back: [1, .13], arms: [1, .29], abs: [1, .43] }
function Personalize({ onClose }) {
  const { s, S, T, patch } = useWorkout()
  const [d, setD] = useState({ goal: s.cali.goal, focus: s.cali.focus, time: s.cali.time, bar: s.cali.bar, level: S.level, days: T.days })
  const [ask, setAsk] = useState(false)
  const set = p => { setD({ ...d, ...p }); setAsk(false) }
  const flip = k => set({ focus: d.focus.includes(k) ? d.focus.filter(a => a !== k) : [...d.focus, k] })
  const busy = T.week > 1 || Object.keys(T.done).length > 0
  const save = () => {
    if (busy && !ask) return setAsk(true)
    const { level, days, ...c } = d
    patch(o => ({ cali: { ...o.cali, ...c }, set: { ...o.set, level }, t: { ...o.t, cali: { plan: 'mine', days, week: 1, done: {}, moved: {}, swaps: {}, custom: {} } } })); onClose()
  }
  const pick = (list, value, key) => <Card>{list.map(([v, n, about], i) => <button key={v} data-pick-opt={v} aria-pressed={value === v} style={row(i === list.length - 1)} onClick={() => set({ [key]: v })}><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{n}</b>{about && <span style={SUB}>{about}</span>}</span><Tick on={value === v} /></button>)}</Card>
  return <Panel title="Edit plan" sub="PrepFit builds four weeks from these choices" onClose={onClose}>
    <div style={{ marginTop: -24 }}><Label>Main goal</Label></div>
    {pick(Object.entries(GOALS).map(([k, g]) => [k, g.name, g.about]), d.goal, 'goal')}
    <Label>Focus areas</Label>
    <div data-focus style={{ position: 'relative', maxWidth: 380, margin: '0 auto', aspectRatio: '760/1000', borderRadius: 22, overflow: 'hidden', background: '#2A2222' }}>
      <img src={muscle('map-0')} alt="" style={{ ...FILL, objectPosition: '50% 0' }} />
      <svg viewBox="0 0 760 1000" aria-hidden="true" style={{ ...FILL, pointerEvents: 'none' }}>{Object.keys(AREAS).map(k => { const [x, y] = DOTS[k], [r, ly] = SIDE[k], on = d.focus.includes(k); return <g key={k}><path d={`M${r ? 600 : 160},${ly * 1000}L${x * 760},${y * 1100}`} stroke="#fff" strokeOpacity={on ? 1 : .5} strokeWidth="3" /><circle cx={x * 760} cy={y * 1100} r="12" fill={on ? '#B3261E' : '#fff'} stroke="#fff" strokeWidth="4" /></g> })}</svg>
      {Object.entries(AREAS).map(([k, n]) => { const on = d.focus.includes(k); return <button key={k} data-area={k} aria-pressed={on} onClick={() => flip(k)} style={{ position: 'absolute', top: `calc(${SIDE[k][1] * 100}% - 22px)`, [SIDE[k][0] ? 'right' : 'left']: 8, minHeight: 44, minWidth: 74, padding: '0 10px', borderRadius: 14, border: on ? '2px solid #fff' : '2px solid transparent', background: on ? '#B3261E' : '#17171A', color: '#fff', cursor: 'pointer', ...MONO, fontSize: 13, fontWeight: 600 }}>{n}</button> })}
    </div>
    <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--pq-text-3)' }}>{d.focus.length ? 'Each workout adds one extra move for these.' : 'None picked. The plan stays even.'}</p>
    <Label>Level</Label>{pick(Object.entries(LEVELS).map(([k, l]) => [k, l[0], { new: 'Easier versions of each move', mid: 'Standard push-ups, rows and lunges', pro: 'One-leg squats, archer push-ups, handstands' }[k]]), d.level, 'level')}
    <Label>Time for each workout</Label>{pick(Object.entries(TIMES).filter(([k]) => d.level !== 'new' || +k <= 40).map(([k, n]) => [+k, n]), timeFor(d, d.level), 'time')}
    <Label>Days a week</Label><div style={{ display: 'flex', gap: 8 }}>{[3, 4, 5, 6].map(n => <Btn key={n} data-plan-days={n} ghost={d.days !== n} aria-pressed={d.days === n} aria-label={`${n} days`} style={{ flex: 1, padding: 0 }} onClick={() => set({ days: n })}>{n}</Btn>)}</div>
    <Card style={{ marginTop: 20 }}><div style={{ ...row(true), cursor: 'default' }}><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>I have a pull-up bar</b><span style={SUB}>Off means every move is on the floor or a chair</span></span><Switch on={d.bar} label="I have a pull-up bar" onChange={bar => set({ bar })} /></div></Card>
    <Btn data-make-plan style={{ width: '100%', minHeight: 50, marginTop: 20 }} onClick={save}>{ask ? 'Tap again to start over at week 1' : 'Make my plan'}</Btn>
  </Panel>
}

export function CaliBottom({ onOpen, onView }) {
  const { s } = useWorkout()
  const mine = Object.keys(s.cali.joined), [ch, setCh] = useState(null), [fuel, setFuel] = useState(false)
  const c = s.cali.check?.day === new Date().toDateString() ? s.cali.check.advice : null
  return <>
    <Label right={mine.length > 0 && <Btn small ghost onClick={() => onView('challenges')}>See all</Btn>}>My challenges</Label>
    {mine.length ? <div style={{ display: 'grid', gap: 10 }}>{mine.map(id => <ChallengeCard key={id} c={challengeById[id]} onClick={() => setCh(id)} />)}</div>
      : <Card><button data-find-challenge onClick={() => onView('challenges')} style={row(true)}><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>Join a challenge</b><span style={SUB}>7, 10 or 14 days, one short workout a day</span></span><Chevron /></button></Card>}
    <Label>Fuel and recovery</Label>
    <Card><button data-fuel onClick={() => setFuel(true)} style={row(true)}><span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', background: 'var(--pq-accent-tint)', color: 'var(--pq-accent)', flexShrink: 0 }}><HeartPulse size={21} /></span><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{c ? ADVICE[c][0] : 'How do you feel today?'}</b><span style={SUB}>{c ? 'From today’s check-in' : 'Check in, then see what to eat and drink'}</span></span><Chevron /></button></Card>
    {ch && <Challenge id={ch} onOpen={onOpen} onClose={() => setCh(null)} />}
    {fuel && <Fuel onClose={() => setFuel(false)} />}
  </>
}

/* ---------- Workouts ---------- */
function BigCard({ w, onClick, wide }) {
  const { calories } = useWorkout()
  return <button data-follow={w.id} onClick={onClick} style={{ ...TILE, borderRadius: 22, aspectRatio: '16/10', width: wide ? '100%' : 'min(78vw, 320px)', flexShrink: 0, scrollSnapAlign: 'start' }}><img src={img(w.img)} alt="" loading="lazy" style={FILL} /><span aria-hidden="true" style={SHADE} />
    <span style={{ position: 'absolute', left: 16, right: 16, bottom: 14 }}><b style={{ display: 'block', fontFamily: 'var(--pq-display)', fontSize: 22, letterSpacing: '-.02em', lineHeight: 1.1 }}>{w.name}</b><span style={{ display: 'block', ...MONO, fontSize: 12.5, fontWeight: 600, marginTop: 5 }}>{facts(w, calories(minutesOf(w), METS[w.cat]))}</span></span></button>
}
export function CaliWorkouts({ onOpen }) {
  const { s, S, calories } = useWorkout()
  const [w, setW] = useState(null), [all, setAll] = useState(null)
  const picks = picksFor(s.cali, S.level)
  const strip = { display: 'flex', gap: 12, overflowX: 'auto', margin: '0 calc(-1 * var(--pq-gutter))', padding: '0 var(--pq-gutter) 4px', scrollbarWidth: 'none', scrollSnapType: 'x proximity', scrollPadding: '0 var(--pq-gutter)' }
  return <div data-cali-workouts>
    <Label>Five minutes</Label>
    <div style={{ ...strip, gap: 14 }}>{FOLLOW.filter(q => q.cat === 'quick').map(q => <button key={q.id} data-follow={q.id} onClick={() => setW(q)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', flexShrink: 0, width: 84, textAlign: 'center', color: 'var(--pq-text)', fontFamily: 'var(--pq-sans)' }}><img src={img(q.img)} alt="" style={{ width: 84, height: 84, borderRadius: '50%', objectFit: 'cover', display: 'block', background: '#2A2222' }} /><b style={{ display: 'block', fontSize: 14, fontWeight: 600, marginTop: 7 }}>{q.name}</b></button>)}</div>
    <Label>Picked for you</Label>
    <p style={{ margin: '-4px 0 10px', fontSize: 14, color: 'var(--pq-text-3)' }}>These match your goal, focus areas and level.</p>
    <Card data-picks>{picks.map((q, i) => <button key={q.id} data-follow={q.id} onClick={() => setW(q)} style={{ ...row(i === 2), padding: 12 }}><img src={img(q.img)} alt="" style={{ width: 84, height: 63, borderRadius: 12, objectFit: 'cover', background: '#2A2222' }} /><span style={{ flex: 1, minWidth: 0 }}><b style={{ fontWeight: 600 }}>{q.name}</b><span style={SUB}>{facts(q, calories(minutesOf(q), METS[q.cat]))}</span></span><Chevron /></button>)}</Card>
    {GROUPS.map(([g, name]) => { const list = FOLLOW.filter(q => q.cat === g); return <div key={g}><Label right={list.length > 2 && <Btn small ghost data-all={g} onClick={() => setAll(g)}>See all</Btn>}>{name}</Label><div style={strip}>{list.map(q => <BigCard key={q.id} w={q} onClick={() => setW(q)} />)}</div></div> })}
    {all && <Panel title={GROUPS.find(g => g[0] === all)[1]} onClose={() => setAll(null)}><div style={{ display: 'grid', gap: 12 }}>{FOLLOW.filter(q => q.cat === all).map(q => <BigCard key={q.id} wide w={q} onClick={() => { setAll(null); setW(q) }} />)}</div></Panel>}
    {w && <Detail w={w} onOpen={onOpen} onClose={() => setW(null)} />}
  </div>
}

/* Where each muscle sits on the two body pictures. */
const FRONT = { delt: [.352, .265], chest: [.435, .30], obliques: [.42, .39], forearms: [.286, .418], quads: [.40, .55], biceps: [.672, .343], abs: [.522, .385] }
const BACK = { traps: [.455, .235], triceps: [.302, .336], lowback: [.478, .415], hamstrings: [.433, .60], calves: [.415, .74], reardelt: [.65, .27], midback: [.55, .295], lats: [.575, .355], glutes: [.559, .466] }
function Detail({ w, ch, onOpen, onClose, onStart = onClose }) {
  const { patch, calories } = useWorkout()
  const mus = [...new Set(w.ids.flatMap(id => byId[id].mk))], front = mus.filter(m => FRONT[m]), rear = mus.filter(m => BACK[m])
  const [back, setBack] = useState(rear.length > front.length)
  const dots = Object.entries(back ? BACK : FRONT).filter(([k]) => mus.includes(k))
  const list = (title, ids, sub) => ids.length > 0 && <><Label right={<span style={{ ...MONO, fontSize: 13, color: 'var(--pq-text-3)' }}>{ids.length} {ids.length === 1 ? 'move' : 'moves'}</span>}>{title}</Label><Card>{ids.map((id, i) => <MoveRow key={`${id}${i}`} x={byId[id]} person last={i === ids.length - 1} onOpen={onOpen} sub={sub} />)}</Card></>
  const box = { padding: '12px 14px', borderRadius: 18, background: 'var(--pq-well-bg)', border: '1px solid var(--pq-rule-soft)' }
  return <Panel title={w.name} sub={`${LV[w.lv]} · ${usesBar(w) ? 'Pull-up bar or dip bars' : 'No equipment'}`} onClose={onClose}>
    <img src={img(w.img)} alt="" style={{ display: 'block', width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 22, background: '#2A2222' }} />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.7fr', gap: 10, marginTop: 12 }}>
      <div style={{ display: 'grid', gap: 10 }}>{[[Clock, 'Time', `${minutesOf(w)} min`], [Flame, 'Calories', `About ${calories(minutesOf(w), METS[w.cat])}`]].map(([I, a, b]) => <div key={a} style={box}><span style={{ ...SUB, marginTop: 0, display: 'flex', alignItems: 'center', gap: 5 }}><I size={14} aria-hidden="true" />{a}</span><b style={{ fontSize: 17 }}>{b}</b></div>)}</div>
      <div style={{ ...box, display: 'flex', gap: 8, padding: '12px 8px 12px 14px' }}><span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}><span style={{ ...SUB, marginTop: 0 }}>Muscles</span><b style={{ fontSize: 14, lineHeight: 1.35, flex: 1 }}>{w.areas.map(a => AREAS[a]).join(', ')}</b><button data-turn onClick={() => setBack(!back)} style={{ minHeight: 44, padding: 0, background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', color: 'var(--pq-accent)', ...MONO, fontSize: 13, fontWeight: 600 }}>{back ? 'Show front' : 'Show back'}</button></span>
        <span role="img" aria-label={`${back ? 'Back' : 'Front'} of the body: ${dots.map(q => MUSCLE[q[0]]).join(', ') || 'none here'}`} style={{ position: 'relative', width: 92, aspectRatio: '760/1100', borderRadius: 14, overflow: 'hidden', background: '#2A2222', flexShrink: 0, alignSelf: 'center' }}><img src={muscle(`map-${back ? 180 : 0}`)} alt="" style={FILL} />{dots.flatMap(([k, [x, y]]) => [x, 1 - x].map((q, i) => <span key={k + i} style={{ position: 'absolute', left: `${q * 100}%`, top: `${y * 100}%`, width: 9, height: 9, margin: -4.5, borderRadius: '50%', background: '#FF3B30', boxShadow: '0 0 0 1.5px #fff' }} />))}</span></div></div>
    {list('Warm-up', w.warm, `${PREP} seconds`)}
    {list(w.rounds > 1 ? `Main, ${w.rounds} rounds` : 'Main', w.ids, `${w.work} seconds, then ${w.rest} to rest`)}
    {list('Cool-down', w.cool, `${PREP} seconds`)}
    <div style={{ position: 'sticky', bottom: -24, margin: '16px calc(-1 * var(--pq-gutter)) -24px', padding: '10px var(--pq-gutter) calc(14px + env(safe-area-inset-bottom))', background: 'var(--pq-page)' }}><Btn data-go style={{ width: '100%', minHeight: 54, fontSize: 16 }} onClick={() => { onStart(); patch({ follow: { c: w, ch } }) }}>Start</Btn></div>
  </Panel>
}

/* ---------- Challenges ---------- */
function ChallengeCard({ c, onClick }) {
  const { s } = useWorkout(), did = s.cali.joined[c.id], on = did != null
  return <button data-challenge={c.id} onClick={onClick} style={{ ...TILE, borderRadius: 22, minHeight: 176, background: c.color }}>
    <img src={img(c.img)} alt="" loading="lazy" style={{ ...FILL, left: '42%', width: '58%' }} /><span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${c.color} 43%, ${c.color}99 64%, ${c.color}22 100%)` }} />
    <span style={{ position: 'relative', display: 'flex', flexDirection: 'column', minHeight: 176, boxSizing: 'border-box', padding: 16, width: '68%' }}><span style={{ ...MONO, fontSize: 13, fontWeight: 600 }}>{c.days} days · {LV[c.lv]}</span><b style={{ fontFamily: 'var(--pq-display)', fontSize: 27, lineHeight: 1.04, letterSpacing: '-.03em', margin: '8px 0 auto' }}>{c.name}</b>
      {on ? <span style={{ marginTop: 14 }}><Bar light v={did / c.days} /><span style={{ display: 'block', ...MONO, fontSize: 13, fontWeight: 600, marginTop: 6 }}>{did >= c.days ? 'Finished' : `${did} of ${c.days} days`}</span></span>
        : <span style={{ marginTop: 14, alignSelf: 'flex-start', background: '#fff', color: '#17171A', borderRadius: 999, padding: '8px 16px', ...MONO, fontSize: 13, fontWeight: 600 }}>See the days</span>}</span></button>
}
export function CaliChallenges({ onOpen }) {
  const [id, setId] = useState(null)
  return <div data-cali-challenges><Label>Join a challenge</Label><p style={{ margin: '-4px 0 12px', fontSize: 14.5, lineHeight: 1.45 }}>One short workout a day. They run beside your plan, so keep plan days light if you’re sore.</p>
    <div style={{ display: 'grid', gap: 12 }}>{CHALLENGES.map(c => <ChallengeCard key={c.id} c={c} onClick={() => setId(c.id)} />)}</div>
    {id && <Challenge id={id} onOpen={onOpen} onClose={() => setId(null)} />}</div>
}
function Challenge({ id, onOpen, onClose }) {
  const { s, cali } = useWorkout()
  const [day, setDay] = useState(null), [ask, setAsk] = useState(false)
  const c = challengeById[id], did = s.cali.joined[id], on = did != null, over = on && did >= c.days
  const bar = c.list.some(k => usesBar(followById[k])), areas = [...new Set(c.list.flatMap(k => followById[k].areas))]
  const weeks = Array.from({ length: Math.ceil(c.days / 5) }, (_, k) => Array.from({ length: Math.min(5, c.days - k * 5) }, (_, i) => k * 5 + i))
  if (day != null) return <Detail w={{ ...challengeDay(c, day), name: `Day ${day + 1}: ${challengeDay(c, day).name}` }} ch={day === did ? id : null} onOpen={onOpen} onClose={() => setDay(null)} onStart={onClose} />
  const join = v => cali(o => { const j = { ...o.joined }; if (v) j[id] = 0; else delete j[id]; return { joined: j } })
  return <Panel title={c.name} sub={`${c.days} days · ${LV[c.lv]} · ${bar ? 'Pull-up bar' : 'No equipment'}`} onClose={onClose}>
    <img src={img(c.img)} alt="" style={{ display: 'block', width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 22, background: '#2A2222' }} />
    <p style={{ margin: '14px 0 12px', fontSize: 15.5, lineHeight: 1.5 }}>{c.about}</p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{areas.map(a => <span key={a} style={{ ...MONO, fontSize: 13, fontWeight: 600, borderRadius: 999, padding: '7px 13px', background: 'var(--pq-track-bg)' }}>{AREAS[a]}</span>)}</div>
    {on && <div style={{ marginTop: 18 }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6, ...MONO, fontSize: 13, fontWeight: 600 }}><span><b style={{ fontSize: 22 }}>{did}</b> of {c.days} days</span><span>{Math.round(did / c.days * 100)}%</span></div><Bar v={did / c.days} /></div>}
    {weeks.map((ds, k) => { const got = on && did > ds.at(-1); return <div key={k}><Label>{weeks.length > 1 ? `Days ${ds[0] + 1} to ${ds.at(-1) + 1}` : 'Days'}</Label>
      <Card style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>{ds.map(i => { const done = on && i < did, open = on && i === did
        return <button key={i} data-chday={i} disabled={!done && !open} aria-label={`Day ${i + 1}${done ? ', done' : open ? ', ready' : ', locked'}`} onClick={() => setDay(i)} style={{ background: 'none', border: 'none', padding: '4px 0', cursor: done || open ? 'pointer' : 'default', color: 'var(--pq-text)', ...MONO, fontSize: 13, fontWeight: 600 }}><span style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, maxWidth: '100%', margin: '0 auto 4px', borderRadius: '50%', background: done ? 'var(--pq-track-bg)' : open ? 'var(--pq-accent)' : 'transparent', border: done || open ? 'none' : '1.5px solid var(--pq-rule-strong)', boxSizing: 'border-box', color: open ? 'var(--pq-page)' : 'var(--pq-text-2)' }}>{done ? <Check size={19} /> : open ? <Play size={18} fill="currentColor" /> : <Lock size={16} />}</span>{i + 1}</button> })}
        <span role="img" aria-label={got ? 'Medal earned' : 'Medal for finishing these days'} style={{ gridColumn: 6, display: 'grid', placeItems: 'center', height: 52, color: got ? '#C98A00' : 'var(--pq-text-3)', opacity: got ? 1 : .6 }}><Medal size={30} /></span></Card></div> })}
    {over ? <p style={{ fontSize: 16, fontWeight: 600 }}>You finished it.</p> : null}
    {!on ? <Btn data-join style={{ width: '100%', minHeight: 52, marginTop: 20 }} onClick={() => join(true)}>Join this challenge</Btn>
      : <>{!over && <Btn data-today style={{ width: '100%', minHeight: 52, marginTop: 20 }} onClick={() => setDay(did)}>Open day {did + 1}</Btn>}<Btn ghost data-leave style={{ width: '100%', marginTop: 10 }} onClick={() => (over ? join(true) : ask ? (join(false), setAsk(false)) : setAsk(true))}>{over ? 'Do it again' : ask ? 'Tap again to leave and clear your days' : 'Leave the challenge'}</Btn></>}
  </Panel>
}

/* ---------- Fuel and recovery ---------- */
const ADVICE = {
  go: ['Good to go', 'Train as planned.'],
  easy: ['Take it easier today', 'Your plan takes one set off each exercise today.'],
  rest: ['Make today a recovery day', 'Skip the hard session. Do the nine-minute loosen-up, eat, and get to bed early.'],
}
const ASK = [['How did you sleep?', ['Well', 'So-so', 'Badly']], ['How sore are you?', ['Not sore', 'A little', 'Very']], ['How is your energy?', ['Good', 'Low', 'Worn out']]]
function Fuel({ onClose }) {
  const { s, cali, patch } = useWorkout()
  const today = new Date().toDateString(), was = s.cali.check?.day === today ? s.cali.check : null
  const [a, setA] = useState(was?.a || [null, null, null])
  const f = s.cali.fuel || {}, lb = s.weights.at(-1)?.w ?? 180, fat = f.fat, rate = f.rate || 15, n = fat ? fuelFor(lb, fat, rate, s.cali.goal) : null
  const answer = (i, v) => { const b = a.map((q, k) => (k === i ? v : q)); setA(b); if (!b.includes(null)) cali({ check: { day: today, a: b, advice: advise(b) } }) }
  const P = { margin: 0, fontSize: 15, lineHeight: 1.5 }
  return <Panel title="Fuel and recovery" sub="Hard training only works if you recover from it" onClose={onClose}>
    <div style={{ marginTop: -24 }}><Label>Check in</Label></div>
    <Card style={{ padding: 14, display: 'grid', gap: 14 }}>{ASK.map(([q, o], i) => <div key={q}><b style={{ display: 'block', fontSize: 15, marginBottom: 7 }}>{q}</b><div data-ask={i} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>{o.map((t, v) => <Btn key={t} small ghost={a[i] !== v} aria-pressed={a[i] === v} style={{ padding: 0 }} onClick={() => answer(i, v)}>{t}</Btn>)}</div></div>)}
      {was && <div data-advice={was.advice} style={{ padding: 14, borderRadius: 16, background: 'var(--pq-accent-tint)' }}><b style={{ fontSize: 17 }}>{ADVICE[was.advice][0]}</b><p style={{ ...P, marginTop: 3 }}>{ADVICE[was.advice][1]}</p>{was.advice === 'rest' && <Btn small style={{ marginTop: 10 }} onClick={() => { onClose(); patch({ follow: { c: followById.mobility } }) }}>Start the loosen-up</Btn>}</div>}</Card>
    <Label>Eating around your workout</Label>
    <Card>{[['Two or three hours before', 'A normal meal with protein, some carbs and a little fat.'], ['Up to an hour before', 'Only if you’re hungry: something small and easy, such as a banana or toast.'], ['During', 'Water is enough for workouts under an hour.'], ['After', 'Your biggest carb meal of the day fits here, with lean protein and vegetables.']].map(([t, b], i) => <div key={t} style={{ ...row(i === 3), cursor: 'default' }}><span><b style={{ fontWeight: 600 }}>{t}</b><span style={{ ...SUB, fontSize: 14 }}>{b}</span></span></div>)}</Card>
    <Label>Water</Label>
    <Card style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 14 }}><Droplets size={30} color="var(--pq-accent)" aria-hidden="true" /><span style={{ flex: 1 }}><b style={{ ...MONO, fontSize: 25 }}>{waterFor(lb)} oz</b><span style={{ ...SUB, fontSize: 13 }}>A rough daily target at {lb} lb, spread over the day. Drink more in the heat.</span></span></Card>
    <Label>Training-day food</Label>
    <Card style={{ padding: 14 }}>
      <p style={P}>Add your body fat to see the guide’s numbers. A smart scale’s reading is close enough.</p>
      <div style={{ margin: '12px 0' }}><NumForm key={fat} label="Body fat %" min={4} max={60} button="Save" start={fat ? String(fat) : ''} onSave={v => cali({ fuel: { ...f, fat: v } })} /></div>
      <b style={{ display: 'block', fontSize: 15, margin: '4px 0 7px' }}>When you eat more, you</b>
      <Segment label="Metabolism" value={rate} onChange={v => cali({ fuel: { ...f, rate: v } })} options={[[12, 'Gain easily'], [15, 'Gain some'], [18, 'Stay lean']]} />
      {n && <div data-fuel-numbers style={{ marginTop: 16 }}><b style={{ ...MONO, fontSize: 29, color: 'var(--pq-accent)' }}>{n.train.toLocaleString('en-US')}</b> <span style={{ fontSize: 15 }}>calories on training days</span>
        <div style={{ ...MONO, fontSize: 14, fontWeight: 600, marginTop: 4 }}>{n.protein} g protein · {n.carbs} g carbs · {n.fat} g fat</div>
        <p style={{ ...P, fontSize: 14, marginTop: 8 }}>{s.cali.goal === 'fat' ? 'Rest days are the same, because your goal is to lose weight.' : `Rest days: ${n.base.toLocaleString('en-US')} calories. Training days add 500.`}{n.base < 1500 && ' That is low. Check with a doctor before eating this little.'}</p></div>}
      <p style={{ ...P, fontSize: 13.5, marginTop: 10, color: 'var(--pq-text-3)' }}>This doesn’t change your goals in Food.</p></Card>
    <Label>Signs you need more rest</Label>
    <Card style={{ padding: 14 }}><p style={P}>Soreness that won’t fade, poor sleep, less appetite, low mood, or workouts that keep getting worse. If a few of these last more than a week, take several easy days. If they don’t clear up, see a doctor.</p></Card>
    <p style={{ ...SUB, fontSize: 13, margin: '14px 2px 0' }}>Water and food numbers use the formulas in the PDF you shared, a 2014 bodybuilding guide. They are estimates, not medical advice.</p>
  </Panel>
}
