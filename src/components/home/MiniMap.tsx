import { useMemo } from 'react'
import type { Track } from '@/types/domain'

interface MiniMapProps {
  track: Track
  className?: string
}

/**
 * A small, static silhouette of a track: the tarmac as a thick dark stroke
 * with the racing line drawn thinner on top in the speed color. No telemetry,
 * no interactivity — it just fills its container and previews the layout.
 */
export function MiniMap({ track, className }: MiniMapProps) {
  const d = useMemo(() => {
    const pts = track.line
    if (pts.length === 0) return ''
    let path = `M${pts[0].x} ${pts[0].y}`
    for (let i = 1; i < pts.length; i++) {
      path += `L${pts[i].x} ${pts[i].y}`
    }
    return `${path}Z`
  }, [track.line])

  const { minX, minY, width, height } = track.viewBox

  if (!d) return null

  return (
    <svg
      viewBox={`${minX} ${minY} ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      className={className}
      role="img"
      aria-label={`${track.name} layout`}
    >
      {/* Tarmac base — thick, dim. */}
      <path
        d={d}
        fill="none"
        stroke="var(--color-surface-2)"
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Racing line on top — thin, speed-tinted. */}
      <path
        d={d}
        fill="none"
        stroke="var(--color-speed)"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.7}
      />
    </svg>
  )
}
