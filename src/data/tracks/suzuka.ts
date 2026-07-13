import { buildTrack } from '@/data/buildTrack'

/**
 * Suzuka (style) — inspired by the legendary figure-8 circuit, here approximated
 * as a single non-crossing loop. Flowing and technical: the fast opening right,
 * the rhythmic S Curves, Dunlop, the Degners, the famous Hairpin, long double-apex
 * Spoon, flat-out 130R and the Casio Triangle onto the main straight. Telemetry
 * is ILLUSTRATIVE / approximate.
 */
export const suzuka = buildTrack({
  id: 'suzuka',
  name: 'Suzuka',
  kind: 'real',
  description:
    'Inspired by the legendary Suzuka circuit — flowing and technical, with the S Curves, Degners, the Hairpin, Spoon and 130R. Figure-8 approximated as a non-crossing loop; kart telemetry is illustrative.',
  lapLengthM: 1600,
  samplesPerSeg: 14,
  control: [
    { x: 150, y: 690 }, // 0  S/F — long main straight (bottom, left→right)
    { x: 470, y: 700 }, // 1  main straight
    { x: 820, y: 700 }, // 2  main straight
    { x: 1080, y: 688 }, // 3  straight end / T1 entry
    { x: 1200, y: 612 }, // 4  Turn 1-2 apex (right, opens downhill)
    { x: 1188, y: 500 }, // 5  T1-2 exit, run up to the Esses
    { x: 1092, y: 432 }, // 6  S Curves — element 1 (right)
    { x: 1148, y: 352 }, // 7  S Curves — element 2 (left)
    { x: 1040, y: 286 }, // 8  S Curves run-through
    { x: 980, y: 170 }, // 9  Dunlop Curve apex (left sweeper, top)
    { x: 820, y: 132 }, // 10 run along the top toward Degner
    { x: 690, y: 188 }, // 11 Degner 1 apex (quick right)
    { x: 600, y: 290 }, // 12 Degner 2 apex (tight right, tightens)
    { x: 470, y: 318 }, // 13 link down to the Hairpin
    { x: 372, y: 392 }, // 14 Hairpin apex (tight left)
    { x: 452, y: 470 }, // 15 Hairpin exit onto the back leg
    { x: 640, y: 452 }, // 16 back leg (toward Spoon)
    { x: 860, y: 440 }, // 17 back leg
    { x: 1040, y: 452 }, // 18 Spoon apex 1 (double-apex left)
    { x: 1112, y: 540 }, // 19 Spoon apex 2 (double-apex left)
    { x: 1040, y: 600 }, // 20 130R apex (fast left sweeper)
    { x: 700, y: 612 }, // 21 run to the Casio Triangle
    { x: 470, y: 596 }, // 22 Casio chicane — element 1 (right)
    { x: 372, y: 648 }, // 23 Casio chicane — element 2 (left) onto the straight
  ],
  corners: [
    {
      controlIndex: 4,
      id: 't1-2',
      name: 'Turn 1-2',
      archetype: 'increasingRadius',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 24, shifter: 30 },
      apexSpeed: { single: 70, shifter: 92 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 30,
      note: 'A double-right that opens downhill — be patient on entry, then unwind onto the throttle for the Esses.',
    },
    {
      controlIndex: 6,
      id: 's-curves-1',
      name: 'S Curves (Esses)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 20, shifter: 22 },
      apexSpeed: { single: 64, shifter: 84 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 24,
      linkedToNext: true,
      note: 'Rhythm section — sacrifice the first apex slightly to flow into the next.',
    },
    {
      controlIndex: 7,
      id: 's-curves-2',
      name: 'S Curves (Esses)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 20, shifter: 22 },
      apexSpeed: { single: 66, shifter: 86 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 16,
      linkedToNext: true,
    },
    {
      controlIndex: 9,
      id: 'dunlop',
      name: 'Dunlop Curve',
      archetype: 'sweeper',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 36, shifter: 42 },
      apexSpeed: { single: 86, shifter: 108 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 16,
      note: 'Long left that crests and falls — commit early and let it run wide on exit.',
    },
    {
      controlIndex: 11,
      id: 'degner-1',
      name: 'Degner 1',
      archetype: 'ninetyDeg',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 16, shifter: 17 },
      apexSpeed: { single: 60, shifter: 80 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 30,
    },
    {
      controlIndex: 12,
      id: 'degner-2',
      name: 'Degner 2',
      archetype: 'decreasingRadius',
      apexType: 'late',
      direction: 'right',
      radius: { single: 13, shifter: 15 },
      apexSpeed: { single: 50, shifter: 66 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 42,
      note: 'It tightens to the apex — brake late but patient, it is easy to overshoot.',
    },
    {
      controlIndex: 14,
      id: 'hairpin',
      name: 'Hairpin',
      archetype: 'hairpin',
      apexType: 'late',
      direction: 'left',
      radius: { single: 10, shifter: 11 },
      apexSpeed: { single: 36, shifter: 50 },
      gearAtApex: { single: 0, shifter: 1 },
      brakeLead: 54,
      note: 'The slowest point of the lap — square it off and prioritise the exit onto the back leg.',
    },
    {
      controlIndex: 18,
      id: 'spoon',
      name: 'Spoon Curve',
      archetype: 'doubleApex',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 34, shifter: 40 },
      apexSpeed: { single: 80, shifter: 102 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 26,
      linkedToNext: true,
      note: 'One long left with two apexes — patient to the first, then tighten to the second and fire onto 130R.',
    },
    {
      controlIndex: 20,
      id: '130r',
      name: '130R',
      archetype: 'sweeper',
      apexType: 'early',
      direction: 'left',
      radius: { single: 48, shifter: 50 },
      apexSpeed: { single: 100, shifter: 122 },
      gearAtApex: { single: 0, shifter: 5 },
      brakeLead: 14,
      note: 'Flat-out for the brave — a lift, not a brake, then settle it for the Casio Triangle.',
    },
    {
      controlIndex: 22,
      id: 'casio-1',
      name: 'Casio Triangle',
      archetype: 'chicane',
      apexType: 'late',
      direction: 'right',
      radius: { single: 17, shifter: 20 },
      apexSpeed: { single: 56, shifter: 74 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 44,
      linkedToNext: true,
      note: 'Final chicane — brake in a straight line off 130R, then flick right-left to launch onto the main straight.',
    },
    {
      controlIndex: 23,
      id: 'casio-2',
      name: 'Casio Triangle',
      archetype: 'chicane',
      apexType: 'late',
      direction: 'left',
      radius: { single: 17, shifter: 20 },
      apexSpeed: { single: 58, shifter: 76 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 14,
      note: 'Get the second part right — it sets up your whole run down the main straight.',
    },
  ],
})
