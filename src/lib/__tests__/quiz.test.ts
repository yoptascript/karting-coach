import { describe, it, expect } from 'vitest'
import { tracks } from '@/data'
import { generateTelemetry } from '@/lib/telemetry'
import { generateQuiz, gradeAnswer } from '@/lib/quiz'
import type { Mode } from '@/types/domain'

const modes: Mode[] = ['single', 'shifter']

describe('quiz', () => {
  for (const track of tracks) {
    for (const mode of modes) {
      const samples = generateTelemetry(track, mode)
      const qs = generateQuiz(track, mode, samples)

      it(`${track.id}/${mode}: yields a sensible question set`, () => {
        expect(qs.length).toBeGreaterThan(0)
        expect(qs.length).toBeLessThanOrEqual(16)
      })

      it(`${track.id}/${mode}: every target is on-track and grades correctly`, () => {
        for (const q of qs) {
          if (q.kind === 'clickTrack') {
            expect(q.targetD).toBeGreaterThanOrEqual(0)
            expect(q.targetD).toBeLessThanOrEqual(track.lapLengthM)
            const r = gradeAnswer(q, { kind: 'clickTrack', d: q.targetD }, track.lapLengthM)
            expect(r.correct).toBe(true)
            expect(r.score).toBeCloseTo(1)
          } else if (q.kind === 'slider') {
            const r = gradeAnswer(q, { kind: 'slider', value: q.target }, track.lapLengthM)
            expect(r.correct).toBe(true)
          } else {
            const ok = gradeAnswer(
              q,
              { kind: 'choice', optionId: q.correctOptionId },
              track.lapLengthM,
            )
            expect(ok.correct).toBe(true)
            const wrongId = q.options.find((o) => o.id !== q.correctOptionId)?.id ?? 'x'
            const bad = gradeAnswer(q, { kind: 'choice', optionId: wrongId }, track.lapLengthM)
            expect(bad.correct).toBe(false)
          }
        }
      })
    }
  }
})
