# OhmBase

AI-assisted circuit design for Arduino / ESP projects. Describe a circuit in plain language;
OhmBase places real parts, wires them **correctly**, and gives you matching code for the real
board. Warm and approachable for beginners; precise and exportable for experts.

## Start here

| If you want to… | Open |
|---|---|
| **Build the production app** | **[`BUILD_SPEC.md`](BUILD_SPEC.md)** — the complete, build-ready spec (source of truth) |
| **See it working** | [`prototype/OhmBase Prototype.html`](prototype/) — the interactive reference (open in a browser) |
| **Understand the wiring-correctness architecture** | [`docs/OhmBase Wiring Correctness Spec.html`](docs/) — netlist schema, ERC rules, model contract, eval plan |
| **Understand *why* the design is the way it is** | [`explorations/OhmBase Design Explorations.html`](explorations/) — side-by-side option exploration |

## The one thing that matters most

The previous version (in `reference/legacy-app-v1/`) was abandoned because the AI wired circuits
wrong. The fix is architectural: **the model only ever fills a structured netlist against a
curated part library; deterministic code validates (ERC) and routes it.** The model never draws
and never invents. Read **§3 of `BUILD_SPEC.md`** first.

## Layout

```
BUILD_SPEC.md              Source of truth for the production build
README.md                  This file
prototype/                 Interactive reference implementation (React + inline Babel)
  OhmBase Prototype.html   ← entry point
docs/                      Architecture deep-dive (print-ready HTML)
explorations/              Design-rationale: themes, flows, AI wiring, sim, library
reference/legacy-app-v1/   The abandoned Nov-2025 Next.js app — reference only
```

## Status

Design + UX validated through the prototype. No production code yet. Open decisions (UI font
default, hand-wiring gesture, per-board behavior, touch pass, sim engine) are listed in
`BUILD_SPEC.md` §15.
