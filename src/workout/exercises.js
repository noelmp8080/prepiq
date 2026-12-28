import { LIBRARY } from './library.js'
/* The 3D athlete was dropped (2026-12-26): exercises are shown by real-person clips only. */
const LIVE = []
import { MINE_DAYS } from './cali.js'
import { HOME_DAYS } from './home.js'

/* Exercises that move in 3D. The rest show the athlete standing, with their muscles lit. */
export { LIVE }

/* Every weight in the workout section is in pounds.
   up: how much to add when every set reaches the top of its rep range. */
const e = (id, name, area, gear, main, also, w, up, how, avoid, feel) =>
  ({ id, name, area, gear, main, also, w, up, how, avoid, feel })

const FIRST = [
  e('bench-press', 'Barbell bench press', 'Chest', 'Barbell, bench', 'Chest', 'Triceps, front shoulders', 155, 5,
    ['Lie with your eyes under the bar and both feet flat on the floor.', 'Grip a little wider than your shoulders and squeeze your shoulder blades together.', 'Lower the bar to mid chest, with your elbows about halfway out from your sides.', 'Press up and slightly back until your arms are straight.'],
    'Bouncing the bar off your chest, or lifting your hips off the bench.', 'Across the middle of your chest.'),
  e('incline-press', 'Incline dumbbell press', 'Chest', 'Dumbbells, bench', 'Upper chest, front shoulders', 'Triceps', 50, 5,
    ['Set the bench to a low incline, about 30 to 45 degrees.', 'Start with the dumbbells beside your upper chest and your wrists over your elbows.', 'Press up and slightly in until your arms are straight.', 'Lower slowly until you feel a stretch across your chest.'],
    'Setting the bench too steep, which turns it into a shoulder press.', 'High on your chest, near your collarbones.'),
  e('push-up', 'Push-up', 'Chest', 'No equipment', 'Chest', 'Triceps, shoulders, abs', 0, 0,
    ['Put your hands a little wider than your shoulders. Handles are optional.', 'Make one straight line from your head to your heels.', 'Lower until your chest is just above the floor.', 'Push the floor away until your arms are straight.'],
    'Letting your hips sag or your elbows flare straight out.', 'Chest first, then the backs of your arms.'),
  e('shoulder-press', 'Dumbbell shoulder press', 'Shoulders', 'Dumbbells, bench', 'Shoulders', 'Triceps, upper traps', 40, 5,
    ['Sit tall with your back against the pad.', 'Start with the dumbbells at ear height and your elbows under your hands.', 'Press overhead until your arms are straight.', 'Lower under control back to ear height.'],
    'Arching your lower back to push the weight up.', 'The tops and fronts of your shoulders.'),
  e('lateral-raise', 'Lateral raise', 'Shoulders', 'Dumbbells', 'Side shoulders', 'Upper traps', 15, 5,
    ['Stand tall with a dumbbell at each side and a slight bend in your elbows.', 'Raise your arms out to the sides, leading with your elbows.', 'Stop at shoulder height and pause.', 'Lower slowly, taking about two seconds.'],
    'Swinging the weights or shrugging your shoulders up.', 'The outside of your shoulders.'),
  e('triceps-pushdown', 'Triceps pushdown', 'Arms', 'Cable machine', 'Triceps', 'Forearms', 50, 5,
    ['Stand close to the cable and tuck your elbows against your sides.', 'Start with your forearms about level with the floor.', 'Push the bar down until your arms are straight, and squeeze.', 'Let it rise slowly, keeping your elbows still.'],
    'Letting your elbows drift forward or leaning your weight on the bar.', 'The backs of your upper arms.'),
  e('lat-pulldown', 'Lat pulldown', 'Back', 'Cable machine', 'Lats', 'Biceps, mid back, rear shoulders', 120, 5,
    ['Sit with your thighs snug under the pad and take a wide grip.', 'Lean back slightly and lift your chest.', 'Pull the bar to your upper chest, driving your elbows down.', 'Let it rise slowly until your arms are straight.'],
    'Pulling the bar behind your neck or swinging your body.', 'The sides of your back, below your armpits.'),
  e('pull-up', 'Pull-up', 'Back', 'Pull-up bar', 'Lats', 'Biceps, mid back, forearms', 0, 0,
    ['Hang from the bar with your hands wider than your shoulders.', 'Pull your shoulders down before you bend your arms.', 'Drive your elbows down until your chin is over the bar.', 'Lower all the way to straight arms.'],
    'Kicking your legs or stopping halfway down.', 'The sides of your back, below your armpits.'),
  e('cable-row', 'Seated cable row', 'Back', 'Cable machine', 'Mid back, lats', 'Biceps, rear shoulders', 130, 5,
    ['Sit tall with your knees slightly bent and your feet on the plate.', 'Reach forward without rounding your lower back.', 'Pull the handle to your belly button, keeping your elbows close.', 'Squeeze your shoulder blades for a second, then return slowly.'],
    'Rocking back and forth to move the weight.', 'Between your shoulder blades.'),
  e('one-arm-row', 'One-arm dumbbell row', 'Back', 'Dumbbell, bench', 'Lats, mid back', 'Biceps, rear shoulders', 60, 5,
    ['Rest one knee and the same-side hand on the bench, with your back flat.', 'Let the dumbbell hang straight down from your shoulder.', 'Pull it toward your hip, keeping your elbow close.', 'Lower until your arm is straight. Finish the reps, then switch sides.'],
    'Twisting your body to lift the weight.', 'Along the side of your back.'),
  e('barbell-row', 'Barbell row', 'Back', 'Barbell', 'Mid back, lats', 'Biceps, lower back, rear shoulders', 115, 5,
    ['Hold the bar just outside your knees, with your knees slightly bent.', 'Push your hips back until your upper body leans well forward and your back is flat.', 'Pull the bar to your lower ribs.', 'Lower it under control without standing up.'],
    'Rounding your back or jerking upright on each rep.', 'The middle of your back.'),
  e('face-pull', 'Face pull', 'Shoulders', 'Cable machine', 'Rear shoulders', 'Mid back, upper traps', 40, 5,
    ['Set the cable at about face height and hold the rope with both hands.', 'Step back until your arms are straight.', 'Pull toward your face, spreading your hands apart.', 'Pause with your elbows high, then return slowly.'],
    'Using too much weight and leaning back.', 'The backs of your shoulders.'),
  e('barbell-curl', 'Barbell curl', 'Arms', 'Barbell', 'Biceps', 'Forearms', 60, 5,
    ['Stand tall and hold the bar at shoulder width, palms up.', 'Keep your elbows by your sides.', 'Curl the bar to chest height and squeeze.', 'Lower slowly until your arms are straight.'],
    'Swinging your hips to get the bar moving.', 'The fronts of your upper arms.'),
  e('hammer-curl', 'Hammer curl', 'Arms', 'Dumbbells', 'Biceps, forearms', '', 30, 5,
    ['Stand with a dumbbell in each hand, palms facing in.', 'Keep your elbows by your sides and your thumbs up.', 'Curl until the dumbbells are near your shoulders.', 'Lower slowly to straight arms.'],
    'Letting your elbows swing forward.', 'The outside of your upper arms and the tops of your forearms.'),
  e('back-squat', 'Barbell back squat', 'Legs', 'Barbell, rack', 'Quads, glutes', 'Hamstrings, lower back', 185, 10,
    ['Rest the bar on your upper back and stand with your feet about shoulder width.', 'Take a deep breath and tighten your stomach.', 'Sit down and back, with your knees following your toes.', 'Go as low as you can with a flat back, then drive up through your whole foot.'],
    'Knees caving in or heels lifting off the floor.', 'The fronts of your thighs and your glutes.'),
  e('goblet-squat', 'Goblet squat', 'Legs', 'Dumbbell', 'Quads, glutes', 'Abs, biceps', 50, 5,
    ['Hold one dumbbell upright against your chest.', 'Stand with your feet a little wider than your hips.', 'Sit down between your knees, keeping your chest up.', 'Push through your whole foot to stand.'],
    'Letting the dumbbell pull your chest forward.', 'The fronts of your thighs.'),
  e('romanian-deadlift', 'Romanian deadlift', 'Legs', 'Barbell', 'Hamstrings, glutes', 'Lower back, forearms', 155, 10,
    ['Stand tall holding the bar against your thighs.', 'Soften your knees and push your hips straight back.', 'Slide the bar down close to your legs until your hamstrings feel tight.', 'Drive your hips forward to stand tall.'],
    'Rounding your back, or bending your knees into a squat.', 'A stretch down the backs of your thighs.'),
  e('split-squat', 'Dumbbell split squat', 'Legs', 'Dumbbells', 'Quads, glutes', 'Hamstrings', 30, 5,
    ['Take a long step forward and keep your back heel up.', 'Hold a dumbbell at each side and stay tall.', 'Lower straight down until your back knee is just above the floor.', 'Push through your front foot to rise. Finish the reps, then switch legs.'],
    'Standing on a tightrope. Keep your feet hip width apart for balance.', 'The front thigh and glute of your front leg.'),
  e('hip-thrust', 'Barbell hip thrust', 'Legs', 'Barbell, bench', 'Glutes', 'Hamstrings, quads', 185, 10,
    ['Rest your upper back on the bench with the bar over your hips. Use a pad.', 'Set your feet flat so your shins are upright at the top.', 'Drive your hips up until your body is level from shoulders to knees.', 'Squeeze for a second, then lower slowly.'],
    'Arching your lower back at the top.', 'Your glutes, not your lower back.'),
  e('calf-raise', 'Standing calf raise', 'Legs', 'Dumbbells, step', 'Calves', '', 40, 5,
    ['Stand with the balls of your feet on a step and your heels hanging off.', 'Lower your heels until you feel a stretch.', 'Rise as high as you can on your toes.', 'Pause at the top, then lower slowly.'],
    'Bouncing through quick, short reps.', 'The backs of your lower legs.'),
]
/* The first 20: movement pattern | sections | main muscles | helping */
const TAGS = {
  'bench-press': 'hpush|g|chest|triceps delt', 'incline-press': 'hpush|gh|chest delt|triceps', 'push-up': 'hpush|gcmh|chest|triceps delt abs',
  'shoulder-press': 'vpush|gh|delt|triceps traps', 'lateral-raise': 'vpush|gh|delt|traps', 'triceps-pushdown': 'tri|g|triceps|forearms',
  'lat-pulldown': 'vpull|g|lats|biceps midback reardelt', 'pull-up': 'vpull|gcmh|lats|biceps midback forearms', 'cable-row': 'hpull|g|midback lats|biceps reardelt',
  'one-arm-row': 'hpull|gh|lats midback|biceps reardelt', 'barbell-row': 'hpull|g|midback lats|biceps lowback reardelt', 'face-pull': 'rear|g|reardelt|midback traps',
  'barbell-curl': 'bi|g|biceps|forearms', 'hammer-curl': 'bi|gh|biceps forearms|', 'back-squat': 'squat|gm|quads glutes|hamstrings lowback',
  'goblet-squat': 'squat|gh|quads glutes|abs biceps', 'romanian-deadlift': 'hinge|g|hamstrings glutes|lowback forearms', 'split-squat': 'lunge|gh|quads glutes|hamstrings',
  'hip-thrust': 'glute|g|glutes|hamstrings quads', 'calf-raise': 'calf|gh|calves|',
}
const M = { abs: 'abs', biceps: 'biceps', calves: 'calves', chest: 'chest', delt: 'shoulders', forearms: 'forearms', glutes: 'glutes', hamstrings: 'hamstrings', lats: 'lats', lowback: 'lower back', midback: 'mid back', obliques: 'side abs', quads: 'quads', reardelt: 'rear shoulders', traps: 'upper traps', triceps: 'triceps' }
const words = k => { const t = k.split(' ').filter(Boolean).map(x => M[x]).join(', '); return t && t[0].toUpperCase() + t.slice(1) }
/* One muscle picture is shared by every exercise that works the same muscles. */
const pic = (a, b) => `${a}_${b}`.replace(/ /g, '-')
export const EXERCISES = [
  ...FIRST.map(x => { const [pat, tr, a, b] = TAGS[x.id].split('|'); return { ...x, pat, tr, goal: '', pic: pic(a, b) } }),
  ...LIBRARY.map(x => ({ ...x, main: words(x.main), also: words(x.also), pic: pic(x.main, x.also) })),
]
export const MUSCLE = { ...M, delt: 'shoulders' }
for (const x of EXERCISES) x.mk = x.pic.split('_')[0].split('-').filter(Boolean)
export const byId = Object.fromEntries(EXERCISES.map(x => [x.id, x]))

export const TRACKS = [
  { id: 'gym', k: 'g', name: 'Gym', about: 'Barbells, dumbbells and machines' },
  { id: 'cali', k: 'c', name: 'Calisthenics', about: 'Your own body weight and a bar' },
  { id: 'mil', k: 'm', name: 'Military', about: 'Fitness test prep and boot camp drills' },
  { id: 'home', k: 'h', name: 'Home', about: 'Your body, your furniture and a clock' },
]
export const trackById = Object.fromEntries(TRACKS.map(t => [t.id, t]))

/* Swap only offers moves with the same movement pattern, this section's first. */
export const swapsFor = (id, track) => {
  const x = byId[id], k = trackById[track]?.k
  return EXERCISES.filter(y => y.pat === x.pat && y.id !== id).sort((a, b) => b.tr.includes(k) - a.tr.includes(k)).slice(0, 8).map(y => y.id)
}

export const DAYS = {
  push: ['Push day', 'Chest, shoulders, triceps', 'bench-press shoulder-press incline-press lateral-raise triceps-pushdown'],
  pull: ['Pull day', 'Back, rear shoulders, biceps', 'lat-pulldown cable-row one-arm-row face-pull barbell-curl hammer-curl'],
  legs: ['Leg day', 'Quads, hamstrings, glutes, calves', 'back-squat romanian-deadlift leg-press leg-curl calf-raise'],
  push2: ['Push day 2', 'Shoulders, chest, triceps', 'overhead-press db-bench-press cable-fly lateral-raise skull-crusher'],
  pull2: ['Pull day 2', 'Back, traps, biceps', 'deadlift pull-up chest-supported-row rear-delt-fly incline-curl'],
  legs2: ['Leg day 2', 'Quads, glutes, calves, abs', 'front-squat hip-thrust walking-lunge leg-extension seated-calf-raise cable-crunch'],
  upper: ['Upper body', 'Chest, back, shoulders, arms', 'bench-press cable-row shoulder-press lat-pulldown hammer-curl'],
  lower: ['Lower body', 'Legs, glutes, abs', 'back-squat hip-thrust leg-curl calf-raise hanging-leg-raise'],
  full: ['Full body', 'Everything in one session', 'back-squat bench-press lat-pulldown romanian-deadlift shoulder-press plank'],
  pushq: ['Push and quads', 'Chest, shoulders, triceps, quads', 'bench-press back-squat shoulder-press leg-extension triceps-pushdown'],
  pullh: ['Pull and hamstrings', 'Back, hamstrings, biceps', 'deadlift lat-pulldown cable-row leg-curl barbell-curl'],
  upper2: ['Upper body 2', 'Upper chest, back, shoulders, triceps', 'incline-press pull-up overhead-press chest-supported-row skull-crusher'],
  lower2: ['Lower body 2', 'Quads, hamstrings, calves, abs', 'front-squat romanian-deadlift walking-lunge seated-calf-raise cable-crunch'],
  full2: ['Full body 2', 'Everything in one session', 'deadlift incline-press cable-row leg-press lateral-raise hanging-leg-raise'],
  full3: ['Full body 3', 'Everything in one session', 'front-squat overhead-press pull-up hip-thrust db-bench-press side-plank'],
  bchest: ['Chest day', 'Chest from every angle', 'bench-press incline-press db-bench-press cable-fly push-up'],
  bback: ['Back day', 'Lats, mid back, rear shoulders', 'deadlift lat-pulldown cable-row one-arm-row face-pull'],
  bshoulder: ['Shoulder day', 'All three parts of the shoulder', 'overhead-press shoulder-press lateral-raise rear-delt-fly'],
  barms: ['Arm day', 'Biceps, triceps, forearms', 'barbell-curl skull-crusher incline-curl triceps-pushdown hammer-curl'],
  ...MINE_DAYS,
  ...HOME_DAYS,
  c1: ['Push basics', 'Chest, shoulders, triceps, abs', 'incline-push-up knee-push-up bench-dip pike-push-up plank'],
  c2: ['Pull basics', 'Back, biceps, grip', 'dead-hang inverted-row negative-pull-up superman hollow-hold'],
  c3: ['Leg basics', 'Legs, glutes, calves', 'bodyweight-squat reverse-lunge glute-bridge single-leg-calf-raise side-plank'],
  c4: ['Push strength', 'Chest, triceps, shoulders', 'dip decline-push-up pike-push-up diamond-push-up l-sit'],
  c5: ['Pull strength', 'Back, biceps, abs', 'pull-up chin-up inverted-row hanging-leg-raise dead-hang'],
  c6: ['Leg strength', 'Legs and power', 'pistol-squat bulgarian-split-squat nordic-curl jump-squat single-leg-calf-raise'],
  c7: ['Handstand and push skills', 'Shoulders, triceps, balance', 'handstand-hold handstand-push-up archer-push-up l-sit hollow-hold'],
  c8: ['Bar skills', 'Back, chest, abs', 'muscle-up tuck-front-lever pull-up dip hanging-leg-raise'],
  m1: ['Strength', 'Deadlift, push-ups, carries', 'hex-bar-deadlift hand-release-push-up overhead-press farmers-carry plank'],
  m2: ['Run and core', 'Endurance and abs', 'run-2-mile plank leg-tuck-twist flutter-kick'],
  m3: ['Sprint and carry', 'Speed and conditioning', 'sprint-intervals sprint-drag-carry burpee bear-crawl mountain-climber'],
  m4: ['Ruck day', 'Walking with weight', 'ruck-march step-up side-plank'],
  m5: ['Pull-ups and run', 'Back, abs, endurance', 'pull-up dead-hang plank run-3-mile'],
  m6: ['Combat fitness', 'Lifts, crawls, short runs', 'ammo-can-lift movement-to-contact sandbag-carry bear-crawl burpee'],
  m7: ['Push-up and core', 'Chest, triceps, abs', 'push-up hand-release-push-up diamond-push-up sit-up plank'],
  m8: ['Boot camp circuit', 'Whole body, no equipment', 'power-jump v-up mountain-climber leg-tuck-twist push-up bodyweight-squat'],
  m9: ['Run day', 'Endurance', 'run-1-mile sprint-intervals high-knees flutter-kick'],
  h1: ['Upper body', 'Chest, back, arms, no equipment', 'push-up backpack-row bench-dip pike-push-up superman'],
  h2: ['Lower body and core', 'Legs, glutes, abs', 'bodyweight-squat reverse-lunge glute-bridge wall-sit dead-bug'],
  h3: ['Cardio circuit', 'Heart, lungs, whole body', 'jumping-jack burpee mountain-climber skater-jump high-knees bicycle-crunch'],
  h4: ['Dumbbell push', 'Chest, shoulders, triceps', 'floor-press shoulder-press lateral-raise overhead-triceps-extension'],
  h5: ['Dumbbell pull', 'Back, rear shoulders, biceps', 'one-arm-row chest-supported-row rear-delt-fly db-curl hammer-curl'],
  h6: ['Dumbbell legs', 'Legs, glutes, calves', 'goblet-squat db-romanian-deadlift split-squat calf-raise russian-twist'],
  h7: ['Quiet full body', 'No jumping, easy on the joints', 'march-in-place incline-push-up bodyweight-squat band-row bird-dog dead-bug'],
  h8: ['Quiet strength', 'No jumping, slow and steady', 'glute-bridge knee-push-up reverse-lunge band-pull-apart side-plank'],
}
for (const k in DAYS) DAYS[k] = { name: DAYS[k][0], about: DAYS[k][1], ids: DAYS[k][2].split(' ') }

const p = (track, id, name, about, sets, reps, rest, weeks, w, more) => ({ track, id, name, about, sets, reps, rest, weeks, w: w.split(' '), ...more })
const GYM = { 2: ['upper', 'lower'], 3: ['push', 'pull', 'legs'], 4: ['push', 'pull', 'legs', 'upper'], 5: ['push', 'pull', 'legs', 'upper', 'lower'], 6: ['push', 'pull', 'legs', 'push2', 'pull2', 'legs2'] }
const SPLIT = (...d) => Object.fromEntries([2, 3, 4, 5, 6].map(n => [n, Array.from({ length: n }, (_, i) => d[i % d.length])]))
export const PLANS = [
  p('gym', 'muscle', 'Build muscle', 'Moderate weight, 8 to 12 reps', 3, [8, 12], 90, 6, '', { by: GYM }),
  p('gym', 'fat', 'Lose fat', 'Lighter weight, 12 to 15 reps, short rests', 3, [12, 15], 60, 6, '', { by: GYM, scale: .85 }),
  p('gym', 'strength', 'Get stronger', 'Heavier weight, 4 to 6 reps, long rests', 4, [4, 6], 150, 6, '', { by: GYM, scale: 1.15 }),
  p('gym', 'pushpull', 'Push/pull split', 'Push one day, pull the next, legs in both', 4, [6, 10], 105, 6, '', { by: SPLIT('pushq', 'pullh') }),
  p('gym', 'upperlower', 'Upper/lower split', 'Upper body one day, legs the next', 4, [6, 10], 105, 6, '', { by: SPLIT('upper', 'lower', 'upper2', 'lower2') }),
  p('gym', 'bodypart', 'One muscle group a day', 'Chest, back, legs, shoulders, arms', 3, [8, 12], 75, 6, '', { by: SPLIT('bchest', 'bback', 'legs', 'bshoulder', 'barms') }),
  p('gym', 'fullbody', 'Full body', 'Every muscle, every session', 3, [6, 10], 90, 6, '', { by: SPLIT('full', 'full2', 'full3') }),
  p('cali', 'cbase', 'Foundations', 'Build up to your first pull-ups and dips', 3, [8, 12], 75, 6, 'c1 c2 c3'),
  p('cali', 'cstrong', 'Bodyweight strength', 'Pull-ups, dips and single-leg squats', 4, [6, 10], 105, 6, 'c4 c5 c6'),
  p('cali', 'cskill', 'Skills', 'Handstand, muscle-up, L-sit and front lever', 4, [5, 8], 120, 6, 'c7 c8 c6'),
  p('mil', 'army', 'Army test prep', 'For the Army Fitness Test', 3, [8, 12], 90, 6, 'm1 m2 m3 m4'),
  p('mil', 'marine', 'Marine test prep', 'For the Marine physical and combat fitness tests', 3, [8, 12], 90, 6, 'm5 m6 m7 m2'),
  p('mil', 'boot', 'Boot camp', 'Push-ups, core and running, no equipment', 3, [10, 20], 45, 6, 'm8 m9 m7'),
  p('home', 'hnone', 'No equipment', 'A floor, a chair and a backpack', 3, [10, 15], 60, 6, 'h1 h2 h3'),
  p('home', 'hdb', 'Dumbbells at home', 'Dumbbells and a bench', 3, [10, 15], 75, 6, 'h4 h5 h6'),
  p('home', 'hquiet', 'Quiet and low impact', 'No jumping, good for apartments', 3, [10, 15], 45, 6, 'h7 h8 h2'),
]
/* Equipment | usual days a week | cover picture */
const INFO = {
  muscle: 'Full gym|4|chest', fat: 'Full gym|4|core', strength: 'Full gym|4|legs', pushpull: 'Full gym|4|arms', upperlower: 'Full gym|4|full', bodypart: 'Full gym|5|chest', fullbody: 'Full gym|3|full',
  cbase: 'Pull-up bar|3|back', cstrong: 'Pull-up bar|4|back', cskill: 'Pull-up bar|4|full',
  army: 'Full gym|4|glutes', marine: 'Pull-up bar|4|back', boot: 'No equipment|3|core',
  hnone: 'No equipment|3|full', hdb: 'Dumbbells|3|shoulders', hquiet: 'No equipment|3|core',
}
PLANS.forEach(o => { const [gear, d, cover] = INFO[o.id].split('|'); Object.assign(o, { gear, d: +d, cover }) })
/* Every plan runs six weeks. f scales the weight, sets adds or drops sets. */
export const PHASES = [
  { name: 'Foundation', about: 'Start easy and learn each move. This week sets the weights for the rest of the plan.', f: 1, sets: 0, c: '#4C7FB8' },
  { name: 'Build', about: 'Same sets, a little heavier.', f: 1.025, sets: 0, c: '#C99A1E' },
  { name: 'Build more', about: 'One more set on each lift, and heavier again.', f: 1.05, sets: 1, c: '#D9772B' },
  { name: 'Near peak', about: 'The extra set stays. The weight keeps climbing.', f: 1.075, sets: 1, c: '#CF4A2C' },
  { name: 'Peak', about: 'Your heaviest week. Rest well between sets.', f: 1.1, sets: 1, c: '#B3261E' },
  { name: 'Easy week', about: 'Lighter weight and fewer sets, so your body catches up.', f: .8, sets: -1, c: '#3E8E5A' },
]
export const LEVELS = { new: ['Beginner', 'One set fewer, lighter starting weights', -1, .7], mid: ['Intermediate', 'The plan as written', 0, 1], pro: ['Advanced', 'One extra set, heavier starting weights', 1, 1.15] }
/* A four-week plan skips the fourth and sixth weeks. */
export const phasesOf = plan => plan.phases || (plan.weeks === 4 ? [0, 1, 2, 4].map(i => PHASES[i]) : PHASES)
/* Warm-up and stretch: name, seconds, what to do. */
export const WARM = [['March in place', 45, 'Lift your knees and swing your arms.'], ['Arm circles', 30, 'Small circles first, then bigger. Switch direction halfway.'], ['Hip circles', 30, 'Hands on your hips. Make slow, wide circles both ways.'], ['Leg swings', 40, 'Hold a wall. Swing one leg front to back, then switch halfway.'], ['Easy squats', 40, 'No weight. Go a little lower each time.'], ['Arm swings', 30, 'Open your arms wide, then cross them in front of your chest.']]
export const STRETCH = [['Chest stretch', 30, 'Rest your forearm on a door frame and turn away. Switch halfway.'], ["Child's pose", 30, 'Kneel, sit back on your heels and reach forward.'], ['Shoulder stretch', 40, 'Pull one arm across your chest. Switch halfway.'], ['Hip flexor stretch', 60, 'Kneel on one knee and push your hips forward. Switch halfway.'], ['Hamstring stretch', 60, 'Put one heel in front of you and lean forward with a flat back. Switch halfway.'], ['Quad stretch', 60, 'Stand on one leg and pull your heel to your glute. Switch halfway.']]
export const planById = Object.fromEntries(PLANS.map(q => [q.id, q]))
export const plansFor = track => PLANS.filter(q => q.track === track)
export const dayOptions = plan => (plan.house ? [3, 4, 5] : plan.mine ? [3, 4, 5, 6] : plan.by ? Object.keys(plan.by).map(Number) : [2, 3, 4, 5])
const WHEN = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] }
/* [day of week with Monday = 0, workout] */
export const scheduleFor = (plan, n) => WHEN[n].map((d, i) => [d, plan.by ? plan.by[n][i] : plan.w[i % plan.w.length]])

/* Single workouts to start any time. Items: exercise, sets, reps or seconds or minutes, pounds. */
const q = (track, id, name, about, rest, items, note) => ({ track, id, name, about, rest, note, items: items.split(', ').map(t => { const [e_, sets, r, w] = t.split(' '); return { id: e_, sets: +sets, r: +r, w: w ? +w : 0 } }) })
export const SINGLES = [
  q('gym', 'g-full', 'Full body in 45 minutes', 'Six lifts, one session', 75, 'back-squat 3 10 135, bench-press 3 10 115, lat-pulldown 3 10 100, romanian-deadlift 3 10 115, shoulder-press 3 10 35, plank 3 45'),
  q('gym', 'g-arms', 'Arm day', 'Biceps, triceps and forearms', 60, 'barbell-curl 3 10 60, skull-crusher 3 10 50, incline-curl 3 12 20, triceps-pushdown 3 12 50, hammer-curl 3 12 25, overhead-triceps-extension 3 12 35'),
  q('gym', 'g-core', 'Core finisher', 'Ten minutes at the end of a workout', 30, 'hanging-leg-raise 3 10, cable-crunch 3 12 70, side-plank 3 30, plank 2 45'),
  q('cali', 'c-hundred', 'The basic five', 'Push, pull, squat, dip and hold', 60, 'push-up 3 15, pull-up 3 6, bodyweight-squat 3 20, dip 3 8, hollow-hold 3 30'),
  q('cali', 'c-core', 'Bodyweight core', 'Abs from every angle', 40, 'hollow-hold 3 30, leg-raise 3 12, side-plank 2 30, v-up 3 10, l-sit 3 10'),
  q('cali', 'c-hand', 'Handstand practice', 'Fifteen minutes of balance work', 90, 'pike-push-up 3 8, handstand-hold 5 20, archer-push-up 3 5'),
  q('mil', 'm-aft', 'Army Fitness Test practice', 'The five test events, in order', 120, 'hex-bar-deadlift 1 3 185, hand-release-push-up 1 20, sprint-drag-carry 1 3, plank 1 90, run-2-mile 1 20', 'Do as many push-ups as you can in two minutes, and hold the plank as long as you can.'),
  q('mil', 'm-pft', 'Marine PFT practice', 'Pull-ups, plank, 3-mile run', 120, 'pull-up 1 8, plank 1 90, run-3-mile 1 30', 'The Marine Corps Physical Fitness Test also allows push-ups in place of pull-ups.'),
  q('mil', 'm-cft', 'Marine CFT practice', '880-yard run, ammo can lifts, shuttle course', 180, 'movement-to-contact 1 4, ammo-can-lift 1 50 30, maneuver-under-fire 1 4', 'Lift the can as many times as you can in two minutes.'),
  q('mil', 'm-prt', 'Navy PRT practice', 'Push-ups, plank, 1.5-mile run', 120, 'push-up 1 30, plank 1 90, run-15-mile 1 14'),
  q('mil', 'm-af', 'Air Force test practice', 'Push-ups, sit-ups, 1.5-mile run', 120, 'push-up 1 30, sit-up 1 30, run-15-mile 1 14', 'Push-ups and sit-ups are one minute each. The Air Force allows other choices for each part.'),
  q('mil', 'm-prep', 'Army preparation drill', 'The ten-move warm-up, about 10 minutes', 10, 'bend-and-reach 1 5, reverse-lunge 1 5, high-jumper 1 5, rower-drill 1 5, squat-bender 1 5, windmill 1 5, forward-lunge-drill 1 5, prone-row 1 5, bent-leg-body-twist 1 5, push-up 1 5'),
  q('mil', 'm-murph', 'Murph', 'Run, 100 pull-ups, 200 push-ups, 300 squats, run', 30, 'run-1-mile 2 10, pull-up 10 10, push-up 10 20, bodyweight-squat 10 30', 'Run one mile first, split the rest up any way you like, then run the second mile. New to it? Do half.'),
  q('home', 'h-seven', 'Quick seven', 'No equipment, about 10 minutes', 10, 'jumping-jack 1 30, wall-sit 1 30, push-up 1 12, crunch 1 20, bodyweight-squat 1 20, bench-dip 1 12, plank 1 30'),
  q('home', 'h-sweat', '20-minute sweat', 'Cardio and legs, no equipment', 20, 'high-knees 3 30, jump-squat 3 12, mountain-climber 3 30, skater-jump 3 30, burpee 3 10'),
  q('home', 'h-abs', 'Living room abs', 'Four floor moves', 30, 'dead-bug 3 10, bicycle-crunch 3 20, russian-twist 3 20, side-plank 2 30'),
]
export const round5 = n => Math.round(n / 5) * 5
export const idsFor = (dayId, swaps = {}) => [...new Set(DAYS[dayId].ids.map(id => swaps[id] || id))]
/* What one set asks for: reps, seconds or minutes. */
export function goalOf(x, plan) {
  const g = x.goal || '', n = parseInt(g)
  if (/\ds$/.test(g)) return { unit: 'sec', lo: n, hi: n, sets: Math.min(3, plan.sets) }
  if (/\dm$/.test(g)) return { unit: 'min', lo: n, hi: n, sets: 1 }
  const [lo, hi] = g ? g.split('-').map(Number) : plan.reps
  return { unit: 'rep', lo, hi, sets: plan.sets }
}
export const goalText = g => {
  const s = g.sets === 1 ? '' : `${g.sets} sets of `
  if (g.unit === 'sec') return g.sets === 1 ? `${g.lo} seconds` : `${s}${g.lo} seconds`
  if (g.unit === 'min') return g.sets === 1 ? `About ${g.lo} minutes` : `${g.sets} times, about ${g.lo} minutes each`
  return g.lo === g.hi ? `${g.sets === 1 ? '1 set of ' : s}${g.lo}` : `${g.sets === 1 ? '1 set of ' : s}${g.lo} to ${g.hi}`
}
/* Epley estimate of a one-rep max. */
export const est1RM = (w, r) => (r <= 1 ? w : Math.round(w * (1 + r / 30)))

/* Minutes for a list of exercises, without warm-up and stretch. */
export const minutesFor = (ids, plan, goal = id => goalOf(byId[id], plan)) => Math.max(5, Math.round(ids.reduce((t, id) => {
  const g = goal(id)
  return t + (g.unit === 'min' ? g.sets * g.lo * 60 : g.unit === 'sec' ? g.sets * (g.lo + plan.rest / 2) : g.sets * (plan.rest + 40))
}, 0) / 60))
export const shortGoal = (g, w) => {
  const r = g.lo === g.hi ? `${g.lo}` : `${g.lo}-${g.hi}`
  if (g.unit !== 'rep') return goalText(g)
  return `${g.sets} ${g.sets === 1 ? 'set' : 'sets'} × ${r} reps${w ? ` × ${w}\u00a0lb` : ''}`
}

/** Exercises that have a lifelike clip rendered in Blender, saved as render/<id>.mp4 and render/<id>.jpg. */
export const RENDERS = ['barbell-curl', 'back-squat', 'lat-pulldown']
/** Exercises that have a real-person clip, saved as people/<id>.mp4 and people/<id>.jpg. */
export const WIDE = 'bench-press one-arm-row hip-thrust leg-press leg-curl push-up glute-bridge plank sit-up crunch mountain-climber db-bench-press skull-crusher leg-raise'.split(' ')      // lying down, so the clip is wider than it is tall
export const PEOPLE = [...'back-squat lat-pulldown barbell-curl incline-press shoulder-press lateral-raise triceps-pushdown pull-up cable-row barbell-row face-pull hammer-curl goblet-squat romanian-deadlift split-squat calf-raise deadlift front-squat leg-extension overhead-press db-curl dip chin-up bodyweight-squat reverse-lunge hanging-leg-raise cable-fly shrug kettlebell-swing bulgarian-split-squat rear-delt-fly overhead-triceps-extension incline-curl back-extension straight-arm-pulldown chest-supported-row db-romanian-deadlift cable-crunch bench-dip'.split(' '), ...WIDE]
