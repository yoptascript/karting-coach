import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { cn } from '@/components/ui/cn'

interface RecapItem {
  prompt: string
  correct: boolean
  detail: string
}

interface QuizSummaryProps {
  total: number
  score: number
  correctCount: number
  items: RecapItem[]
  onRetry: () => void
  onRandom: () => void
  onHome: () => void
}

/**
 * End-of-quiz scorecard: the headline score in display numerals, a per-question
 * recap, and the three continue actions.
 */
export function QuizSummary({
  total,
  score,
  correctCount,
  items,
  onRetry,
  onRandom,
  onHome,
}: QuizSummaryProps) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0

  return (
    <div className="flex flex-col gap-6">
      <Panel bodyClassName="flex flex-col items-center gap-2 py-8 text-center">
        <span className="font-display text-xs uppercase tracking-widest text-ink-faint">
          Final score
        </span>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-6xl leading-none tabular-nums text-accent tnum">
            {score.toFixed(1)}
          </span>
          <span className="font-display text-2xl text-ink-dim">/ {total}</span>
        </div>
        <p className="text-sm text-ink-dim">
          <span className="font-display tabular-nums text-ink tnum">{correctCount}</span>
          {' '}of{' '}
          <span className="font-display tabular-nums text-ink tnum">{total}</span> exactly right
          {' · '}
          <span className="font-display tabular-nums text-ink tnum">{pct}%</span> overall
        </p>
      </Panel>

      <Panel title="Recap" bodyClassName="flex flex-col gap-2">
        {items.map((it, i) => (
          <div
            key={i}
            className="flex items-start gap-3 rounded-md border border-line bg-surface-2/40 px-3 py-2"
          >
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                it.correct ? 'bg-throttle/15 text-throttle' : 'bg-brake/15 text-brake',
              )}
              aria-hidden
            >
              {it.correct ? '✓' : '✗'}
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="text-sm text-ink">{it.prompt}</span>
              {it.detail && <span className="text-xs text-ink-faint">{it.detail}</span>}
            </div>
          </div>
        ))}
      </Panel>

      <div className="flex flex-wrap gap-3">
        <Button variant="primary" size="lg" onClick={onRetry}>
          Retry
        </Button>
        <Button variant="outline" size="lg" onClick={onRandom}>
          New random
        </Button>
        <Button variant="ghost" size="lg" onClick={onHome}>
          Home
        </Button>
      </div>
    </div>
  )
}
