import { describe, it, expect } from 'vitest'
import { tracks } from '@/data'
import { generateTelemetry } from '@/lib/telemetry'
import { KART_PARAMS } from '@/lib/kartParams'
import type { Mode } from '@/types/domain'

const modes: Mode[] = ['single', 'shifter']

describe('telemetry invariants', () => {
  for (const track of tracks) {
    for (const mode of modes) {
      describe(`${track.id} / ${mode}`, () => {
        const s = generateTelemetry(track, mode)
        const p = KART_PARAMS[mode]

        it('is deterministic', () => {
          expect(JSON.stringify(generateTelemetry(track, mode))).toBe(JSON.stringify(s))
        })

        it('has a bounded sample count', () => {
          expect(s.length).toBeGreaterThanOrEqual(300)
          expect(s.length).toBeLessThanOrEqual(1500)
        })

        it('has monotonic time starting at 0', () => {
          expect(s[0].t).toBe(0)
          for (let i = 1; i < s.length; i++) {
            expect(s[i].t).toBeGreaterThan(s[i - 1].t)
          }
        })

        it('keeps speed in bounds and reaches a strong top speed', () => {
          let max = 0
          for (const x of s) {
            expect(x.speed).toBeGreaterThanOrEqual(p.vFloor - 0.6)
            expect(x.speed).toBeLessThanOrEqual(p.vMaxStraight + 0.6)
            if (x.speed > max) max = x.speed
          }
          expect(max).toBeGreaterThanOrEqual(p.vMaxStraight * 0.7)
        })

        it('never applies throttle and brake at once', () => {
          for (const x of s) expect(x.throttle > 5 && x.brake > 5).toBe(false)
        })

        it('produces valid gears for the mode', () => {
          for (const x of s) {
            if (mode === 'single') expect(x.gear).toBe(0)
            else {
              expect(x.gear).toBeGreaterThanOrEqual(1)
              expect(x.gear).toBeLessThanOrEqual(6)
            }
          }
        })

        it('keeps rpm within range', () => {
          for (const x of s) {
            expect(x.rpm).toBeGreaterThanOrEqual(0)
            expect(x.rpm).toBeLessThanOrEqual(p.redlineRpm + 50)
          }
        })

        it('dips to ~apex speed at every corner', () => {
          for (const c of track.corners) {
            let min = Infinity
            for (const x of s) {
              if (x.d >= c.turnIn && x.d <= c.trackOut && x.speed < min) min = x.speed
            }
            expect(min).toBeLessThanOrEqual(c.apexSpeed[mode] * 1.12)
          }
        })

        it('generates lateral load through corners', () => {
          expect(s.some((x) => Math.abs(x.latG) > 0.4)).toBe(true)
        })
      })
    }
  }
})
