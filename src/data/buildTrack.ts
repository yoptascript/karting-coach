import type {
  Track,
  Corner,
  ByMode,
  Archetype,
  ApexType,
  Direction,
  TrackKind,
  LinePoint,
} from '@/types/domain'
import { withCumulativeDistance } from '@/lib/geometry'

export interface RawCorner {
  /** Index into the control-point array whose position is the apex. */
  controlIndex: number
  id: string
  name: string
  archetype: Archetype
  apexType: ApexType
  direction: Direction
  radius: ByMode<number>
  apexSpeed: ByMode<number>
  gearAtApex: ByMode<number>
  /** Meters before apex where braking begins (visual marker). */
  brakeLead?: number
  /** Meters before apex where steering begins. */
  turnInLead?: number
  /** Meters after apex to full track-out. */
  trackOutLead?: number
  note?: string
  linkedToNext?: boolean
}

export interface TrackDef {
  id: string
  name: string
  kind: TrackKind
  description: string
  lapLengthM: number
  /** Closed loop of control points (smoothed; collinear runs stay straight). */
  control: { x: number; y: number }[]
  corners: RawCorner[]
  /** Samples generated per control segment (smoothness). */
  samplesPerSeg?: number
}

interface Pt {
  x: number
  y: number
}

function catmull(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const t2 = t * t
  const t3 = t2 * t
  return {
    x:
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y:
      0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * t +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  }
}

/** Sample a closed Catmull-Rom spline; control point i lands at output index i*k. */
function splineClosed(ctrl: Pt[], k: number): Pt[] {
  const n = ctrl.length
  const out: Pt[] = []
  for (let i = 0; i < n; i++) {
    const p0 = ctrl[(i - 1 + n) % n]
    const p1 = ctrl[i]
    const p2 = ctrl[(i + 1) % n]
    const p3 = ctrl[(i + 2) % n]
    for (let j = 0; j < k; j++) out.push(catmull(p0, p1, p2, p3, j / k))
  }
  return out
}

/** Turn an authoring def into a finalized Track (smoothed line + meter markers). */
export function buildTrack(def: TrackDef): Track {
  const k = def.samplesPerSeg ?? 14
  const raw = splineClosed(def.control, k)
  const line: LinePoint[] = withCumulativeDistance(raw, def.lapLengthM)
  const L = def.lapLengthM
  const clampD = (x: number) => Math.max(0.5, Math.min(L - 0.5, x))

  const corners: Corner[] = def.corners
    .map((rc): Corner => {
      const apexD = line[(rc.controlIndex * k) % line.length].d
      const brake = rc.brakeLead ?? 46
      // Turn-in must sit between the braking point and the apex, i.e. you always
      // finish braking BEFORE you steer. Cap the turn-in lead below the braking
      // lead so a small brakeLead (fast, light-braking corners) can never push
      // the braking marker past turn-in — preserving the documented ordering
      // brakingPoint < turnIn < apex < trackOut on every corner.
      const tin = Math.max(3, Math.min(rc.turnInLead ?? 20, brake - 4))
      const tout = rc.trackOutLead ?? 26
      return {
        id: rc.id,
        name: rc.name,
        archetype: rc.archetype,
        direction: rc.direction,
        apexType: rc.apexType,
        brakingPoint: clampD(apexD - brake),
        turnIn: clampD(apexD - tin),
        apex: clampD(apexD),
        trackOut: clampD(apexD + tout),
        radius: rc.radius,
        apexSpeed: rc.apexSpeed,
        gearAtApex: rc.gearAtApex,
        note: rc.note,
        linkedToNext: rc.linkedToNext,
      }
    })
    .sort((a, b) => a.apex - b.apex)

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const p of line) {
    if (p.x < minX) minX = p.x
    if (p.y < minY) minY = p.y
    if (p.x > maxX) maxX = p.x
    if (p.y > maxY) maxY = p.y
  }
  const pad = Math.max(maxX - minX, maxY - minY) * 0.08 + 10

  return {
    id: def.id,
    name: def.name,
    kind: def.kind,
    description: def.description,
    lapLengthM: L,
    viewBox: {
      minX: minX - pad,
      minY: minY - pad,
      width: maxX - minX + pad * 2,
      height: maxY - minY + pad * 2,
    },
    line,
    corners,
    startFinishD: 0,
  }
}
