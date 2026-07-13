import type { Track, Mode, Sample, Corner, CornerCoaching } from '@/types/domain'

function nearestIndex(samples: Sample[], d: number): number {
  let best = 0
  let bestDiff = Infinity
  for (let i = 0; i < samples.length; i++) {
    const diff = Math.abs(samples[i].d - d)
    if (diff < bestDiff) {
      bestDiff = diff
      best = i
    }
  }
  return best
}

function buildLines(c: Corner, mode: Mode, trail: boolean): string[] {
  const lines: string[] = []

  // braking
  if (c.archetype === 'sweeper') {
    lines.push('Barely touch the brakes — a light brush or just a lift is enough.')
  } else if (c.archetype === 'hairpin') {
    lines.push('Brake hard and early, in a straight line, while the kart is still upright.')
  } else if (c.archetype === 'decreasingRadius') {
    lines.push('Brake early and stay patient — this corner keeps tightening, so wait for the exit before committing.')
  } else if (c.archetype === 'increasingRadius') {
    lines.push('Get your braking done while straight; the corner opens, so you can pick the throttle up early.')
  } else {
    lines.push('Get your braking done in a straight line before you turn in.')
  }

  // apex / line
  if (c.apexType === 'late') {
    lines.push('Use a LATE apex: sacrifice entry, turn in later, and open up the exit.')
  } else if (c.apexType === 'early') {
    lines.push('Use an EARLY apex and a wide, flowing arc to carry maximum speed.')
  } else {
    lines.push('Use a GEOMETRIC apex — one smooth arc with the least steering input.')
  }

  // archetype-specific technique
  if (c.archetype === 'doubleApex') {
    lines.push('Treat both apexes as ONE flowing corner — minimal steering keeps grip.')
  }
  if (c.archetype === 'chicane') {
    lines.push('Compromise the first part to nail the exit of the second — placement beats speed.')
  }
  if (c.archetype === 'decreasingRadius') {
    lines.push('The radius TIGHTENS to the apex — a late apex and a patient entry stop you running wide.')
  }
  if (c.archetype === 'increasingRadius') {
    lines.push('The radius OPENS through the corner — unwind early and feed in full throttle as it widens.')
  }

  // throttle
  lines.push(
    'Squeeze the throttle progressively from the apex; full throttle only once the kart is straight.',
  )

  // priority
  if (
    c.archetype === 'hairpin' ||
    c.archetype === 'ninetyDeg' ||
    c.archetype === 'decreasingRadius'
  ) {
    lines.push('This is exit-priority: protect your drive onto the next straight.')
  } else {
    lines.push("Momentum matters most here: keep it smooth and don't scrub speed.")
  }

  // gears
  if (mode === 'shifter') {
    lines.push('Downshift under braking with a throttle blip to rev-match each gear.')
    if (trail) {
      lines.push('You can trail a little brake past turn-in, bleeding off toward the apex.')
    }
  } else {
    lines.push('No gears to manage — let the engine breathe and keep your corner speed up.')
  }

  if (c.note) lines.push(c.note)
  return lines
}

/** Per-corner coaching, READ from the generated samples (never re-authored). */
export function deriveCoaching(
  track: Track,
  mode: Mode,
  samples: Sample[],
): CornerCoaching[] {
  const out: CornerCoaching[] = []
  const n = samples.length

  for (const c of track.corners) {
    const apexI = nearestIndex(samples, c.apex)
    const turnInI = nearestIndex(samples, c.turnIn)
    const trackOutI = nearestIndex(samples, c.trackOut)

    // braking onset: walk back from the apex while the brake is applied
    let onsetI = apexI
    let guard = 0
    while (guard++ < n) {
      const k = (onsetI - 1 + n) % n
      if (samples[k].brake > 4) onsetI = k
      else break
    }

    // peak brake from onset..apex
    let peak = 0
    let bi = onsetI
    guard = 0
    while (guard++ < n) {
      if (samples[bi].brake > peak) peak = samples[bi].brake
      if (bi === apexI) break
      bi = (bi + 1) % n
    }

    const trailBraking =
      mode === 'shifter' &&
      (c.archetype === 'hairpin' ||
        c.archetype === 'ninetyDeg' ||
        c.archetype === 'decreasingRadius')

    out.push({
      cornerId: c.id,
      name: c.name,
      archetype: c.archetype,
      apexType: c.apexType,
      direction: c.direction,
      brakeTargetPct: Math.round(peak),
      entrySpeed: Math.round(samples[onsetI].speed),
      apexSpeed: Math.round(samples[apexI].speed),
      exitSpeed: Math.round(samples[trackOutI].speed),
      gearAtApex: samples[apexI].gear,
      downshiftTo: mode === 'shifter' ? samples[turnInI].gear : undefined,
      trailBraking,
      brakingPoint: samples[onsetI].d,
      turnIn: c.turnIn,
      apex: c.apex,
      trackOut: c.trackOut,
      lines: buildLines(c, mode, trailBraking),
    })
  }
  return out
}
