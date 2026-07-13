import { cn } from './cn'

interface ToggleProps {
  /** Labels for the [off, on] states. */
  options: [string, string]
  value: boolean
  onChange: (v: boolean) => void
  className?: string
}

export function Toggle({ options, value, onChange, className }: ToggleProps) {
  return (
    <div
      className={cn(
        'inline-flex rounded-md border border-line bg-surface p-0.5 text-sm',
        className,
      )}
      role="group"
    >
      {options.map((label, i) => {
        const on = (i === 1) === value
        return (
          <button
            key={label}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(i === 1)}
            className={cn(
              'rounded px-2.5 py-1 transition',
              on ? 'bg-surface-2 text-ink shadow-glow' : 'text-ink-faint hover:text-ink-dim',
            )}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
