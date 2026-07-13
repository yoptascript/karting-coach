import { useSearchParams } from 'react-router-dom'
import type { Mode } from '@/types/domain'
import { getTrack } from '@/data'
import { QuizSetup } from '@/components/quiz/QuizSetup'
import { QuizRunner } from '@/components/quiz/QuizRunner'

export function QuizPage() {
  const [params, setParams] = useSearchParams()
  const trackId = params.get('track') ?? ''
  const modeParam = params.get('mode')
  const track = getTrack(trackId)
  const mode: Mode = modeParam === 'shifter' ? 'shifter' : 'single'

  if (track && modeParam) {
    return <QuizRunner track={track} mode={mode} onExit={() => setParams({})} />
  }
  return <QuizSetup onStart={(id, m) => setParams({ track: id, mode: m })} />
}
