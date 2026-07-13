import { useState } from 'react'
import type { AnswerInput, AnswerResult, SliderQuestion } from '@/types/domain'
import { Button } from '@/components/ui/Button'
import { cn } from '@/components/ui/cn'

interface QuestionSliderProps {
  question: SliderQuestion
  revealed: boolean
  result: AnswerResult | null
  onAnswer: (a: AnswerInput) => void
}

/**
 * A continuous-estimate question: drag the range to a value, submit to lock it.
 * After reveal the target is marked on the track and the control disabled.
 */
export function QuestionSlider({
  question,
  revealed,
  result,
  onAnswer,
}: QuestionSliderProps) {
  const { min, max, step, unit, target } = question
  const mid = Math.round((min + max) / 2 / step) * step
  const [value, setValue] = useState<number>(mid)

  const span = max - min || 1
  const valuePct = ((value - min) / span) * 100
  const targetPct = ((target - min) / span) * 100

  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg text-ink">{question.prompt}</p>

      <div className="flex flex-col items-center gap-1">
        <span className="font-display text-5xl leading-none tabular-nums text-accent tnum">
          {value}
          <span className="ml-1 text-2xl text-ink-dim">{unit}</span>
        </span>
      </div>

      <div className="relative pt-2">
        {/* Target marker (revealed only). */}
        {revealed && (
          <div
            className="pointer-events-none absolute -top-1 z-10 flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${targetPct}%` }}
          >
            <span className="rounded bg-throttle/20 px-1.5 py-0.5 font-display text-[10px] uppercase tracking-widest text-throttle">
              Target {target}
              {unit}
            </span>
            <span className="mt-0.5 h-3 w-0.5 bg-throttle" />
          </div>
        )}

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={revealed}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label={question.prompt}
          className={cn(
            'h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-2 accent-[var(--color-accent)]',
            'disabled:cursor-not-allowed',
            '[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-bg [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow-glow',
            '[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-bg [&::-moz-range-thumb]:bg-accent',
          )}
          style={{
            background: `linear-gradient(to right, var(--color-accent) ${valuePct}%, var(--color-surface-2) ${valuePct}%)`,
          }}
        />

        <div className="mt-1 flex justify-between font-display text-[10px] uppercase tracking-widest text-ink-faint tnum">
          <span>
            {min}
            {unit}
          </span>
          <span>
            {max}
            {unit}
          </span>
        </div>
      </div>

      {!revealed ? (
        <Button variant="primary" size="lg" onClick={() => onAnswer({ kind: 'slider', value })}>
          Submit
        </Button>
      ) : (
        result && <p className="text-sm text-ink-faint">{result.detail}</p>
      )}
    </div>
  )
}
