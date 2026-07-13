import { useMemo } from 'react'
import type { Track, Mode, Sample } from '@/types/domain'
import { generateTelemetry } from '@/lib/telemetry'

// Telemetry is a pure, deterministic function of (track, mode) and every track
// page mounts several consumers of it (page, map, charts). Cache by key so the
// heavy generation runs once per track+mode across the whole app, and every
// consumer shares one stable array reference (which also aids memoization).
const cache = new Map<string, Sample[]>()

export function getTelemetry(track: Track, mode: Mode): Sample[] {
  const key = `${track.id}:${mode}`
  let s = cache.get(key)
  if (!s) {
    s = generateTelemetry(track, mode)
    cache.set(key, s)
  }
  return s
}

/** Memoized telemetry for a track + mode (regenerates only when either changes). */
export function useTelemetry(track: Track, mode: Mode): Sample[] {
  return useMemo(() => getTelemetry(track, mode), [track, mode])
}
