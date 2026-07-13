import { buildTrack } from '@/data/buildTrack'

/**
 * Monaco (street) — inspired by the famous Circuit de Monaco GP layout:
 * Sainte Dévote, the climb to Casino, the iconic Grand Hairpin, the tunnel,
 * Nouvelle Chicane, the Swimming Pool and Rascasse. Almost all corners with
 * short straights and very low speeds. Telemetry is illustrative / approximate.
 */
export const monaco = buildTrack({
  id: 'monaco',
  name: 'Monaco (street)',
  kind: 'real',
  description:
    'Inspired by the famous Monaco GP street circuit: tight, low-speed and unforgiving, from Sainte Dévote up to Casino, down to the Grand Hairpin and through the Swimming Pool. Telemetry is illustrative / approximate.',
  lapLengthM: 1350,
  samplesPerSeg: 14,
  control: [
    { x: 170, y: 690 }, //  0  S/F — main straight along the harbour front
    { x: 380, y: 700 }, //  1  straight
    { x: 560, y: 690 }, //  2  Sainte Dévote — tight right
    { x: 615, y: 560 }, //  3  climb up the hill toward Casino
    { x: 560, y: 415 }, //  4  Massenet — left sweeper, uphill
    { x: 665, y: 325 }, //  5  Casino — right at the square (top of the hill)
    { x: 850, y: 305 }, //  6  short run across the top
    { x: 1005, y: 330 }, //  7  Mirabeau — right that tightens
    { x: 1095, y: 420 }, //  8  Grand Hairpin (Fairmont) — slowest corner, right
    { x: 1150, y: 520 }, //  9  hairpin exit, dropping down the seaward side
    { x: 1085, y: 615 }, // 10  Portier — right, onto the tunnel
    { x: 1195, y: 690 }, // 11  Tunnel — fast right kink (lowest, fastest point)
    { x: 1075, y: 748 }, // 12  Nouvelle Chicane — right (entry)
    { x: 945, y: 720 }, // 13  Nouvelle Chicane — left (exit)
    { x: 855, y: 648 }, // 14  Tabac — left along the waterfront
    { x: 765, y: 700 }, // 15  Swimming Pool — left (entry)
    { x: 685, y: 748 }, // 16  Swimming Pool — right (exit)
    { x: 560, y: 765 }, // 17  Rascasse — tight right
    { x: 380, y: 760 }, // 18  Anthony Noghès — right onto the main straight
  ],
  corners: [
    {
      controlIndex: 2,
      id: 't1',
      name: 'Sainte Dévote',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'right',
      radius: { single: 14, shifter: 16 },
      apexSpeed: { single: 52, shifter: 68 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 44,
      note: 'Heavy stop off the main straight, then a short squirt before the climb.',
    },
    {
      controlIndex: 4,
      id: 't2',
      name: 'Massenet',
      archetype: 'increasingRadius',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 22, shifter: 26 },
      apexSpeed: { single: 64, shifter: 84 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 30,
      note: 'Long left that opens uphill — be patient and let it run wide onto Casino.',
    },
    {
      controlIndex: 5,
      id: 't3',
      name: 'Casino',
      archetype: 'ninetyDeg',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 18, shifter: 21 },
      apexSpeed: { single: 60, shifter: 80 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 26,
      note: 'Crest by the square — blind exit, trust the line down toward Mirabeau.',
    },
    {
      controlIndex: 7,
      id: 't4',
      name: 'Mirabeau',
      archetype: 'decreasingRadius',
      apexType: 'late',
      direction: 'right',
      radius: { single: 14, shifter: 16 },
      apexSpeed: { single: 50, shifter: 66 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 42,
      note: 'Tightens on entry — brake late and patient, easy to run wide into the hairpin.',
    },
    {
      controlIndex: 8,
      id: 't5',
      name: 'Grand Hairpin (Fairmont)',
      archetype: 'hairpin',
      apexType: 'late',
      direction: 'right',
      radius: { single: 9, shifter: 9 },
      apexSpeed: { single: 30, shifter: 44 },
      gearAtApex: { single: 0, shifter: 1 },
      brakeLead: 50,
      note: 'The iconic slowest corner — almost a standstill, big steering lock, exit-priority.',
    },
    {
      controlIndex: 10,
      id: 't6',
      name: 'Portier',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'right',
      radius: { single: 13, shifter: 15 },
      apexSpeed: { single: 50, shifter: 66 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 40,
      note: 'A clean exit here launches you flat through the tunnel — get it right.',
    },
    {
      controlIndex: 11,
      id: 't7',
      name: 'Tunnel',
      archetype: 'sweeper',
      apexType: 'early',
      direction: 'right',
      radius: { single: 40, shifter: 48 },
      apexSpeed: { single: 96, shifter: 120 },
      gearAtApex: { single: 0, shifter: 5 },
      brakeLead: 14,
      note: 'Fast right kink in the dark — barely lift and carry the speed out toward the harbour.',
    },
    {
      controlIndex: 12,
      id: 't8',
      name: 'Nouvelle Chicane',
      archetype: 'chicane',
      apexType: 'late',
      direction: 'right',
      radius: { single: 16, shifter: 19 },
      apexSpeed: { single: 52, shifter: 68 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 52,
      note: 'Hardest braking on the lap out of the tunnel — flick right then left, kiss both kerbs.',
      linkedToNext: true,
    },
    {
      controlIndex: 13,
      id: 't9',
      name: 'Nouvelle Chicane (exit)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 17, shifter: 20 },
      apexSpeed: { single: 56, shifter: 74 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 12,
    },
    {
      controlIndex: 14,
      id: 't10',
      name: 'Tabac',
      archetype: 'sweeper',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 24, shifter: 28 },
      apexSpeed: { single: 66, shifter: 86 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 24,
      note: 'Quick left hard against the barrier — commit early and skim the wall on exit.',
    },
    {
      controlIndex: 15,
      id: 't11',
      name: 'Swimming Pool',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'left',
      radius: { single: 18, shifter: 21 },
      apexSpeed: { single: 58, shifter: 76 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 18,
      note: 'Rapid left-right flick by the pool — rhythm and precision matter more than speed.',
      linkedToNext: true,
    },
    {
      controlIndex: 16,
      id: 't12',
      name: 'Swimming Pool (exit)',
      archetype: 'chicane',
      apexType: 'geometric',
      direction: 'right',
      radius: { single: 18, shifter: 21 },
      apexSpeed: { single: 56, shifter: 74 },
      gearAtApex: { single: 0, shifter: 3 },
      brakeLead: 12,
    },
    {
      controlIndex: 17,
      id: 't13',
      name: 'Rascasse',
      archetype: 'hairpin',
      apexType: 'late',
      direction: 'right',
      radius: { single: 10, shifter: 11 },
      apexSpeed: { single: 36, shifter: 50 },
      gearAtApex: { single: 0, shifter: 1 },
      brakeLead: 48,
      note: 'Tight right around the restaurant — late apex to fire out toward Noghès.',
    },
    {
      controlIndex: 18,
      id: 't14',
      name: 'Anthony Noghès',
      archetype: 'ninetyDeg',
      apexType: 'late',
      direction: 'right',
      radius: { single: 15, shifter: 17 },
      apexSpeed: { single: 54, shifter: 72 },
      gearAtApex: { single: 0, shifter: 2 },
      brakeLead: 40,
      note: 'Final right onto the straight — a good exit means a lap of slipstream on the front.',
    },
  ],
})
