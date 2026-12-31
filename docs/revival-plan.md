# OhmBase Revival — Architecture & Validation

This document describes the 2026 revival of OhmBase: fixing pin accuracy, replacing the
heuristic wire router with a real pathfinder + hop symbols, validating AI output against a
canonical pin registry, and introducing the **Gauntlet** validation loop.

## Core principles

1. **The LLM proposes, the engine draws.** The model outputs a pin-level netlist using exact
   library component IDs and pin names. Geometry, layout and routing are deterministic.
2. **One source of truth for pins.** Every component declares its pins once in
   `src/lib/component-library.ts` (`pinDefs`: id, local x/y, escape side, electrical type,
   aliases). `pinPositions`, the SVG pin markers and the router all derive from it.
3. **Never silently drop a wire.** Validation normalises aliases (e.g. `"13"` → `D13`,
   `GND1` → `GND_1`, `"+"` → `positive`) and reports unknown pins/components as errors with a
   bounded repair loop.
4. **Routing is a pure, memoised function** over `(components, connections)` — no render-time
   side effects, no order-dependent state.

## Modules

| Module | Purpose |
|---|---|
| `src/lib/pins/registry.ts` | Canonical spec lookup, pin normalisation, pin electrical types, wire colours |
| `src/lib/pins/validate.ts` | Validate/normalise AI netlists, drop+report bad connections, ERC checks (shorts, missing LED resistor, button pull resistor, multiple drivers) |
| `src/lib/geometry/transform.ts` | Rotation-aware pin world positions, escape points/sides, body bounds |
| `src/lib/routing/router.ts` | Coordinate-compressed lattice + A* router with bend/crossing/overlap penalties, net ordering, pin escape stubs, crossing detection and semicircular hop arcs |
| `src/lib/routing/checks.ts` | Geometric invariants (exact endpoints, orthogonality, no body penetration, no collinear overlap, hops at every crossing) |
| `src/lib/simulation/circuit.ts` | Logic-level circuit evaluator (supply/pin states, button closure, LED current through series resistors, overcurrent/no-resistor warnings) |
| `src/lib/ai/prompt.ts` | Shared prompt builder (component/pin guide + example) used by the app flow and the gauntlet |
| `src/lib/ai/pipeline.ts` | Netlist-first pipeline: model → JSON parse → validate → repair loop (bounded attempts) |
| `src/lib/ai/llm.ts` | Provider abstraction: `gemini`, `nexus` (OpenAI-compatible Fireworks), `ollama` (Ollama Cloud native API) |
| `src/lib/layout.ts` | Human-like placement: horizontal in-line LED symbol, 30px Uno pin pitch, rows sit exactly on the board pin they connect to (0-bend series wires), compact 60px column gaps, pull-down resistors hung vertically as shunts, potentiometer rotated so its pins face the board, nearest-side ground pin preference, centred composition |
| `src/lib/layout/checks.ts` | Layout invariants: no overlapping component bodies, canvas bounds, horizontal series chains aligned (vertical shunts exempt) |
| `gauntlet/` | Reference corpus + comparator + runner |

## Wire routing details

- **Lattice**: all pin/escape/body coordinates plus a 20px grid, so pins are exact nodes — no
  snapping, no diagonal stubs.
- **A\***: state = (node, heading); costs = length + bend penalty + crossing penalty + overlap
  penalty. Component bodies (inflated by 10px) are obstacles. Every pin reserves its escape
  stub; other nets cannot route through it.
- **Nets**: union-find over pins, with electrically equivalent ground pins on a component
  (Uno `GND`/`GND_1`/`GND_2`) unified so same-net wires merge into one shared trunk.
  Different nets may cross with a hop.
- **Ordering**: power/ground wires first, then shortest span, deterministic tie-break.
- **Pin approach rules**: wires leave a pin along its escape normal, never reverse 180°, and
  never arrive at a pin's escape point from the body side (no out-and-back folds). Bend and
  crossing penalties are high so straight/L routes win.
- **Junction dots**: same-net T-junctions (a wire endpoint/bend landing on the interior of
  another same-net segment, or 3+ endpoints meeting) are detected and rendered as filled
  circles in the net colour. Different-net crossings never produce a junction.
- **Hops**: post-pass detects perpendicular crossings between different nets; the vertical wire
  hops over the horizontal one with a semicircular SVG arc (`A r r 0 0 1 ...`). Radii shrink
  automatically for closely spaced crossings so every crossing gets a visible hop. Hopping
  wires render with a white halo so the bridge reads clearly.
- **Colours**: one colour per net (ground black, power red, analog green, signal blue),
  enforced during validation.
- **Auto-fit**: the canvas viewBox fits the schematic whenever a new schematic is loaded.

## AI provider configuration

Default is Google Gemini via Genkit (`GEMINI_API_KEY`). Set `OHMBASE_LLM_PROVIDER=nexus` or
`ollama` to use the shared provider abstraction instead:

- **Ollama Cloud** (verified with `deepseek-v4.1-flash:1214`): set
  `OHMBASE_LLM_PROVIDER=ollama`, `OHMBASE_LLM_MODEL=deepseek-v4.1-flash:1214`,
  `OLLAMA_API_KEY`, `OLLAMA_BASE_URL=https://ollama.com` (the client appends `/api/chat`).
  The Gemini Genkit plugin is only loaded when a Gemini key is present, so the app
  boots and generates with Ollama Cloud alone.
- **Nexus / Fireworks** (OpenAI-compatible): `OHMBASE_LLM_PROVIDER=nexus`,
  `OHMBASE_LLM_MODEL=auto`, `NEXUS_API_KEY`, `NEXUS_BASE_URL`.
- Local secrets go in `.env.local` (gitignored; never commit keys).
- Note: the **Enhance** prompt button still uses the Genkit Gemini flow; schematic
  generation, validation/repair, layout, routing and simulation work with any provider.

## The Gauntlet loop

`gauntlet/corpus.ts` contains reference circuits modelled on Tinkercad Circuits / Arduino /
Flux.ai designs. Each case checks:

1. **Netlist accuracy** — isomorphism against the reference netlist (instance ids may differ,
   resistor/button pins are symmetric, Arduino ground pins are electrically equivalent, but
   required exact pins such as `GND_1`/`GND_2` are checked when specified).
2. **Validation/ERC** — zero fatal errors; warnings reported.
3. **Layout invariants** — no overlapping component bodies, canvas bounds, aligned series chains
   (e.g. resistor pin2 and LED anode share the same y so the wire is a straight run).
4. **Routing invariants** — exact pin endpoints, orthogonal segments, no body penetration, no
   collinear overlaps, hop at every crossing.
5. **Simulation** — expected LEDs light under the given pin states.

Pin labels are rendered inside component symbols (not as overlay text beside the pin), so wires
leaving a pin never cover the pinout. Visual proof screenshots live in `gauntlet/screenshots/`
(regenerate with `npm run gauntlet:screenshots` while `next start -p 9012` is running).

Run:

```bash
npm test                                # unit tests + fixture gauntlet
npm run gauntlet:fixtures               # deterministic offline gauntlet (no API key)
NEXUS_API_KEY=... npm run gauntlet:live # live model via Nexus (Fireworks)
OLLAMA_API_KEY=... npm run gauntlet:ollama -- --model deepseek-v4.1-flash-1214
```

Reports are written to `gauntlet/latest-report.md` / `gauntlet/latest-report.json` and
timestamped files under `gauntlet/reports/`.

## Known limitations / next steps

- `avr8js` + `wokwi-elements` firmware simulation is not embedded yet; the current evaluator
  is logic-level only.
- The dormant pin-assignment library (`src/lib/pin-assignment.ts`, `boards/`, `knowledge/`)
  now type-checks and can be integrated as a suggestion layer later.
- PCB export (SKiDL → kinet2pcb → Freerouting → DRC) remains future work; the canonical
  netlist keeps that door open.
