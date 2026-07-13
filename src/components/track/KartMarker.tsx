import { useEffect, useRef } from 'react'
import type { LapPlayback } from '@/hooks/useLapPlayback'
import type { Track } from '@/types/domain'

interface KartMarkerProps {
  playback: LapPlayback
  track: Track
}

/**
 * The moving kart glyph. Pointed along +x at rest; driven entirely by the
 * playback store via direct DOM mutation (no per-frame React state) so it can
 * run at 60fps while the rest of the SVG tree stays static.
 */
export function KartMarker({ playback, track }: KartMarkerProps) {
  const gRef = useRef<SVGGElement | null>(null)

  // Size the glyph relative to the track so it reads on big and small maps.
  const scale = Math.max(track.viewBox.width, track.viewBox.height) / 900
  const half = 9 * scale // half-length of the chevron

  useEffect(() => {
    const node = gRef.current
    if (!node) return
    const apply = (x: number, y: number, heading: number) => {
      node.setAttribute(
        'transform',
        `translate(${x} ${y}) rotate(${(heading * 180) / Math.PI})`,
      )
    }
    const f0 = playback.getFrame()
    apply(f0.sample.x, f0.sample.y, f0.sample.heading)
    const unsubscribe = playback.subscribe((f) => {
      apply(f.sample.x, f.sample.y, f.sample.heading)
    })
    return unsubscribe
  }, [playback])

  // Rounded chevron pointing toward +x, centered on origin.
  const path = `M ${half} 0 L ${-half * 0.7} ${-half * 0.85} L ${-half * 0.35} 0 L ${-half * 0.7} ${half * 0.85} Z`

  return (
    <g ref={gRef}>
      {/* Soft glow halo. */}
      <circle r={half * 1.6} fill="var(--color-accent)" opacity={0.18} />
      <path
        d={path}
        fill="var(--color-accent)"
        stroke="var(--color-bg)"
        strokeWidth={1.2 * scale}
        strokeLinejoin="round"
      />
    </g>
  )
}
