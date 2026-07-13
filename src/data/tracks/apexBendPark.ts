import { buildTrack } from '@/data/buildTrack'

/**
 * Apex Bend Park — a tight, technical drill circuit.
 * Twists through the full archetype set in one lap: a tightening right, an
 * opening right, a stop-and-go hairpin, a linked chicane, a long double-apex
 * left, a fast sweeper and two slow 90s — all fed by pronounced braking zones.
 */
export const apexBendPark = buildTrack({
  id: 'apex-bend-park',
  name: 'Apex Bend Park',
  kind: 'archetype',
  description:
    'A tight, technical drill circuit with heavy braking zones and every kind of corner — tightening and opening bends, a hairpin, a chicane, a double-apex and a fast sweeper.',
  lapLengthM: 850,
  samplesPerSeg: 14,
  control: [
    { x: 300, y: 662 }, // 0  S/F — main straight (heading right)
    { x: 500, y: 670 }, // 1  straight
    { x: 700, y: 666 }, // 2  straight
    { x: 870, y: 640 }, // 3  straight end → T1 braking
    { x: 985, y: 540 }, // 4  T1 apex — tightening right (decreasingRadius)
    { x: 1040, y: 418 }, // 5  T2 apex — opening right (increasingRadius)
    { x: 1058, y: 288 }, // 6  T3 entry
    { x: 998, y: 192 }, // 7  T3 apex — hairpin right
    { x: 872, y: 222 }, // 8  T4a — chicane (right, linked)
    { x: 782, y: 156 }, // 9  T4b — chicane (left)
    { x: 648, y: 194 }, // 10 T5 apex — 90° left
    { x: 516, y: 224 }, // 11 T6 first apex — double-apex left
    { x: 410, y: 312 }, // 12 T6 second apex — double-apex left
    { x: 350, y: 440 }, // 13 T7 apex — fast sweeper left
    { x: 332, y: 548 }, // 14 sweeper exit / short chute
    { x: 288, y: 612 }, // 15 T8 turn-in
    { x: 232, y: 650 }, // 16 T8 apex — 90° left onto main straight
    { x: 258, y: 692 }, // 17 corner exit → S/F
  ],
  corners: [
    {
      controlIndex: 4,
      id: 't1',
      name: 'Tightening Right',
      archetype: 'decreasingRadius',
      apexType: 'late',
      direction: 'right',
      radius: { single: 14, shifter: 16 },
      apexSpeed: { single: 54, shifter: 72 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 46,
      turnInLead: 22,
      trackOutLead: 26,
      note: 'It keeps tightening — brake late but be patient, easy to run wide if you commit early.',
    },
    {
      controlIndex: 5,
      id: 't2',
      name: 'The Opener',
      archetype: 'increasingRadius',
      apexType: 'early',
      direction: 'right',
      radius: { single: 20, shifter: 24 },
      apexSpeed: { single: 66, shifter: 86 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 30,
      turnInLead: 20,
      trackOutLead: 30,
      note: 'Opens onto exit — patient entry, hit the early apex, then feed the throttle.',
    },
    {
      controlIndex: 7,
      id: 't3',
      name: 'The Hairpin',
      archetype: 'hairpin',
      apexType: 'late',
      direction: 'right',
      radius: { single: 9, shifter: 10 },
      apexSpeed: { single: 36, shifter: 50 },
      gearAtApex: { single: 0, shifter: 1 },
      brakeLead: 56,
      turnInLead: 24,
      trackOutLead: 24,
      note: 'The big stop of the lap — brake early and hard, protect the exit.',
    },
    {
      controlIndex: 8,
      id: 't4a',
      name: 'The Whip (in)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 17, shifter: 20 },
      apexSpeed: { single: 56, shifter: 72 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 34,
      turnInLead: 16,
      trackOutLead: 16,
      linkedToNext: true,
      note: 'Sacrifice the first apex so the kart is straight for the left that follows.',
    },
    {
      controlIndex: 9,
      id: 't4b',
      name: 'The Whip (out)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 18, shifter: 21 },
      apexSpeed: { single: 58, shifter: 74 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 16,
      turnInLead: 14,
      trackOutLead: 26,
      note: 'This is the one to nail — clean exit drive onto the run to T5.',
    },
    {
      controlIndex: 10,
      id: 't5',
      name: 'Square Left',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'left',
      radius: { single: 13, shifter: 15 },
      apexSpeed: { single: 52, shifter: 70 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 44,
      turnInLead: 20,
      trackOutLead: 26,
      note: 'Slow 90° — late apex, square it off and drive out hard.',
    },
    {
      controlIndex: 11,
      id: 't6a',
      name: 'Long Left (first apex)',
      archetype: 'doubleApex',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 34, shifter: 38 },
      apexSpeed: { single: 80, shifter: 102 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 24,
      turnInLead: 22,
      trackOutLead: 24,
      linkedToNext: true,
      note: 'One long arc with two apexes — kiss the first apex lightly, stay patient.',
    },
    {
      controlIndex: 12,
      id: 't6b',
      name: 'Long Left (second apex)',
      archetype: 'doubleApex',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 36, shifter: 40 },
      apexSpeed: { single: 82, shifter: 104 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 14,
      turnInLead: 16,
      trackOutLead: 28,
      note: 'Second apex is the priority — get to it and unwind onto the sweeper.',
    },
    {
      controlIndex: 13,
      id: 't7',
      name: 'The Sweeper',
      archetype: 'sweeper',
      apexType: 'early',
      direction: 'left',
      radius: { single: 38, shifter: 44 },
      apexSpeed: { single: 88, shifter: 110 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 16,
      turnInLead: 18,
      trackOutLead: 30,
      note: 'Fast, flowing left — barely lift, carry the speed and let it run wide.',
    },
    {
      controlIndex: 16,
      id: 't8',
      name: 'Final Hook',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'left',
      radius: { single: 13, shifter: 15 },
      apexSpeed: { single: 50, shifter: 68 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 46,
      turnInLead: 22,
      trackOutLead: 28,
      note: 'Last big stop — late apex and a strong exit fires you down the main straight.',
    },
  ],
})
