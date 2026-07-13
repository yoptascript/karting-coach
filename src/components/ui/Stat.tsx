import type { ReactNode } from 'react'
import { cn } from './cn'

type Tone = 'default' | 'throttle' | 'brake' | 'speed' | 'gear'

interface StatProps {
  label: string
  value: ReactNode
  unit?: string
  tone?: Tone
  className?: string
}

const toneColor: Record<Tone, string> = {
  default: 'text-ink',
  throttle: 'text-throttle',
  brake: 'text-brake',
  speed: 'text-speed',
  gear: 'text-gear',
}

export function Stat({ label, value, unit, tone = 'default', className }: StatProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      <span className="text-[10px] uppercase tracking-widest text-ink-faint">{label}</span>
      <span className={cn('tnum font-display text-xl leading-tight', toneColor[tone])}>
        {value}
        {unit && <span className="ml-1 text-xs text-ink-dim">{unit}</span>}
      </span>
    </div>
  )
}
