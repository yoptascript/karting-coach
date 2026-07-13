import type {
  Track,
  Mode,
  Sample,
  Question,
  ChoiceQuestion,
  ChoiceOption,
  CornerCoaching,
  AnswerInput,
  AnswerResult,
} from '@/types/domain'
import { deriveCoaching } from '@/lib/coaching'
import { loopDelta } from '@/lib/geometry'

type Base = { cornerId: string; cornerName: string }

function ordinal(n: number): string {
  if (n === 1) return 'st'
  if (n === 2) return 'nd'
  if (n === 3) return 'rd'
  return 'th'
}

function apexLine(co: CornerCoaching): string {
  return co.lines.find((l) => /apex/i.test(l)) ?? 'Pick the apex that best opens the exit.'
}

function apexTypeChoice(co: CornerCoaching, base: Base): ChoiceQuestion {
  const options: ChoiceOption[] = [
    { id: 'early', label: 'Early apex' },
    { id: 'late', label: 'Late apex' },
    { id: 'geometric', label: 'Geometric apex' },
  ]
  return {
    ...base,
    kind: 'choice',
    id: `${co.cornerId}-apex`,
    topic: 'apexType',
    prompt: `Which apex should you take in ${co.name}?`,
    options,
    correctOptionId: co.apexType,
    explanation: apexLine(co),
  }
}

function priorityChoice(co: CornerCoaching, base: Base): ChoiceQuestion {
  const exit =
    co.archetype === 'hairpin' ||
    co.archetype === 'ninetyDeg' ||
    co.archetype === 'decreasingRadius'
  return {
    ...base,
    kind: 'choice',
    id: `${co.cornerId}-prio`,
    topic: 'priority',
    prompt: `What's the priority through ${co.name}?`,
    options: [
      { id: 'exit', label: 'Exit speed onto the straight' },
      { id: 'entry', label: 'Carrying entry / minimum speed' },
    ],
    correctOptionId: exit ? 'exit' : 'entry',
    explanation: exit
      ? 'Slow, exit-priority corner: set up to fire onto the next straight.'
      : 'Fast, flowing corner: momentum and minimum speed matter most.',
  }
}

function gearChoice(co: CornerCoaching, base: Base): ChoiceQuestion {
  const g = co.gearAtApex
  const set = new Set<number>([g])
  for (const x of [g - 1, g + 1, g + 2]) if (x >= 1 && x <= 6) set.add(x)
  const gears = [...set].sort((a, b) => a - b).slice(0, 4)
  return {
    ...base,
    kind: 'choice',
    id: `${co.cornerId}-gear`,
    topic: 'gearAtApex',
    prompt: `Which gear should you be in at the apex of ${co.name}?`,
    options: gears.map((x) => ({ id: String(x), label: `${x}${ordinal(x)} gear` })),
    correctOptionId: String(g),
    explanation: `Downshift to ${g}${ordinal(g)} under braking, blipping to rev-match.`,
  }
}

/**
 * Build a quiz from the SAME samples the chart + coaching use, so every
 * correct answer is guaranteed consistent with what the app teaches.
 * Questions are grouped by type for variety across a session.
 */
export function generateQuiz(track: Track, mode: Mode, samples: Sample[]): Question[] {
  const coaching = deriveCoaching(track, mode, samples)
  const tol = Math.max(8, track.lapLengthM * 0.012)

  const brakingClicks: Question[] = []
  const throttleClicks: Question[] = []
  const sliders: Question[] = []
  const apexChoices: Question[] = []
  const priorityChoices: Question[] = []
  const gearChoices: Question[] = []

  for (const co of coaching) {
    const base: Base = { cornerId: co.cornerId, cornerName: co.name }

    if (co.brakeTargetPct >= 12) {
      brakingClicks.push({
        ...base,
        kind: 'clickTrack',
        id: `${co.cornerId}-brake`,
        marker: 'brakingPoint',
        prompt: `Click where you should START braking for ${co.name}.`,
        targetD: co.brakingPoint,
        toleranceM: tol,
        explanation: `Brake in a straight line from about here. ${co.lines[0]}`,
      })
      sliders.push({
        ...base,
        kind: 'slider',
        id: `${co.cornerId}-brakepct`,
        metric: 'brakePct',
        prompt: `How hard do you brake for ${co.name}?`,
        min: 0,
        max: 100,
        step: 5,
        unit: '%',
        target: co.brakeTargetPct,
        toleranceAbs: 12,
        explanation: `Around ${co.brakeTargetPct}% brake here. ${co.lines[0]}`,
      })
    }

    throttleClicks.push({
      ...base,
      kind: 'clickTrack',
      id: `${co.cornerId}-throttle`,
      marker: 'trackOut',
      prompt: `Click where you can get back to FULL throttle out of ${co.name}.`,
      targetD: co.trackOut,
      toleranceM: tol,
      explanation:
        "Full throttle arrives once the kart is unwound at track-out — squeeze, don't stab.",
    })

    apexChoices.push(apexTypeChoice(co, base))
    priorityChoices.push(priorityChoice(co, base))
    if (mode === 'shifter') gearChoices.push(gearChoice(co, base))
  }

  return [
    ...brakingClicks,
    ...throttleClicks,
    ...sliders,
    ...apexChoices,
    ...gearChoices,
    ...priorityChoices,
  ].slice(0, 16)
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))

/** Grade an answer against the question's derived target. Pure. */
export function gradeAnswer(
  q: Question,
  answer: AnswerInput,
  lapLengthM: number,
): AnswerResult {
  if (q.kind === 'clickTrack' && answer.kind === 'clickTrack') {
    const ad = Math.abs(loopDelta(answer.d, q.targetD, lapLengthM))
    const correct = ad <= q.toleranceM
    const score = clamp01(1 - Math.max(0, ad - q.toleranceM) / (q.toleranceM * 2))
    const dir = loopDelta(answer.d, q.targetD, lapLengthM) > 0 ? 'too late' : 'too early'
    return { correct, score, detail: correct ? 'Spot on.' : `${Math.round(ad)} m ${dir}.` }
  }
  if (q.kind === 'slider' && answer.kind === 'slider') {
    const ad = Math.abs(answer.value - q.target)
    const correct = ad <= q.toleranceAbs
    const score = clamp01(1 - Math.max(0, ad - q.toleranceAbs) / (q.toleranceAbs * 2))
    return {
      correct,
      score,
      detail: correct ? 'Good feel.' : `Target ≈ ${q.target}${q.unit} (you said ${answer.value}${q.unit}).`,
    }
  }
  if (q.kind === 'choice' && answer.kind === 'choice') {
    const correct = answer.optionId === q.correctOptionId
    return { correct, score: correct ? 1 : 0, detail: correct ? 'Correct.' : 'Not quite.' }
  }
  return { correct: false, score: 0, detail: '' }
}
