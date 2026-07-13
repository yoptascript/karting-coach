import { useState } from 'react'
import type { Mode } from '@/types/domain'
import { tracks } from '@/data'
import { useSettings } from '@/state/useSettings'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { cn } from '@/components/ui/cn'

interface QuizSetupProps {
  onStart: (trackId: string, mode: Mode) => void
}

const MODE_OPTIONS: { value: Mode; label: string }[] = [
  { value: 'single', label: 'Single-speed' },
  { value: 'shifter', label: 'Shifter' },
]

/**
 * Quiz entry screen: choose a track (cards) + kart mode, then start. The
 * Random button rolls a track + mode and launches immediately.
 */
export function QuizSetup({ onStart }: QuizSetupProps) {
  const defaultMode = useSettings((s) => s.mode)
  const [trackId, setTrackId] = useState<string>(tracks[0]?.id ?? '')
  const [mode, setMode] = useState<Mode>(defaultMode)

  const startRandom = () => {
    const t = tracks[Math.floor(Math.random() * tracks.length)] ?? tracks[0]
    const m: Mode = Math.random() < 0.5 ? 'single' : 'shifter'
    onStart(t.id, m)
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl uppercase tracking-wide text-ink">Quiz</h1>
        <p className="max-w-prose text-ink-dim">
          Test your racecraft: brake points, apexes, gears and throttle. Pick a track and kart,
          or roll the dice.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xs uppercase tracking-widest text-ink-dim">Track</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tracks.map((t) => {
            const on = t.id === trackId
            return (
              <Card
                key={t.id}
                interactive
                glow={on}
                onClick={() => setTrackId(t.id)}
                className={cn(
                  'flex flex-col gap-2 p-4',
                  on && 'bg-surface-2',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg text-ink">{t.name}</span>
                  <Badge tone={t.kind === 'real' ? 'accent' : 'neutral'}>
                    {t.kind === 'real' ? 'Real' : 'Drill'}
                  </Badge>
                </div>
                <p className="line-clamp-3 text-sm text-ink-dim">{t.description}</p>
                <span className="mt-auto font-display text-xs uppercase tracking-widest text-ink-faint tnum">
                  {Math.round(t.lapLengthM)} m · {t.corners.length} corners
                </span>
              </Card>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xs uppercase tracking-widest text-ink-dim">Kart</h2>
        <SegmentedControl options={MODE_OPTIONS} value={mode} onChange={setMode} />
      </section>

      <div className="flex flex-wrap gap-3">
        <Button
          variant="primary"
          size="lg"
          disabled={!trackId}
          onClick={() => trackId && onStart(trackId, mode)}
        >
          Start quiz
        </Button>
        <Button variant="outline" size="lg" onClick={startRandom}>
          Random
        </Button>
      </div>
    </div>
  )
}
