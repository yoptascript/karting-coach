import { cn } from './cn'

interface Segment<T> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string | number> {
  options: Segment<T>[]
  value: T
  onChange: (v: T) => void
  size?: 'sm' | 'md'
  className?: string
}

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  size = 'md',
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      className={cn('inline-flex rounded-md border border-line bg-surface p-0.5', className)}
      role="group"
    >
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'rounded font-medium transition',
              size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm',
              on
                ? 'bg-accent text-accent-ink'
                : 'text-ink-dim hover:bg-surface-2 hover:text-ink',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
