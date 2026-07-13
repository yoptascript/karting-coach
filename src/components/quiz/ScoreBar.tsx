import { cn } from '@/components/ui/cn'

interface ScoreBarProps {
  index: number
  total: number
  score: number
  results: (boolean | null)[]
}

/**
 * Quiz progress header: question counter, a pip per question (green=correct,
 * red=wrong, neutral=unanswered) and the running score in display numerals.
 */
export function ScoreBar({ index, total, score, results }: ScoreBarProps) {
  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-line bg-surface/95 px-4 py-3 shadow-card backdrop-blur">
      <span className="font-display text-sm uppercase tracking-widest text-ink-dim">
        Question{' '}
        <span className="text-ink">{index + 1}</span>
        <span className="text-ink-faint"> / {total}</span>
      </span>

      <div
        className="flex flex-1 flex-wrap items-center gap-1.5"
        role="img"
        aria-label={`${results.filter((r) => r === true).length} correct, ${results.filter((r) => r === false).length} wrong, ${results.filter((r) => r === null).length} remaining`}
      >
        {results.map((r, i) => (
          // Shape encodes the outcome as well as colour: correct/unanswered are
          // round, wrong is square — so status isn't conveyed by colour alone.
          <span
            key={i}
            className={cn(
              'h-2.5 w-2.5 border transition',
              r === false ? 'rounded-[1px]' : 'rounded-full',
              r === true && 'border-throttle/40 bg-throttle shadow-glow',
              r === false && 'border-brake/40 bg-brake',
              r === null && 'border-line bg-surface-2',
              i === index && r === null && 'border-accent ring-2 ring-accent/40',
            )}
          />
        ))}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="font-display text-xl tabular-nums leading-none text-accent tnum">
          {score.toFixed(1)}
        </span>
        <span className="font-display text-xs uppercase tracking-widest text-ink-faint">
          / {total}
        </span>
      </div>
    </div>
  )
}
