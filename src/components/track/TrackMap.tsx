import { useMemo, useRef } from 'react'
import type { MouseEvent } from 'react'
import type { CornerCoaching, Mode, Track } from '@/types/domain'
import type { LapPlayback } from '@/hooks/useLapPlayback'
import { useTelemetry } from '@/hooks/useTelemetry'
import { nearestDistanceOnLine } from '@/lib/geometry'
import { cn } from '@/components/ui/cn'
import { RacingLine } from './RacingLine'
import { CornerMarkers } from './CornerMarkers'
import { KartMarker } from './KartMarker'

interface TrackMapProps {
  track: Track
  mode: Mode
  coaching?: CornerCoaching[]
  playback?: LapPlayback
  activeCornerId?: string | null
  onCornerHover?: (id: string | null) => void
  /** Fires with the lap distance + snapped point of a click on the track. */
  onTrackClick?: (d: number, pt: { x: number; y: number }) => void
  interactive?: boolean
  /** Render the racing line faded (e.g. while a quiz overlay is primary). */
  dimLine?: boolean
  className?: string
}

/**
 * The composite track view: dark tarmac underlay, speed-colored racing line,
 * corner markers and (optionally) the live kart. The kart + markers are the
 * only elements that change after mount; everything else is memoized.
 */
export function TrackMap({
  track,
  mode,
  coaching,
  playback,
  activeCornerId,
  onCornerHover,
  onTrackClick,
  interactive,
  dimLine,
  className,
}: TrackMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const samples = useTelemetry(track, mode)
  const vb = track.viewBox

  // Tarmac underlay path — one closed polyline through the racing line.
  const tarmacPath = useMemo(() => {
    const pts = track.line
    if (pts.length === 0) return ''
    let d = `M ${pts[0].x} ${pts[0].y}`
    for (let i = 1; i < pts.length; i++) d += ` L ${pts[i].x} ${pts[i].y}`
    return d + ' Z'
  }, [track.line])

  // Stroke widths scale with the viewBox so proportions hold across tracks.
  const tarmacWidth = vb.width * 0.018 + 10
  const lineWidth = Math.max(4, vb.width * 0.007 + 3)

  const handleClick = (e: MouseEvent<SVGSVGElement>) => {
    if (!onTrackClick) return
    const svg = svgRef.current
    if (!svg) return
    const ctm = svg.getScreenCTM()
    if (!ctm) return
    const pt = new DOMPoint(e.clientX, e.clientY)
    const user = pt.matrixTransform(ctm.inverse())
    const hit = nearestDistanceOnLine(track.line, track.lapLengthM, user.x, user.y)
    onTrackClick(hit.d, { x: hit.x, y: hit.y })
  }

  const racingLine = useMemo(
    () => <RacingLine samples={samples} strokeWidth={lineWidth} />,
    [samples, lineWidth],
  )

  return (
    <svg
      ref={svgRef}
      viewBox={`${vb.minX} ${vb.minY} ${vb.width} ${vb.height}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`Track map of ${track.name}: ${track.corners.length} corners over ${Math.round(track.lapLengthM)} metres, with the ideal racing line and braking points.`}
      className={cn(
        'h-full w-full',
        (interactive || onTrackClick) && 'cursor-crosshair',
        className,
      )}
      onClick={onTrackClick ? handleClick : undefined}
    >
      {/* (a) Tarmac underlay. */}
      <path
        d={tarmacPath}
        fill="none"
        stroke="var(--color-surface-2)"
        strokeWidth={tarmacWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* (b) Racing line — dimmed when an overlay takes focus. */}
      {dimLine ? <g opacity={0.35}>{racingLine}</g> : racingLine}

      {/* (c) Corner markers. */}
      <CornerMarkers
        track={track}
        mode={mode}
        coaching={coaching}
        activeCornerId={activeCornerId}
        onHover={onCornerHover}
      />

      {/* (d) Live kart. */}
      {playback && <KartMarker playback={playback} track={track} />}
    </svg>
  )
}
