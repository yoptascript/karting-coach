import type { ReactNode } from 'react'
import { cn } from './cn'

type Tone = 'neutral' | 'throttle' | 'brake' | 'speed' | 'gear' | 'accent'

interface BadgeProps {
  tone?: Tone
  className?: string
  children: ReactNode
}

const tones: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-ink-dim border-line',
  throttle: 'bg-throttle/15 text-throttle border-throttle/30',
  brake: 'bg-brake/15 text-brake border-brake/30',
  speed: 'bg-speed/15 text-speed border-speed/30',
  gear: 'bg-gear/15 text-gear border-gear/30',
  accent: 'bg-accent/15 text-accent border-accent/30',
}

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
