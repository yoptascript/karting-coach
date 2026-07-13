import type { Track } from '@/types/domain'
import { monaco } from '@/data/tracks/monaco'
import { suzuka } from '@/data/tracks/suzuka'
import { silverstone } from '@/data/tracks/silverstone'
import { apexBendPark } from '@/data/tracks/apexBendPark'
import { momentumFlow } from '@/data/tracks/momentumFlow'
import { pfInternational } from '@/data/tracks/pfInternational'

export const tracks: Track[] = [
  monaco,
  suzuka,
  silverstone,
  apexBendPark,
  momentumFlow,
  pfInternational,
]

export function getTrack(id: string): Track | undefined {
  return tracks.find((t) => t.id === id)
}
