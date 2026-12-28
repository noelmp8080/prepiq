import { useState } from 'react'
import { CalendarDays, Pencil, Zap, Clock, Flame, ChevronDown } from 'lucide-react'
import Card, { CARD_CELL_RULE } from '../components/Card'
import ScreenHeader from '../components/ScreenHeader'
import { useAppStore } from '../store/useAppStore'
import { recipeById } from '../data/recipes'
import { planVsLog } from '../store/storeLogic'
import { EXERCISES, byId, DAYS, SINGLES, TRACKS, WARM, STRETCH, swapsFor, dayOptions, shortGoal } from './exercises'
import { useWorkout, setText, planFor } from './store'
import { CaliViews, CaliTop, CaliBottom, CaliWorkouts, CaliChallenges } from './Cali'
import { HomeViews, HomeTop, HomeSteps, HomeQuick, FormatCard } from './Home'
import { blocksFor, lineFor, minutesOfBlocks } from './home'
import { MONO, SUB, Btn, Tick, MoveRow, TrackBar, Page, Label, Panel, IconBtn, Guided, row } from './ui'

const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function PrepRow({ kind, n, onClick, last, right }) {
  return <div style={{ display: 'flex', alignItems: 'center', borderBottom: last ? 'none' : '1px solid var(--pq-rule-row)' }}>
    <button data-prep={kind} onClick={onClick} style={{ ...row(true), padding: 12, flex: 1, width: 'auto' }}>
      <span style={{ width: 76, height: 57, borderRadius: 12, background: 'var(--pq-accent-tint)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>{kind === 'warm' ? <Flame size={24} color="var(--pq-accent)" /> : <Clock size={24} color="var(--pq-accent)" />}</span>
      <span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{kind === 'warm' ? 'Warm-up' : 'Stretch'}</b><span style={SUB}>{n} moves · {kind === 'warm' ? 4 : 5} min</span></span></button>
    {right && <span style={{ paddingRight: 12 }}>{right}</span>}</div>
}
export { PrepRow }

export function WToday({ surface, onOpen, onTab }) {
  const { s, S, T, patchT, plan, phase, phases, week, next, today, start, goal, weightFor, minutes, calories, runHouse } = useWorkout()
  const [day, setDay] = useState(null)
  const [short, setShort] = useState(false)
  const [open, setOpen] = useState(null)
  const [view, setView] = useState('today')
  const cali = s.track === 'cali', home = s.track === 'home'
  const Other = (cali ? { workouts: CaliWorkouts, challenges: CaliChallenges } : home ? { steps: HomeSteps, quick: HomeQuick } : {})[view]
  const w = day == null ? (week.find(q => q.day === today && !q.done) || next) : week.find(q => q.day === day)
  const at = day ?? w?.day ?? today
  const ids = w ? (short ? w.ids.slice(0, 3) : w.ids) : []
  const date = i => { const d = new Date(); d.setDate(d.getDate() + i - today); return d.getDate() }
  /* Home workouts are timed by their format. */
  const fmt = w && plan.house ? plan.fmt[w.i] : null, blocks = fmt && blocksFor(ids, fmt, s.home.min)
  const min = w && (blocks ? minutesOfBlocks(blocks) + (S.warm ? 4 : 0) + (S.stretch ? 5 : 0) : minutes(ids))
  const over = week.length > 0 && !next
  return <>
    <ScreenHeader surface={surface} eyebrow={plan.name.toUpperCase()} title={<button data-myplan onClick={() => setOpen('plans')} style={{ font: 'inherit', letterSpacing: 'inherit', color: 'inherit', background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>My plan<ChevronDown size={24} aria-hidden="true" /></button>}
      actions={<><IconBtn label="Plan overview" Icon={CalendarDays} data-overview onClick={() => setOpen('overview')} /><IconBtn label="Edit workout" Icon={Pencil} data-edit onClick={() => setOpen('edit')} /></>} />
    <Page>
      <TrackBar />
      {cali && <CaliViews value={view} onChange={setView} />}
      {home && <HomeViews value={view} onChange={setView} />}
      {Other ? <Other onOpen={onOpen} /> : <>
      {cali && <CaliTop />}{home && <HomeTop />}
      <Card style={{ marginTop: 16, padding: 6, display: 'flex' }}>
        {D.map((d, i) => { const q = week.find(a => a.day === i), on = i === at
          return <button key={d} data-day={i} aria-pressed={on} aria-label={`${LONG[i]}: ${q ? DAYS[q.id].name + (q.done ? ', done' : '') : 'rest day'}`} onClick={() => setDay(i)} style={{ flex: 1, minWidth: 0, padding: '8px 0', borderRadius: 14, cursor: 'pointer', background: on ? 'var(--pq-accent-grad)' : 'none', border: i === today && !on ? '1.5px solid var(--pq-accent)' : '1.5px solid transparent', color: on ? 'var(--pq-on-accent-ink)' : i === today ? 'var(--pq-accent)' : 'var(--pq-text)', ...MONO, fontSize: 12, fontWeight: 600 }}>{d}
            <b style={{ display: 'block', fontSize: 18, lineHeight: 1.3 }}>{date(i)}</b>
            <span style={{ display: 'grid', placeItems: 'center', height: 14 }}>{q ? q.done ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg> : <span style={{ width: 8, height: 8, borderRadius: '50%', background: on ? 'currentColor' : 'var(--pq-accent)' }} /> : null}</span></button> })}
      </Card>
      {over && day == null ? <Card style={{ marginTop: 16, padding: 20 }}>
        <div style={{ fontFamily: 'var(--pq-display)', fontSize: 25, fontWeight: 700 }}>Week {T.week} is done</div>
        <p style={{ margin: '6px 0 14px' }}>All {week.length} workouts are finished. {T.week < plan.weeks ? `Next is ${phases[T.week].name.toLowerCase()}.` : 'That was the last week of this plan.'}</p>
        <Btn style={{ width: '100%' }} onClick={() => patchT(o => ({ week: o.week >= plan.weeks ? 1 : o.week + 1, done: {}, moved: {} }))}>Start week {T.week >= plan.weeks ? 1 : T.week + 1}</Btn></Card>
      : !w ? <Card style={{ marginTop: 16, padding: 20 }}>
        <div style={{ fontFamily: 'var(--pq-display)', fontSize: 25, fontWeight: 700 }}>Rest day</div>
        <p style={{ margin: '6px 0 14px', lineHeight: 1.45 }}>{next ? `Your next workout is ${DAYS[next.id].name} on ${LONG[next.day]}.` : 'This week is finished.'}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{next && <Btn small onClick={() => setDay(next.day)}>See {DAYS[next.id].name}</Btn>}<Btn small ghost onClick={() => setOpen('stretch')}>Stretch</Btn></div></Card>
      : <>
        <div style={{ textAlign: 'center', margin: '20px 0 12px' }}>
          <button data-phase onClick={() => setOpen('overview')} style={{ background: 'none', border: 'none', cursor: 'pointer', minHeight: 30, ...MONO, fontSize: 14, fontWeight: 600, color: 'var(--pq-accent)' }}>Week {T.week} of {plan.weeks}: {phase.name}</button>
          <div style={{ fontFamily: 'var(--pq-display)', fontSize: 29, fontWeight: 700, letterSpacing: '-.02em', lineHeight: 1.1 }}>{DAYS[w.id].name}</div>
          {w.day < today && !w.done && <div style={{ ...SUB, fontSize: 13 }}>Planned for {LONG[w.day]}, ready when you are</div>}
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '4px 16px', marginTop: 10, ...MONO, fontSize: 14, fontWeight: 600 }}>
            {[[Zap, `${ids.length} exercises`, true], [Clock, `${min} min`, S.showMin], [Flame, `About ${calories(min)} cal`, S.showCal]].filter(q => q[2]).map(([I, t]) => <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><I size={16} color="var(--pq-accent)" aria-hidden="true" />{t}</span>)}</div></div>
        {fmt && <FormatCard f={fmt} />}
        <Card data-list>
          {S.warm && <PrepRow kind="warm" n={WARM.length} onClick={() => setOpen('warm')} />}
          {ids.map((id, i) => <MoveRow key={id} x={byId[id]} badge={S.showMuscle} person={cali || home} last={!S.stretch && i === ids.length - 1} onOpen={onOpen} sub={fmt ? lineFor(fmt, i, goal(id), s.home.min, ids.length) : shortGoal(goal(id), weightFor(id))} />)}
          {S.stretch && <PrepRow kind="stretch" n={STRETCH.length} last onClick={() => setOpen('stretch')} />}
        </Card>
        {(!fmt || w.ids.length > 3) && <Btn ghost small aria-pressed={short} style={{ width: '100%', marginTop: 10 }} onClick={() => setShort(!short)}>{short ? 'Show the full workout' : 'Short on time? Do the first three'}</Btn>}
        <div style={{ position: 'sticky', bottom: surface === 'phone' ? -8 : 16, marginTop: 14, zIndex: 5 }}>
          <Btn data-start onClick={() => (blocks ? runHouse(DAYS[w.id].name, blocks, w.i) : start(w, DAYS[w.id].name, short))} style={{ width: '100%', minHeight: 54, fontSize: 16, background: 'var(--pq-accent)', color: 'var(--pq-page)', boxShadow: '0 6px 18px rgba(23,23,26,.22)' }}>{w.done ? 'Do it again' : 'Start workout'}</Btn></div>
      </>}
      {cali && <CaliBottom onOpen={onOpen} onView={setView} />}
      </>}
    </Page>
    {open === 'warm' && <Guided title="Warm-up" moves={WARM} onClose={() => setOpen(null)} />}
    {open === 'stretch' && <Guided title="Stretch" moves={STRETCH} onClose={() => setOpen(null)} />}
    {open === 'overview' && <Overview onClose={() => setOpen(null)} onDay={d => { setDay(d); setOpen(null) }} />}
    {open === 'edit' && <Edit first={w || next || week[0]} onOpen={onOpen} onClose={() => setOpen(null)} onLibrary={() => onTab('wlibrary')} />}
    {open === 'plans' && <Plans onClose={() => setOpen(null)} onLibrary={() => onTab('wlibrary')} />}
  </>
}

/* The four plans that are running, one for each kind of training. */
function Plans({ onClose, onLibrary }) {
  const { s, patch, startSingle } = useWorkout()
  const singles = SINGLES.filter(q => q.track === s.track)
  return <Panel title="My plans" sub="One for each kind of training" onClose={onClose}>
    <Card>{TRACKS.map((t, i) => { const q = s.t[t.id], p = planFor(q, s)
      return <button key={t.id} data-pick={t.id} style={row(i === 3)} onClick={() => { patch({ track: t.id }); onClose() }}><span style={{ flex: 1 }}><b>{t.name}</b><span style={SUB}>{p.name} · week {q.week} of {p.weeks} · {q.days} days a week</span></span><Tick on={s.track === t.id} /></button> })}</Card>
    <Btn ghost style={{ width: '100%', marginTop: 12 }} onClick={onLibrary}>Find another program</Btn>
    <Label>One-off workouts</Label>
    <Card>{singles.map((q, i) => <div key={q.id} style={{ ...row(i === singles.length - 1), cursor: 'default' }}><span style={{ flex: 1, minWidth: 0 }}><b>{q.name}</b><span style={SUB}>{q.about}</span></span><Btn small ghost data-single={q.id} onClick={() => startSingle(q)}>Start</Btn></div>)}</Card>
  </Panel>
}

function Overview({ onClose, onDay }) {
  const { T, patchT, plan, phases, week } = useWorkout()
  const [ask, setAsk] = useState(false)
  return <Panel title="Plan overview" sub={`${plan.name} · ${plan.weeks} weeks`} onClose={onClose}>
    <ol data-phases style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>{phases.map((p, i) => { const on = T.week === i + 1, past = T.week > i + 1
      return <li key={p.name}><Card style={{ padding: '12px 14px', border: on ? '2px solid var(--pq-accent)' : undefined }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span aria-hidden="true" style={{ width: 5, height: 22, borderRadius: 3, background: p.c }} /><b style={{ flex: 1, fontSize: 16 }}>Week {i + 1}: {p.name}</b>{past && <Tick on size={24} />}{on && <span style={{ ...MONO, fontSize: 12, fontWeight: 600, color: 'var(--pq-accent)' }}>This week</span>}</div>
        <p style={{ margin: '6px 0 10px', fontSize: 14, lineHeight: 1.45, color: 'var(--pq-text-2)' }}>{p.about}</p>
        {on ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{week.map(w => <Btn key={w.i} small ghost={!w.done} onClick={() => onDay(w.day)}>{D[w.day]}: {DAYS[w.id].name}</Btn>)}</div>
          : <Btn small ghost data-week={i + 1} onClick={() => patchT({ week: i + 1, done: {}, moved: {} })}>Go to this week</Btn>}
      </Card></li> })}</ol>
    <Btn ghost style={{ width: '100%', marginTop: 16 }} onClick={() => { if (ask) { patchT({ week: 1, done: {}, moved: {}, swaps: {}, custom: {} }); onClose() } else setAsk(true) }}>{ask ? 'Tap again to restart from week 1' : 'Restart from week 1'}</Btn>
  </Panel>
}

function Edit({ first, onOpen, onClose, onLibrary }) {
  const { T, patchT, plan, week, s, goal, weightFor } = useWorkout()
  const [i, setI] = useState(first.i)
  const [pick, setPick] = useState(null)              // an id to swap, or "add"
  const [q, setQ] = useState('')
  const w = week.find(a => a.i === i) || week[0]
  const save = ids => patchT(o => ({ custom: { ...o.custom, [w.i]: ids } }))
  const shift = (k, d) => { const a = [...w.ids]; [a[k], a[k + d]] = [a[k + d], a[k]]; save(a) }
  const small = { width: 36, height: 44, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--pq-text-2)', fontSize: 18, padding: 0 }
  if (pick) {
    const t = q.trim().toLowerCase(), list = (pick === 'add' || t ? EXERCISES.filter(x => t ? `${x.name} ${x.main} ${x.gear}`.toLowerCase().includes(t) : s.fav.includes(x.id)) : swapsFor(pick, s.track).map(id => byId[id])).filter(x => !w.ids.includes(x.id)).slice(0, 25)
    return <Panel title={pick === 'add' ? 'Add an exercise' : `Swap ${byId[pick].name.toLowerCase()}`} onClose={() => setPick(null)}>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search all exercises" aria-label="Search all exercises" style={{ width: '100%', boxSizing: 'border-box', minHeight: 46, padding: '0 16px', borderRadius: 999, border: '1px solid var(--pq-rule-strong)', background: 'var(--pq-page)', color: 'var(--pq-text)', font: '16px var(--pq-sans)' }} />
      <Label>{t ? 'Results' : pick === 'add' ? 'Your favorites' : 'Similar moves'}</Label>
      {list.length ? <Card>{list.map((x, k) => <MoveRow key={x.id} x={x} last={k === list.length - 1} onOpen={onOpen} sub={`${x.main} · ${x.gear}`} right={<Btn small data-choose={x.id} onClick={() => { save(pick === 'add' ? [...w.ids, x.id] : w.ids.map(id => (id === pick ? x.id : id))); setPick(null); setQ('') }}>{pick === 'add' ? 'Add' : 'Use'}</Btn>} />)}</Card> : <p>Nothing here yet. Search above to find one.</p>}
    </Panel>
  }
  return <Panel title="Edit workout" sub="Changes stay for the rest of the plan" onClose={onClose}>
    <div style={{ display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none' }}>{week.map(a => <Btn key={a.i} small ghost={a.i !== w.i} onClick={() => setI(a.i)} style={{ flexShrink: 0 }}>{D[a.day]}: {DAYS[a.id].name}</Btn>)}</div>
    <Label>Exercises</Label>
    <Card>{w.ids.map((id, k) => <div key={id} style={{ display: 'flex', alignItems: 'center', padding: '6px 4px 6px 14px', borderBottom: k < w.ids.length - 1 ? '1px solid var(--pq-rule-row)' : 'none' }}>
      <span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 15, fontWeight: 600 }}>{byId[id].name}</b><span style={SUB}>{plan.house ? lineFor(plan.fmt[w.i], k, goal(id), s.home.min, w.ids.length) : shortGoal(goal(id), weightFor(id))}</span></span>
      <button aria-label={`Move ${byId[id].name} up`} disabled={!k} style={{ ...small, opacity: k ? 1 : .3 }} onClick={() => shift(k, -1)}>↑</button>
      <button aria-label={`Move ${byId[id].name} down`} disabled={k === w.ids.length - 1} style={{ ...small, opacity: k < w.ids.length - 1 ? 1 : .3 }} onClick={() => shift(k, 1)}>↓</button>
      <button data-swap={id} aria-label={`Swap ${byId[id].name}`} style={{ ...small, width: 48, ...MONO, fontSize: 13, fontWeight: 600 }} onClick={() => setPick(id)}>Swap</button>
      <button data-remove={id} aria-label={`Remove ${byId[id].name}`} disabled={w.ids.length < 2} style={small} onClick={() => save(w.ids.filter(a => a !== id))}>×</button></div>)}</Card>
    <Btn ghost data-add style={{ width: '100%', marginTop: 10 }} onClick={() => setPick('add')}>Add an exercise</Btn>
    <Label>Do it on</Label>
    <div style={{ display: 'flex', gap: 4 }}>{D.map((d, k) => { const taken = week.some(a => a.day === k && a.i !== w.i)
      return <Btn key={d} small ghost={k !== w.day} disabled={taken} aria-label={`${LONG[k]}${taken ? ', has a workout' : ''}`} style={{ flex: 1, minWidth: 0, padding: 0, fontSize: 12 }} onClick={() => patchT(o => ({ moved: { ...o.moved, [w.i]: k } }))}>{d}</Btn> })}</div>
    <Label>Days a week</Label>
    <div style={{ display: 'flex', gap: 8 }}>{dayOptions(plan).map(n => <Btn key={n} data-days={n} ghost={T.days !== n} aria-pressed={T.days === n} style={{ flex: 1, padding: 0 }} aria-label={`${n} days`} onClick={() => { setI(0); patchT({ days: n, done: {}, moved: {}, custom: {} }) }}>{n}</Btn>)}</div>
    <Btn ghost style={{ width: '100%', marginTop: 24 }} onClick={onLibrary}>Change program</Btn>
  </Panel>
}

export function Complete({ onOpen, onFood }) {
  const { s, patch } = useWorkout()
  const { weekPlan, planToday, mealLog, goals, consumed } = useAppStore()
  const m = s.summary
  const meal = planVsLog(weekPlan[planToday]?.ids || [], mealLog).planned.map(p => (!p.log ? recipeById[p.recipeId] : null)).find(Boolean)
  const left = Math.max(0, goals.protein - consumed.protein)
  const close = () => patch({ summary: null })
  return <div data-complete style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '100dvh', zIndex: 150, overflowY: 'auto', background: 'var(--pq-page)', color: 'var(--pq-text)', fontFamily: 'var(--pq-sans)' }}>
    <div style={{ maxWidth: 580, margin: '0 auto', padding: 'calc(28px + env(safe-area-inset-top)) var(--pq-gutter) 32px' }}>
      <div style={{ fontSize: 15, color: 'var(--pq-text-3)' }}>{m.min} min</div>
      <h1 style={{ fontFamily: 'var(--pq-display)', fontSize: 34, margin: '2px 0 18px', letterSpacing: '-.02em' }}>{m.name} done</h1>
      <Card style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr' }}>{[[Math.round(m.lbs).toLocaleString('en-US'), 'lb lifted'], [m.sets, 'sets'], [m.reps, 'reps']].map(([a, b], i) => <div key={b} style={{ padding: '16px 14px', borderLeft: i ? CARD_CELL_RULE : 'none' }}><b style={{ ...MONO, fontSize: 25, color: i ? 'var(--pq-text)' : 'var(--pq-accent)' }}>{a}</b><span style={SUB}>{b}</span></div>)}</Card>
      {m.bests.length > 0 && <><Label>New bests</Label><Card>{m.bests.map((b, i) => <MoveRow key={b.id} x={byId[b.id]} last={i === m.bests.length - 1} onOpen={onOpen} sub={`${setText(b.now)}, up from ${setText(b.was)}`} />)}</Card></>}
      {m.ups.length > 0 && <><Label>Next time, go heavier</Label><Card>{m.ups.map((b, i) => <MoveRow key={b.id} x={byId[b.id]} last={i === m.ups.length - 1} onOpen={onOpen} sub={`Every set hit the top. ${b.from} lb goes to ${b.to} lb.`} />)}</Card></>}
      {meal && <><Label>Now eat</Label><Card style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}><img src={meal.image} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover' }} /><span style={{ flex: 1, minWidth: 0 }}><b>{meal.name}</b><span style={SUB}>{meal.protein}g protein · {left}g to go today</span></span><Btn small ghost onClick={() => { close(); onFood() }}>Food</Btn></Card></>}
      <Btn style={{ width: '100%', marginTop: 24, minHeight: 50 }} onClick={close}>Done</Btn>
    </div></div>
}
