import { useMemo } from 'react'
import type { Mode, Track } from '@/types/domain'
import { useTelemetry } from '@/hooks/useTelemetry'
import { generateQuiz } from '@/lib/quiz'
import { useQuizSession } from '@/hooks/useQuizSession'
import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { ScoreBar } from './ScoreBar'
import { QuestionClickTrack } from './QuestionClickTrack'
import { QuestionSlider } from './QuestionSlider'
import { QuestionMultipleChoice } from './QuestionMultipleChoice'
import { FeedbackPanel } from './FeedbackPanel'
import { QuizSummary } from './QuizSummary'

interface QuizRunnerProps {
  track: Track
  mode: Mode
  /** Leave the run and return to the quiz setup screen. */
  onExit: () => void
  /** Start a fresh random quiz (new track + kart). */
  onRandom: () => void
  /** Leave the quiz section entirely for the app home. */
  onHome: () => void
}

/**
 * Orchestrates a single quiz run for one track + mode: generates the question
 * set from the shared telemetry, drives it via useQuizSession, and renders the
 * right question card + feedback, falling through to the summary at the end.
 */
export function QuizRunner({ track, mode, onExit, onRandom, onHome }: QuizRunnerProps) {
  const samples = useTelemetry(track, mode)
  const questions = useMemo(
    () => generateQuiz(track, mode, samples),
    [track, mode, samples],
  )
  const session = useQuizSession(questions, track.lapLengthM)

  if (session.total === 0) {
    return (
      <Panel bodyClassName="flex flex-col items-center gap-4 py-10 text-center">
        <p className="text-ink-dim">No questions could be built for this track.</p>
        <Button variant="primary" onClick={onExit}>
          Back
        </Button>
      </Panel>
    )
  }

  if (session.finished) {
    const items = session.items.map((it) => ({
      prompt: it.question.prompt,
      correct: it.result?.correct ?? false,
      detail: it.result?.detail ?? '',
    }))
    return (
      <QuizSummary
        total={session.total}
        score={session.score}
        correctCount={session.correctCount}
        items={items}
        onRetry={session.restart}
        onRandom={onRandom}
        onHome={onHome}
      />
    )
  }

  const current = session.current
  const revealed = session.phase === 'revealed'
  const result = session.items[session.index]?.result ?? null
  const isLast = session.index === session.total - 1

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <ScoreBar
          index={session.index}
          total={session.total}
          score={session.score}
          results={session.results}
        />
        <Button variant="ghost" size="sm" onClick={onExit} className="shrink-0">
          Exit
        </Button>
      </div>

      <Panel bodyClassName="p-5">
        {current.kind === 'clickTrack' && (
          <QuestionClickTrack
            key={current.id}
            track={track}
            mode={mode}
            question={current}
            revealed={revealed}
            result={result}
            onAnswer={session.submit}
          />
        )}
        {current.kind === 'slider' && (
          <QuestionSlider
            key={current.id}
            question={current}
            revealed={revealed}
            result={result}
            onAnswer={session.submit}
          />
        )}
        {current.kind === 'choice' && (
          <QuestionMultipleChoice
            key={current.id}
            question={current}
            revealed={revealed}
            result={result}
            onAnswer={session.submit}
          />
        )}
      </Panel>

      {revealed && result && (
        <FeedbackPanel
          result={result}
          explanation={current.explanation}
          finished={isLast}
          onNext={session.next}
        />
      )}
    </div>
  )
}
