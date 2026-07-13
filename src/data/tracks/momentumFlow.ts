import { buildTrack } from '@/data/buildTrack'

/**
 * Momentum Flow Circuit — a fast, flowing archetype track where minimum
 * corner speed is king. Two big sweepers, a flowing double-apex, a fast linked
 * esses and an opening increasing-radius bend all reward smooth inputs and
 * early apexes; a single hard 90° reset breaks the rhythm to catch the greedy.
 */
export const momentumFlow = buildTrack({
  id: 'momentum-flow',
  name: 'Momentum Flow Circuit',
  kind: 'archetype',
  description:
    'A fast, flowing circuit where minimum corner speed is king — momentum, smooth inputs and early apexes. One hard 90° reset corner breaks the rhythm to keep you honest.',
  lapLengthM: 1250,
  samplesPerSeg: 14,
  control: [
    { x: 560, y: 672 }, // 0  S/F — main straight (heading right)
    { x: 770, y: 672 }, // 1  main straight
    { x: 930, y: 665 }, // 2  straight end / T1 approach
    { x: 1058, y: 604 }, // 3  T1 entry
    { x: 1142, y: 500 }, // 4  flowing up
    { x: 1184, y: 372 }, // 5  T1 apex — big sweeper (left)
    { x: 1190, y: 238 }, // 6  flowing
    { x: 1150, y: 150 }, // 7  T2 apex — double-apex (left), long arc
    { x: 1040, y: 108 }, // 8  T2 shoulder onto the top
    { x: 905, y: 108 }, // 9  T3 apex — fast top kink (left)
    { x: 790, y: 150 }, // 10 T4 apex — esses in (right)
    { x: 690, y: 108 }, // 11 T5 apex — esses out (left)
    { x: 560, y: 150 }, // 12 flowing
    { x: 432, y: 212 }, // 13 T6 apex — big sweeper (left)
    { x: 322, y: 308 }, // 14 T7 apex — medium flowing bend (left)
    { x: 256, y: 430 }, // 15 T8 apex — increasing radius (left), opens down
    { x: 232, y: 548 }, // 16 left straight, descending
    { x: 232, y: 648 }, // 17 reset entry — brake in a straight line
    { x: 262, y: 718 }, // 18 T9 apex — hard 90° reset (left)
    { x: 392, y: 690 }, // 19 reset exit — fire onto the main straight
  ],
  corners: [
    {
      controlIndex: 5,
      id: 't1',
      name: 'Turn 1 — North Sweeper',
      archetype: 'sweeper',
      apexType: 'early',
      direction: 'left',
      radius: { single: 46, shifter: 50 },
      apexSpeed: { single: 98, shifter: 122 },
      gearAtApex: { single: 0, shifter: 5 },
      brakeLead: 16,
      turnInLead: 26,
      trackOutLead: 34,
      note: 'Big, committed sweeper — brush the early apex and feed the throttle so it runs wide on exit.',
    },
    {
      controlIndex: 7,
      id: 't2',
      name: 'Turn 2 — Double Apex',
      archetype: 'doubleApex',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 38, shifter: 42 },
      apexSpeed: { single: 88, shifter: 110 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 22,
      turnInLead: 24,
      trackOutLead: 30,
      note: 'One long arc — kiss the first apex, hold a neutral middle, then squeeze out to the second.',
    },
    {
      controlIndex: 9,
      id: 't3',
      name: 'Turn 3 — Crest Kink',
      archetype: 'sweeper',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 40, shifter: 46 },
      apexSpeed: { single: 90, shifter: 114 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 14,
      turnInLead: 20,
      trackOutLead: 26,
      note: 'Barely a lift — flow through and protect your speed; it sets up the braking for the esses.',
    },
    {
      controlIndex: 10,
      id: 't4',
      name: 'Turn 4 — Esses (in)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 21, shifter: 24 },
      apexSpeed: { single: 66, shifter: 86 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 24,
      turnInLead: 16,
      trackOutLead: 14,
      linkedToNext: true,
      note: 'Sacrifice the entry to set the exit — the second flick is the one that feeds the next sweeper.',
    },
    {
      controlIndex: 11,
      id: 't5',
      name: 'Turn 5 — Esses (out)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 22, shifter: 25 },
      apexSpeed: { single: 68, shifter: 88 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 12,
      turnInLead: 14,
      trackOutLead: 26,
      note: 'Straighten the kart and unwind early — get the power down the instant it points down the road.',
    },
    {
      controlIndex: 13,
      id: 't6',
      name: 'Turn 6 — West Sweeper',
      archetype: 'sweeper',
      apexType: 'early',
      direction: 'left',
      radius: { single: 44, shifter: 48 },
      apexSpeed: { single: 94, shifter: 118 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 14,
      turnInLead: 24,
      trackOutLead: 32,
      note: 'The second big one — carry everything you dare, a whisper of a lift to set the nose, then full bore.',
    },
    {
      controlIndex: 14,
      id: 't7',
      name: 'Turn 7 — Long Left',
      archetype: 'sweeper',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 34, shifter: 38 },
      apexSpeed: { single: 84, shifter: 104 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 26,
      turnInLead: 22,
      trackOutLead: 28,
      note: 'Keep it loaded and flowing — one smooth arc into the bend that opens onto the back straight.',
    },
    {
      controlIndex: 15,
      id: 't8',
      name: 'Turn 8 — Opening Bend',
      archetype: 'increasingRadius',
      apexType: 'early',
      direction: 'left',
      radius: { single: 26, shifter: 30 },
      apexSpeed: { single: 74, shifter: 94 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 28,
      turnInLead: 18,
      trackOutLead: 28,
      note: 'It opens as it goes — patient early apex, then unwind to full throttle as the radius grows.',
    },
    {
      controlIndex: 18,
      id: 't9',
      name: 'Turn 9 — The Reset',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'left',
      radius: { single: 15, shifter: 17 },
      apexSpeed: { single: 56, shifter: 74 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 44,
      turnInLead: 18,
      trackOutLead: 24,
      note: 'The one hard stop. Brake in a straight line, wait for it, late apex — overslow it and you bog the run home.',
    },
  ],
})
