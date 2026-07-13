import { buildTrack } from '@/data/buildTrack'

/**
 * PF International-style — a recognizable club-circuit silhouette: a long
 * straight into a stop-and-go hairpin complex, a fast kink, linked esses and
 * a tight final hairpin onto the straight. Telemetry is ILLUSTRATIVE.
 */
export const pfInternational = buildTrack({
  id: 'pf-international',
  name: 'PF International (style)',
  kind: 'real',
  description:
    'Inspired by a classic UK club layout: a long straight, a stop-go hairpin complex, a flat-out kink and a tight final hairpin. Telemetry is illustrative / approximate.',
  lapLengthM: 1380,
  samplesPerSeg: 14,
  control: [
    { x: 160, y: 700 }, // 0 S/F long main straight
    { x: 520, y: 712 }, // 1 straight
    { x: 900, y: 708 }, // 2 straight
    { x: 1140, y: 690 }, // 3 straight end
    { x: 1232, y: 600 }, // 4 T1 entry
    { x: 1210, y: 500 }, // 5 T1 apex (hairpin right)
    { x: 1120, y: 470 }, // 6 exit
    { x: 1182, y: 380 }, // 7 T2 apex (90° right)
    { x: 1120, y: 280 }, // 8 link
    { x: 1172, y: 190 }, // 9 T3 apex (hairpin right)
    { x: 1040, y: 150 }, // 10 exit
    { x: 880, y: 178 }, // 11 T4 apex (fast kink left)
    { x: 700, y: 150 }, // 12 link
    { x: 560, y: 200 }, // 13 T5a esses (right)
    { x: 470, y: 150 }, // 14 T5b esses (left)
    { x: 330, y: 230 }, // 15 T6 apex (90° left)
    { x: 200, y: 400 }, // 16 T7 apex (final hairpin left)
    { x: 140, y: 560 }, // 17 sweep to S/F
  ],
  corners: [
    {
      controlIndex: 5,
      id: 't1',
      name: 'Turn 1 — Hairpin',
      archetype: 'hairpin',
      apexType: 'late',
      direction: 'right',
      radius: { single: 11, shifter: 12 },
      apexSpeed: { single: 40, shifter: 54 },
      gearAtApex: { single: 0, shifter: 1 },
      brakeLead: 56,
      note: 'Heavy braking off the long straight — the prime overtaking spot.',
    },
    {
      controlIndex: 7,
      id: 't2',
      name: 'Turn 2',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'right',
      radius: { single: 15, shifter: 17 },
      apexSpeed: { single: 58, shifter: 76 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 40,
    },
    {
      controlIndex: 9,
      id: 't3',
      name: 'Turn 3 — Hairpin',
      archetype: 'hairpin',
      apexType: 'late',
      direction: 'right',
      radius: { single: 10, shifter: 11 },
      apexSpeed: { single: 36, shifter: 50 },
      gearAtApex: { single: 0, shifter: 1 },
      brakeLead: 50,
    },
    {
      controlIndex: 11,
      id: 't4',
      name: 'Turn 4 — Kink',
      archetype: 'sweeper',
      apexType: 'early',
      direction: 'left',
      radius: { single: 36, shifter: 42 },
      apexSpeed: { single: 88, shifter: 110 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 14,
    },
    {
      controlIndex: 13,
      id: 't5a',
      name: 'Turn 5 (Esses in)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 18, shifter: 21 },
      apexSpeed: { single: 62, shifter: 82 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 26,
      linkedToNext: true,
    },
    {
      controlIndex: 14,
      id: 't5b',
      name: 'Turn 5 (Esses out)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 18, shifter: 21 },
      apexSpeed: { single: 64, shifter: 84 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 16,
    },
    {
      controlIndex: 15,
      id: 't6',
      name: 'Turn 6',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'left',
      radius: { single: 14, shifter: 16 },
      apexSpeed: { single: 54, shifter: 72 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 44,
    },
    {
      controlIndex: 16,
      id: 't7',
      name: 'Turn 7 — Final Hairpin',
      archetype: 'hairpin',
      apexType: 'late',
      direction: 'left',
      radius: { single: 10, shifter: 11 },
      apexSpeed: { single: 38, shifter: 52 },
      gearAtApex: { single: 0, shifter: 1 },
      brakeLead: 52,
      note: 'Get this right — it sets up your whole run down the main straight.',
    },
  ],
})
