import { Link } from 'react-router-dom'
import { tracks } from '@/data'
import { useSettings } from '@/state/useSettings'
import { TrackGrid } from '@/components/home/TrackGrid'
import { Button } from '@/components/ui/Button'

export function HomePage() {
  const mode = useSettings((s) => s.mode)
  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-xl border border-line bg-surface p-8 shadow-card lg:p-12">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-speed">
          Telemetry-driven karting coach
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl leading-tight text-ink lg:text-5xl">
          Learn the racing line, braking points and gears — corner by corner.
        </h1>
        <p className="mt-4 max-w-2xl text-ink-dim">
          Watch the ideal lap play out with full telemetry, see exactly where to brake, how hard,
          where to get back on the throttle and which gear to be in — then test yourself with
          interactive corner quizzes. Switch between single-speed and shifter karts any time.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/track/${tracks[0].id}`}>
            <Button variant="primary" size="lg">
              Explore a track
            </Button>
          </Link>
          <Link to="/quiz">
            <Button variant="outline" size="lg">
              Take a quiz
            </Button>
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg uppercase tracking-widest text-ink-dim">Tracks</h2>
          <span className="text-sm text-ink-faint">
            {mode === 'shifter' ? 'Shifter (6-speed)' : 'Single-speed'} selected
          </span>
        </div>
        <TrackGrid tracks={tracks} mode={mode} />
      </section>
    </div>
  )
}
