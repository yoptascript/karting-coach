import * as THREE from 'three'
import type { Track } from '@/types/domain'

/**
 * A metric 3D curve derived from a track's racing line, for the POV view.
 * The 2D line (viewBox units) is centered and scaled to meters (using the
 * known lap length), then laid flat on the ground plane (XZ, y = 0).
 */
export interface TrackCurve {
  curve: THREE.CatmullRomCurve3
  length: number // ~ lapLengthM
  roadWidth: number // meters
}

export function buildTrackCurve(track: Track, roadWidth = 10): TrackCurve {
  const pts = track.line

  // perimeter in viewBox units -> meters-per-unit scale
  let perim = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    perim += Math.hypot(b.x - a.x, b.y - a.y)
  }
  const scale = perim > 0 ? track.lapLengthM / perim : 1

  // center on the bounding-box midpoint
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const p of pts) {
    minX = Math.min(minX, p.x)
    minY = Math.min(minY, p.y)
    maxX = Math.max(maxX, p.x)
    maxY = Math.max(maxY, p.y)
  }
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2

  // decimate to ~160 control points for a light arc-length LUT
  const stepN = Math.max(1, Math.floor(pts.length / 160))
  const v: THREE.Vector3[] = []
  for (let i = 0; i < pts.length; i += stepN) {
    const p = pts[i]
    v.push(new THREE.Vector3((p.x - cx) * scale, 0, (p.y - cy) * scale))
  }

  const curve = new THREE.CatmullRomCurve3(v, true, 'catmullrom', 0.5)
  return { curve, length: curve.getLength(), roadWidth }
}

/** Normalize a lap distance (m) to a curve parameter u in [0,1). */
export function uAt(tc: TrackCurve, distM: number): number {
  const L = tc.length
  return (((distM % L) + L) % L) / L
}
