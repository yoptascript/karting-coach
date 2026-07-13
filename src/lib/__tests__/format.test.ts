import { describe, it, expect } from 'vitest'
import {
  toDisplaySpeed,
  formatSpeed,
  speedUnitLabel,
  toDisplayDistance,
  distanceUnitLabel,
  formatLapTime,
} from '@/lib/format'

describe('unit conversion', () => {
  it('passes km/h through and converts to mph', () => {
    expect(toDisplaySpeed(100, 'kmh')).toBe(100)
    expect(toDisplaySpeed(100, 'mph')).toBeCloseTo(62.1371, 3)
    expect(formatSpeed(100, 'mph')).toBe('62')
    expect(speedUnitLabel('kmh')).toBe('km/h')
    expect(speedUnitLabel('mph')).toBe('mph')
  })

  it('converts distance to feet under imperial units', () => {
    expect(toDisplayDistance(100, 'kmh')).toBe(100)
    expect(toDisplayDistance(100, 'mph')).toBeCloseTo(328.084, 2)
    expect(distanceUnitLabel('kmh')).toBe('m')
    expect(distanceUnitLabel('mph')).toBe('ft')
  })
})

describe('formatLapTime', () => {
  it('shows sub-minute laps as seconds', () => {
    expect(formatLapTime(54.2)).toBe('54.20s')
    expect(formatLapTime(9.5)).toBe('9.50s')
  })

  it('shows minute-plus laps as M:SS.dd', () => {
    expect(formatLapTime(65.3)).toBe('1:05.30')
    expect(formatLapTime(125)).toBe('2:05.00')
  })

  it('guards against non-finite / non-positive input', () => {
    expect(formatLapTime(0)).toBe('—')
    expect(formatLapTime(-1)).toBe('—')
    expect(formatLapTime(Number.NaN)).toBe('—')
    expect(formatLapTime(Number.POSITIVE_INFINITY)).toBe('—')
  })
})
