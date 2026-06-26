# OhmBase

AI-assisted circuit design for Arduino / ESP projects. Describe a circuit in plain language;
OhmBase places real parts, wires them **correctly**, and gives you matching Arduino code.

> **Status:** production rebuild in progress. See the build plan and the source-of-truth spec in
> [`OhmBase Redesign/BUILD_SPEC.md`](OhmBase%20Redesign/BUILD_SPEC.md).

## The core principle

The AI **never draws**. It selects parts from a curated library and emits a structured **netlist**
(pin-to-pin connections as JSON). Deterministic TypeScript then **validates (10 ERC rules) and
routes** it, and a vision-capable model **sees the rendered result and corrects itself**.
Correctness is a property of the system, not the model's drawing ability.

## Monorepo layout

```
app/                 Vite + React 18 + TS — the application
server/              Model-agnostic, OpenAI-compatible AI orchestration (+ vision verify)
packages/
  netlist/           @ohmbase/netlist — core types, schema, diff apply, net graph
  library/           @ohmbase/library — part definitions + board capabilities
  erc/               @ohmbase/erc     — 10 electrical-rule checks (the gate)
  router/            @ohmbase/router  — deterministic orthogonal wire router
  codegen/           @ohmbase/codegen — netlist → Arduino .ino
  sim/               @ohmbase/sim     — simulation core (AVR8js real firmware + approximate model)
OhmBase Redesign/    Spec, interactive prototype, and design docs (read-only reference)
```

> The abandoned Nov-2025 Next.js v1 app was removed at cutover; it remains in git history
> (commit `a72a501` and earlier under `legacy/v1-app/`) if you need to reference it.

## Develop

```sh
pnpm install
pnpm dev          # start the app (Vite)
pnpm typecheck    # typecheck all workspaces
pnpm test         # run engine unit tests (Vitest)
```
