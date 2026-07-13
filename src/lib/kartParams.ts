import type { Mode } from '@/types/domain'

/** Physics-lite constants per kart type. Speeds in km/h, accel in g. */
export interface KartParams {
  vMaxStraight: number
  brakeG: number // peak braking deceleration (g)
  accelGMax: number // peak acceleration (g) at low speed
  vFloor: number // never read below this (km/h)
  gears: number // 0 for single
  /** Ascending speed thresholds (km/h); gear = 1 + count(thresholds <= speed). */
  gearUpSpeeds: number[]
  idleRpm: number
  redlineRpm: number
  shiftRpm: number // upshift target rpm (top of each gear)
}

export const KART_PARAMS: Record<Mode, KartParams> = {
  single: {
    vMaxStraight: 118,
    brakeG: 1.1,
    accelGMax: 0.5,
    vFloor: 24,
    gears: 0,
    gearUpSpeeds: [],
    idleRpm: 4000,
    redlineRpm: 14000,
    shiftRpm: 0,
  },
  shifter: {
    vMaxStraight: 140,
    brakeG: 1.5,
    accelGMax: 0.78,
    vFloor: 32,
    gears: 6,
    gearUpSpeeds: [35, 58, 80, 100, 122],
    idleRpm: 4500,
    redlineRpm: 13500,
    shiftRpm: 12000,
  },
}
