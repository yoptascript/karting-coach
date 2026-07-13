# Karting Coach

An interactive coaching tool for kart racing. Pick a circuit and a kart, and the
app computes an ideal lap from a lightweight physics model, then teaches the
racing line through it — braking points, apexes, gears and throttle — with
synchronized telemetry, a top‑down map, a 3D drive‑along view, and a quiz.

## What it does

- **Track Lab** — a top‑down racing line coloured by speed, a playable ideal lap
  (play / pause / scrub / 0.5–2× speed), and stacked telemetry traces (speed,
  throttle/brake, gear + rpm) that share one moving cursor with the map.
- **POV drive** — a chase‑cam 3D lap on the same racing line, with braking
  boards and apex pylons painted onto the road and a live speed/gear/pedal HUD.
- **Coaching** — for the corner you're in: brake %, entry / apex / exit speeds,
  gear and downshift target, plus plain‑language technique notes derived from
  the corner's archetype.
- **Quiz** — click‑or‑slide the braking point, judge the apex type, dial in the
  brake pressure and pick the right gear, graded against the same ideal lap the
  rest of the app teaches.
- **Two kart types** (single‑speed and shifter), **km/h or mph**, and four
  visual themes.

## The core idea: one source of truth

The only hand‑authored data in the app is the **track catalog** — a closed loop
of control points plus a list of corners (`src/data/tracks/*`). Everything the
user sees is *derived* from that by pure functions:

```
track definition ──buildTrack──▶ smoothed racing line + corner distance markers
        │
        └─ generateTelemetry ──▶ per‑sample speed / pedals / gear / rpm / g‑forces
                    │                   (via a two‑pass speed limiter)
                    ├─ deriveCoaching ─▶ per‑corner targets + technique bullets
                    └─ generateQuiz ───▶ questions whose answers ARE the telemetry
```

Because the chart, the coaching panel and the quiz all read from the *same*
generated samples, they can never disagree with one another — the quiz can't
mark you wrong for doing what the coaching just told you to do.

The physics is a compact lap‑time‑sim approach: seed each corner's apex speed,
then alternately enforce braking‑feasibility (backwards) and
acceleration‑feasibility (forwards) around the loop until the profile settles.
The braking point for every corner emerges as the latest feasible point. See
`src/lib/speedProfile.ts` and `src/lib/telemetry.ts`.

## Tech stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (theming via CSS custom properties)
- **Recharts** for telemetry traces, **three.js** / **@react‑three/fiber** for
  the POV view (lazy‑loaded so it never weighs down first paint)
- **zustand** for persisted settings, **react‑router** for navigation
- **Vitest** for the pure‑logic test suite

The 60 fps playback is an external store: an rAF loop pushes interpolated frames
to imperative subscribers (kart marker, chart cursor, HUD) *without* React state,
so the heavy SVG/chart tree stays static while the lap animates.

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build     # typecheck + production build
npm run preview   # serve the production build
npm test          # run the Vitest suite
npm run lint      # ESLint
```

## Project structure

```
src/
  data/          track catalog + buildTrack (the only authored data)
  lib/           pure logic: speedProfile, telemetry, coaching, quiz,
                 geometry, trackCurve, format  (all unit‑tested)
  hooks/         useTelemetry (cached), useLapPlayback (rAF store), …
  components/    layout, ui, track (map/charts/coaching), pov (3D), quiz, home
  pages/         Home, TrackLab, Quiz
  state/         persisted settings (kart mode, units, theme)
```

## Testing

The suite asserts *invariants* rather than snapshots, so it stays meaningful as
the physics is tuned: telemetry stays deterministic and in‑bounds, the speed
profile is feasible and dips to each apex, every quiz target is on‑track and
self‑gradeable, the coaching agrees with the telemetry, and every authored
corner satisfies `brakingPoint < turnIn < apex < trackOut`.

> The real circuits (Suzuka, Silverstone, Monaco, …) are *inspired by* their
> namesakes and approximated as non‑crossing loops; the kart telemetry is
> illustrative, not a substitute for real data.
