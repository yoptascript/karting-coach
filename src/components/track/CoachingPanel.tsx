import type { CornerCoaching, Mode, Units } from '@/types/domain'
import { Panel } from '@/components/ui/Panel'
import { Stat } from '@/components/ui/Stat'
import { Badge } from '@/components/ui/Badge'
import { formatSpeed, speedUnitLabel } from '@/lib/format'
import { CornerListItem } from './CornerListItem'

interface CoachingPanelProps {
  coaching: CornerCoaching[]
  mode: Mode
  units: Units
  activeCornerId: string | null
  onSelectCorner: (id: string) => void
}

/**
 * The coaching column: a "NOW" callout for the selected corner (key targets as
 * Stats + technique bullets) followed by the full corner list. Selection is
 * controlled by the parent via activeCornerId / onSelectCorner.
 */
export function CoachingPanel({
  coaching,
  mode,
  units,
  activeCornerId,
  onSelectCorner,
}: CoachingPanelProps) {
  if (coaching.length === 0) {
    return (
      <Panel title="Coaching">
        <p className="text-sm text-ink-dim">No corners to coach on this track.</p>
      </Panel>
    )
  }

  const active =
    coaching.find((c) => c.cornerId === activeCornerId) ?? coaching[0]
  const isShifter = mode === 'shifter'
  const speedLabel = speedUnitLabel(units)

  return (
    <div className="flex flex-col gap-4">
      <Panel
        title={active.name}
        right={
          active.trailBraking ? <Badge tone="brake">Trail-brake</Badge> : undefined
        }
        bodyClassName="flex flex-col gap-4"
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat
            label="Brake"
            value={active.brakeTargetPct}
            unit="%"
            tone="brake"
          />
          <Stat
            label="Entry"
            value={formatSpeed(active.entrySpeed, units)}
            unit={speedLabel}
            tone="speed"
          />
          <Stat
            label="Apex"
            value={formatSpeed(active.apexSpeed, units)}
            unit={speedLabel}
            tone="speed"
          />
          <Stat
            label="Exit"
            value={formatSpeed(active.exitSpeed, units)}
            unit={speedLabel}
            tone="speed"
          />
          {isShifter && (
            <>
              <Stat label="Gear" value={`G${active.gearAtApex}`} tone="gear" />
              <Stat
                label="Downshift to"
                value={active.downshiftTo != null ? `G${active.downshiftTo}` : '—'}
                tone="gear"
              />
            </>
          )}
        </div>

        <ul className="flex flex-col gap-2">
          {active.lines.map((line, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-ink-dim">
              <span
                aria-hidden
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span className="leading-snug">{line}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Corners" bodyClassName="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {coaching.map((c) => (
          <CornerListItem
            key={c.cornerId}
            coaching={c}
            mode={mode}
            units={units}
            active={c.cornerId === activeCornerId}
            onClick={() => onSelectCorner(c.cornerId)}
          />
        ))}
      </Panel>
    </div>
  )
}
