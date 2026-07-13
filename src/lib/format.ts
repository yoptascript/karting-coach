import type { Units } from '@/types/domain'

const KMH_TO_MPH = 0.621371
const M_TO_FT = 3.28084

export function toDisplaySpeed(kmh: number, units: Units): number {
  return units === 'mph' ? kmh * KMH_TO_MPH : kmh
}

export function speedUnitLabel(units: Units): string {
  return units === 'mph' ? 'mph' : 'km/h'
}

export function formatSpeed(kmh: number, units: Units): string {
  return Math.round(toDisplaySpeed(kmh, units)).toString()
}

export function toDisplayDistance(m: number, units: Units): number {
  return units === 'mph' ? m * M_TO_FT : m
}

export function distanceUnitLabel(units: Units): string {
  return units === 'mph' ? 'ft' : 'm'
}

export function formatDistance(m: number, units: Units): string {
  return Math.round(toDisplayDistance(m, units)).toString()
}
