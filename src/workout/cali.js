/* Calisthenics: the personal four-week plan, follow-along workouts and challenges.
   Moves are ids from the exercise library. No imports, so exercises.js can read it. */

export const GOALS = {
  fat: { name: 'Lose weight', about: 'More reps, short rests and some cardio', sets: 3, reps: [12, 15], rest: 45 },
  muscle: { name: 'Build muscle', about: 'More sets, with a minute or so between them', sets: 4, reps: [8, 12], rest: 75 },
  strong: { name: 'Get stronger', about: 'Harder moves, fewer reps, longer rests', sets: 4, reps: [5, 8], rest: 105 },
}
export const AREAS = { chest: 'Chest', back: 'Back', shoulders: 'Shoulders', arms: 'Arms', abs: 'Abs', legs: 'Legs' }
export const TIMES = { 23: '15 to 30 minutes', 40: '30 to 45 minutes', 56: '45 to 60 minutes' }
/* Beginner workouts stop at 45 minutes. */
export const timeFor = (c, level) => (level === 'new' ? Math.min(40, c.time) : c.time)
/* What the section starts with. Change it under "Edit plan". */
export const CALI = { goal: 'fat', focus: ['chest', 'abs'], time: 40, bar: true, joined: {}, check: null }

/* Easier moves first. A level uses its own list. */
const POOL = {
  chest: { new: 'incline-push-up knee-push-up push-up-childs-pose', mid: 'push-up wide-push-up hand-release-push-up push-up-rotation decline-push-up', pro: 'decline-push-up archer-push-up push-up-rotation hand-release-push-up' },
  back: { new: 'inverted-row dead-hang prone-row superman reverse-snow-angel', mid: 'negative-pull-up inverted-row chin-up superman reverse-snow-angel', pro: 'pull-up chin-up inverted-row tuck-front-lever' },
  shoulders: { new: 'plank-shoulder-tap incline-push-up', mid: 'pike-push-up plank-shoulder-tap', pro: 'handstand-push-up pike-push-up handstand-hold' },
  arms: { new: 'floor-triceps-press bench-dip', mid: 'bench-dip diamond-push-up floor-triceps-press', pro: 'diamond-push-up bench-dip floor-triceps-press' },
  abs: { new: 'plank standing-knee-to-elbow crunch leg-raise dead-bug', mid: 'leg-raise plank bicycle-crunch side-plank mountain-climber', pro: 'hollow-hold v-up l-sit leg-raise side-plank' },
  legs: { new: 'bodyweight-squat reverse-lunge glute-bridge single-leg-calf-raise side-lunge pulse-squat', mid: 'bodyweight-squat reverse-lunge bulgarian-split-squat pulse-squat single-leg-bridge side-lunge', pro: 'pistol-squat bulgarian-split-squat split-jump nordic-curl single-leg-bridge' },
  cardio: { new: 'step-jack front-kick march-in-place', mid: 'mountain-climber skater-jump burpee high-knees', pro: 'burpee split-jump mountain-climber bear-crawl' },
}
const NO_BAR = 'reverse-snow-angel prone-row superman'
const BAR = 'chin-up pull-up dead-hang negative-pull-up hanging-leg-raise inverted-row dip l-sit tuck-front-lever muscle-up'.split(' ')
/* Day name | what it trains | order of body areas */
const DAY = {
  xpush: ['Push and abs', 'Chest, shoulders, triceps, abs', 'chest shoulders arms abs chest abs cardio arms shoulders'],
  xlegs: ['Legs', 'Thighs, glutes, calves', 'legs legs legs abs legs cardio legs abs legs'],
  xpull: ['Pull and abs', 'Back, biceps, abs', 'back back abs back arms abs cardio shoulders legs'],
  xfull: ['Full body', 'Everything in one session', 'legs chest back abs cardio legs arms shoulders abs'],
}
export const MINE_DAYS = Object.fromEntries(Object.entries(DAY).map(([k, v]) => [k, [v[0], v[1], 'push-up bodyweight-squat plank']]))
const ORDER = ['xpush', 'xlegs', 'xpull', 'xfull', 'xpush', 'xlegs']

/** Builds the plan from the four choices. Each day gets extra work for the focus areas. */
export function minePlan(c, level) {
  const g = GOALS[c.goal], used = {}
  /* A beginner does one set less and an advanced plan one more. Warm-up and stretch take nine minutes. */
  const sets = g.sets + { new: -1, mid: 0, pro: 1 }[level], n = Math.min(10, Math.max(2, Math.round((timeFor(c, level) - 9) / ((sets * (g.rest + 40)) / 60))))
  const pick = (area, day) => {
    const list = (area === 'back' && !c.bar ? NO_BAR : POOL[area][level]).split(' ').filter(id => c.bar || !BAR.includes(id))
    for (let i = 0; i < list.length; i++) { const id = list[((used[area] || 0) + i) % list.length]; if (!day.includes(id)) { used[area] = (used[area] || 0) + i + 1; return id } }
  }
  const ids = ORDER.map((d, i) => {
    const slots = DAY[d][2].split(' '), focus = c.focus.length ? c.focus[i % c.focus.length] : null, day = []
    if (focus) slots.splice(2, 0, focus)
    if (c.goal === 'fat') slots.splice(Math.min(n - 1, 4), 0, 'cardio')
    for (const a of slots) { if (day.length >= n) break; const id = pick(a, day); if (id) day.push(id) }
    return day
  })
  return { mine: true, track: 'cali', id: 'mine', name: `${g.name} plan`, about: g.about, sets: g.sets, reps: g.reps, rest: g.rest, weeks: 4, w: ORDER, ids, gear: c.bar ? 'Pull-up bar' : 'No equipment', d: 4, cover: 'full' }
}

export const LV = { new: 'Beginner', mid: 'Intermediate', pro: 'Advanced' }
/* id | name | group | level | seconds of work | seconds of rest | rounds | picture | areas | moves */
const W = `
q-abs|Abs|quick|new|40|10|1|crunch|abs|plank leg-raise bicycle-crunch side-plank mountain-climber crunch
q-chest|Chest|quick|mid|35|15|1|push-up|chest arms|push-up wide-push-up knee-push-up push-up-childs-pose hand-release-push-up push-up
q-back|Back|quick|new|40|10|1|chin-up|back|superman reverse-snow-angel prone-row superman reverse-snow-angel prone-row
q-arms|Arms|quick|mid|35|15|1|dip|arms chest|bench-dip floor-triceps-press diamond-push-up bench-dip floor-triceps-press plank-shoulder-tap
q-shoulders|Shoulders|quick|mid|35|15|1|plank|shoulders abs|pike-push-up plank-shoulder-tap shoulder-reach pike-push-up plank-shoulder-tap bear-crawl
q-legs|Legs|quick|new|40|10|1|c-bodyweight-squat|legs|bodyweight-squat reverse-lunge pulse-squat glute-bridge side-lunge single-leg-calf-raise
push-power|Push-up ladder|build|mid|40|20|2|push-up|chest arms shoulders|push-up diamond-push-up pike-push-up wide-push-up bench-dip
bar-basics|Bar basics|build|mid|30|30|2|c-pull-up|back arms abs|chin-up inverted-row dead-hang negative-pull-up hanging-leg-raise
leg-builder|Leg builder|build|mid|45|15|2|c-reverse-lunge|legs|bulgarian-split-squat bodyweight-squat single-leg-bridge side-lunge pulse-squat
first-push-ups|First push-ups|build|new|30|30|2|plank|chest arms abs|incline-push-up knee-push-up plank push-up-childs-pose floor-triceps-press
strong-body|Whole-body strength|build|pro|45|15|3|dip|chest back legs abs|dip pull-up pistol-squat hanging-leg-raise archer-push-up
steady-burn|Steady burn|burn|new|40|20|2|c-bodyweight-squat|legs abs|step-jack bodyweight-squat standing-knee-to-elbow side-lunge front-kick
chest-burn|Chest and cardio|burn|mid|40|15|2|push-up|chest arms legs abs|high-knees push-up mountain-climber push-up-rotation bodyweight-squat plank-shoulder-tap
floor-burn|Floor burner|burn|mid|40|15|2|mountain-climber|abs legs chest|mountain-climber reverse-lunge hand-release-push-up flutter-kick glute-bridge jumping-jack
hiit-legs|Leg fire|hiit|pro|40|20|3|c-reverse-lunge|legs|jump-squat split-jump skater-jump pulse-squat
hiit-body|Full-body sprint|hiit|mid|30|20|3|mountain-climber|chest legs abs|burpee mountain-climber jump-squat push-up high-knees
hiit-upper|Upper-body HIIT|hiit|pro|40|15|3|push-up|chest shoulders arms abs|burpee push-up-rotation pike-push-up bear-crawl diamond-push-up
core-stand|Standing abs|core|new|40|15|2|c-bodyweight-squat|abs|standing-knee-to-elbow torso-turn front-kick lunge-twist side-stretch
core-floor|Floor abs|core|mid|40|15|2|c-crunch|abs|leg-raise bicycle-crunch plank russian-twist v-up
core-hang|Hanging abs|core|pro|30|30|3|c-hanging-leg-raise|abs back|hanging-leg-raise hollow-hold side-plank l-sit
mobility|Loosen up|easy|new|40|5|2|glute-bridge|back legs abs|cross-toe-touch childs-pose hip-flexor-stretch cobra-stretch lying-twist side-stretch
low-impact|No jumping|easy|new|40|20|2|c-glute-bridge|legs chest abs|bodyweight-squat incline-push-up glute-bridge step-jack plank
`.trim().split('\n').map(l => { const [id, name, cat, lv, work, rest, rounds, img, areas, ids] = l.split('|'); return { id, name, cat, lv, work: +work, rest: +rest, rounds: +rounds, img, areas: areas.split(' '), ids: ids.split(' ') } })
export const WARM_UP = ['torso-turn', 'shoulder-reach'], COOL = ['childs-pose', 'lying-twist'], PREP = 30
W.forEach(w => { w.warm = w.id === 'mobility' ? [] : w.cat === 'quick' ? [] : WARM_UP; w.cool = w.id === 'mobility' || w.cat === 'quick' ? [] : COOL })
export const FOLLOW = W
export const followById = Object.fromEntries(W.map(w => [w.id, w]))
export const GROUPS = [['build', 'Build muscle'], ['burn', 'Burn fat'], ['hiit', 'HIIT'], ['core', 'Core'], ['easy', 'Easy on your joints']]
export const secondsOf = w => (w.warm.length + w.cool.length) * PREP + w.rounds * w.ids.length * (w.work + w.rest)
export const minutesOf = w => Math.max(1, Math.round(secondsOf(w) / 60))
export const METS = { quick: 5, build: 5, burn: 6.5, hiit: 8, core: 4, easy: 3 }
/** Three to try: the ones that match the plan's goal, focus and level best. */
export function picksFor(c, level) {
  const want = { fat: ['burn', 'hiit'], muscle: ['build', 'core'], strong: ['build', 'hiit'] }[c.goal], lv = ['new', 'mid', 'pro']
  const score = w => (want.includes(w.cat) ? 3 : 0) + w.areas.filter(a => c.focus.includes(a)).length * 2 - Math.abs(lv.indexOf(w.lv) - lv.indexOf(level)) * 2 - (!c.bar && usesBar(w) ? 9 : 0)
  /* Never harder than the chosen level. */
  return W.filter(w => w.cat !== 'quick' && lv.indexOf(w.lv) <= lv.indexOf(level)).sort((a, b) => score(b) - score(a)).slice(0, 3)
}
export const usesBar = w => w.ids.some(id => BAR.includes(id))

/* id | name | days | level | picture | color | what it is | workouts, in turn */
export const CHALLENGES = `
abs10|Ten days of abs|10|mid|c-crunch|#7A1D18|Floor, standing and slow days, so your middle works without getting hammered.|core-floor core-stand q-abs mobility
push7|Push-up week|7|new|push-up|#1F4F7A|Start with easier push-ups and finish with a full ladder.|first-push-ups q-chest mobility first-push-ups q-arms first-push-ups push-power
quiet7|Quiet strength|7|new|c-glute-bridge|#2F6B4A|No jumping. Good for sore knees and downstairs neighbors.|low-impact core-stand mobility
morning14|Morning mobility|14|new|c-bodyweight-squat|#8A5A14|A short loosen-up each morning, with a little core work mixed in.|mobility core-stand mobility q-back
blast7|Bodyweight blast|7|mid|mountain-climber|#59307A|One hard day, one easier day, all week.|hiit-body core-floor leg-builder mobility
burn10|Fat burn ten|10|new|c-reverse-lunge|#9A3412|Steady cardio and legs that build a few seconds at a time.|steady-burn low-impact chest-burn mobility
pull14|First pull-up|14|mid|c-pull-up|#1D5A5E|Hangs, rows and slow lowers, with rest for your grip in between.|bar-basics q-back mobility core-floor
legs7|Leg week|7|mid|c-bodyweight-squat|#3F4A8A|Squats, lunges and bridges, then a day to recover.|leg-builder steady-burn mobility
`.trim().split('\n').map(l => { const [id, name, days, lv, img, color, about, list] = l.split('|'); return { id, name, days: +days, lv, img, color, about, list: list.split(' ') } })
export const challengeById = Object.fromEntries(CHALLENGES.map(c => [c.id, c]))
/** The workout for one day. Every third day adds five seconds of work, up to 15. */
export const challengeDay = (c, d) => { const w = followById[c.list[d % c.list.length]]; return w.cat === 'easy' ? w : { ...w, work: w.work + Math.min(15, 5 * Math.floor(d / 3)) } }

/* Moves done one side at a time. */
export const SIDES = 'side-plank bulgarian-split-squat single-leg-bridge single-leg-calf-raise pistol-squat lying-twist hip-flexor-stretch side-stretch'.split(' ')

/** The check-in: three answers, 0 good to 2 bad. */
export const advise = a => { const t = a.reduce((x, y) => x + y, 0); return t >= 5 || a[1] === 2 && t >= 4 ? 'rest' : t >= 3 ? 'easy' : 'go' }
/** Water in ounces, and daily calories and macros, from the PDF's formulas. */
export const waterFor = lb => Math.round((lb / 2 + 10) / 5) * 5
export const fuelFor = (lb, fat, rate, goal) => { const base = Math.round(lb * (1 - fat / 100) * rate / 10) * 10, train = base + (goal === 'fat' ? 0 : 500); return { base, train, protein: Math.round(train * .4 / 4), carbs: Math.round(train * .4 / 4), fat: Math.round(train * .2 / 9) } }
