import type { Track, Mode } from '@/types/domain'
import { KART_PARAMS } from '@/lib/kartParams'

const KMH_TO_MS = 1 / 3.6
const MS_TO_KMH = 3.6
const G = 9.81

export interface SpeedProfile {
  step: number // meters between samples
  d: number[] // distance per sample
  v: number[] // km/h per sample
  apexIndex: Record<string, number> // cornerId -> sample index of apex
}

/**
 * Two-pass speed limiter (the standard lap-time-sim approach):
 * seed apex speeds, then alternately enforce braking-feasibility (backward)
 * and accel-feasibility (forward) around the closed loop. The braking onset
 * for each corner emerges naturally as the latest feasible point (= ideal).
 */
export function buildSpeedProfile(track: Track, mode: Mode): SpeedProfile {
  const p = KART_PARAMS[mode]
  const L = track.lapLengthM
  const N = Math.max(300, Math.min(1500, Math.round(L / 1.5)))
  const step = L / N
  const d = new Array<number>(N)
  const v = new Array<number>(N)
  for (let i = 0; i < N; i++) {
    d[i] = i * step
    v[i] = p.vMaxStraight
  }

  const idxOf = (dist: number) => {
    let i = Math.round(dist / step) % N
    if (i < 0) i += N
    return i
  }

  const apexIndex: Record<string, number> = {}
  for (const c of track.corners) apexIndex[c.id] = idxOf(c.apex)

  // Clamp apex anchors + linked-corner segments to their target speeds.
  const reSeed = (arr: number[]) => {
    for (const c of track.corners) {
      const ai = apexIndex[c.id]
      if (c.apexSpeed[mode] < arr[ai]) arr[ai] = c.apexSpeed[mode]
    }
    for (let ci = 0; ci < track.corners.length; ci++) {
      const c = track.corners[ci]
      if (!c.linkedToNext) continue
      const next = track.corners[(ci + 1) % track.corners.length]
      const lo = Math.min(c.apexSpeed[mode], next.apexSpeed[mode])
      let i = apexIndex[c.id]
      const end = apexIndex[next.id]
      let guard = 0
      while (i !== end && guard++ < N) {
        if (lo < arr[i]) arr[i] = lo
        i = (i + 1) % N
      }
      if (lo < arr[end]) arr[end] = lo
    }
  }

  reSeed(v)
  const aBrake = p.brakeG * G
  for (let pass = 0; pass < 4; pass++) {
    // backward: braking-feasible
    for (let i = N - 1; i >= 0; i--) {
      const next = (i + 1) % N
      const vNext = v[next] * KMH_TO_MS
      const allowed = Math.sqrt(vNext * vNext + 2 * aBrake * step) * MS_TO_KMH
      if (allowed < v[i]) v[i] = allowed
    }
    reSeed(v)
    // forward: accel-feasible (speed-dependent accel -> progressive exits)
    for (let i = 0; i < N; i++) {
      const prev = (i - 1 + N) % N
      const vPrev = v[prev] * KMH_TO_MS
      const aAccel = p.accelGMax * G * Math.max(0.12, 1 - v[prev] / p.vMaxStraight)
      const allowed = Math.sqrt(vPrev * vPrev + 2 * aAccel * step) * MS_TO_KMH
      if (allowed < v[i]) v[i] = allowed
    }
    reSeed(v)
  }

  for (let i = 0; i < N; i++) {
    v[i] = Math.max(p.vFloor, Math.min(p.vMaxStraight, v[i]))
  }
  // light smoothing, preserving apex minima + floor
  const sm = v.slice()
  for (let i = 0; i < N; i++) {
    const a = v[(i - 1 + N) % N]
    const b = v[i]
    const c = v[(i + 1) % N]
    sm[i] = (a + 2 * b + c) / 4
  }
  reSeed(sm)
  for (let i = 0; i < N; i++) {
    sm[i] = +Math.max(p.vFloor, Math.min(p.vMaxStraight, sm[i])).toFixed(2)
  }

  return { step, d, v: sm, apexIndex }
}
