import { useSearchParams, useNavigate } from 'react-router-dom'
import type { Mode } from '@/types/domain'
import { getTrack, tracks } from '@/data'
import { QuizSetup } from '@/components/quiz/QuizSetup'
import { QuizRunner } from '@/components/quiz/QuizRunner'

export function QuizPage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const trackId = params.get('track') ?? ''
  const modeParam = params.get('mode')
  const nonce = params.get('n') ?? '0'
  const track = getTrack(trackId)
  const mode: Mode = modeParam === 'shifter' ? 'shifter' : 'single'

  const startRandom = () => {
    const t = tracks[Math.floor(Math.random() * tracks.length)] ?? tracks[0]
    const m: Mode = Math.random() < 0.5 ? 'single' : 'shifter'
    // Bump the nonce so a re-roll of the same track+mode still remounts the run.
    setParams({ track: t.id, mode: m, n: String(Number(nonce) + 1) })
  }

  if (track && modeParam) {
    return (
      // Key by track+mode+nonce so switching quizzes (or re-rolling) always
      // starts a fresh session instead of reusing stale question state.
      <QuizRunner
        key={`${track.id}-${mode}-${nonce}`}
        track={track}
        mode={mode}
        onExit={() => setParams({})}
        onRandom={startRandom}
        onHome={() => navigate('/')}
      />
    )
  }
  return <QuizSetup onStart={(id, m) => setParams({ track: id, mode: m })} />
}
