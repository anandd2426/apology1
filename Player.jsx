import { useRef, useState } from 'react'
import music from './audio.mp3'
const src = music
const clock = s => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, '0')}`

export default function Player() {
  const a = useRef()
  const [s, set] = useState({ playing: false, t: 0, d: 0, muted: false, vol: 0.7 })
  const up = p => set(o => ({ ...o, ...p }))
  return (
    <div className="player">
      <audio ref={a} src={src} preload="metadata" loop onPlay={() => up({ playing: true })} onPause={() => up({ playing: false })}
        onTimeUpdate={() => up({ t: a.current.currentTime })} onLoadedMetadata={() => { a.current.volume = s.vol; up({ d: a.current.duration }) }} />
      <button className="play" disabled={!src} aria-label={s.playing ? 'Pause' : 'Play'} onClick={() => (s.playing ? a.current.pause() : a.current.play())}>{s.playing ? '❚❚' : '▶'}</button>
      {src ? <>
        <span>{clock(s.t)}</span>
        <input className="seek" type="range" aria-label="Song position" max={s.d || 0} step="0.1" value={s.t} onChange={e => { a.current.currentTime = +e.target.value; up({ t: +e.target.value }) }} />
        <span>{clock(s.d)}</span>
        <button onClick={() => { a.current.muted = !s.muted; up({ muted: !s.muted }) }}>{s.muted ? 'Unmute' : 'Mute'}</button>
        <input className="vol" type="range" aria-label="Volume" max="1" step="0.05" value={s.vol} onChange={e => { a.current.volume = +e.target.value; up({ vol: +e.target.value }) }} />
      </> : <span>Music will be added soon</span>}
    </div>
  )
}
