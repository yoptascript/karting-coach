import { describe, it, expect } from 'vitest'
import { tracks } from '@/data'
import { buildSpeedProfile } from '@/lib/speedProfile'
import { KART_PARAMS } from '@/lib/kartParams'
import type { Mode } from '@/types/domain'

const modes: Mode[] = ['single', 'shifter']

/**
 * The two-pass speed limiter is the physics core: apex speeds are seeded then
 * made braking- and accel-feasible around the closed loop. These invariants
 * keep the derived telemetry honest.
 */
describe('buildSpeedProfile', () => {
  for (const track of tracks) {
    for (const mode of modes) {
      const p = KART_PARAMS[mode]
      const profile = buildSpeedProfile(track, mode)

      describe(`${track.id} / ${mode}`, () => {
        it('produces a bounded, aligned sample grid', () => {
          expect(profile.d.length).toBe(profile.v.length)
          expect(profile.v.length).toBeGreaterThanOrEqual(300)
          expect(profile.v.length).toBeLessThanOrEqual(1500)
        })

        it('keeps every speed between the floor and straight-line max', () => {
          for (const v of profile.v) {
            expect(v).toBeGreaterThanOrEqual(p.vFloor - 0.6)
            expect(v).toBeLessThanOrEqual(p.vMaxStraight + 0.6)
          }
        })

        it('slows to roughly each corner apex speed', () => {
          for (const c of track.corners) {
            const i = profile.apexIndex[c.id]
            expect(i).toBeGreaterThanOrEqual(0)
            // The limiter never exceeds the seeded apex target by much.
            expect(profile.v[i]).toBeLessThanOrEqual(c.apexSpeed[mode] * 1.08 + 0.6)
          }
        })

        it('reaches a genuine top speed somewhere on the lap', () => {
          const max = Math.max(...profile.v)
          expect(max).toBeGreaterThanOrEqual(p.vMaxStraight * 0.7)
        })
      })
    }
  }
})
