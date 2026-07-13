import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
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
  /** Accessible name for the group (e.g. "Kart type", "Playback speed"). */
  ariaLabel?: string
}

/**
 * A single-choice control rendered as a radiogroup: exactly one option is
 * selected, arrow keys move (and select) between options with a roving
 * tabindex, and each option exposes proper `role="radio"` / `aria-checked`
 * semantics rather than toggle-button semantics.
 */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  size = 'md',
  className,
  ariaLabel,
}: SegmentedControlProps<T>) {
  const ref = useRef<HTMLDivElement>(null)

  const move = (dir: number, from: number) => {
    const n = options.length
    if (n === 0) return
    const to = (from + dir + n) % n
    onChange(options[to].value)
    const radios = ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
    radios?.[to]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      move(1, i)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      move(-1, i)
    }
  }

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn('inline-flex rounded-md border border-line bg-surface p-0.5', className)}
    >
      {options.map((o, i) => {
        const on = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              'rounded font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60',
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
