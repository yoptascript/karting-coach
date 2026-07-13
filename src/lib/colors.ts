import type { ApexType } from '@/types/domain'

/** Speed -> HSL color ramp: red (slow) through yellow to green (fast). */
export function speedToColor(speed: number, min: number, max: number): string {
  const t = Math.max(0, Math.min(1, (speed - min) / (max - min || 1)))
  const hue = t * 120 // 0 = red (slow), 120 = green (fast)
  return `hsl(${Math.round(hue)} 85% 55%)`
}

/** CSS var for an apex-type accent (matches the @theme tokens). */
export function apexColor(apex: ApexType): string {
  switch (apex) {
    case 'early':
      return 'var(--color-apex-early)'
    case 'late':
      return 'var(--color-apex-late)'
    case 'geometric':
      return 'var(--color-apex-geometric)'
  }
}
