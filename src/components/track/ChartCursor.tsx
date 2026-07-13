import { useEffect, useRef } from 'react'
import type { LapPlayback } from '@/hooks/useLapPlayback'

interface ChartCursorProps {
  playback: LapPlayback
  /** Left axis gutter (px) shared by every chart's margin.left. */
  leftInset: number
  /** Right margin (px) shared by every chart's margin.right. */
  rightInset: number
}

/**
 * Full-height vertical scan line that tracks the playback head across the
 * stacked telemetry charts. Lives inside a `position:relative` parent that
 * spans the whole chart stack. Uses the 60fps pattern — never calls setState;
 * each frame it mutates the line's transform directly off the playback store.
 */
export function ChartCursor({ playback, leftInset, rightInset }: ChartCursorProps) {
  const lineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = lineRef.current
    if (!node) return

    const place = (progress: number) => {
      const parent = node.parentElement
      const parentWidth = parent ? parent.clientWidth : 0
      const plotWidth = parentWidth - leftInset - rightInset
      const x = leftInset + progress * (plotWidth > 0 ? plotWidth : 0)
      node.style.transform = `translateX(${x}px)`
    }

    place(playback.getFrame().progress)
    const unsubscribe = playback.subscribe((f) => place(f.progress))
    return unsubscribe
  }, [playback, leftInset, rightInset])

  return (
    <div
      ref={lineRef}
      aria-hidden
      className="pointer-events-none absolute top-0 bottom-0 left-0 w-[1.5px] -translate-x-1/2 will-change-transform"
      style={{
        backgroundColor: 'var(--color-speed)',
        boxShadow: '0 0 6px color-mix(in oklab, var(--color-speed) 70%, transparent)',
      }}
    />
  )
}
