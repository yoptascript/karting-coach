import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Sample } from '@/types/domain'

export interface PlaybackFrame {
  t: number // current lap time (s)
  d: number // current distance (m)
  progress: number // 0..1 along the lap
  sample: Sample // interpolated
  index: number // lower-bound sample index
}

export interface LapPlayback {
  /** Subscribe to per-frame updates (fires immediately with the last frame). */
  subscribe: (cb: (f: PlaybackFrame) => void) => () => void
  getFrame: () => PlaybackFrame
  play: () => void
  pause: () => void
  toggle: () => void
  seekToProgress: (p: number) => void
  seekToDistance: (d: number) => void
  setSpeed: (m: number) => void
  isPlaying: boolean
  speed: number
  lapTime: number
}

/**
 * rAF playback engine built as an external store: the loop computes an
 * interpolated frame and pushes it to imperative subscribers WITHOUT calling
 * setState, so the kart marker + chart cursor move at 60fps while the heavy
 * SVG/chart tree stays static. Only play/pause/speed touch React state.
 */
export function useLapPlayback(samples: Sample[]): LapPlayback {
  const [isPlaying, setPlaying] = useState(false)
  const [speed, setSpeedState] = useState(1)

  // Per-sample times + total lap time, derived from the samples during render.
  // Memoized (not stored in a ref) so it is safe to read during render and only
  // recomputes when the telemetry itself changes (track / mode switch).
  const { times, lapTime } = useMemo(() => {
    const N = samples.length
    const times = samples.map((s) => s.t)
    const lap =
      N > 1 ? samples[N - 1].t + (samples[N - 1].t - samples[N - 2].t) : 1
    return { times, lapTime: lap }
  }, [samples])

  const elapsedRef = useRef(0)
  const speedRef = useRef(1)
  const rafRef = useRef<number | null>(null)
  const lastTsRef = useRef<number | null>(null)
  const subs = useRef(new Set<(f: PlaybackFrame) => void>())
  const lastFrame = useRef<PlaybackFrame | null>(null)

  const interp = useCallback(
    (tt: number): PlaybackFrame => {
      const s = samples
      const N = s.length
      if (N === 0) {
        const empty = {
          d: 0,
          t: 0,
          speed: 0,
          throttle: 0,
          brake: 0,
          gear: 0,
          rpm: 0,
          latG: 0,
          longG: 0,
          x: 0,
          y: 0,
          heading: 0,
        }
        return { t: 0, d: 0, progress: 0, sample: empty, index: 0 }
      }
      const clamped = ((tt % lapTime) + lapTime) % lapTime
      let lo = 0
      let hi = N - 1
      let i = 0
      while (lo <= hi) {
        const mid = (lo + hi) >> 1
        if (times[mid] <= clamped) {
          i = mid
          lo = mid + 1
        } else {
          hi = mid - 1
        }
      }
      const a = s[i]
      const wrap = i === N - 1
      const b = wrap ? s[0] : s[i + 1]
      const tA = times[i]
      const tB = wrap ? lapTime : times[i + 1]
      const frac = tB > tA ? (clamped - tA) / (tB - tA) : 0
      const lerp = (p: number, q: number) => p + (q - p) * frac
      let dh = b.heading - a.heading
      while (dh > Math.PI) dh -= 2 * Math.PI
      while (dh < -Math.PI) dh += 2 * Math.PI
      const sample: Sample = {
        d: wrap ? a.d : lerp(a.d, b.d),
        t: clamped,
        speed: lerp(a.speed, b.speed),
        throttle: lerp(a.throttle, b.throttle),
        brake: lerp(a.brake, b.brake),
        gear: a.gear, // step-held, never interpolated
        rpm: lerp(a.rpm, b.rpm),
        latG: lerp(a.latG, b.latG),
        longG: lerp(a.longG, b.longG),
        x: lerp(a.x, b.x),
        y: lerp(a.y, b.y),
        heading: a.heading + dh * frac,
      }
      return { t: clamped, d: sample.d, progress: clamped / lapTime, sample, index: i }
    },
    [samples, times, lapTime],
  )

  const emit = useCallback(() => {
    const f = interp(elapsedRef.current)
    lastFrame.current = f
    subs.current.forEach((cb) => cb(f))
  }, [interp])

  // The rAF loop reschedules itself through a ref so the callback can reference
  // "the latest tick" without referencing its own binding during initialization.
  const tickRef = useRef<(ts: number) => void>(() => {})
  const tick = useCallback(
    (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts
      const dt = (ts - lastTsRef.current) / 1000
      lastTsRef.current = ts
      elapsedRef.current = (elapsedRef.current + dt * speedRef.current) % lapTime
      emit()
      rafRef.current = requestAnimationFrame(tickRef.current)
    },
    [emit, lapTime],
  )
  useEffect(() => {
    tickRef.current = tick
  }, [tick])

  const start = useCallback(() => {
    if (rafRef.current != null) return
    lastTsRef.current = null
    rafRef.current = requestAnimationFrame(tickRef.current)
  }, [])

  const stop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const play = useCallback(() => {
    setPlaying(true)
    start()
  }, [start])

  const pause = useCallback(() => {
    setPlaying(false)
    stop()
  }, [stop])

  const toggle = useCallback(() => {
    if (rafRef.current != null) pause()
    else play()
  }, [play, pause])

  const setSpeed = useCallback((m: number) => {
    speedRef.current = m
    setSpeedState(m)
  }, [])

  const seekToProgress = useCallback(
    (p: number) => {
      elapsedRef.current = Math.max(0, Math.min(1, p)) * lapTime
      emit()
    },
    [emit, lapTime],
  )

  const seekToDistance = useCallback(
    (d: number) => {
      let best = 0
      let bd = Infinity
      for (let i = 0; i < samples.length; i++) {
        const diff = Math.abs(samples[i].d - d)
        if (diff < bd) {
          bd = diff
          best = i
        }
      }
      elapsedRef.current = samples[best]?.t ?? 0
      emit()
    },
    [emit, samples],
  )

  const subscribe = useCallback((cb: (f: PlaybackFrame) => void) => {
    subs.current.add(cb)
    if (lastFrame.current) cb(lastFrame.current)
    return () => {
      subs.current.delete(cb)
    }
  }, [])

  const getFrame = useCallback(() => lastFrame.current ?? interp(0), [interp])

  // When telemetry changes (track/mode switch): reset to lap start + notify.
  useEffect(() => {
    elapsedRef.current = 0
    emit()
  }, [samples, emit])

  // Clean up the rAF on unmount.
  useEffect(() => () => stop(), [stop])

  // Stable identity except when reactive fields change, so passing `playback`
  // to memoized children doesn't churn on unrelated parent re-renders.
  return useMemo(
    () => ({
      subscribe,
      getFrame,
      play,
      pause,
      toggle,
      seekToProgress,
      seekToDistance,
      setSpeed,
      isPlaying,
      speed,
      lapTime,
    }),
    [
      subscribe,
      getFrame,
      play,
      pause,
      toggle,
      seekToProgress,
      seekToDistance,
      setSpeed,
      isPlaying,
      speed,
      lapTime,
    ],
  )
}
