import type { Archetype, CornerCoaching, Mode, Units } from '@/types/domain'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/components/ui/cn'
import { formatSpeed, speedUnitLabel } from '@/lib/format'

interface CornerListItemProps {
  coaching: CornerCoaching
  mode: Mode
  units: Units
  active: boolean
  onClick: () => void
}

const ARCHETYPE_LABEL: Record<Archetype, string> = {
  hairpin: 'Hairpin',
  sweeper: 'Sweeper',
  chicane: 'Chicane',
  doubleApex: 'Double apex',
  ninetyDeg: '90°',
  increasingRadius: 'Opening',
  decreasingRadius: 'Tightening',
}

/**
 * One selectable corner row in the coaching list: name, archetype badge,
 * apex type, apex speed and (shifter only) gear. Glows when active.
 */
export function CornerListItem({ coaching, mode, units, active, onClick }: CornerListItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition',
        active
          ? 'border-accent/50 bg-surface-2 shadow-glow'
          : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2',
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="truncate font-display text-sm text-ink">{coaching.name}</div>
        <div className="mt-1 flex items-center gap-2">
          <Badge tone={active ? 'accent' : 'neutral'}>
            {ARCHETYPE_LABEL[coaching.archetype]}
          </Badge>
          <span className="text-[10px] uppercase tracking-widest text-ink-faint">
            {coaching.apexType}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4">
        <div className="flex flex-col items-end">
          <span className="tnum font-display text-base leading-none text-speed">
            {formatSpeed(coaching.apexSpeed, units)}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-ink-faint">
            {speedUnitLabel(units)}
          </span>
        </div>
        {mode === 'shifter' && (
          <div className="flex flex-col items-end">
            <span className="tnum font-display text-base leading-none text-gear">
              G{coaching.gearAtApex}
            </span>
            <span className="text-[10px] uppercase tracking-widest text-ink-faint">
              gear
            </span>
          </div>
        )}
      </div>
    </button>
  )
}
