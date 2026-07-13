import { useMemo } from 'react'
import type { CornerCoaching, Corner, Mode, Track } from '@/types/domain'
import { pointAtDistance } from '@/lib/geometry'
import { apexColor } from '@/lib/colors'

interface CornerMarkersProps {
  track: Track
  mode: Mode
  coaching?: CornerCoaching[]
  activeCornerId?: string | null
  onHover?: (id: string | null) => void
}

interface MarkerGeom {
  corner: Corner
  brake: { x: number; y: number; heading: number }
  apex: { x: number; y: number }
  label: string
  fill: string
}

const APEX_R = 9 // base apex diamond half-size (viewBox units)
const BRAKE_R = 5 // braking tick half-length / dot radius

/**
 * Overlays each corner's braking point (red tick perpendicular to the line)
 * and apex (colored diamond + label). The active corner gets a glow ring.
 */
export function CornerMarkers({
  track,
  mode,
  coaching,
  activeCornerId,
  onHover,
}: CornerMarkersProps) {
  const markers = useMemo<MarkerGeom[]>(() => {
    return track.corners.map((corner) => {
      const c = coaching?.find((x) => x.cornerId === corner.id)
      const brakeD = c ? c.brakingPoint : corner.brakingPoint
      const brakePt = pointAtDistance(track.line, track.lapLengthM, brakeD)
      const apexPt = pointAtDistance(track.line, track.lapLengthM, corner.apex)
      const gear = corner.gearAtApex.shifter
      const label = mode === 'shifter' ? `${corner.name} · G${gear}` : corner.name
      return {
        corner,
        brake: { x: brakePt.x, y: brakePt.y, heading: brakePt.heading },
        apex: { x: apexPt.x, y: apexPt.y },
        label,
        fill: apexColor(corner.apexType),
      }
    })
  }, [track, mode, coaching])

  return (
    <g>
      {markers.map((m) => {
        const active = activeCornerId === m.corner.id
        // Tick perpendicular to travel direction at the braking point.
        const nx = -Math.sin(m.brake.heading)
        const ny = Math.cos(m.brake.heading)
        const tickLen = BRAKE_R * (active ? 2.2 : 1.6)
        const r = active ? APEX_R * 1.35 : APEX_R
        const charW = 6.2
        const labelW = m.label.length * charW + 10
        const labelH = 16
        const labelY = m.apex.y - r - 6

        return (
          <g
            key={m.corner.id}
            onMouseEnter={() => onHover?.(m.corner.id)}
            onMouseLeave={() => onHover?.(null)}
            style={{ cursor: 'pointer' }}
          >
            {/* Braking marker — red tick across the line. */}
            <line
              x1={m.brake.x - nx * tickLen}
              y1={m.brake.y - ny * tickLen}
              x2={m.brake.x + nx * tickLen}
              y2={m.brake.y + ny * tickLen}
              stroke="var(--color-brake)"
              strokeWidth={active ? 4 : 3}
              strokeLinecap="round"
            />
            <circle
              cx={m.brake.x}
              cy={m.brake.y}
              r={active ? 3 : 2.2}
              fill="var(--color-brake)"
            />

            {/* Glow ring on the active apex. */}
            {active && (
              <circle
                cx={m.apex.x}
                cy={m.apex.y}
                r={r + 6}
                fill={m.fill}
                opacity={0.18}
              />
            )}

            {/* Apex marker — diamond filled by apex-type color. */}
            <rect
              x={m.apex.x - r}
              y={m.apex.y - r}
              width={r * 2}
              height={r * 2}
              transform={`rotate(45 ${m.apex.x} ${m.apex.y})`}
              fill={m.fill}
              stroke="var(--color-bg)"
              strokeWidth={1.5}
              opacity={active ? 1 : 0.9}
            />

            {/* Label with faint backdrop for legibility. */}
            <rect
              x={m.apex.x - labelW / 2}
              y={labelY - labelH}
              width={labelW}
              height={labelH}
              rx={4}
              fill="var(--color-surface)"
              stroke="var(--color-line)"
              strokeWidth={1}
              opacity={active ? 0.95 : 0.75}
            />
            <text
              x={m.apex.x}
              y={labelY - labelH / 2}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={11}
              fill="var(--color-ink)"
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              {m.label}
            </text>
          </g>
        )
      })}
    </g>
  )
}
