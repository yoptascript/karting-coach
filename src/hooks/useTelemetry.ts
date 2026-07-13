import { useMemo } from 'react'
import type { Track, Mode, Sample } from '@/types/domain'
import { generateTelemetry } from '@/lib/telemetry'

/** Memoized telemetry for a track + mode (regenerates only when either changes). */
export function useTelemetry(track: Track, mode: Mode): Sample[] {
  return useMemo(() => generateTelemetry(track, mode), [track, mode])
}
