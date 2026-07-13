import { describe, it, expect } from 'vitest'
import { gradeAnswer } from '@/lib/quiz'
import type { ClickTrackQuestion, SliderQuestion, ChoiceQuestion } from '@/types/domain'

const L = 400

const clickQ: ClickTrackQuestion = {
  kind: 'clickTrack',
  id: 'q1',
  cornerId: 'c1',
  cornerName: 'C1',
  prompt: '',
  explanation: '',
  marker: 'brakingPoint',
  targetD: 100,
  toleranceM: 10,
}

const sliderQ: SliderQuestion = {
  kind: 'slider',
  id: 'q2',
  cornerId: 'c1',
  cornerName: 'C1',
  prompt: '',
  explanation: '',
  metric: 'brakePct',
  min: 0,
  max: 100,
  step: 5,
  unit: '%',
  target: 50,
  toleranceAbs: 12,
}

const choiceQ: ChoiceQuestion = {
  kind: 'choice',
  id: 'q3',
  cornerId: 'c1',
  cornerName: 'C1',
  prompt: '',
  explanation: '',
  topic: 'apexType',
  options: [
    { id: 'early', label: 'Early' },
    { id: 'late', label: 'Late' },
  ],
  correctOptionId: 'late',
}

describe('gradeAnswer — click-track', () => {
  it('is exactly right on the target', () => {
    const r = gradeAnswer(clickQ, { kind: 'clickTrack', d: 100 }, L)
    expect(r.correct).toBe(true)
    expect(r.score).toBeCloseTo(1)
  })

  it('grades wrap-around distance the short way (near S/F)', () => {
    const wrapQ = { ...clickQ, targetD: 2 }
    // Answer at 399 is 3 m before the target at 2 (across the S/F line), not 397.
    const r = gradeAnswer(wrapQ, { kind: 'clickTrack', d: 399 }, L)
    expect(r.correct).toBe(true)
  })

  it('reports "too early" with the wrap-safe distance', () => {
    const wrapQ = { ...clickQ, targetD: 5, toleranceM: 4 }
    const r = gradeAnswer(wrapQ, { kind: 'clickTrack', d: 390 }, L)
    expect(r.correct).toBe(false)
    expect(r.detail).toContain('too early')
    expect(r.detail).toContain('15') // 5 -> 390 across S/F is 15 m
  })

  it('gives graceful partial credit just outside tolerance', () => {
    const r = gradeAnswer(clickQ, { kind: 'clickTrack', d: 115 }, L)
    expect(r.correct).toBe(false)
    // ad = 15, over = 5, score = 1 - 5 / (10*2) = 0.75
    expect(r.score).toBeCloseTo(0.75)
  })

  it('bottoms out at zero far from the target', () => {
    const r = gradeAnswer(clickQ, { kind: 'clickTrack', d: 180 }, L)
    expect(r.score).toBe(0)
  })
})

describe('gradeAnswer — slider', () => {
  it('accepts a value within tolerance', () => {
    const r = gradeAnswer(sliderQ, { kind: 'slider', value: 55 }, L)
    expect(r.correct).toBe(true)
  })

  it('gives partial credit outside tolerance and names the target', () => {
    const r = gradeAnswer(sliderQ, { kind: 'slider', value: 68 }, L)
    expect(r.correct).toBe(false)
    // ad = 18, over = 6, score = 1 - 6 / (12*2) = 0.75
    expect(r.score).toBeCloseTo(0.75)
    expect(r.detail).toContain('50%')
  })
})

describe('gradeAnswer — choice', () => {
  it('is all-or-nothing', () => {
    expect(gradeAnswer(choiceQ, { kind: 'choice', optionId: 'late' }, L).score).toBe(1)
    expect(gradeAnswer(choiceQ, { kind: 'choice', optionId: 'early' }, L).score).toBe(0)
  })
})

describe('gradeAnswer — mismatched answer kind', () => {
  it('fails safe when the answer kind does not match the question', () => {
    const r = gradeAnswer(clickQ, { kind: 'slider', value: 100 }, L)
    expect(r.correct).toBe(false)
    expect(r.score).toBe(0)
  })
})
