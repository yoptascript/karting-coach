import { describe, it, expect } from 'vitest'
import { tracks } from '@/data'
import { generateTelemetry } from '@/lib/telemetry'
import { deriveCoaching } from '@/lib/coaching'
import { KART_PARAMS } from '@/lib/kartParams'
import type { Mode } from '@/types/domain'

const modes: Mode[] = ['single', 'shifter']

/**
 * deriveCoaching feeds both the coaching panel AND every quiz target, so its
 * output must stay consistent with the generated telemetry it reads from.
 */
describe('deriveCoaching', () => {
  for (const track of tracks) {
    for (const mode of modes) {
      const samples = generateTelemetry(track, mode)
      const coaching = deriveCoaching(track, mode, samples)
      const p = KART_PARAMS[mode]

      describe(`${track.id} / ${mode}`, () => {
        it('emits one entry per corner, in order', () => {
          expect(coaching.length).toBe(track.corners.length)
          coaching.forEach((c, i) => expect(c.cornerId).toBe(track.corners[i].id))
        })

        it('produces in-range brake % and speeds with technique bullets', () => {
          for (const c of coaching) {
            expect(c.brakeTargetPct).toBeGreaterThanOrEqual(0)
            expect(c.brakeTargetPct).toBeLessThanOrEqual(100)
            for (const v of [c.entrySpeed, c.apexSpeed, c.exitSpeed]) {
              expect(v).toBeGreaterThanOrEqual(p.vFloor - 1)
              expect(v).toBeLessThanOrEqual(p.vMaxStraight + 1)
            }
            expect(c.lines.length).toBeGreaterThan(0)
          }
        })

        it('reports the apex as the slowest of entry/apex/exit', () => {
          for (const c of coaching) {
            // Small slack: entry is sampled at braking onset, exit at track-out.
            expect(c.apexSpeed).toBeLessThanOrEqual(c.entrySpeed + 2)
            expect(c.apexSpeed).toBeLessThanOrEqual(c.exitSpeed + 2)
          }
        })

        it('reports valid gears for the mode', () => {
          for (const c of coaching) {
            if (mode === 'single') {
              expect(c.gearAtApex).toBe(0)
              expect(c.downshiftTo).toBeUndefined()
            } else {
              expect(c.gearAtApex).toBeGreaterThanOrEqual(1)
              expect(c.gearAtApex).toBeLessThanOrEqual(6)
              expect(c.downshiftTo).toBeGreaterThanOrEqual(1)
              expect(c.downshiftTo).toBeLessThanOrEqual(6)
            }
          }
        })

        it('keeps the derived braking point on-track', () => {
          for (const c of coaching) {
            expect(c.brakingPoint).toBeGreaterThanOrEqual(0)
            expect(c.brakingPoint).toBeLessThanOrEqual(track.lapLengthM)
          }
        })
      })
    }
  }
})
