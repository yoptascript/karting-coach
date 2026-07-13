import { useState } from 'react'
import type { AnswerInput, AnswerResult, ChoiceQuestion } from '@/types/domain'
import { Button } from '@/components/ui/Button'
import { cn } from '@/components/ui/cn'

interface QuestionMultipleChoiceProps {
  question: ChoiceQuestion
  revealed: boolean
  result: AnswerResult | null
  onAnswer: (a: AnswerInput) => void
}

/**
 * Single-select question: clicking an option locks it in immediately. After
 * reveal the correct option turns green, a wrong pick turns red, all disabled.
 */
export function QuestionMultipleChoice({
  question,
  revealed,
  result,
  onAnswer,
}: QuestionMultipleChoiceProps) {
  const [selected, setSelected] = useState<string | null>(null)

  const handlePick = (optionId: string) => {
    if (revealed) return
    setSelected(optionId)
    onAnswer({ kind: 'choice', optionId })
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg text-ink">{question.prompt}</p>

      <div className="grid gap-2 sm:grid-cols-2">
        {question.options.map((opt) => {
          const isCorrect = opt.id === question.correctOptionId
          const isPicked = opt.id === selected
          const showCorrect = revealed && isCorrect
          const showWrongPick = revealed && isPicked && !isCorrect

          return (
            <Button
              key={opt.id}
              variant="option"
              size="lg"
              active={!revealed && isPicked}
              disabled={revealed}
              onClick={() => handlePick(opt.id)}
              className={cn(
                'justify-start text-left',
                showCorrect && 'border-throttle/60 bg-throttle/15 text-throttle',
                showWrongPick && 'border-brake/60 bg-brake/15 text-brake',
                revealed && !showCorrect && !showWrongPick && 'opacity-60',
              )}
            >
              <span className="flex-1">{opt.label}</span>
              {showCorrect && <span aria-hidden>✓</span>}
              {showWrongPick && <span aria-hidden>✗</span>}
            </Button>
          )
        })}
      </div>

      {revealed && result && (
        <p className="text-sm text-ink-faint">{result.detail}</p>
      )}
    </div>
  )
}
