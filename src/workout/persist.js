/* ── SAVING THE WORKOUT SECTION ───────────────────────────────────────
 *
 * Pure helpers, so the rules can be tested without React or Firebase.
 *
 * THREE PARTS, because they change at different speeds and sizes:
 *
 *   main     plans, weeks, swaps, settings, favorites, notes. Small.
 *   history  every logged set, finished workout, body weight and
 *            measurement. Grows for good.
 *   device   what belongs to this phone only: the section you are in, a
 *            workout in progress, and the before/after photos.
 *
 * NEWEST WINS, PER PART. The meal side resolves the cloud first and the
 * device second, which would throw away a workout logged with no signal
 * the next time the app opened. So each part carries the time it last
 * changed, and the cloud copy replaces the device copy only when it is
 * strictly newer.
 */

export const HISTORY_KEYS = ['logs', 'past', 'weights', 'size']
export const DEVICE_KEYS = ['section', 'session']
/* Never saved anywhere: a player that is open, or a summary on screen. */
export const TRANSIENT_KEYS = ['follow', 'house', 'summary']
/* Saved on the device under its own key, so a full disk cannot stop the
   workout log from saving. */
export const PHOTO_KEYS = ['photos']

const NOT_MAIN = new Set([...HISTORY_KEYS, ...DEVICE_KEYS, ...TRANSIENT_KEYS, ...PHOTO_KEYS])

const pick = (o, keys) => Object.fromEntries(keys.filter(k => k in o).map(k => [k, o[k]]))

export const mainOf = s => Object.fromEntries(Object.entries(s).filter(([k]) => !NOT_MAIN.has(k)))
export const historyOf = s => pick(s, HISTORY_KEYS)
export const deviceOf = s => pick(s, DEVICE_KEYS)

/** Which parts differ between two states? Compared by reference: the
 *  store never changes a value in place. */
export function changedParts(a, b) {
  const differs = keys => keys.some(k => a[k] !== b[k])
  const mainKeys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => !NOT_MAIN.has(k))
  return { main: differs(mainKeys), history: differs(HISTORY_KEYS), device: differs(DEVICE_KEYS), photos: differs(PHOTO_KEYS) }
}

const isObj = v => v && typeof v === 'object' && !Array.isArray(v)

/** Saved data laid over a fresh state, so a key added in a later version
 *  of the app is never missing. One level deep for settings and for each
 *  kind of training. */
export function hydrate(fresh, saved) {
  if (!isObj(saved)) return fresh
  const out = { ...fresh, ...saved }
  out.set = { ...fresh.set, ...(isObj(saved.set) ? saved.set : {}) }
  out.t = { ...fresh.t }
  for (const k in fresh.t) out.t[k] = { ...fresh.t[k], ...(isObj(saved.t?.[k]) ? saved.t[k] : {}) }
  out.cali = { ...fresh.cali, ...(isObj(saved.cali) ? saved.cali : {}) }
  out.home = { ...fresh.home, ...(isObj(saved.home) ? saved.home : {}) }
  for (const k of ['logs', 'notes', 'goals', 'size', 'photos']) if (!isObj(out[k])) out[k] = fresh[k]
  for (const k of ['past', 'weights', 'fav']) if (!Array.isArray(out[k])) out[k] = fresh[k]
  for (const k of TRANSIENT_KEYS) out[k] = null
  return out
}

/** What goes on the device. */
export const toLocal = (s, stamps) => ({ v: 1, stamps, main: mainOf(s), history: historyOf(s), device: deviceOf(s) })

export function fromLocal(fresh, doc, photos) {
  if (!isObj(doc)) return { state: hydrate(fresh, isObj(photos) ? { photos } : null), stamps: { main: 0, history: 0 } }
  const state = hydrate(fresh, { ...doc.main, ...doc.history, ...doc.device, ...(isObj(photos) ? { photos } : {}) })
  return { state, stamps: { main: Number(doc.stamps?.main) || 0, history: Number(doc.stamps?.history) || 0 } }
}

/** One part, as a cloud document. A string, because the data holds lists
 *  inside lists, which Firestore refuses. */
export const toCloud = (part, at) => ({ v: 1, at, json: JSON.stringify(part) })

export function fromCloud(doc) {
  if (!isObj(doc) || typeof doc.json !== 'string') return null
  try {
    const data = JSON.parse(doc.json)
    return isObj(data) ? { at: Number(doc.at) || 0, data } : null
  } catch { return null }
}

/** For one part: take the cloud copy, send the device copy, or leave it. */
export function resolvePart(localAt, cloud) {
  if (cloud && cloud.at > localAt) return 'pull'
  if (localAt > (cloud?.at || 0)) return 'push'
  return 'same'
}
