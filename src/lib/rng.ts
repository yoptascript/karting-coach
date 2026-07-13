/**
 * Deterministic, index-seeded pseudo-noise in [-1, 1].
 * Used for cosmetic jitter so telemetry traces look organic without
 * Math.random (which would break determinism / snapshot tests).
 */
export function noise(i: number, salt = 0): number {
  let h = (Math.trunc(i) * 2654435761 + Math.trunc(salt) * 40503) >>> 0
  h ^= h >>> 15
  h = (h * 2246822519) >>> 0
  h ^= h >>> 13
  h = (h * 3266489917) >>> 0
  h ^= h >>> 16
  return (h >>> 0) / 4294967295 * 2 - 1
}
