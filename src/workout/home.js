/* Home: moves in steps from easier to harder, and short workouts run by the clock.
   Moves are ids from the exercise library. No imports, so exercises.js can read it. */

/* Things you own. Every move on a step is checked against these. */
export const THINGS = {
  chair: ['Sturdy chair', 'Dips, raised feet, one-leg squats'],
  table: ['Heavy table', 'Rows from underneath'],
  door: ['Solid door and a strong towel', 'Rows that need no weights'],
  bag: ['Backpack to fill', 'Books or water bottles add weight'],
  bar: ['Doorway pull-up bar', 'Pull-ups and leg raises'],
}
const NEEDS = {
  chair: 'bench-dip raised-chair-dip decline-push-up raised-pike-push-up chair-squat one-leg-chair-squat bulgarian-split-squat table-row-raised',
  table: 'incline-push-up one-arm-incline-push-up table-row table-row-straight table-row-raised',
  door: 'towel-door-row one-arm-door-row', bag: 'backpack-row backpack-press backpack-curl backpack-squat', bar: 'pull-up chin-up hanging-leg-raise',
}
const LOUD = 'jumping-jack jump-squat split-jump skater-jump burpee high-knees squat-thrust'.split(' ')
export const needsOf = id => Object.keys(NEEDS).filter(k => NEEDS[k].split(' ').includes(id))
/* Moves in each family, easiest first. n: where Beginner, Intermediate and Advanced begin. */
const F = `
push|Push-ups|Chest and triceps|0 3 5|wall-push-up incline-push-up knee-push-up push-up decline-push-up swoop-push-up one-arm-incline-push-up archer-push-up
press|Overhead|Shoulders|0 1 3|plank-shoulder-tap pike-push-up backpack-press raised-pike-push-up handstand-push-up
dip|Dips|Backs of your arms|0 1 2|floor-triceps-press bench-dip raised-chair-dip diamond-push-up
row|Rows|Back and biceps|0 2 4|backpack-row towel-door-row table-row table-row-straight one-arm-door-row table-row-raised pull-up
curl|Curls|Fronts of your arms|0 1 2|towel-curl backpack-curl chin-up
back|Back lifts|Upper and lower back|0 2 3|bird-dog prone-row superman floor-swimmer reverse-snow-angel
squat|Squats|Thighs|0 2 4|chair-squat bodyweight-squat pause-squat backpack-squat one-leg-chair-squat pistol-squat
lunge|Lunges|Thighs and glutes|0 1 2|reverse-lunge side-lunge bulgarian-split-squat split-jump
hinge|Hips|Glutes and hamstrings|0 1 3|glute-bridge single-leg-bridge one-leg-hinge towel-leg-curl nordic-curl
abs|Abs|Front of your middle|0 2 3|dead-bug crunch leg-raise v-up hanging-leg-raise
sides|Side abs|Waist|0 1 3|bent-leg-body-twist russian-twist bicycle-crunch side-plank
engine|Cardio|Heart and lungs|0 2 3|march-in-place step-jack mountain-climber squat-thrust burpee`
export const FAMILIES = F.trim().split('\n').map(l => { const [id, name, about, n, ids] = l.split('|'); return { id, name, about, from: n.split(' ').map(Number), ids: ids.split(' ') } })
export const familyById = Object.fromEntries(FAMILIES.map(f => [f.id, f]))
export const familyOf = id => FAMILIES.find(f => f.ids.includes(id))
export const HOME = { things: ['chair', 'table', 'door', 'bag'], quiet: false, min: 20, steps: {}, joinedAt: null }
export const can = (h, id) => needsOf(id).every(k => h.things.includes(k)) && !(h.quiet && LOUD.includes(id))
/** The step you're on, as a place in the family's list. If you can't do that move here, the nearest easier one, then the nearest harder one. */
export const stepAt = (h, level, f) => {
  const at = h.steps[f.id] ?? f.from[{ new: 0, mid: 1, pro: 2 }[level]]
  for (let i = at; i >= 0; i--) if (can(h, f.ids[i])) return i
  return Math.max(0, f.ids.findIndex((id, i) => i > at && can(h, id)))
}
export const moveAt = (h, level, fam) => { const f = familyById[fam], i = stepAt(h, level, f); return can(h, f.ids[i]) ? f.ids[i] : null }
/** The next step up (1) or down (-1) you can do with what you own, or null at the end. */
export const stepBy = (h, id, d) => { const f = familyOf(id); if (!f) return null; for (let i = f.ids.indexOf(id) + d; i >= 0 && i < f.ids.length; i += d) if (can(h, f.ids[i])) return i; return null }

export const FORMATS = {
  ladder: ['Ladders', 'Do 1 rep, rest, 2 reps, rest, 3 reps, and so on. Turn around before it gets hard, then climb again.'],
  sets: ['Steady sets', 'Three sets of each move. Each set has its own two minutes, and what’s left over is your rest.'],
  pair: ['Pairs', 'A few slow, strict reps of a hard move, then straight into an easier one.'],
  sprint: ['Sprints', '20 seconds fast, 10 seconds off, eight times for each move.'],
  loop: ['Nonstop', 'Go around the same few moves until the clock runs out. Count your rounds.'],
}
/* Eight weeks. The way you train changes every two weeks, then every day. */
export const BLOCKS = [
  { name: 'Practice', w: [1, 2], f: 'ladder', c: '#4C7FB8', about: 'Lots of easy reps on ladders. Learn each move and never strain.' },
  { name: 'Strength', w: [3, 4], f: 'sets', c: '#C99A1E', about: 'Steady sets. Stop with about one good rep left.' },
  { name: 'Power', w: [5, 6], f: 'pair', c: '#CF4A2C', about: 'Hard moves in small sets, each followed by an easier one.' },
  { name: 'Mix', w: [7, 8], f: null, c: '#3E8E5A', about: 'A different format each day, so nothing gets stale.' },
]
export const HOME_PHASES = Array.from({ length: 8 }, (_, i) => ({ ...BLOCKS[i >> 1], f: 1, sets: 0 }))
const MIX = [['sets', 'loop', 'ladder', 'sprint', 'loop'], ['sprint', 'pair', 'sets', 'ladder', 'loop']]
export const formatFor = (week, i) => BLOCKS[(week - 1) >> 1].f || MIX[(week - 1) % 2][i]
/* Day name | what it trains | families in order */
const DAY = {
  hpush: ['Push', 'Chest, shoulders, triceps', 'push press dip push press dip'],
  hlegs: ['Legs', 'Thighs, glutes, hamstrings', 'squat hinge lunge squat hinge lunge'],
  hpull: ['Pull', 'Back and biceps', 'row curl back row curl back'],
  hcore: ['Core and cardio', 'Abs, waist, lower back, lungs', 'abs engine sides back abs engine'],
  hupper: ['Upper body', 'Chest, back, shoulders, arms', 'push row press curl dip back'],
  hlower: ['Legs and core', 'Thighs, glutes, abs', 'squat abs hinge sides lunge engine'],
  hall: ['Whole body', 'A bit of everything', 'squat push row engine hinge abs'],
}
export const HOME_DAYS = Object.fromEntries(Object.entries(DAY).map(([k, v]) => [k, [v[0], v[1], 'push-up bodyweight-squat plank']]))
const ORDER = { 3: ['hupper', 'hlower', 'hall'], 4: ['hpush', 'hlegs', 'hpull', 'hcore'], 5: ['hpush', 'hlegs', 'hpull', 'hcore', 'hall'] }
/* Moves a day needs, for 20 and 30 minute workouts. */
const COUNT = { ladder: [4, 5], sets: [3, 5], pair: [6, 6], sprint: [4, 6], loop: [3, 4] }
export function homePlan(h, level, week, days) {
  const w = ORDER[days] || ORDER[4], fmt = w.map((_, i) => formatFor(week, i))
  const go = (id, d) => { const q = stepBy(h, id, d); return q == null ? null : familyOf(id).ids[q] }
  const ids = w.map((d, i) => {
    const n = COUNT[fmt[i]][h.min === 30 ? 1 : 0], fams = DAY[d][2].split(' '), out = []
    if (fmt[i] === 'pair') {
      /* A hard move, then the step below it. On the first step, a few reps of the next one come first. */
      for (const fam of [...new Set([...fams, 'back', 'abs', 'hinge'])]) {
        if (out.length >= n) break
        const id = moveAt(h, level, fam); if (!id) continue
        const down = go(id, -1), up = go(id, 1), two = down ? [id, down] : up ? [up, id] : []
        if (two.length && !two.some(x => out.includes(x))) out.push(...two)
      }
      return out
    }
    for (const fam of [...fams, 'back', 'abs', 'hinge', 'sides', 'engine']) {
      if (out.length >= n) break
      const id = moveAt(h, level, fam)
      /* The second time a family comes up, it moves one step down, or up from the first step. */
      const pick = !id ? null : !out.includes(id) ? id : [go(id, -1), go(id, 1)].find(x => x && !out.includes(x))
      if (pick) out.push(pick)
    }
    return out
  })
  return { house: true, track: 'home', id: 'house', name: 'Home strength', about: 'Your body, your furniture and a clock', sets: 3, reps: [6, 12], rest: 60, weeks: 8, phases: HOME_PHASES, w, ids, fmt, gear: 'Things at home', d: 4, cover: 'full' }
}

/** Turns a list of moves into blocks for the player. Every block has its length in seconds. */
export function blocksFor(ids, f, min) {
  const long = min === 30
  if (f === 'ladder') { const each = Math.round(min * 60 / ids.length / 30) * 30; return ids.map(id => ({ kind: 'ladder', ids: [id], sec: each })) }
  if (f === 'sets') return ids.map(id => ({ kind: 'sets', ids: [id], n: 3, every: 120, sec: 360 }))
  if (f === 'sprint') return ids.map(id => ({ kind: 'sprint', ids: [id], n: 8, sec: 240 }))
  if (f === 'loop') return [{ kind: 'loop', ids, sec: (long ? 25 : 15) * 60 }]
  const out = []
  for (let i = 0; i < ids.length; i += 2) out.push(ids[i + 1] ? { kind: 'pair', ids: ids.slice(i, i + 2), n: long ? 3 : 2, every: 180, sec: (long ? 3 : 2) * 180 } : { kind: 'sets', ids: [ids[i]], n: 3, every: 120, sec: 360 })
  return out
}
/* Sprints get a minute to change moves; other blocks get 20 seconds. */
export const gapOf = b => (b.kind === 'sprint' ? 60 : 20)
export const minutesOfBlocks = bs => Math.round((bs.reduce((t, b) => t + b.sec, 0) + bs.slice(1).reduce((t, b) => t + gapOf(b), 0)) / 60)

/* Reps in one nonstop round: half of what a hard set would be. */
export const loopReps = g => (g.unit === 'rep' ? Math.max(3, Math.round((g.lo + g.hi) / 4)) : 20)
/* One line under a move in the day's list. */
export function lineFor(f, k, g, min, n) {
  const set = g.unit === 'rep' ? `${g.lo} to ${g.hi}` : `${g.lo} seconds`
  if (f === 'ladder') return `Ladder, ${Math.round(min * 60 / n / 30) / 2} min`
  if (f === 'sets') return `3 sets of ${set}`
  if (f === 'sprint') return '8 sprints, 4 min'
  if (f === 'loop') return `${loopReps(g)} ${g.unit === 'rep' ? 'reps' : 'seconds'} each round`
  return `Pair ${(k >> 1) + 1}, ${k % 2 ? 'second' : 'first'}: ${g.unit !== 'rep' ? '20 seconds' : k % 2 ? set : '3 to 5 slow'}`
}

/* The deck: each suit is a kind of move, and the card is the number of reps. */
export const SUITS = [['♠', 'Push', 'push'], ['♥', 'Pull', 'row'], ['♦', 'Legs', 'squat'], ['♣', 'Core', 'abs']]
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
export const cardReps = r => (r === 0 ? 11 : r > 9 ? 10 : r + 1)
export function shuffled(n = 52) { const d = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]] } return d.slice(0, n) }
