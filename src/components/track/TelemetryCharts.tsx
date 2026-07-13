import { memo, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'
import type { Corner, Mode, Sample, Units } from '@/types/domain'
import type { LapPlayback } from '@/hooks/useLapPlayback'
import { speedUnitLabel, toDisplaySpeed } from '@/lib/format'
import { cn } from '@/components/ui/cn'
import { ChartCursor } from './ChartCursor'

interface TelemetryChartsProps {
  samples: Sample[]
  mode: Mode
  units: Units
  playback: LapPlayback
  corners: Corner[]
  className?: string
}

/**
 * Shared across every chart so a single cursor lines up across the stack.
 * margin.left is 0 because the YAxis `width` (LEFT_INSET) is what reserves the
 * left gutter — in Recharts the plot origin is margin.left + axis width, so
 * keeping margin.left at 0 makes the plot start exactly at LEFT_INSET, which is
 * where the cursor is anchored.
 */
const LEFT_INSET = 44
const MARGIN = { top: 6, right: 12, left: 0, bottom: 2 } as const
const RIGHT_INSET = MARGIN.right

const GRID_STROKE = 'color-mix(in oklab, var(--color-line) 60%, transparent)'
const TICK = { fontSize: 9, fill: 'var(--color-ink-faint)' } as const

/** Small uppercase section label that sits above each chart. */
function ChartLabel({ children }: { children: ReactNode }) {
  return (
    <div className="px-1 pb-0.5 font-display text-[10px] uppercase tracking-widest text-ink-faint">
      {children}
    </div>
  )
}

/** Reference markers (braking + apex) drawn into the speed chart's children. */
function cornerMarkers(corners: Corner[]) {
  return corners.flatMap((c) => [
    <ReferenceLine
      key={`${c.id}-brake`}
      x={c.brakingPoint}
      stroke="var(--color-brake)"
      strokeOpacity={0.35}
      strokeWidth={1}
    />,
    <ReferenceLine
      key={`${c.id}-apex`}
      x={c.apex}
      stroke="var(--color-ink-faint)"
      strokeOpacity={0.45}
      strokeWidth={1}
      strokeDasharray="2 3"
    />,
  ])
}

/**
 * Memoized: the three recharts charts are expensive to re-render (hundreds of
 * points each) and none of their inputs change on corner hover / highlight, so
 * skip re-rendering unless the telemetry, mode, units, playback or corners
 * references actually change.
 */
export const TelemetryCharts = memo(function TelemetryCharts({
  samples,
  mode,
  units,
  playback,
  corners,
  className,
}: TelemetryChartsProps) {
  const lastD = samples.length > 0 ? samples[samples.length - 1].d : 0
  const xDomain: [number, number] = [0, lastD]
  const isShifter = mode === 'shifter'

  // Live "now" readout — updated imperatively per frame (no setState).
  const speedRef = useRef<HTMLSpanElement>(null)
  const throttleRef = useRef<HTMLSpanElement>(null)
  const brakeRef = useRef<HTMLSpanElement>(null)
  const gearRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const write = (s: Sample) => {
      if (speedRef.current) {
        speedRef.current.textContent = Math.round(
          toDisplaySpeed(s.speed, units),
        ).toString()
      }
      if (throttleRef.current) throttleRef.current.textContent = Math.round(s.throttle).toString()
      if (brakeRef.current) brakeRef.current.textContent = Math.round(s.brake).toString()
      if (gearRef.current) gearRef.current.textContent = s.gear > 0 ? s.gear.toString() : '–'
    }

    write(playback.getFrame().sample)
    const unsubscribe = playback.subscribe((f) => write(f.sample))
    return unsubscribe
  }, [playback, units])

  return (
    <div className={cn('relative flex flex-col gap-3', className)}>
      {/* Live readout chip */}
      <div className="pointer-events-none absolute top-0 right-0 z-20 flex items-center gap-3 rounded-bl-lg rounded-tr-xl border-b border-l border-line bg-surface-2/90 px-3 py-1.5 font-display text-xs backdrop-blur-sm">
        <span className="flex items-baseline gap-1 text-speed">
          <span ref={speedRef} className="tnum text-sm">
            0
          </span>
          <span className="text-[9px] text-ink-faint">{speedUnitLabel(units)}</span>
        </span>
        <span className="flex items-baseline gap-1 text-throttle">
          <span ref={throttleRef} className="tnum text-sm">
            0
          </span>
          <span className="text-[9px] text-ink-faint">thr</span>
        </span>
        <span className="flex items-baseline gap-1 text-brake">
          <span ref={brakeRef} className="tnum text-sm">
            0
          </span>
          <span className="text-[9px] text-ink-faint">brk</span>
        </span>
        {isShifter && (
          <span className="flex items-baseline gap-1 text-gear">
            <span ref={gearRef} className="tnum text-sm">
              –
            </span>
            <span className="text-[9px] text-ink-faint">gear</span>
          </span>
        )}
      </div>

      {/* SPEED */}
      <div>
        <ChartLabel>Speed ({speedUnitLabel(units)})</ChartLabel>
        <ResponsiveContainer width="100%" height={140}>
          <AreaChart data={samples} margin={MARGIN}>
            <CartesianGrid stroke={GRID_STROKE} strokeOpacity={0.4} vertical={false} />
            <XAxis
              dataKey="d"
              type="number"
              domain={xDomain}
              hide
              allowDataOverflow
            />
            <YAxis
              type="number"
              domain={['dataMin', 'dataMax']}
              width={LEFT_INSET}
              tick={TICK}
              tickLine={false}
              axisLine={false}
              tickCount={4}
              tickFormatter={(v: number) => Math.round(toDisplaySpeed(v, units)).toString()}
            />
            {cornerMarkers(corners)}
            <Area
              dataKey="speed"
              type="monotone"
              stroke="var(--color-speed)"
              strokeWidth={1.5}
              fill="color-mix(in oklab, var(--color-speed) 22%, transparent)"
              fillOpacity={1}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* PEDALS */}
      <div>
        <ChartLabel>Throttle / Brake (%)</ChartLabel>
        <ResponsiveContainer width="100%" height={110}>
          <AreaChart data={samples} margin={MARGIN}>
            <CartesianGrid stroke={GRID_STROKE} strokeOpacity={0.4} vertical={false} />
            <XAxis dataKey="d" type="number" domain={xDomain} hide allowDataOverflow />
            <YAxis
              type="number"
              domain={[0, 100]}
              width={LEFT_INSET}
              tick={TICK}
              tickLine={false}
              axisLine={false}
              ticks={[0, 50, 100]}
            />
            <Area
              dataKey="throttle"
              type="monotone"
              stroke="var(--color-throttle)"
              strokeWidth={1.5}
              fill="color-mix(in oklab, var(--color-throttle) 20%, transparent)"
              fillOpacity={1}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
            <Area
              dataKey="brake"
              type="monotone"
              stroke="var(--color-brake)"
              strokeWidth={1.5}
              fill="color-mix(in oklab, var(--color-brake) 20%, transparent)"
              fillOpacity={1}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* GEAR + RPM (shifter) or RPM only (single) */}
      <div>
        <ChartLabel>{isShifter ? 'Gear / RPM' : 'RPM'}</ChartLabel>
        <ResponsiveContainer width="100%" height={110}>
          {isShifter ? (
            <ComposedChart data={samples} margin={MARGIN}>
              <CartesianGrid stroke={GRID_STROKE} strokeOpacity={0.4} vertical={false} />
              <XAxis
                dataKey="d"
                type="number"
                domain={xDomain}
                tick={TICK}
                tickLine={false}
                axisLine={{ stroke: GRID_STROKE }}
                tickFormatter={(v: number) => `${Math.round(v)}m`}
                allowDataOverflow
              />
              <YAxis
                yAxisId="rpm"
                type="number"
                domain={['dataMin', 'dataMax']}
                width={LEFT_INSET}
                tick={TICK}
                tickLine={false}
                axisLine={false}
                tickCount={3}
                tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
              />
              <YAxis
                yAxisId="gear"
                type="number"
                domain={[0, 6]}
                orientation="right"
                width={24}
                tick={TICK}
                tickLine={false}
                axisLine={false}
                ticks={[1, 3, 6]}
                allowDecimals={false}
              />
              <Area
                yAxisId="rpm"
                dataKey="rpm"
                type="monotone"
                stroke="var(--color-rpm)"
                strokeWidth={1.25}
                fill="color-mix(in oklab, var(--color-rpm) 18%, transparent)"
                fillOpacity={1}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
              <Line
                yAxisId="gear"
                dataKey="gear"
                type="stepAfter"
                stroke="var(--color-gear)"
                strokeWidth={1.75}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          ) : (
            <AreaChart data={samples} margin={MARGIN}>
              <CartesianGrid stroke={GRID_STROKE} strokeOpacity={0.4} vertical={false} />
              <XAxis
                dataKey="d"
                type="number"
                domain={xDomain}
                tick={TICK}
                tickLine={false}
                axisLine={{ stroke: GRID_STROKE }}
                tickFormatter={(v: number) => `${Math.round(v)}m`}
                allowDataOverflow
              />
              <YAxis
                type="number"
                domain={['dataMin', 'dataMax']}
                width={LEFT_INSET}
                tick={TICK}
                tickLine={false}
                axisLine={false}
                tickCount={3}
                tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
              />
              <Area
                dataKey="rpm"
                type="monotone"
                stroke="var(--color-rpm)"
                strokeWidth={1.25}
                fill="color-mix(in oklab, var(--color-rpm) 18%, transparent)"
                fillOpacity={1}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      <ChartCursorOverlay playback={playback} />
    </div>
  )
})

/**
 * Wraps ChartCursor so the moving line spans the entire stacked-chart column.
 * The overlay itself is the `position:relative` context the cursor reads its
 * width from (it mirrors the shared chart margins via LEFT/RIGHT insets).
 */
function ChartCursorOverlay({ playback }: { playback: LapPlayback }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <ChartCursor playback={playback} leftInset={LEFT_INSET} rightInset={RIGHT_INSET} />
    </div>
  )
}
