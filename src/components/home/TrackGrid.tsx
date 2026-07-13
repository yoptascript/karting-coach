import type { Mode, Track } from '@/types/domain'
import { TrackCard } from './TrackCard'

interface TrackGridProps {
  tracks: Track[]
  mode: Mode
}

/** Responsive grid of track preview cards. */
export function TrackGrid({ tracks, mode }: TrackGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {tracks.map((t) => (
        <TrackCard key={t.id} track={t} mode={mode} />
      ))}
    </div>
  )
}
