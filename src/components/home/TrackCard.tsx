import { Link } from 'react-router-dom'
import type { Mode, Track } from '@/types/domain'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Stat } from '@/components/ui/Stat'
import { MiniMap } from './MiniMap'

interface TrackCardProps {
  track: Track
  mode: Mode
}

/**
 * A clickable preview tile for one track: layout silhouette, name, a
 * kind badge, the description, and a footer of headline figures. Links
 * through to the track lab. Hover lifts via the interactive Card.
 */
export function TrackCard({ track, mode }: TrackCardProps) {
  const isReal = track.kind === 'real'

  return (
    <Link to={`/track/${track.id}`} className="block">
      <Card interactive className="flex h-full flex-col overflow-hidden p-4">
        <div className="aspect-[4/3] overflow-hidden rounded-lg bg-bg">
          <MiniMap track={track} className="h-full w-full" />
        </div>

        <div className="mt-4 flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-tight text-ink">{track.name}</h3>
          <Badge tone={isReal ? 'accent' : 'neutral'}>
            {isReal ? 'Real layout' : 'Archetype'}
          </Badge>
        </div>

        <p className="mt-2 line-clamp-2 text-sm text-ink-dim">{track.description}</p>

        <div className="mt-auto grid grid-cols-3 gap-2 border-t border-line pt-4">
          <Stat label="Lap" value={track.lapLengthM} unit="m" />
          <Stat label="Corners" value={track.corners.length} />
          <Stat label="Mode" value={mode === 'shifter' ? 'Shifter' : 'Single'} tone="speed" />
        </div>
      </Card>
    </Link>
  )
}
