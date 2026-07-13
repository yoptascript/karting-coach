import { describe, it, expect } from 'vitest'
import { tracks } from '@/data'
import type { Mode } from '@/types/domain'

const modes: Mode[] = ['single', 'shifter']

/**
 * The hand-authored track catalog is the ONLY authored data in the app; every
 * derived value (telemetry, coaching, quizzes) depends on it holding these
 * invariants. Guards against authoring mistakes like a braking lead that puts
 * the braking point after turn-in (the documented ordering contract).
 */
describe('track catalog invariants', () => {
  it('has a non-empty catalog with unique ids', () => {
    expect(tracks.length).toBeGreaterThan(0)
    const ids = tracks.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const track of tracks) {
    describe(track.id, () => {
      it('has at least one corner', () => {
        expect(track.corners.length).toBeGreaterThan(0)
      })

      it('orders every corner brakingPoint < turnIn < apex < trackOut', () => {
        for (const c of track.corners) {
          expect(c.brakingPoint).toBeLessThan(c.turnIn)
          expect(c.turnIn).toBeLessThan(c.apex)
          expect(c.apex).toBeLessThan(c.trackOut)
        }
      })

      it('keeps every corner marker inside the lap', () => {
        for (const c of track.corners) {
          for (const d of [c.brakingPoint, c.turnIn, c.apex, c.trackOut]) {
            expect(d).toBeGreaterThanOrEqual(0)
            expect(d).toBeLessThanOrEqual(track.lapLengthM)
          }
        }
      })

      it('orders corners by ascending apex distance', () => {
        for (let i = 1; i < track.corners.length; i++) {
          expect(track.corners[i].apex).toBeGreaterThan(track.corners[i - 1].apex)
        }
      })

      it('bakes a strictly increasing racing line within the lap', () => {
        const { line } = track
        expect(line.length).toBeGreaterThan(1)
        expect(line[0].d).toBe(0)
        for (let i = 1; i < line.length; i++) {
          expect(line[i].d).toBeGreaterThan(line[i - 1].d)
        }
        expect(line[line.length - 1].d).toBeLessThan(track.lapLengthM)
      })

      for (const mode of modes) {
        it(`has plausible per-mode corner targets (${mode})`, () => {
          for (const c of track.corners) {
            expect(c.apexSpeed[mode]).toBeGreaterThan(0)
            expect(c.radius[mode]).toBeGreaterThan(0)
            if (mode === 'single') {
              expect(c.gearAtApex.single).toBe(0)
            } else {
              expect(c.gearAtApex.shifter).toBeGreaterThanOrEqual(1)
              expect(c.gearAtApex.shifter).toBeLessThanOrEqual(6)
            }
          }
        })
      }
    })
  }
})
