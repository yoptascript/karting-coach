import { useState } from 'react'
import type {
  AnswerInput,
  AnswerResult,
  ClickTrackQuestion,
  Mode,
  Track,
} from '@/types/domain'
import { pointAtDistance } from '@/lib/geometry'
import { TrackMap } from '@/components/track/TrackMap'
import { Button } from '@/components/ui/Button'

interface QuestionClickTrackProps {
  track: Track
  mode: Mode
  question: ClickTrackQuestion
  revealed: boolean
  result: AnswerResult | null
  onAnswer: (a: AnswerInput) => void
}

/**
 * Click-on-track question. The racing line is dimmed (so its color ramp can't
 * leak the answer) and a click snaps to a lap distance. An absolutely-positioned
 * SVG overlay — sharing the track's viewBox + preserveAspectRatio so it lines up
 * pixel-for-pixel with the TrackMap — draws the user's pick and, after reveal,
 * the correct target plus its tolerance ring.
 */
export function QuestionClickTrack({
  track,
  mode,
  question,
  revealed,
  result,
  onAnswer,
}: QuestionClickTrackProps) {
  const [picked, setPicked] = useState<{ x: number; y: number; d: number } | null>(null)
  const vb = track.viewBox
  const sliderStep = Math.max(1, Math.round(track.lapLengthM / 400))

  const handleClick = (d: number, pt: { x: number; y: number }) => {
    if (revealed) return
    setPicked({ x: pt.x, y: pt.y, d })
  }

  const setFromDistance = (d: number) => {
    if (revealed) return
    const pt = pointAtDistance(track.line, track.lapLengthM, d)
    setPicked({ x: pt.x, y: pt.y, d })
  }

  const targetPt = revealed
    ? pointAtDistance(track.line, track.lapLengthM, question.targetD)
    : null

  // Tolerance ring radius in viewBox units: meters -> viewBox via lap scale.
  const ringR = (question.toleranceM / track.lapLengthM) * vb.width * 0.9
  const dot = Math.max(5, vb.width * 0.009)

  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg text-ink">{question.prompt}</p>

      <div className="relative w-full overflow-hidden rounded-xl border border-line bg-bg">
        <TrackMap
          track={track}
          mode={mode}
          interactive
          dimLine
          onTrackClick={handleClick}
          className="aspect-[4/3]"
        />

        {/* Coordinate-matched overlay for the pick + target markers. */}
        <svg
          viewBox={`${vb.minX} ${vb.minY} ${vb.width} ${vb.height}`}
          preserveAspectRatio="xMidYMid meet"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Correct target + tolerance ring (revealed only). */}
          {targetPt && (
            <g>
              <circle
                cx={targetPt.x}
                cy={targetPt.y}
                r={ringR}
                fill="var(--color-throttle)"
                opacity={0.12}
              />
              <circle
                cx={targetPt.x}
                cy={targetPt.y}
                r={ringR}
                fill="none"
                stroke="var(--color-throttle)"
                strokeWidth={Math.max(1.5, vb.width * 0.0025)}
                strokeDasharray="6 5"
                opacity={0.7}
              />
              <circle
                cx={targetPt.x}
                cy={targetPt.y}
                r={dot}
                fill="var(--color-throttle)"
                stroke="var(--color-bg)"
                strokeWidth={2}
              />
            </g>
          )}

          {/* User's clicked point. */}
          {picked && (
            <g>
              <circle
                cx={picked.x}
                cy={picked.y}
                r={revealed ? dot * 0.85 : dot}
                fill={revealed ? 'var(--color-gear)' : 'var(--color-accent)'}
                stroke="var(--color-bg)"
                strokeWidth={2}
              />
              {!revealed && (
                <circle
                  cx={picked.x}
                  cy={picked.y}
                  r={dot + 4}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth={2}
                  opacity={0.6}
                />
              )}
            </g>
          )}
        </svg>

        {/* Legend (revealed). */}
        {revealed && (
          <div className="absolute bottom-2 left-2 flex flex-col gap-1 rounded-md border border-line bg-surface/90 px-2.5 py-1.5 text-xs backdrop-blur">
            <span className="flex items-center gap-1.5 text-ink-dim">
              <span className="h-2.5 w-2.5 rounded-full bg-throttle" />
              Target
            </span>
            <span className="flex items-center gap-1.5 text-ink-dim">
              <span className="h-2.5 w-2.5 rounded-full bg-gear" />
              Your pick
            </span>
          </div>
        )}
      </div>

      {/* Keyboard/touch alternative to clicking the map: scrub the marker along
          the lap by distance. Arrow keys nudge it one step at a time. */}
      {!revealed && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`marker-${question.id}`}
            className="font-display text-[10px] uppercase tracking-widest text-ink-faint"
          >
            Or set the marker by distance{picked ? ` — ${Math.round(picked.d)} m` : ''}
          </label>
          <input
            id={`marker-${question.id}`}
            type="range"
            min={0}
            max={Math.round(track.lapLengthM)}
            step={sliderStep}
            value={picked ? Math.round(picked.d) : 0}
            onChange={(e) => setFromDistance(Number(e.target.value))}
            aria-label={`Marker position along the lap in metres from the start line. ${question.prompt}`}
            aria-valuetext={picked ? `${Math.round(picked.d)} metres` : 'not placed'}
            className="h-2 w-full cursor-pointer rounded-full bg-surface-2 outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            style={{ accentColor: 'var(--color-accent)' }}
          />
        </div>
      )}

      {!revealed ? (
        <Button
          variant="primary"
          size="lg"
          disabled={!picked}
          onClick={() => picked && onAnswer({ kind: 'clickTrack', d: picked.d })}
        >
          {picked ? 'Submit' : 'Click the track or use the slider to place your marker'}
        </Button>
      ) : (
        result && <p className="text-sm text-ink-faint">{result.detail}</p>
      )}
    </div>
  )
}
