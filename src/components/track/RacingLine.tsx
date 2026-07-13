import { useMemo } from 'react'
import type { Sample } from '@/types/domain'
import { speedToColor } from '@/lib/colors'

interface RacingLineProps {
  samples: Sample[]
  /** Width of the colored line; the glow sits underneath at ~2.4x. */
  strokeWidth?: number
}

interface Segment {
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
}

/**
 * The racing line as a chain of short, individually-colored segments — each
 * tinted by the kart's speed at that point (red = slow, green = fast). A
 * thicker, low-opacity copy underneath fakes a soft glow without a filter.
 */
export function RacingLine({ samples, strokeWidth = 6 }: RacingLineProps) {
  const segments = useMemo<Segment[]>(() => {
    const n = samples.length
    if (n < 2) return []
    let min = Infinity
    let max = -Infinity
    for (const s of samples) {
      if (s.speed < min) min = s.speed
      if (s.speed > max) max = s.speed
    }
    const out: Segment[] = []
    for (let i = 0; i < n; i++) {
      const a = samples[i]
      const b = samples[(i + 1) % n] // wrap last -> first to close the loop
      out.push({
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        // Color by the segment's leading sample for a continuous ramp.
        color: speedToColor(a.speed, min, max),
      })
    }
    return out
  }, [samples])

  if (segments.length === 0) return null

  const glowWidth = strokeWidth * 2.4

  return (
    <g>
      {/* Underlay glow — same geometry, fatter + translucent. */}
      <g opacity={0.25}>
        {segments.map((s, i) => (
          <line
            key={`g-${i}`}
            x1={s.x1}
            y1={s.y1}
            x2={s.x2}
            y2={s.y2}
            stroke={s.color}
            strokeWidth={glowWidth}
            strokeLinecap="round"
          />
        ))}
      </g>
      {/* Crisp colored line on top. */}
      <g>
        {segments.map((s, i) => (
          <line
            key={`l-${i}`}
            x1={s.x1}
            y1={s.y1}
            x2={s.x2}
            y2={s.y2}
            stroke={s.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        ))}
      </g>
    </g>
  )
}
