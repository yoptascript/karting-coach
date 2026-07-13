import type { Track, Mode, Sample, Corner } from '@/types/domain'
import { KART_PARAMS } from '@/lib/kartParams'
import { buildSpeedProfile } from '@/lib/speedProfile'
import { pointAtDistance } from '@/lib/geometry'
import { noise } from '@/lib/rng'

const KMH_TO_MS = 1 / 3.6
const G = 9.81

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x))

/** The corner whose [turnIn, trackOut] zone contains d, with a 0..1 steering window. */
function steerWindow(track: Track, d: number): { corner: Corner | null; w: number } {
  for (const c of track.corners) {
    if (d >= c.turnIn && d <= c.trackOut) {
      const w =
        d <= c.apex
          ? (d - c.turnIn) / Math.max(1, c.apex - c.turnIn)
          : (c.trackOut - d) / Math.max(1, c.trackOut - c.apex)
      return { corner: c, w: clamp(w, 0, 1) }
    }
  }
  return { corner: null, w: 0 }
}

function gearForSpeed(speed: number, mode: Mode): number {
  if (mode === 'single') return 0
  const p = KART_PARAMS[mode]
  let g = 1
  for (const th of p.gearUpSpeeds) if (speed >= th) g++
  return Math.min(g, p.gears)
}

function rpmFor(speed: number, gear: number, mode: Mode): number {
  const p = KART_PARAMS[mode]
  if (mode === 'shifter') {
    const lower = gear <= 1 ? 0 : p.gearUpSpeeds[gear - 2]
    const upper =
      gear - 1 < p.gearUpSpeeds.length ? p.gearUpSpeeds[gear - 1] : p.vMaxStraight
    const frac = clamp((speed - lower) / Math.max(1, upper - lower), 0, 1)
    return Math.round(p.idleRpm + frac * (p.shiftRpm - p.idleRpm))
  }
  // single-speed: monotone in speed with a power-valve inflection near mid-range
  const frac = clamp(speed / p.vMaxStraight, 0, 1)
  const span = p.redlineRpm - p.idleRpm
  const r =
    frac < 0.5
      ? p.idleRpm + (frac / 0.5) * 0.58 * span
      : p.idleRpm + 0.58 * span + ((frac - 0.5) / 0.5) * 0.42 * span
  return Math.round(r)
}

/** Pure, deterministic telemetry for one track + mode. */
export function generateTelemetry(track: Track, mode: Mode): Sample[] {
  const p = KART_PARAMS[mode]
  const L = track.lapLengthM
  const { d, v, step } = buildSpeedProfile(track, mode)
  const N = d.length

  // time integration + longitudinal g
  const t = new Array<number>(N)
  const longG = new Array<number>(N)
  t[0] = 0
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N
    const vi = v[i] * KMH_TO_MS
    const vn = v[next] * KMH_TO_MS
    const dt = step / Math.max(0.5, (vi + vn) / 2)
    if (i < N - 1) t[i + 1] = t[i] + dt
    longG[i] = (vn - vi) / dt / G
  }

  const throttle = new Array<number>(N)
  const brake = new Array<number>(N)
  const latG = new Array<number>(N)
  const xs = new Array<number>(N)
  const ys = new Array<number>(N)
  const heads = new Array<number>(N)

  for (let i = 0; i < N; i++) {
    const sw = steerWindow(track, d[i])
    const steerCap = 100 - 62 * sw.w // full throttle only when steering unwinds
    const a = longG[i]
    if (a > 0.03) {
      throttle[i] = clamp(35 + (a / p.accelGMax) * 65, 0, steerCap)
      brake[i] = 0
    } else if (a < -0.03) {
      throttle[i] = 0
      brake[i] = clamp(30 + (-a / p.brakeG) * 70, 0, 100)
    } else {
      throttle[i] = clamp(14, 0, steerCap) // maintenance throttle through the apex
      brake[i] = 0
    }
    if (sw.corner) {
      const vms = v[i] * KMH_TO_MS
      const g = ((vms * vms) / Math.max(4, sw.corner.radius[mode]) / G) * sw.w
      latG[i] = sw.corner.direction === 'left' ? clamp(g, 0, 3.2) : -clamp(g, 0, 3.2)
    } else {
      latG[i] = 0
    }
    const pt = pointAtDistance(track.line, L, d[i])
    xs[i] = pt.x
    ys[i] = pt.y
    heads[i] = pt.heading
  }

  // 3-window smoothing so traces look analog, not square
  const smooth = (arr: number[]) => {
    const o = arr.slice()
    for (let i = 0; i < N; i++) {
      o[i] = (arr[(i - 1 + N) % N] + 2 * arr[i] + arr[(i + 1) % N]) / 4
    }
    return o
  }
  const thS = smooth(throttle)
  const brS = smooth(brake)

  const samples = new Array<Sample>(N)
  for (let i = 0; i < N; i++) {
    let th = thS[i]
    let br = brS[i]
    if (br > 5 && th > 5) {
      if (br >= th) th = 0
      else br = 0
    }
    if (br <= 4) br = 0
    if (th > 8) th = clamp(th * (1 + 0.02 * noise(i, 1)), 0, 100)
    if (br > 8) br = clamp(br * (1 + 0.02 * noise(i, 2)), 0, 100)
    const speed = v[i]
    const gear = gearForSpeed(speed, mode)
    samples[i] = {
      d: d[i],
      t: t[i],
      speed,
      throttle: Math.round(th),
      brake: Math.round(br),
      gear,
      rpm: rpmFor(speed, gear, mode),
      latG: +latG[i].toFixed(2),
      longG: +longG[i].toFixed(2),
      x: +xs[i].toFixed(2),
      y: +ys[i].toFixed(2),
      heading: +heads[i].toFixed(4),
    }
  }
  return samples
}
