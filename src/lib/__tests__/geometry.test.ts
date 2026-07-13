import { describe, it, expect } from 'vitest'
import {
  withCumulativeDistance,
  pointAtDistance,
  nearestDistanceOnLine,
  loopDelta,
} from '@/lib/geometry'

describe('geometry', () => {
  const square = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 100 },
    { x: 0, y: 100 },
  ]
  const L = 400
  const line = withCumulativeDistance(square, L)

  it('bakes monotonic cumulative distance within the lap', () => {
    expect(line[0].d).toBe(0)
    for (let i = 1; i < line.length; i++) {
      expect(line[i].d).toBeGreaterThan(line[i - 1].d)
    }
    expect(line[line.length - 1].d).toBeLessThan(L)
  })

  it('interpolates position + wraps modulo lap', () => {
    const p0 = pointAtDistance(line, L, 0)
    expect(p0.x).toBeCloseTo(0)
    expect(p0.y).toBeCloseTo(0)

    const pSide = pointAtDistance(line, L, 100)
    expect(pSide.x).toBeCloseTo(100)
    expect(pSide.y).toBeCloseTo(0)

    const pWrap = pointAtDistance(line, L, L + 50)
    const pSame = pointAtDistance(line, L, 50)
    expect(pWrap.x).toBeCloseTo(pSame.x)
    expect(pWrap.y).toBeCloseTo(pSame.y)
  })

  it('snaps an arbitrary point to the nearest distance on the line', () => {
    const r = nearestDistanceOnLine(line, L, 50, 2)
    expect(r.dist).toBeLessThan(5)
    expect(r.d).toBeCloseTo(50, 0)
  })

  it('computes wrap-safe signed deltas', () => {
    expect(loopDelta(10, 0, 400)).toBe(10)
    expect(loopDelta(0, 390, 400)).toBe(10)
    expect(loopDelta(390, 0, 400)).toBe(-10)
  })

  it('interpolates across the wrap segment (last point back to start)', () => {
    // The final baked point sits at d=300; the wrap segment runs 300->400
    // from (0,100) back to (0,0). Halfway (d=350) is (0,50).
    const pWrap = pointAtDistance(line, L, 350)
    expect(pWrap.x).toBeCloseTo(0)
    expect(pWrap.y).toBeCloseTo(50)
  })

  it('keeps loopDelta within (-L/2, L/2] at the antipode', () => {
    expect(loopDelta(200, 0, 400)).toBe(200) // exactly L/2 stays positive
    expect(loopDelta(201, 0, 400)).toBe(-199) // just past flips negative
  })

  it('snaps off-track points to a distance inside the lap', () => {
    const r = nearestDistanceOnLine(line, L, 260, 130)
    expect(r.d).toBeGreaterThanOrEqual(0)
    expect(r.d).toBeLessThanOrEqual(L)
  })
})
