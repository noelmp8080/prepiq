import { useState } from 'react'
import { GraduationCap, Scale, TrendingUp, Timer, Flame, Volume2, LayoutList, Palette, Watch } from 'lucide-react'
import Card from '../components/Card'
import ScreenHeader from '../components/ScreenHeader'
import { useTheme } from '../store/useTheme'
import { LEVELS } from './exercises'
import { useWorkout } from './store'
import { SUB, Page, Label, Panel, Switch, Tick, Chevron, row } from './ui'

const RESTS = [[0, 'Set by the plan'], [30, '30 seconds'], [60, '1 minute'], [90, '1 minute 30'], [120, '2 minutes'], [180, '3 minutes']]

function Row({ id, Icon, name, sub, last, children, onOpen }) {
  const body = <><span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: 11, display: 'grid', placeItems: 'center', background: 'var(--pq-accent-tint)', color: 'var(--pq-accent)', flexShrink: 0 }}><Icon size={19} /></span><span style={{ flex: 1, minWidth: 0 }}><b style={{ fontWeight: 600 }}>{name}</b>{sub && <span style={SUB}>{sub}</span>}</span></>
  return children !== undefined ? <div style={{ ...row(last), cursor: 'default' }}>{body}{children}</div> : <button data-set={id} onClick={() => onOpen(id)} style={row(last)}>{body}<Chevron /></button>
}

export default function WSettings({ surface }) {
  const { S, setting } = useWorkout()
  const { theme, toggleTheme } = useTheme()
  const [open, setOpen] = useState(null)
  const flip = (k, label) => <Switch on={S[k]} label={label} onChange={v => setting({ [k]: v })} />
  const choice = (title, sub, list, value, save) => <Panel title={title} sub={sub} onClose={() => setOpen(null)} pad={false}>{list.map(([v, n, d], i) => <button key={v} data-choice={v} style={{ ...row(i === list.length - 1), padding: '13px var(--pq-gutter)' }} onClick={() => { save(v); setOpen(null) }}><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{n}</b>{d && <span style={SUB}>{d}</span>}</span><Tick on={value === v} /></button>)}</Panel>
  return <>
    <ScreenHeader surface={surface} title="Settings" />
    <Page>
      <Label>Training</Label>
      <Card>
        <Row onOpen={setOpen} id="level" Icon={GraduationCap} name="Experience level" sub={LEVELS[S.level][0]} />
        <Row Icon={TrendingUp} name="Smart weight and reps" sub="Adjusts the weight each week and raises it when you hit every rep">{flip('smart', 'Smart weight and reps')}</Row>
        <Row onOpen={setOpen} id="rest" Icon={Timer} name="Rest timer" sub={RESTS.find(r => r[0] === S.rest)[1]} />
        <Row Icon={Flame} name="Warm-up" sub="Before every workout">{flip('warm', 'Warm-up')}</Row>
        <Row Icon={Flame} name="Stretch" sub="After every workout">{flip('stretch', 'Stretch')}</Row>
        <Row Icon={Scale} name="Units" sub="Pounds and inches" last>{null}</Row>
      </Card>
      <Label>Sound</Label>
      <Card>
        <Row Icon={Volume2} name="Sounds" sub="A chime when rest is over" last>{flip('sounds', 'Sounds')}</Row>
      </Card>
      <Label>Look</Label>
      <Card>
        <Row onOpen={setOpen} id="display" Icon={LayoutList} name="Workout screen" sub="Minutes, calories, muscle pictures" />
        <Row Icon={Palette} name="Dark mode" last><Switch on={theme === 'dark'} label="Dark mode" onChange={toggleTheme} /></Row>
      </Card>
      <Label>More</Label>
      <Card>
        <Row Icon={Watch} name="Apple Watch and Apple Health" sub="Needs an App Store version of PrepFit" last>{null}</Row>
      </Card>
      <p style={{ ...SUB, margin: '16px 4px 0' }}>Muscle pictures: body by MakeHuman (CC0). Muscle map by Z-Anatomy and BodyParts3D, from ecorche-body, changed for PrepFit (CC BY-SA 4.0).</p>
    </Page>
    {open === 'level' && choice('Experience level', 'Changes sets and starting weights', Object.entries(LEVELS).map(([k, v]) => [k, v[0], v[1]]), S.level, level => setting({ level }))}
    {open === 'rest' && choice('Rest timer', 'Time between sets', RESTS, S.rest, rest => setting({ rest }))}
    {open === 'display' && <Panel title="Workout screen" sub="Choose what shows" onClose={() => setOpen(null)}>{[['showMin', 'Minutes'], ['showCal', 'Calories'], ['showMuscle', 'Muscle pictures']].map(([k, n]) => <div key={k} style={{ display: 'flex', alignItems: 'center', fontSize: 16 }}><span style={{ flex: 1 }}>{n}</span>{flip(k, n)}</div>)}</Panel>}
  </>
}
