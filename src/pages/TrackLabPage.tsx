import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import type { Track, Mode, Units } from '@/types/domain'
import { getTrack } from '@/data'
import { useSettings } from '@/state/useSettings'
import { useTelemetry } from '@/hooks/useTelemetry'
import { useLapPlayback } from '@/hooks/useLapPlayback'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { deriveCoaching } from '@/lib/coaching'
import { TrackMap } from '@/components/track/TrackMap'
import { PlaybackControls } from '@/components/track/PlaybackControls'
import { TelemetryCharts } from '@/components/track/TelemetryCharts'
import { CoachingPanel } from '@/components/track/CoachingPanel'
import { Badge } from '@/components/ui/Badge'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { formatLapTime } from '@/lib/format'

const PovView = lazy(() => import('@/components/pov/PovView'))

type View = 'map' | 'pov'

export function TrackLabPage() {
  const { id } = useParams()
  const track = id ? getTrack(id) : undefined
  const mode = useSettings((s) => s.mode)
  const units = useSettings((s) => s.units)

  if (!track) return <Navigate to="/" replace />
  return <Lab key={track.id} track={track} mode={mode} units={units} />
}

function Lab({ track, mode, units }: { track: Track; mode: Mode; units: Units }) {
  const samples = useTelemetry(track, mode)
  const playback = useLapPlayback(samples)
  const coaching = useMemo(() => deriveCoaching(track, mode, samples), [track, mode, samples])
  const [view, setView] = useState<View>('map')
  const reducedMotion = usePrefersReducedMotion()

  // Warm the (heavy) 3D POV chunk while idle so switching to it feels instant.
  useEffect(() => {
    const load = () => void import('@/components/pov/PovView')
    const idle = window as unknown as {
      requestIdleCallback?: (cb: () => void) => number
      cancelIdleCallback?: (handle: number) => void
    }
    if (idle.requestIdleCallback) {
      const handle = idle.requestIdleCallback(load)
      return () => idle.cancelIdleCallback?.(handle)
    }
    const handle = setTimeout(load, 1500)
    return () => clearTimeout(handle)
  }, [])

  const [activeCornerId, setActiveCornerId] = useState<string | null>(
    track.corners[0]?.id ?? null,
  )

  // Highlight the corner the kart is in / approaching — only on change. The
  // subscription depends on the stable `subscribe` callback (not the whole
  // playback object) so it isn't torn down on every play/pause/speed change.
  const subscribe = playback.subscribe
  useEffect(() => {
    let last: string | null = null
    return subscribe((f) => {
      const d = f.d
      let pick: string | null = null
      for (const c of track.corners) {
        if (d >= c.brakingPoint && d <= c.trackOut) {
          pick = c.id
          break
        }
      }
      if (!pick) {
        let bestGap = Infinity
        for (const c of track.corners) {
          let gap = c.apex - d
          if (gap < 0) gap += track.lapLengthM
          if (gap < bestGap) {
            bestGap = gap
            pick = c.id
          }
        }
      }
      if (pick && pick !== last) {
        last = pick
        setActiveCornerId(pick)
      }
    })
  }, [subscribe, track])

  // Auto-play once when entering the POV view, unless the user prefers reduced
  // motion. Depends on the stable `play` callback (not the whole playback
  // object) so pausing in POV doesn't immediately re-trigger playback.
  const play = playback.play
  useEffect(() => {
    if (view === 'pov' && !reducedMotion) play()
  }, [view, play, reducedMotion])

  const selectCorner = (cid: string) => {
    setActiveCornerId(cid)
    const c = track.corners.find((x) => x.id === cid)
    if (c) playback.seekToDistance(c.brakingPoint)
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl text-ink">{track.name}</h1>
        <Badge tone={track.kind === 'real' ? 'accent' : 'neutral'}>
          {track.kind === 'real' ? 'Real circuit' : 'Archetype'}
        </Badge>
        <span className="text-sm text-ink-faint">
          {track.lapLengthM} m · {track.corners.length} corners · ideal lap{' '}
          <span className="tnum text-ink-dim">{formatLapTime(playback.lapTime)}</span>
        </span>
        {track.kind === 'real' && <Badge tone="speed">Illustrative telemetry</Badge>}
        <div className="ml-auto">
          <SegmentedControl<View>
            options={[
              { value: 'map', label: 'Top-down' },
              { value: 'pov', label: 'POV drive' },
            ]}
            value={view}
            onChange={setView}
            size="sm"
            ariaLabel="Track view"
          />
        </div>
      </header>

      {/* Track view + telemetry side-by-side so both fit on screen at once. */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(340px,40%)]">
        <div className="flex flex-col gap-3">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-line bg-surface shadow-card">
            {view === 'map' ? (
              <TrackMap
                track={track}
                mode={mode}
                coaching={coaching}
                playback={playback}
                activeCornerId={activeCornerId}
                onCornerHover={(cid) => cid && setActiveCornerId(cid)}
              />
            ) : (
              <Suspense
                fallback={
                  <div className="grid h-full w-full place-items-center text-sm text-ink-dim">
                    Loading 3D view…
                  </div>
                }
              >
                <PovView
                  track={track}
                  mode={mode}
                  units={units}
                  playback={playback}
                  coaching={coaching}
                  reducedMotion={reducedMotion}
                />
              </Suspense>
            )}
          </div>
          <PlaybackControls playback={playback} />
        </div>

        <div className="rounded-xl border border-line bg-surface p-3 shadow-card">
          <TelemetryCharts
            samples={samples}
            mode={mode}
            units={units}
            playback={playback}
            corners={track.corners}
          />
        </div>
      </div>

      <CoachingPanel
        coaching={coaching}
        mode={mode}
        units={units}
        activeCornerId={activeCornerId}
        onSelectCorner={selectCorner}
      />
    </div>
  )
}
