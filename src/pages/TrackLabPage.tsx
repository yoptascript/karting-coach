import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import type { Track, Mode, Units } from '@/types/domain'
import { getTrack } from '@/data'
import { useSettings } from '@/state/useSettings'
import { useTelemetry } from '@/hooks/useTelemetry'
import { useLapPlayback } from '@/hooks/useLapPlayback'
import { deriveCoaching } from '@/lib/coaching'
import { TrackMap } from '@/components/track/TrackMap'
import { PlaybackControls } from '@/components/track/PlaybackControls'
import { TelemetryCharts } from '@/components/track/TelemetryCharts'
import { CoachingPanel } from '@/components/track/CoachingPanel'
import { Badge } from '@/components/ui/Badge'
import { SegmentedControl } from '@/components/ui/SegmentedControl'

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

  const [activeCornerId, setActiveCornerId] = useState<string | null>(
    track.corners[0]?.id ?? null,
  )
  const activeRef = useRef(activeCornerId)
  activeRef.current = activeCornerId

  // Highlight the corner the kart is in / approaching — only on change.
  useEffect(() => {
    return playback.subscribe((f) => {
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
      if (pick && pick !== activeRef.current) {
        activeRef.current = pick
        setActiveCornerId(pick)
      }
    })
  }, [playback, track])

  // Auto-play when entering the POV view so the lap drives itself.
  useEffect(() => {
    if (view === 'pov') playback.play()
  }, [view, playback])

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
          {track.lapLengthM} m · {track.corners.length} corners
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
