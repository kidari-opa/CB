import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'

const track = '/audio/together.mp3'

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

export default function AboutPlayer() {
  const audio = useRef(null)
  const [enhanced, setEnhanced] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [time, setTime] = useState(0)
  const [volume, setVolume] = useState(1)
  const [failed, setFailed] = useState(false)

  // HTML만 열린 경우에도 브라우저의 기본 재생 버튼을 사용할 수 있습니다.
  useEffect(() => {
    const player = audio.current
    const sync = () => {
      setPlaying(!player.paused && !player.ended)
      setTime(player.ended ? 0 : player.currentTime)
      setDuration(Number.isFinite(player.duration) ? player.duration : 0)
      setVolume(player.muted ? 0 : player.volume)
    }
    const events = ['play', 'pause', 'ended', 'timeupdate', 'durationchange', 'volumechange']
    for (const name of events) player.addEventListener(name, sync)
    sync()
    setFailed(Boolean(player.error))
    setEnhanced(true)
    return () => { for (const name of events) player.removeEventListener(name, sync) }
  }, [])

  async function toggle() {
    const player = audio.current
    if (!player.paused) return player.pause()
    setFailed(false)
    if (player.error) player.load()
    try {
      await player.play()
    } catch (error) {
      if (error.name !== 'AbortError') setFailed(true)
    }
  }

  function toggleMute() {
    const player = audio.current
    if (!player.volume) player.volume = 1
    player.muted = volume > 0
  }

  return <div className="about-player" role="group" aria-label="함께하는 우리 음악 재생">
    <audio ref={audio} src={track} preload="metadata" controls={!enhanced} aria-label="함께하는 우리"
      onError={() => setFailed(true)} />
    {enhanced && <>
      <button type="button" className="track-play" aria-label={playing ? '함께하는 우리 일시정지' : '함께하는 우리 재생'} onClick={toggle}>
        {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
      </button>
      <div className="track-progress">
        <div><strong>함께하는 우리</strong><span>{clock(time)} / {duration ? clock(duration) : '–:––'}</span></div>
        <input type="range" min="0" max={duration || 1} step="0.1" value={time} disabled={!duration}
          aria-label="재생 위치" aria-valuetext={clock(time)}
          onChange={event => {
            const next = Number(event.target.value)
            audio.current.currentTime = next
            setTime(next)
          }} />
      </div>
      <div className="track-volume">
        <button type="button" className="icon-button" aria-label={volume ? '음소거' : '음소거 해제'} onClick={toggleMute}>
          {volume ? <Volume2 size={21} /> : <VolumeX size={21} />}
        </button>
        <input type="range" min="0" max="1" step="0.01" value={volume} aria-label="음량"
          aria-valuetext={Math.round(volume * 100) + '%'}
          onChange={event => { audio.current.muted = false; audio.current.volume = Number(event.target.value) }} />
      </div>
    </>}
    {failed && <p role="alert">음악을 재생할 수 없습니다. <a href={track}>MP3 직접 열기</a></p>}
  </div>
}
