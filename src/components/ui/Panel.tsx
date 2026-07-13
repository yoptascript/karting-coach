import type { ReactNode } from 'react'
import { cn } from './cn'

interface PanelProps {
  title?: string
  right?: ReactNode
  className?: string
  bodyClassName?: string
  children: ReactNode
}

export function Panel({ title, right, className, bodyClassName, children }: PanelProps) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-xl border border-line bg-surface shadow-card',
        className,
      )}
    >
      {title && (
        <header className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <h2 className="font-display text-xs uppercase tracking-widest text-ink-dim">
            {title}
          </h2>
          {right}
        </header>
      )}
      <div className={cn('p-4', bodyClassName)}>{children}</div>
    </section>
  )
}
