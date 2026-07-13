import { buildTrack } from '@/data/buildTrack'

/** Silverstone (style) — fast and flowing; illustrative kart telemetry. */
export const silverstone = buildTrack({
  id: 'silverstone',
  name: 'Silverstone',
  kind: 'real',
  description:
    'Inspired by the high-speed Silverstone circuit — fast and flowing, with Abbey, the Village/Loop/Aintree complex, Brooklands–Luffield, flat-out Copse, the famous Maggotts-Becketts-Chapel esses, Stowe and the Vale–Club run onto the straight. Kart telemetry is illustrative.',
  lapLengthM: 1750,
  samplesPerSeg: 14,
  control: [
    { x: 150, y: 700 }, // 0  S/F — main straight (bottom, left→right)
    { x: 470, y: 712 }, // 1  main straight
    { x: 800, y: 714 }, // 2  main straight, run to Abbey
    { x: 1066, y: 694 }, // 3  Abbey apex (fast right, sweeps up)
    { x: 1184, y: 626 }, // 4  exit Abbey toward Village
    { x: 1226, y: 548 }, // 5  Village apex (right, tightens)
    { x: 1188, y: 498 }, // 6  link Village → The Loop
    { x: 1112, y: 546 }, // 7  The Loop apex (tight left hairpin)
    { x: 1150, y: 616 }, // 8  Loop exit toward Aintree
    { x: 1086, y: 654 }, // 9  Aintree apex (right) onto Wellington Straight
    { x: 940, y: 600 }, // 10 Wellington Straight (climbs back left)
    { x: 868, y: 512 }, // 11 Brooklands apex (left, hard braking)
    { x: 922, y: 440 }, // 12 link Brooklands → Luffield
    { x: 1018, y: 466 }, // 13 Luffield apex (long right that opens)
    { x: 1052, y: 350 }, // 14 Luffield exit climbing toward Copse
    { x: 1066, y: 244 }, // 15 Copse apex (very fast right)
    { x: 980, y: 150 }, // 16 Maggotts apex (esses element 1, right)
    { x: 824, y: 196 }, // 17 Becketts apex (esses element 2, left)
    { x: 628, y: 158 }, // 18 Chapel / Hangar Straight (runs left)
    { x: 380, y: 230 }, // 19 Stowe apex (fast right, end of Hangar)
    { x: 280, y: 360 }, // 20 Vale apex (heavy braking into a left)
    { x: 220, y: 520 }, // 21 Club apex (right onto S/F straight)
  ],
  corners: [
    {
      controlIndex: 3,
      id: 'abbey',
      name: 'Abbey',
      archetype: 'sweeper',
      apexType: 'early',
      direction: 'right',
      radius: { single: 40, shifter: 46 },
      apexSpeed: { single: 96, shifter: 118 },
      gearAtApex: { single: 0, shifter: 5 },
      brakeLead: 16,
      note: 'A fast right to open the lap — barely a lift, take an early apex and let it run wide toward Village.',
    },
    {
      controlIndex: 5,
      id: 'village',
      name: 'Village',
      archetype: 'decreasingRadius',
      apexType: 'late',
      direction: 'right',
      radius: { single: 14, shifter: 16 },
      apexSpeed: { single: 56, shifter: 74 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 44,
      note: 'It tightens to the apex — brake late but patient, it is easy to overshoot into The Loop.',
    },
    {
      controlIndex: 7,
      id: 'loop',
      name: 'The Loop',
      archetype: 'hairpin',
      apexType: 'late',
      direction: 'left',
      radius: { single: 10, shifter: 11 },
      apexSpeed: { single: 38, shifter: 52 },
      gearAtApex: { single: 0, shifter: 1 },
      brakeLead: 52,
      note: 'Slowest point of the complex — square off the left hairpin and prioritise the drive to Aintree.',
    },
    {
      controlIndex: 9,
      id: 'aintree',
      name: 'Aintree',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'right',
      radius: { single: 16, shifter: 17 },
      apexSpeed: { single: 60, shifter: 80 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 42,
      note: 'Late apex this right — the exit fires you down the long Wellington Straight.',
    },
    {
      controlIndex: 11,
      id: 'brooklands',
      name: 'Brooklands',
      archetype: 'ninetyDeg',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 15, shifter: 17 },
      apexSpeed: { single: 58, shifter: 78 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 44,
      note: 'Hard braking off Wellington into a long left — a geometric apex sets up the link to Luffield.',
    },
    {
      controlIndex: 13,
      id: 'luffield',
      name: 'Luffield',
      archetype: 'increasingRadius',
      apexType: 'late',
      direction: 'right',
      radius: { single: 22, shifter: 28 },
      apexSpeed: { single: 64, shifter: 86 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 30,
      note: 'A long right that opens — be patient to a late apex, then unwind onto the throttle as it widens toward Copse.',
    },
    {
      controlIndex: 15,
      id: 'copse',
      name: 'Copse',
      archetype: 'sweeper',
      apexType: 'early',
      direction: 'right',
      radius: { single: 46, shifter: 50 },
      apexSpeed: { single: 100, shifter: 124 },
      gearAtApex: { single: 0, shifter: 5 },
      brakeLead: 14,
      note: 'One of the great fast corners — committed and almost flat, an early apex carries huge speed into the esses.',
    },
    {
      controlIndex: 16,
      id: 'maggotts',
      name: 'Maggotts',
      archetype: 'chicane',
      apexType: 'early',
      direction: 'right',
      radius: { single: 36, shifter: 42 },
      apexSpeed: { single: 88, shifter: 110 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 16,
      linkedToNext: true,
      note: 'First flick of the famous high-speed esses — sacrifice this apex slightly to flow into Becketts.',
    },
    {
      controlIndex: 17,
      id: 'becketts',
      name: 'Becketts',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 34, shifter: 40 },
      apexSpeed: { single: 84, shifter: 108 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 14,
      linkedToNext: true,
      note: 'Left flick of the esses — keep the rhythm and stay tight so Chapel launches you down Hangar.',
    },
    {
      controlIndex: 19,
      id: 'stowe',
      name: 'Stowe',
      archetype: 'sweeper',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 34, shifter: 44 },
      apexSpeed: { single: 90, shifter: 112 },
      gearAtApex: { single: 0, shifter: 4 },
      brakeLead: 18,
      note: 'A fast right at the end of Hangar Straight — a geometric apex keeps the speed up into the Vale.',
    },
    {
      controlIndex: 20,
      id: 'vale',
      name: 'Vale',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'left',
      radius: { single: 14, shifter: 16 },
      apexSpeed: { single: 54, shifter: 72 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 46,
      note: 'Heaviest braking of the lap — a late apex into the left sets up the final right at Club.',
    },
    {
      controlIndex: 21,
      id: 'club',
      name: 'Club',
      archetype: 'ninetyDeg',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 16, shifter: 18 },
      apexSpeed: { single: 62, shifter: 82 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 40,
      note: 'The final right — get a clean geometric apex and good drive onto the start/finish straight.',
    },
  ],
})
