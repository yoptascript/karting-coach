import type { LinePoint } from '@/types/domain'

export interface PointOnLine {
  x: number
  y: number
  heading: number // radians
  d: number
}

/** Perimeter of a closed polyline in viewBox units (includes the wrap segment). */
export function rawPerimeter(points: { x: number; y: number }[]): number {
  let total = 0
  for (let i = 0; i < points.length; i++) {
    const a = points[i]
    const b = points[(i + 1) % points.length]
    total += Math.hypot(b.x - a.x, b.y - a.y)
  }
  return total
}

/**
 * Bake cumulative distance (meters) into a raw {x,y} polyline so the closed
 * loop measures exactly `lapLengthM`. The wrap segment (last -> first) makes up
 * the remainder [line[last].d, lapLengthM).
 */
export function withCumulativeDistance(
  points: { x: number; y: number }[],
  lapLengthM: number,
): LinePoint[] {
  const perim = rawPerimeter(points)
  const scale = perim > 0 ? lapLengthM / perim : 1
  const out: LinePoint[] = []
  let acc = 0
  for (let i = 0; i < points.length; i++) {
    out.push({ x: points[i].x, y: points[i].y, d: acc * scale })
    const b = points[(i + 1) % points.length]
    acc += Math.hypot(b.x - points[i].x, b.y - points[i].y)
  }
  return out
}

/** Interpolate position + travel heading at distance d (wraps modulo lap). */
export function pointAtDistance(
  line: LinePoint[],
  lapLengthM: number,
  d: number,
): PointOnLine {
  const L = lapLengthM
  const dd = ((d % L) + L) % L
  const n = line.length
  for (let i = 0; i < n; i++) {
    const a = line[i]
    const b = line[(i + 1) % n]
    const startD = a.d
    const endD = i === n - 1 ? L : b.d
    if (dd >= startD && dd <= endD) {
      const span = endD - startD || 1
      const t = (dd - startD) / span
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        heading: Math.atan2(b.y - a.y, b.x - a.x),
        d: dd,
      }
    }
  }
  const last = line[n - 1]
  return { x: last.x, y: last.y, heading: 0, d: dd }
}

/**
 * Map an arbitrary (px,py) to the nearest point on the racing line.
 * Returns its lap distance `d`, the perpendicular `dist` (viewBox units, for
 * UI feedback) and the snapped point. Powers click-on-track quizzes.
 */
export function nearestDistanceOnLine(
  line: LinePoint[],
  lapLengthM: number,
  px: number,
  py: number,
): { d: number; dist: number; x: number; y: number } {
  const L = lapLengthM
  const n = line.length
  let best = { d: 0, dist: Infinity, x: line[0].x, y: line[0].y }
  for (let i = 0; i < n; i++) {
    const a = line[i]
    const b = line[(i + 1) % n]
    const startD = a.d
    const endD = i === n - 1 ? L : b.d
    const abx = b.x - a.x
    const aby = b.y - a.y
    const len2 = abx * abx + aby * aby || 1
    let t = ((px - a.x) * abx + (py - a.y) * aby) / len2
    t = Math.max(0, Math.min(1, t))
    const x = a.x + abx * t
    const y = a.y + aby * t
    const dd = Math.hypot(px - x, py - y)
    if (dd < best.dist) {
      best = { d: startD + (endD - startD) * t, dist: dd, x, y }
    }
  }
  return best
}

/** Smallest signed wrap-safe distance a - b, in (-L/2, L/2]. */
export function loopDelta(a: number, b: number, lapLengthM: number): number {
  const L = lapLengthM
  let raw = (((a - b) % L) + L) % L
  if (raw > L / 2) raw -= L
  return raw
}
