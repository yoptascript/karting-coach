import { useCallback, useMemo, useState } from 'react'
import type { AnswerInput, AnswerResult, Question } from '@/types/domain'
import { gradeAnswer } from '@/lib/quiz'

export interface QuizItem {
  question: Question
  answer: AnswerInput | null
  result: AnswerResult | null
}

export interface QuizSession {
  index: number
  total: number
  current: Question
  phase: 'answering' | 'revealed'
  score: number
  correctCount: number
  results: (boolean | null)[]
  items: QuizItem[]
  submit: (answer: AnswerInput) => void
  next: () => void
  restart: () => void
  finished: boolean
}

function initItems(questions: Question[]): QuizItem[] {
  return questions.map((question) => ({ question, answer: null, result: null }))
}

/**
 * Drives one pass through a quiz: tracks the current question, the answer +
 * grading for each item, the running score and whether the session is over.
 * Pure React state — grading is delegated to the shared `gradeAnswer`.
 */
export function useQuizSession(questions: Question[], lapLengthM: number): QuizSession {
  const [items, setItems] = useState<QuizItem[]>(() => initItems(questions))
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<'answering' | 'revealed'>('answering')
  const [finished, setFinished] = useState(false)

  const total = questions.length
  const current = questions[index] ?? questions[0]

  const submit = useCallback(
    (answer: AnswerInput) => {
      setItems((prev) => {
        const q = prev[index]?.question
        if (!q) return prev
        const result = gradeAnswer(q, answer, lapLengthM)
        const copy = prev.slice()
        copy[index] = { question: q, answer, result }
        return copy
      })
      setPhase('revealed')
    },
    [index, lapLengthM],
  )

  const next = useCallback(() => {
    // Advance without nesting setState calls inside an updater (React may invoke
    // an updater more than once, so it must stay a pure index -> index function).
    if (index + 1 >= total) {
      setFinished(true)
    } else {
      setIndex(index + 1)
      setPhase('answering')
    }
  }, [index, total])

  const restart = useCallback(() => {
    setItems(initItems(questions))
    setIndex(0)
    setPhase('answering')
    setFinished(false)
  }, [questions])

  const score = useMemo(
    () => items.reduce((sum, it) => sum + (it.result?.score ?? 0), 0),
    [items],
  )
  const correctCount = useMemo(
    () => items.reduce((n, it) => n + (it.result?.correct ? 1 : 0), 0),
    [items],
  )
  const results = useMemo<(boolean | null)[]>(
    () => items.map((it) => (it.result ? it.result.correct : null)),
    [items],
  )

  return {
    index,
    total,
    current,
    phase,
    score,
    correctCount,
    results,
    items,
    submit,
    next,
    restart,
    finished,
  }
}
