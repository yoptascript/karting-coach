import type { HTMLAttributes } from 'react'
import { cn } from './cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
  glow?: boolean
}

export function Card({ interactive, glow, className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-surface shadow-card transition',
        interactive &&
          'cursor-pointer hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2',
        glow && 'border-accent/50 shadow-glow',
        className,
      )}
      {...rest}
    />
  )
}
