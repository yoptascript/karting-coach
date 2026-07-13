import { useEffect, useRef } from 'react'
import type { LapPlayback } from '@/hooks/useLapPlayback'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/SegmentedControl'

interface PlaybackControlsProps {
  playback: LapPlayback
}

const SPEED_OPTIONS = [
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
]

/**
 * Transport bar for the lap: play/pause, a 0.5/1/2× speed selector and a
 * scrubber. The scrubber is driven by the playback store at 60fps via direct
 * DOM mutation (no per-frame React state) and writes back through
 * seekToProgress while the user drags it.
 */
export function PlaybackControls({ playback }: PlaybackControlsProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  // Advance the scrubber thumb each frame without re-rendering React.
  useEffect(() => {
    const node = inputRef.current
    if (!node) return
    const place = (progress: number) => {
      node.value = String(Math.round(progress * 1000))
    }
    place(playback.getFrame().progress)
    const unsubscribe = playback.subscribe((f) => place(f.progress))
    return unsubscribe
  }, [playback])

  const playing = playback.isPlaying

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="primary"
        size="sm"
        onClick={playback.toggle}
        aria-label={playing ? 'Pause' : 'Play'}
        aria-pressed={playing}
        className="w-10 shrink-0 px-0"
      >
        <span aria-hidden className="text-base leading-none">
          {playing ? '❚❚' : '▶'}
        </span>
      </Button>

      <input
        ref={inputRef}
        type="range"
        min={0}
        max={1000}
        step={1}
        defaultValue={0}
        aria-label="Lap position"
        onChange={(e) => playback.seekToProgress(Number(e.target.value) / 1000)}
        className="lap-scrubber h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-surface-2 outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        style={{ accentColor: 'var(--color-accent)' }}
      />

      <SegmentedControl<number>
        options={SPEED_OPTIONS}
        value={playback.speed}
        onChange={playback.setSpeed}
        size="sm"
        className="shrink-0"
        ariaLabel="Playback speed"
      />

      <style>{`
        .lap-scrubber::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 9999px;
          background: var(--color-accent);
          border: 2px solid var(--color-bg);
          box-shadow: var(--shadow-glow);
          cursor: pointer;
        }
        .lap-scrubber::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 9999px;
          background: var(--color-accent);
          border: 2px solid var(--color-bg);
          box-shadow: var(--shadow-glow);
          cursor: pointer;
        }
      `}</style>
    </div>
  )
}
