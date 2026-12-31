# GitHub Research — AI Skills & Human-Like Wiring Diagrams

Research compiled 2026-12-31 from four parallel subagent studies (GitHub search + repo READMEs).
Star counts / activity are approximate at that date. Licenses noted; verify before copying code.

## Closest AI skills / repos in this space

| Repo | License | Why it matters |
|---|---|---|
| [MBarc/circuitoon](https://github.com/MBarc/circuitoon) | MIT | Closest existing project: JSON netlist → pictorial wiring sheet on breadboards, 178 part modules, `gate` verification (DRC + DC sim + render + BOM with hashes), `explain`, KiCad export, and a full Claude Code skill (`plugin/skills/circuitoon-design/SKILL.md`). Great template for "netlist → deterministic layout → gate → report what was not checked". |
| [tscircuit/skill](https://github.com/tscircuit/skill) + [tscircuit](https://github.com/tscircuit/tscircuit) | MIT | Production React/TSX → Circuit JSON → schematic/PCB render + autorouter. `schematic-trace-solver` (MST pairing, elbow routing, Z-balance, overlap shifting), `circuit-json-to-readable-netlist` for LLM context, proper SKILL.md + placement docs. |
| [Gordian-EDA/agent](https://github.com/Gordian-EDA/agent) | Apache-2.0 | Model emits netlist + CSS-flexbox-like **layout trees**; deterministic engine places/routes; tools gated on ERC + VLM review; stable-ID patch editing; fuzzy skill retrieval. |
| [JENW1N/ohmlet](https://github.com/JENW1N/ohmlet) | MIT | Simulation-verified generation: model declares expectations (LED on/off, voltages), pipeline runs real sim and feeds measured failures back in bounded repair rounds. |
| [Lainholic/arduino-breadboard-skill](https://github.com/Lainholic/arduino-breadboard-skill) | MIT | Arduino-first skill: board presets, 100 verified circuits, 3.3V/5V rail matrix, deterministic breadboard SVG/HTML + Wokwi `diagram.json` export, ordered jumper coordinates. Explicitly "never draw wiring diagrams with image-generation AI". |
| [circuit-synth/circuit-synth](https://github.com/circuit-synth/circuit-synth) | MIT | Circuits-as-code + KiCad round-trip; Claude agents/commands. |
| [nickkraakman/skidl-skills](https://github.com/nickkraakman/skidl-skills) + [devbisme/skidl](https://github.com/devbisme/skidl) | MIT | Multi-agent spec → architecture → SKiDL code → ERC review workflow. |
| [atopile/atopile](https://github.com/atopile/atopile) + [mawildoer/atopile-agent-skill](https://github.com/mawildoer/atopile-agent-skill) | MIT | Declarative PCB language + 8-skill agent package with design-review/trade-study patterns. |
| [microsoft/SchGen](https://github.com/microsoft/SchGen) | MIT | LLM → semantic Python code representation → KiCad schematic (research). |
| [KwantaeKim/cirfig_gen](https://github.com/KwantaeKim/cirfig_gen) | MIT | 34 machine-checkable drawing rules + rule report for clean analog schematic figures. |
| [Keitark/pcba-design-skills](https://github.com/Keitark/pcba-design-skills) · [Matthew-Laplace/schematic-readability](https://github.com/Matthew-Laplace/schematic-readability) | MIT | `schematic-humanizer` skill + readability score (0-100) with penalties for overlaps, crossings, wire-through-body, four-way junctions. |
| [wokwi/skills](https://github.com/wokwi/skills) · [wokwi/wokwi-elements](https://github.com/wokwi/wokwi-elements) | MIT | Wokwi agent skills + realistic SVG part elements (no OSS breadboard element). |
| [netchuu/tinkercad-circuits-mcp](https://github.com/netchuu/tinkercad-circuits-mcp) | MIT | Automates Tinkercad Circuits internals (parts in holes, jumper wires, sim read-back). |

## Rendering assets & human wire aesthetics

| Repo | License | Use |
|---|---|---|
| [deepcircuits/deepcircuits-parts-kit](https://github.com/deepcircuits/deepcircuits-parts-kit) | MIT | Code-generated SVG at real 0.1" scale: Uno-class boards, breadboards (9 colours), ~120 parts with pin coords. Best permissive option if we want ready-made artwork. |
| [wokwi/wokwi-elements](https://github.com/wokwi/wokwi-elements) | MIT | Realistic blue Uno + component SVG elements (strip Arduino logo/trademarks if reused). |
| [fritzing/fritzing-parts](https://github.com/fritzing/fritzing-parts) | CC BY-SA 3.0 + FAQ restriction | Visual reference only — do not bundle. |
| [tscircuit/schematic-symbols](https://github.com/tscircuit/schematic-symbols) · [circuit-to-svg](https://github.com/tscircuit/circuit-to-svg) | MIT | Clean symbols + Bézier/circular corner routing math. |
| [OpenHW-Studio/OpenHW-studio-frontend](https://github.com/OpenHW-Studio/OpenHW-studio-frontend) | MIT | Rounded wire path (10px Bézier corner smoothing) + semantic wire colours. |
| [anglim3/crumb](https://github.com/anglim3/crumb) | MIT | Breadboard model (30 cols × a-j, ravine, split rails) + cubic-Bézier jumpers with lane fanning. |
| [isboonto/jumpercraft](https://github.com/isboonto/jumpercraft) · [e-labInnovations/wirebench](https://github.com/e-labInnovations/wirebench) | MIT (code) | Browser breadboard designers with curved jumper wires (Wirebench renders Fritzing parts → license caveat). |
| [wireviz/WireViz](https://github.com/wireviz/WireViz) | GPL-3.0 | Ideas only. |

## Placement / routing algorithms worth borrowing

- **tscircuit/matchpack + calculate-packing** (MIT): strong vs weak connections (series vs rails), functional partitions (LED+resistor, button+pulldown), outline-probe packing with rotation scoring, post-align rails.
- **tscircuit/schematic-trace-solver** (MIT): MST pair selection for multi-pin nets, elbow routing, Z-shape balancing, parallel overlap shifting, net-label fallback.
- **KiCadRoutingTools `plan-pcb-placement` skill** (MIT): functional grouping + simulated annealing with routed-result scoring (signal weight 1, supply 0.3, ground 0.02, crossings 2, contiguity 5).
- **wokwi-autoroute** (MIT): place modules on the side their pins face; grid A* with forced perpendicular stubs, net-tagged edges (same-net merges into trunk), keepout rings, placement scored by routed turns/length.
- **Crumb** (MIT): cubic-Bézier jumper formulas + parallel lane fanning.
- **KiEdit** (MIT): breadboard strip grouping, multi-source A*, PathFinder negotiated congestion.
- **Adaptagrams/libavoid & HOLA** (LGPL / research): route justification + nudging ideas (center segments in channels, lane assignment).
- **auto-board** (PolyForm Shield): pose enumeration + DSU connectivity verification — ideas only.

## What we adopted in this pass (visual "human touch")

- Rounded corners (`Q`) on every wire bend in `buildWirePathD` (geometry/checks untouched), radius 9.
- Tinkercad-style wire palette: charcoal ground `#1F2937`, soft red power `#E03131`, cycling signal palette `#2563EB/#2F9E44/#F59F00/#7048E8/#0CA678/#F76707`, thinner 2.6px strokes + soft shadow.
- Realistic blue Uno board: gradient PCB, header strips with socket holes, white silkscreen pin labels (POWER/ANALOG/DIGITAL), USB-B shell, reset button, ATmega328P DIP with legs, crystal, caps, barrel jack, ICSP, status LEDs, mounting holes, traces.
- Physical component symbols: translucent LED dome with glow/rim, value-aware 4-band resistor, tactile button with collar/plunger, dark potentiometer with knob/pointer, 9V battery with copper/silver snaps.
- Cleaner pins: component symbols draw contacts/sockets; canvas shows transparent hit targets + hover/selected rings only (no gold/orange balls).
- Labels with white halo, upright under rotation, LED labels moved into the resistor→LED gap.
- Dot-grid workspace background, soft canvas border, decorative ivory breadboard mats with 10px hole grid + red/blue rail lines behind component clusters.
- Smaller junction dots (3.2) and hop arcs (radius 6).

## Possible next steps

- Multi-seed placement scored by actual routed length/bends/crossings (KiCadRoutingTools / wokwi-autoroute idea).
- Real breadboard mode: strip grouping, components snapping to holes, jumper routing with DSU verification (Crumb/KiEdit/auto-board ideas).
- Gate/verify/explain CLI + SKILL.md modeled on circuitoon; Wokwi `diagram.json` export.
- Simulation-in-the-loop with declared expectations (ohmlet pattern) on top of our existing `simulateCircuit`.
