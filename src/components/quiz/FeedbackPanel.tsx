import type { AnswerResult } from '@/types/domain'
import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { cn } from '@/components/ui/cn'

interface FeedbackPanelProps {
  result: AnswerResult
  explanation: string
  finished: boolean
  onNext: () => void
}

/**
 * Post-answer verdict: a pass/fail glyph + the grader's detail line, the
 * teaching explanation, and the advance button (label flips on the last item).
 */
export function FeedbackPanel({ result, explanation, finished, onNext }: FeedbackPanelProps) {
  const { correct } = result

  return (
    <Panel
      className={cn(correct ? 'border-throttle/40' : 'border-brake/40')}
      bodyClassName="flex flex-col gap-3"
    >
      <div className="flex items-start gap-3" role="status" aria-live="polite">
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-lg font-bold',
            correct
              ? 'border-throttle/40 bg-throttle/15 text-throttle'
              : 'border-brake/40 bg-brake/15 text-brake',
          )}
          aria-hidden
        >
          {correct ? '✓' : '✗'}
        </span>
        <div className="flex flex-col gap-1">
          <p
            className={cn(
              'font-display text-sm uppercase tracking-widest',
              correct ? 'text-throttle' : 'text-brake',
            )}
          >
            {correct ? 'Correct' : 'Not quite'}
            {result.detail && (
              <span className="ml-2 font-sans normal-case tracking-normal text-ink">
                {result.detail}
              </span>
            )}
          </p>
          <p className="text-sm leading-relaxed text-ink-dim">{explanation}</p>
        </div>
      </div>

      {/* Focus the advance button so keyboard users aren't stranded when the
          Submit button unmounts on reveal. */}
      <Button variant="primary" size="lg" onClick={onNext} className="self-end" autoFocus>
        {finished ? 'See results' : 'Next'}
      </Button>
    </Panel>
  )
}
