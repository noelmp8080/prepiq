import { useEffect, useState, useRef } from 'react'
import Card from '../components/Card'
import Sheet, { SheetHeader } from '../components/Sheet'
import { byId, swapsFor, goalText, WARM, STRETCH } from './exercises'
import { PrepRow } from './Today'
import { useWorkout, bestOf, setText, amount } from './store'
import { MONO, EYE, SUB, Btn, Tick, MoveRow, src, pic, live, Guided, clock, wake, chime } from './ui'

const FULL = { position: 'fixed', top: 0, left: 0, right: 0, height: '100dvh', zIndex: 150, background: 'var(--pq-page)', color: 'var(--pq-text)', fontFamily: 'var(--pq-sans)', display: 'flex', flexDirection: 'column' }
const COL = { width: '100%', maxWidth: 620, margin: '0 auto', boxSizing: 'border-box', padding: '0 var(--pq-gutter)' }

function Num({ label, value, step, onChange }) {
  const [text, setText_] = useState(null)
  const b = { width: 34, height: 44, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--pq-text-2)', fontSize: 20, padding: 0 }
  return <span style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--pq-rule-strong)', borderRadius: 14, background: 'var(--pq-page)', flex: 1, minWidth: 0 }}>
    <button aria-label={`Less ${label}`} style={b} onClick={() => onChange(Math.max(0, value - step))}>−</button>
    <input aria-label={label} inputMode="decimal" value={text ?? value} onFocus={e => e.target.select()}
      onChange={e => { const t = e.target.value; setText_(t); const n = parseFloat(t); if (Number.isFinite(n) && n >= 0) onChange(n) }} onBlur={() => setText_(null)}
      style={{ flex: 1, minWidth: 0, width: 30, textAlign: 'center', border: 'none', background: 'none', color: 'var(--pq-text)', ...MONO, fontSize: 17, fontWeight: 600, padding: 0 }} />
    <button aria-label={`More ${label}`} style={b} onClick={() => onChange(value + step)}>+</button>
  </span>
}

export default function Session({ onOpen }) {
  const { s, S, goal, patch, patchT, best, history, finish, startSets } = useWorkout()
  const ss = s.session
  const [now, setNow] = useState(() => Date.now())
  const [rest, setRest] = useState(null)            // the time the rest ends, so leaving the app cannot stop it
  const [sheet, setSheet] = useState(null)
  const [forever, setForever] = useState(false)
  const [leaving, setLeaving] = useState(false)
  /* The clock ends the rest itself, from the time it was due, so a
     phone that was locked through it still chimes on the way back. */
  const clk = useRef({})
  useEffect(() => { clk.current = { rest, sounds: S.sounds } })
  useEffect(() => {
    const t = setInterval(() => {
      const n = Date.now(), q = clk.current
      setNow(n)
      if (q.rest && n >= q.rest) { q.rest = null; setRest(null); if (q.sounds) chime() }
    }, 250)
    return () => clearInterval(t)
  }, [])
  const cur = ss.cur, it = cur == null ? null : ss.items[cur], x = it && byId[it.id]
  const up = fn => patch(o => ({ session: { ...o.session, ...fn(o.session) } }))
  const go = i => { up(() => ({ cur: i })); setSheet(null) }
  const setItem = fn => up(q => ({ items: q.items.map((a, i) => (i === cur ? fn(a) : a)) }))
  const change = (k, p) => setItem(a => ({ ...a, sets: a.sets.map((q, i) => (i === k || (i > k && !q.ok && 'w' in p) ? { ...q, ...p } : q)) }))
  const tick = k => {
    const was = it.sets[k].ok
    setItem(a => ({ ...a, sets: a.sets.map((q, i) => (i === k ? { ...q, ok: !q.ok } : q)) }))
    if (was) return
    wake()
    setNow(Date.now()); setRest(Date.now() + ss.rest * 1000)
  }
  const nDone = ss.items.filter(a => a.sets.every(q => q.ok)).length, any = ss.items.some(a => a.sets.some(q => q.ok))
  const end = () => { finish() }
  const pb = it && bestOf([best(it.id), ...it.sets.filter(q => q.ok)].filter(Boolean))

  return <div data-session style={FULL}>
    <div style={{ ...COL, paddingTop: 'calc(10px + env(safe-area-inset-top))', paddingBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Btn ghost small onClick={() => (it ? go(null) : any ? setLeaving(true) : patch({ session: null }))}>{it ? '‹ All exercises' : '‹ Leave'}</Btn>
      <span style={{ ...MONO, fontSize: 15, fontWeight: 600 }} aria-label="Time so far">{clock(now - ss.at)}</span>
    </div>
    <div style={{ ...COL, display: 'flex', gap: 4, paddingBottom: 12 }}>
      {ss.items.map((a, i) => <button key={a.id} aria-label={`Exercise ${i + 1}`} onClick={() => go(i)} style={{ flex: 1, height: 22, padding: '8px 0', border: 'none', background: 'none', cursor: 'pointer' }}>
        <span style={{ display: 'block', height: 6, borderRadius: 3, background: a.sets.every(q => q.ok) ? 'var(--pq-accent-bar)' : i === cur ? 'var(--pq-text)' : 'var(--pq-rule-strong)' }} /></button>)}
    </div>
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain' }}><div style={{ ...COL, paddingBottom: 130 }}>
      {!it && <>
        <h1 style={{ fontFamily: 'var(--pq-display)', fontSize: 'var(--pq-size-title)', margin: 0, letterSpacing: 'var(--pq-tight-title)' }}>{ss.name}</h1>
        <p style={{ ...SUB, fontSize: 13, marginBottom: 14 }}>{nDone} of {ss.items.length} exercises done. Tap a picture to see how it's done.</p>
        {ss.note && <p style={{ margin: '0 0 14px', fontSize: 15, lineHeight: 1.45 }}>{ss.note}</p>}
        <Card>{ss.prep?.warm != null && <PrepRow kind="warm" n={WARM.length} onClick={() => setSheet('warm')} right={ss.prep.warm ? <Tick on /> : null} />}{ss.items.map((a, i) => { const ok = a.sets.filter(q => q.ok).length
          return <MoveRow key={a.id} x={byId[a.id]} person={ss.track === 'cali' || ss.track === 'home'} last={ss.prep?.stretch == null && i === ss.items.length - 1} onOpen={onOpen}
            sub={`${ok ? `${ok} of ${a.sets.length} sets done` : goalText(a.goal)}${a.sets[0].w ? ` · ${a.sets[0].w} lb` : ''}`}
            right={<Btn small data-log={a.id} ghost={ok === a.sets.length} onClick={() => go(i)}>{ok === a.sets.length ? 'Done' : 'Log'}</Btn>} /> })}{ss.prep?.stretch != null && <PrepRow kind="stretch" last n={STRETCH.length} onClick={() => setSheet('stretch')} right={ss.prep.stretch ? <Tick on /> : null} />}</Card>
        <Btn onClick={end} disabled={!any} style={{ width: '100%', marginTop: 16 }}>Finish workout</Btn>
      </>}
      {it && <>
        <button data-open-demo onClick={() => onOpen(it.id)} aria-label={`How to do ${x.name}`} style={{ display: 'block', position: 'relative', width: '100%', padding: 0, border: 'none', borderRadius: 20, overflow: 'hidden', cursor: 'pointer', background: '#2A2222' }}>
          <img src={live(it.id) ? src(it.id) : pic(it.id)} alt="" style={{ display: 'block', width: '100%', height: 190, objectFit: 'contain' }} />
          <span style={{ position: 'absolute', left: 12, bottom: 12, background: '#17171A', color: '#F6F4EF', borderRadius: 999, padding: '9px 14px', ...MONO, fontSize: 13, fontWeight: 600 }}>{live(it.id) ? '▶ See it in 3D' : 'How to do it'}</span>
        </button>
        <h1 style={{ fontFamily: 'var(--pq-display)', fontSize: 25, margin: '14px 0 0', letterSpacing: '-.02em', lineHeight: 1.1 }}>{x.name}</h1>
        <div style={{ ...SUB, fontSize: 13 }}>{goalText(it.goal)}{pb && <> · <b style={{ color: 'var(--pq-accent)' }}>Best {setText(pb)}</b></>}</div>
        {s.notes[it.id] && <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 14, background: 'var(--pq-accent-tint)', fontSize: 14 }}><b>Note:</b> {s.notes[it.id]}</div>}
        <Card style={{ marginTop: 12 }}>
          <div style={{ ...EYE, letterSpacing: 0, fontSize: 12, display: 'flex', gap: 8, padding: '9px 14px 0' }}><span style={{ width: 18 }}>Set</span><span style={{ flex: 1, textAlign: 'center' }}>{it.sets[0].w || x.w ? 'Pounds (lb)' : ''}</span><span style={{ flex: 1, textAlign: 'center' }}>{it.goal.unit === 'sec' ? 'Seconds' : it.goal.unit === 'min' ? 'Minutes' : 'Reps'}</span><span style={{ width: 44 }} /></div>
          {it.sets.map((q, k) => <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 8px 8px 14px', borderBottom: k < it.sets.length - 1 ? '1px solid var(--pq-rule-row)' : 'none', opacity: q.ok ? .6 : 1 }}>
            <b style={{ ...MONO, width: 18 }}>{k + 1}</b>
            {x.w ? <Num label={`Set ${k + 1} pounds`} step={5} value={q.w} onChange={w => change(k, { w })} /> : <span style={{ flex: 1, textAlign: 'center', fontSize: 14 }}>{it.goal.unit === 'min' ? '' : 'Bodyweight'}</span>}
            <Num label={`Set ${k + 1} ${it.goal.unit === 'rep' ? 'reps' : it.goal.unit === 'sec' ? 'seconds' : 'minutes'}`} step={it.goal.unit === 'sec' ? 5 : 1} value={q.r} onChange={r => change(k, { r })} />
            <button aria-label={`Set ${k + 1} done`} aria-pressed={q.ok} data-tick={k} onClick={() => tick(k)} style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}><Tick on={q.ok} size={32} /></button>
          </div>)}
        </Card>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <Btn ghost small style={{ flex: 1 }} disabled={!swapsFor(it.id, ss.track).length} onClick={() => setSheet('swap')}>Swap</Btn>
          <Btn ghost small style={{ flex: 1 }} onClick={() => setSheet('note')}>Note</Btn>
          <Btn ghost small style={{ flex: 1 }} onClick={() => setSheet('history')}>History</Btn>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <Btn ghost style={{ flex: 1 }} disabled={!cur} onClick={() => go(cur - 1)}>‹ Previous</Btn>
          {cur < ss.items.length - 1 ? <Btn data-next style={{ flex: 1 }} onClick={() => go(cur + 1)}>Next ›</Btn>
            : <Btn style={{ flex: 1 }} disabled={!any} onClick={end}>Finish workout</Btn>}
        </div>
      </>}
    </div></div>
    {rest && rest > now && <div data-rest style={{ position: 'absolute', left: 0, right: 0, bottom: 'calc(12px + env(safe-area-inset-bottom))', padding: '0 12px' }}>
      <div style={{ maxWidth: 596, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 6, padding: '10px 12px 10px 20px', borderRadius: 26, background: 'var(--pq-accent-grad)', color: 'var(--pq-on-accent-ink)' }}>
        <span style={{ flex: 1, ...MONO }}><span style={{ fontSize: 13 }}>Rest</span><b style={{ display: 'block', fontSize: 27, lineHeight: 1 }}>{clock(rest - now)}</b></span>
        <Btn small onClick={() => setRest(rest + 15000)}>+15 sec</Btn><Btn small onClick={() => setRest(null)}>Skip</Btn>
      </div></div>}

    {(sheet === 'warm' || sheet === 'stretch') && <Guided title={sheet === 'warm' ? 'Warm-up' : 'Stretch'} moves={sheet === 'warm' ? WARM : STRETCH} onClose={() => setSheet(null)} onDone={() => up(o => ({ prep: { ...o.prep, [sheet]: 1 } }))} />}
    {sheet === 'swap' && <Sheet open onClose={() => setSheet(null)} title="Swap exercise">
      <SheetHeader onClose={() => setSheet(null)}><div style={{ fontSize: 18, fontWeight: 700 }}>Swap exercise</div><div style={SUB}>Similar moves to {x.name.toLowerCase()}</div></SheetHeader>
      <div style={{ overflowY: 'auto', minHeight: 0 }}>
        {swapsFor(it.id, ss.track).filter(id => !ss.items.some(a => a.id === id)).map(id => <MoveRow key={id} x={byId[id]} onOpen={onOpen} sub={`${byId[id].gear}${best(id) ? ` · Best ${setText(best(id))}` : ''}`}
          right={<Btn small data-use={id} onClick={() => {
            const from = it.id; setItem(() => ({ id, goal: goal(id), sets: startSets(id) }))
            if (forever && ss.wi != null) patchT(o => ({ swaps: { ...o.swaps, [Object.keys(o.swaps).find(k => o.swaps[k] === from) || from]: id } }))
            setSheet(null)
          }}>Use</Btn>} />)}
        {!swapsFor(it.id, ss.track).some(id => !ss.items.some(a => a.id === id)) && <p style={{ padding: 'var(--pq-gutter)', margin: 0 }}>There's no similar exercise to swap in right now.</p>}
        {ss.wi != null && <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px var(--pq-gutter)', fontSize: 15, cursor: 'pointer' }}>
          <input type="checkbox" checked={forever} onChange={e => setForever(e.target.checked)} style={{ width: 22, height: 22, accentColor: 'var(--pq-accent)' }} />Use it from now on, not only today</label>}
      </div></Sheet>}
    {sheet === 'note' && <Sheet open onClose={() => setSheet(null)} title="Note">
      <SheetHeader onClose={() => setSheet(null)}><div style={{ fontSize: 18, fontWeight: 700 }}>Note for {x.name.toLowerCase()}</div><div style={SUB}>Shows every time you do it</div></SheetHeader>
      <div style={{ padding: 'var(--pq-gutter)' }}><textarea aria-label="Note" autoFocus value={s.notes[it.id] || ''} onChange={e => { const t = e.target.value; patch(o => ({ notes: { ...o.notes, [it.id]: t } })) }} placeholder="Left side is lagging" style={{ width: '100%', boxSizing: 'border-box', minHeight: 110, padding: 14, borderRadius: 16, border: '1px solid var(--pq-rule-strong)', background: 'var(--pq-page)', color: 'var(--pq-text)', font: '16px var(--pq-sans)' }} />
        <Btn onClick={() => setSheet(null)} style={{ width: '100%', marginTop: 12 }}>Save note</Btn></div></Sheet>}
    {sheet === 'history' && <Sheet open onClose={() => setSheet(null)} title="History">
      <SheetHeader onClose={() => setSheet(null)}><div style={{ fontSize: 18, fontWeight: 700 }}>{x.name}</div><div style={SUB}>Every time you've done it</div></SheetHeader>
      <div style={{ padding: '4px var(--pq-gutter) 20px', overflowY: 'auto' }}>{[...history(it.id)].reverse().map((l, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '13px 0', borderBottom: '1px solid var(--pq-rule-row)', fontSize: 15 }}>
        <span>{new Date(l.at).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span><span style={MONO}>{l.sets[0].w ? `${l.sets[0].w} lb` : 'Bodyweight'} × {l.sets.map(amount).join(', ')}</span></div>)}</div></Sheet>}
    {leaving && <Sheet open onClose={() => setLeaving(false)} title="Leave workout">
      <SheetHeader onClose={() => setLeaving(false)}><div style={{ fontSize: 18, fontWeight: 700 }}>Leave this workout?</div></SheetHeader>
      <div style={{ padding: 'var(--pq-gutter)', display: 'grid', gap: 10 }}><Btn onClick={end}>Save what I did</Btn><Btn ghost onClick={() => patch({ session: null })}>Throw it away</Btn></div></Sheet>}
  </div>
}
