import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { WIDE } from './exercises'
import { MONO, SUB } from './ui'

const SPEEDS = [[1, '1×'], [.5, '½×'], [.25, '¼×']]
const INK = { background: '#17171A', color: '#F6F4EF', border: 'none', cursor: 'pointer', height: 44, padding: 0 }

/** A looping clip of a person doing the exercise: play, pause, slow down, scrub. */
export default function Clip({ id, name }) {
  const video = useRef(null), bar = useRef(null)
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [play, setPlay] = useState(!calm)
  const [speed, setSpeed] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const v = video.current; if (!v) return
    v.playbackRate = SPEEDS[speed][0]
    if (play) v.play().catch(e => { if (e.name === 'NotAllowedError') setPlay(false) }); else v.pause()
  }, [play, speed])
  useEffect(() => {
    let raf = 0; const tick = () => { raf = requestAnimationFrame(tick); const v = video.current; if (v?.duration && bar.current && !v.paused) bar.current.value = v.currentTime / v.duration }
    tick(); return () => cancelAnimationFrame(raf)
  }, [])
  const scrub = ev => { const v = video.current; setPlay(false); if (v?.duration) { v.pause(); v.currentTime = Number(ev.target.value) * v.duration * .999 } }

  return <div data-clip={id}>
    <div style={{ width: '100%', aspectRatio: WIDE.includes(id) ? '5/4' : '4/5', maxHeight: 620, borderRadius: 22, overflow: 'hidden', background: '#2b2524' }}>
      {failed ? <img src={`/people/${id}.jpg`} alt={name} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
        : <video ref={video} src={`/people/${id}.mp4`} poster={`/people/${id}.jpg`} muted loop playsInline preload="auto" aria-label={`${name}, shown by a person`} onError={() => setFailed(true)} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />}
    </div>
    {failed ? <p style={{ fontSize: 14, margin: '8px 0 0' }}>The clip did not load. Close this page and open it again to retry.</p>
      : <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
        <button data-clip-play aria-label={play ? 'Pause' : 'Play'} onClick={() => setPlay(!play)} style={{ ...INK, width: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', flexShrink: 0 }}>{play ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
        <input ref={bar} data-clip-scrub type="range" min="0" max="1" step=".002" defaultValue="0" aria-label="Move through the rep" onChange={scrub} style={{ flex: 1, minWidth: 0, height: 44, accentColor: '#B3261E' }} />
        <button data-clip-speed aria-label={`Speed ${SPEEDS[speed][1]}`} onClick={() => setSpeed((speed + 1) % 3)} style={{ ...INK, ...MONO, fontSize: 13, fontWeight: 600, minWidth: 58, borderRadius: 999, background: speed ? '#B3261E' : '#17171A' }}>{SPEEDS[speed][1]}</button>
      </div>}
    <span style={{ ...SUB, fontSize: 13, margin: '8px 0 0' }}>AI-made person, not filmed.</span>
  </div>
}
