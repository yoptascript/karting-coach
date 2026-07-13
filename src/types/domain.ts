/**
 * Karting Coach — shared domain contract.
 *
 * Tracks + corners are the ONLY hand-authored data. Everything else
 * (telemetry, coaching, quizzes) is derived from these by pure functions,
 * so the chart, the coaching panel and the quiz answers can never disagree.
 */

export type Mode = 'single' | 'shifter'
export type Units = 'kmh' | 'mph'

/** A value that forks by kart type. */
export interface ByMode<T> {
  single: T
  shifter: T
}

export type Archetype =
  | 'hairpin' // late apex, brake hard early, exit-priority
  | 'sweeper' // fast, early/geometric apex, minimal braking, carry speed
  | 'chicane' // linked esses; first-exit placement critical
  | 'doubleApex' // one flowing arc, geometric apex
  | 'ninetyDeg' // slow 90°, late apex, exit-priority
  | 'increasingRadius' // opens onto exit — patient entry, early throttle
  | 'decreasingRadius' // tightens to apex — brake late/patient, easy to overshoot

export type ApexType = 'early' | 'late' | 'geometric'
export type Direction = 'left' | 'right'

/** A racing-line vertex in viewBox coords; `d` = cumulative meters from S/F. */
export interface LinePoint {
  x: number
  y: number
  d: number
}

export interface Corner {
  id: string
  name: string
  archetype: Archetype
  direction: Direction
  apexType: ApexType
  /** Distance markers, cumulative meters. brakingPoint < turnIn < apex < trackOut. */
  brakingPoint: number
  turnIn: number
  apex: number
  trackOut: number
  /** Effective apex radius (m), per mode — drives lateral G = v²/r. */
  radius: ByMode<number>
  /** Target apex / minimum speed (km/h), per mode. */
  apexSpeed: ByMode<number>
  /** Gear at apex — single: 0 (n/a); shifter: 1..6. */
  gearAtApex: ByMode<number>
  /** Optional freeform note merged into derived coaching. */
  note?: string
  /** Suppress re-acceleration into the next corner (chicane/esses/double-apex). */
  linkedToNext?: boolean
}

export interface ViewBox {
  minX: number
  minY: number
  width: number
  height: number
}

export type TrackKind = 'archetype' | 'real'

export interface Track {
  id: string
  name: string
  kind: TrackKind
  description: string
  lapLengthM: number
  viewBox: ViewBox
  /** Optional SVG <path d> for the tarmac edges (decorative). */
  outlinePath?: string
  /** Racing line, ordered, closed loop (last point wraps to first). */
  line: LinePoint[]
  /** Corners ordered by apex distance. */
  corners: Corner[]
  /** Distance of the start/finish line along the loop (usually 0). */
  startFinishD: number
}

/** One telemetry sample, ~one per 1.5 m of lap. */
export interface Sample {
  d: number // distance along lap (m)
  t: number // time since lap start (s)
  speed: number // km/h
  throttle: number // 0..100 (%)
  brake: number // 0..100 (%)
  gear: number // single: 0; shifter: 1..6
  rpm: number
  latG: number // signed lateral g (sign = turn direction)
  longG: number // signed longitudinal g (+accel, -braking)
  x: number // SVG coord (kart marker)
  y: number
  heading: number // radians, travel direction (rotate the kart sprite)
}

/** Per-corner coaching, derived from the generated samples. */
export interface CornerCoaching {
  cornerId: string
  name: string
  archetype: Archetype
  apexType: ApexType
  direction: Direction
  brakeTargetPct: number // peak brake % in the braking zone
  entrySpeed: number // km/h at braking onset
  apexSpeed: number // km/h at apex
  exitSpeed: number // km/h at track-out
  gearAtApex: number // shifter only meaningful
  downshiftTo?: number // shifter: gear reached by turn-in
  trailBraking: boolean
  /** Derived braking onset (m) for this mode — used for markers + quiz. */
  brakingPoint: number
  turnIn: number
  apex: number
  trackOut: number
  /** Ordered, unit-free technique bullets (numbers shown as Stats by the UI). */
  lines: string[]
}

// ---------- Quiz ----------

export type QuestionKind = 'clickTrack' | 'slider' | 'choice'
export type ClickMarker = 'brakingPoint' | 'trackOut'
export type SliderMetric = 'brakePct'
export type ChoiceTopic = 'apexType' | 'gearAtApex' | 'whereToBrake' | 'priority'

interface QuestionBase {
  id: string
  cornerId: string
  cornerName: string
  prompt: string
  explanation: string
}

export interface ClickTrackQuestion extends QuestionBase {
  kind: 'clickTrack'
  marker: ClickMarker
  targetD: number
  toleranceM: number
}

export interface SliderQuestion extends QuestionBase {
  kind: 'slider'
  metric: SliderMetric
  min: number
  max: number
  step: number
  unit: string
  target: number
  toleranceAbs: number
}

export interface ChoiceOption {
  id: string
  label: string
}

export interface ChoiceQuestion extends QuestionBase {
  kind: 'choice'
  topic: ChoiceTopic
  options: ChoiceOption[]
  correctOptionId: string
}

export type Question = ClickTrackQuestion | SliderQuestion | ChoiceQuestion

/** What the user submitted, by question kind. */
export type AnswerInput =
  | { kind: 'clickTrack'; d: number }
  | { kind: 'slider'; value: number }
  | { kind: 'choice'; optionId: string }

export interface AnswerResult {
  correct: boolean
  score: number // 0..1
  detail: string
}
