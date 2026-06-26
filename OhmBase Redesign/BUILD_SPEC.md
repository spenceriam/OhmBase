# OhmBase — Build Specification

> **What this is.** A complete, build-ready specification for OhmBase: an AI-assisted
> circuit design tool for Arduino / ESP projects. This document is the **source of truth**.
> A working, interactive reference prototype lives in `/prototype` — when this spec and the
> prototype agree, build what they show; when in doubt, this document wins.
>
> **Audience.** A coding agent (or developer) implementing the production app from scratch.
>
> **Status.** Design + UX validated through an interactive prototype. No production code yet.
> The previous attempt (a Next.js app, now in `/reference/legacy-app-v1`) was abandoned in
> Nov 2025 because AI wiring was unreliable. **Read §3 before anything else — it is the
> reason this project exists and the reason it previously failed.**

---

## 1. Product vision

OhmBase turns a plain-language idea ("a button that lights an LED while held") into a
**real, correctly-wired circuit** for Arduino / ESP boards, with matching code the user can
run on actual hardware. It must serve a complete beginner and a seasoned maker from the same
interface.

**Influences:** TinkerCAD (approachable, friendly realistic parts, on-canvas simulation) and
Flux.ai (AI proposes, user approves; iteration-based auto-layout).

**Explicit non-goals / anti-patterns:**
- ❌ No neon / cyberpunk / "hacker" aesthetics. The brand is **warm, calm, tactile** — cream
  paper, terracotta, ink. A workbench, not a spaceship.
- ❌ No "AI slop": no gratuitous gradients, no emoji, no rounded-pill-with-left-accent cards,
  no decorative stats.
- ❌ No fabricated electrical behavior. Wiring and simulation must reflect **real-world
  conventions and real part data**, never invented values.

**Design principles**
1. **Approachable to any level.** Progressive disclosure: beginners get plain-English
   explanations and friendly realistic parts; experts get schematics, datasheet values,
   keyboard speed, and exportable code. One adaptive UI, configured via Settings — not
   separate "modes."
2. **The AI proposes; the user disposes.** Nothing the AI does lands without a preview and a
   confirmation. Every AI action is reversible and explained.
3. **Correctness is structural** (see §3). The model fills a netlist; deterministic code
   validates and routes it.
4. **Warm and quiet.** The interface recedes; the circuit is the hero.

---

## 2. Tech stack & architecture

The prototype is React + inline Babel for speed of iteration. For production:

| Concern | Recommendation | Notes |
|---|---|---|
| Framework | **React 18 + TypeScript**, Vite or Next.js | Legacy v1 was Next.js + Firebase Genkit; reuse only if convenient. |
| Canvas rendering | **SVG** (as in the prototype), or Canvas/WebGL if perf demands | SVG is correct at this scale; parts, wires, labels are all vector. Keep parts as components with stable coordinate systems. |
| State | Local component state + a store (Zustand/Redux) for the **project document** | The project document (netlist + layout + code + history) is the single source of truth all views render from. |
| Persistence | **Browser storage now** (IndexedDB preferred over localStorage for size), **pluggable for a DB later** | The user explicitly chose browser-local storage for v1. Architect the persistence layer behind an interface so a server DB can replace it without touching UI. No filesystem/folder concept (a web app — see §8.4). |
| AI | Server-side function calling a model with **structured/constrained output** | The model returns a netlist diff conforming to a JSON schema (§9). Model-agnostic by design. |
| Rule check (ERC) & routing | **Deterministic TypeScript**, not the model | Pure functions over the netlist + part library (§3, §10). |
| Simulation | Mocked in prototype; production needs a real engine | Architect instruments (canvas state, serial, probe) to be driven by a simulation core. AVR8js (in-browser ATmega emulation) + a lightweight analog model is a credible path. |

**The rendering contract (critical):** the realistic "Wiring" view, the "Schematic" view, and
the `.ino` code are **three projections of one netlist**. They must never drift. A change in
any view mutates the shared document; all three re-render from it.

---

## 3. ⚠️ THE CORE PRINCIPLE — AI wiring correctness

> This is the single most important section. The v1 app died because it asked a model to
> *draw* a schematic, and models draw wrong. **Do not repeat this.**

**The fix is architectural.** The model is never allowed to draw, place geometry, or invent a
part or pin. Its only job is to **select parts from a curated library and emit a structured
netlist** (pin-to-pin connections as data). Deterministic code then validates and routes that
netlist. Decades of wiring knowledge live in **the part library and the rule set** — places
where they are checkable — not in the model's imagination.

### The pipeline (every generation and every edit runs through this)

```
1. UNDERSTAND   Prompt → part list + intent.   Parts ONLY from the library.
2. NETLIST      Model emits pin-to-pin connections as JSON. No geometry, ever.
3. RULE CHECK   Deterministic ERC (§10). Code, not AI. HARD GATE.
4. ROUTE        Layout engine computes wire paths + colors. Produces 2–3 scored variants.
5. CONFIRM      Ghost preview on canvas; user approves (or edits) before anything lands.
```

- A **rule-check failure loops back to step 2** with the machine-readable error attached; the
  model retries (cap 3) before surfacing a friendly failure. **The user never sees an
  unchecked circuit.**
- **Explanations are generated AFTER ERC passes,** from the checked result — so the assistant
  never explains a circuit that doesn't actually exist or work.
- This makes the system **model-agnostic**: anything that can fill the JSON schema can power
  OhmBase. Swapping models must not touch the canvas, checker, or router.

A print-ready architecture write-up (netlist schema, part format, full ERC table, model
contract, eval plan) is in **`/docs/OhmBase Wiring Correctness Spec.html`** — its key contents
are reproduced in §9 and §10 below so this document is self-contained.

### Why this also de-risks the model
Because parts come from a finite library with real pin definitions, the model's task collapses
from "draw any circuit" to "fill connections between known pins." That is a constrained,
checkable, retryable task — and an evaluable one (§9.4).

---

## 4. Design system

Everything below is implemented in `/prototype/proto-theme.jsx` (`makeTheme`, `ACCENTS`,
`UI_FONTS`). Use these exact values.

### 4.1 Color — base (fixed)

| Token | Hex | Use |
|---|---|---|
| `bg` | `#FAF6EE` | App background (warm cream paper) |
| `panel` | `#FFFFFF` | Panels, cards, bars |
| `panelBorder` | `#E5DCC9` | All hairline borders |
| `canvas` | `#FDFBF5` | Canvas surface (with dot grid) |
| `ink` | `#3B3630` | Primary text (warm near-black) |
| `inkSoft` | `#8A8174` | Secondary text |
| `faint` | `#B5AC9C` | Tertiary / hints / placeholders |
| `ok` / `okSoft` | `#3E8E5A` / `#E2F0E5` | Success, "HIGH", rule-pass |
| `warn` | `#B0762B` | Caution |
| `err` / `errSoft` | `#9E3325` / `#FBEAE7` | Errors, unconnected-pin flags, destructive |

### 4.2 Color — accent (user-selectable in Settings, **default Terracotta**)

Five options; store the key, theme derives `accent` / `accentSoft` / `accentDeep`.

| Key | Name | accent | soft | deep |
|---|---|---|---|---|
| `terracotta` | Terracotta **(default)** | `#C25E3E` | `#F6E3DA` | `#9E4A2F` |
| `honey` | Honey amber | `#C98A2B` | `#F4E6CC` | `#A06B1B` |
| `sage` | Sage | `#5E7D54` | `#E6ECE1` | `#48613F` |
| `teal` | Warm teal | `#1D6A6A` | `#DCEAE6` | `#14514F` |
| `copper` | Copper | `#A8652F` | `#F0E1CF` | `#844C1F` |

### 4.3 Color — wire color code (FIXED, never themeable)

Wire colors encode electrical role and are a **product guarantee of real-world consistency**.
The user accent must never recolor them.

| Role | Hex | Meaning |
|---|---|---|
| Power (5V / 3.3V) | `#C0392B` (red) | Always red |
| Ground | `#3B3B3B` (black) | Always black |
| Signal / PWM | `#E0A23C` (amber) | `NET_COLORS.sig` |
| Signal / digital-in | `#4178B8` (blue) | `NET_COLORS.sig2` |
| Tone / special | `#7E57A0` (violet) | e.g. buzzer (`BUZZ_COLOR`) |

### 4.4 Typography

- **Mono is non-negotiable** for pin names, values, netlist, code, timestamps:
  **IBM Plex Mono**. It is the "engineering truth" voice.
- **UI font** is user-selectable (Settings), **default `hanken`**. Pairs are head/body:

| Key | Head | Body |
|---|---|---|
| `hanken` **(default)** | Archivo | Hanken Grotesk |
| `schibsted` | Schibsted Grotesk | Schibsted Grotesk |
| `source` | Source Sans 3 | Source Sans 3 |
| `publicsans` | Public Sans | Public Sans |
| `atkinson` | Atkinson Hyperlegible Next | Atkinson Hyperlegible Next |

> **OPEN DECISION:** the user has not yet locked the default UI font (they were unhappy with an
> earlier serif fallback; the switcher exists so they can choose). Ship `hanken` as default;
> confirm before final. Once chosen, align the wordmark and headings to it.

**Type scale (px, from prototype):** hero 44–48/800; screen title 21–24/800; section 15–17/700;
body 13–15; labels 10–12/700–800 (often uppercase, letter-spaced 0.5–0.8); mono captions 10–12.
Minimum body text 12px; never smaller.

### 4.5 Shape, spacing, motion

- **Corners: 0px everywhere. Squared-off, drafting-table crisp.** The user explicitly vetoed
  rounded/pill UI. No `border-radius` on panels, buttons, inputs, chips, cards. (Exceptions:
  genuinely circular things — status dots, the round AI bubble, knob/LED art.)
- **Borders:** 1px `panelBorder`. Selection/active uses 2–2.5px `accent`, often dashed
  (`7 5`) for "selected part."
- **Shadows:** soft and warm only. `shadow: 0 2px 10px rgba(80,60,30,0.10)`;
  `shadowBig: 0 14px 40px rgba(70,50,20,0.16)`. The Notebook/graph-paper theme used none — keep
  shadows subtle.
- **Grid background:** canvas uses a dot grid — `radial-gradient(rgba(110,95,70,0.18) 1.2px,
  transparent 1.2px)` at `22px` (editor) / `16px` (demos).
- **Motion:** purposeful only. Part placement fades in (`opacity 0.35s`); ghost previews are
  dashed; a subtle pulse (`ob-pulse`, 1.2s) for "live"/"flagged"; spinners for work in
  progress. No infinite decorative animation.
- **Iconography:** simple geometric line icons, 20×20 viewBox, 1.6 stroke, round caps/joins.
  Full set in `proto-theme.jsx` `P_ICONS`. The AI bubble icon is a **chat bubble with a robot
  inside** (`RobotBubbleIcon`).

### 4.6 Wordmark

"**OhmBase**" with the leading **Ω in accent color**, set in the UI head font (Archivo),
squared. See `Wordmark` in `proto-theme.jsx`. No separate logo lockup needed.

---

## 5. Information architecture

```
Marketing landing  ──Get started──▶  Workspace home  ──open/new──▶  Editor
      ▲                                    ▲   │                       │
      └────────── wordmark ────────────────┘   └──── wordmark ─────────┘
```

- **Marketing landing** — first screen for a new visitor. Sells the product, routes into the app.
- **Workspace home** ("Welcome back") — recent projects, new project, starter gallery.
- **Editor** — the actual tool. Top bar · left library · canvas · right AI panel (or floating)
  · optional code/history panels · part popovers/inspector.

Target platform: **desktop browser primary, tablet considered** (large touch targets, but
detailed touch-gesture work is deferred — see §12).

---

## 6. Screen specs — Marketing landing

Reference: `proto-marketing.jsx`. **Keep it minimal — one tight scroll.** (The user pushed
hard to simplify this; do not add demos, audience splits, or trust strips back without asking.)

**Sections, top to bottom:**
1. **Top nav** — wordmark left; "Open OhmBase" button right.
2. **Hero (centered, text only)** — headline "Describe a circuit. OhmBase wires it
   **correctly.**" (last word in accent); one-line subhead; single primary **Get started**
   button; mono microcopy ("Runs in your browser · exports real Arduino sketches").
3. **How it works** — three brief cards: `1 Describe it` · `2 OhmBase wires it` ·
   `3 Test and build`. One sentence each.
4. **Final CTA** — dark (`ink`) band, "Build your first circuit in a minute," Get started
   button; footer with wordmark + copyright.

All CTAs → Workspace home. Same warm palette, squared corners, fonts.

---

## 7. Screen specs — Workspace home ("Welcome back")

Reference: `proto-landing.jsx`. This is the **project hub**, distinct from marketing.

- **Header:** wordmark (click → marketing), greeting "Welcome back. What are we building
  today?", one-paragraph description of OhmBase.
- **Prompt box (primary entry):**
  - A **PROJECT NAME field** at the top of the box. **No project may be untitled.** The name
    **auto-derives from the description** as the user types (strip stopwords, Title Case, first
    ~4 words — see `deriveProjectName`); the user can override. Building with an empty name is
    blocked with an inline "Name your project first."
  - A multiline description input with an animated **ghost typewriter** placeholder that types
    an example, holds ~3.2s, backspaces, and cycles to the next. Ghost text + caret use the
    faint tone (not accent). (User-tuned; keep this exact feel.)
  - A **board selector chip** (Arduino Uno R3 / Nano / ESP32 DevKit) — a real dropdown.
  - Primary **Build it** button → starts generation (§9 flow).
- **Secondary actions:** "Blank canvas" (named, empty editor) and "Starter gallery" (modal of
  pre-wired starter projects, each with matching code).
- **Recent projects list:** each row = thumbnail (mini canvas render) · name · circuit summary
  · created date · last-modified date. Click → opens in editor. **Reseed with real titled
  examples** (e.g. "Workbench status lamp", "Hallway night light", "Kids' traffic light game").
- **Storage note:** "Projects are saved in this browser." (No folder picker — §8.4.)

---

## 8. Screen specs — Editor

Reference: `proto-editor.jsx`, `proto-app.jsx`, `proto-circuit.jsx`, `proto-panels.jsx`.

### 8.1 Top bar
Wordmark (→ marketing) · project name + "saved" · **Undo** (disabled when nothing to undo) ·
**Wiring / Schematic** view toggle · **Code** toggle · **History** toggle · **Simulate**
(primary; disabled until a circuit is built) · **Settings** (gear).

> Note: the realistic view is labelled **"Wiring"** (not "Realistic"), per user preference, with
> **"Schematic"** as the toggle's other half.

### 8.2 Left library panel
- Search input that **filters live** across all parts (with a friendly empty state).
- Parts grouped by category: **BOARDS, OUTPUT, INPUT, SENSORS, PASSIVES**.
- Each part is **draggable onto the canvas** (HTML5 drag). Dropping an unrelated part places a
  movable "unwired" loose part; dropping a part the AI can integrate (e.g. buzzer onto a built
  circuit) triggers an AI edit proposal (§9).
- Footer: "Specs sourced from manufacturer datasheets & official Arduino docs."

**Library scope for v1 (real, common parts — see §11):**
BOARDS: Arduino Uno R3, Arduino Nano, ESP32 DevKit · OUTPUT: LED 5mm, RGB LED, Piezo buzzer,
SG90 servo, 16×2 LCD · INPUT: Push button, Potentiometer, HC-SR04 ultrasonic · SENSORS: LDR,
TMP36, DHT11 · PASSIVES: Resistor, Capacitor.

### 8.3 Canvas
- Dot-grid surface. **Zoom controls** (top-left): +/−, click % to reset (0.5×–2×).
- Parts are pin-accurate realistic illustrations (see `proto-circuit.jsx` part components).
- **Pin labels** toggle (Settings, default ON) — show pin names (D13, D2, GND…) on parts.
- **Click a part** → selection outline + **value popover** (§8.6).
- **Click a wire or pin** → **equipotential net highlight**: the whole net glows green, the
  rest dims; a mono tooltip names the net ("net GND · 3 connections").
- **Unconnected required pins pulse red** until wired (Fritzing-style), especially in manual
  mode.

### 8.4 Persistence / projects
- **Browser storage** (IndexedDB). No filesystem, no folder picker — this is a web app and the
  user explicitly removed the folder concept. Architect storage behind an interface so a server
  DB can replace it later.
- A **project** persists: name, board, netlist, layout positions, generated code, history
  checkpoints, created/modified timestamps, thumbnail.
- Prototype settings persistence keys (follow this pattern): `ohmbase_proto_settings_v1`
  (settings), `ohmbase_proto_bubble_pos` (floating AI position). Use a `v1` suffix; never clear
  keys you didn't write.

### 8.5 AI panel — two modes (Settings: `aiMode`)
- **Docked (default):** a right-side panel, full height, with chat history, persona indicator,
  and an input. See `AIPanel`.
- **Floating bubble:** a **draggable robot-chat-bubble** that remembers its position (default
  bottom-right); click to open a compact chat popover, drag to move. See `FloatingAI`. Position
  persists to localStorage.

Both render the same conversation and accept the same actions.

### 8.6 Editing a part
Primary interaction = **tap part → value popover** (`PartPopover`): shows the part's key
editable value as chips (resistor: 100Ω/220Ω/330Ω/1kΩ/10kΩ; LED: Red/Green/Yellow/Blue) with a
**live consequence explainer** ("220 Ω puts LED1 at ~13.6 mA — under its 20 mA rating"; picking
100 Ω shows a red over-current warning computed by `ledCurrent`). Resistor bands and LED color
update live on canvas. Every value change creates a history checkpoint and an assistant note.

A persistent right **inspector** (expert depth) is acceptable but secondary — the user wants
**fewer panes**, so prefer the popover and only surface an inspector on demand.

### 8.7 Code panel ("the programming route")
Reference: `CodePanel` in `proto-panels.jsx`. The circuit and the `.ino` sketch are two views
of one project.
- Light editor, **line numbers**, **Arduino-IDE-2.x-style syntax coloring** (keywords, funcs,
  literals, numbers, comments — see `colorLine` / `CODE_COLORS`), mono — but **OhmBase-styled
  chrome** (do not clone Arduino's full UI).
- **Editable lines** (contentEditable in prototype; production wants a real code editor, e.g.
  CodeMirror, themed to match).
- **Copy a single line** (hover) or **Copy all** for the Arduino IDE.
- **Bidirectional sync highlight:** hovering a pin line glows its net on the canvas; changing a
  pin in either place updates both. Header shows "matches circuit ✓".
- Code is **generated from the netlist** and regenerates as the circuit changes (see
  `buildCodeLines` — note how adding the buzzer adds `tone()`/`noTone()` lines).

### 8.8 History
Reference: `HistoryPanel`. **Checkpoint timeline**, newest first, each with a **date-and-time
stamp** and a label ("AI · Wired Button → LED", "You · R1 → 1 kΩ", "AI · Added buzzer on D8").
- **Hover an older checkpoint → ghost-preview it on the canvas** (a banner indicates preview
  state).
- **Restore** jumps the canvas back; restoring never destroys newer steps until the user edits.
- Each AI action = one checkpoint. Pairs with top-bar **Undo** (steps back one checkpoint) for
  manual edits. AI work and hand work never tangle.

### 8.9 Settings
Reference: `SettingsModal`. Squared modal, grouped:
- **APPEARANCE:** Accent color (5 swatches, default terracotta); UI font (5 options).
- **ASSISTANT:** Writing style — **Concise / Plain English / Technical / Teacher** (default
  Plain English; switchable per message). Panel mode — Docked / Floating bubble.
- **CANVAS:** Pin labels (default ON); Airwires overlay (default off — thin connection guides
  under routed wires); a note that **wire colors are standard and always on**.
- **SIMULATION:** Live canvas (always on); Serial monitor (toggle); Multimeter probe (toggle).

> **Terminology:** "Writing style" / "persona" refers to the assistant's **prose style only**.
> There is **no voice/audio** anywhere (no TTS; speech-to-text is out of scope for v1).

---

## 9. AI generation & edit flows

### 9.1 Generation flow (the staged journey — get this right)
When the user submits a prompt, the canvas and chat must **show progress in stages** (the user
specifically wanted to *see* parts placed before wiring):

```
phase 'placing' :  "Understanding your idea — N parts needed"  (chat sys step, then ✓)
                   "Placing parts on the canvas…"  → parts FADE IN one at a time, NO wires yet
                   "Rule check — LED protected, no floating pins"  (✓)
                   "Routing — 3 wiring options ready"  (✓)
phase 'picking' :  iteration picker appears over a GHOST preview (see 9.2)
phase 'built'   :  on confirm, wires solidify; assistant explains; history checkpoint added
```

Chat shows lightweight **system steps** (spinner → check) for each pipeline stage, then a
persona-styled summary message with **Revert / Show what changed** chips.

### 9.2 Iteration picker (Flux-style, "feel of A, presentation of C")
The router produces **3 layout variants** of the *same* netlist (electrically identical):
- **A — recommended** (shortest wires, no crossings) is **pre-selected** and shown as a **ghost
  preview** on the full canvas.
- A **docked thumbnail strip** shows A / B / C; clicking a thumbnail or the **◀ ▶ arrows** swaps
  the ghost preview. A carries a "RECOMMENDED" badge.
- Two actions: **"Use this wiring"** (confirm → solidify) and **"Wire it myself"**.
- **Rationale:** strongest option first because most users will accept it; the rest are there
  for those who want to compare. (`ROUTE_META`, `IterationStrip`.)

> **Do NOT** offer a destructive "Discard" here. The earlier design had a Discard that wiped the
> canvas and forced a restart — the user called this "very very bad." Removed deliberately.

### 9.3 "Wire it myself" (manual mode)
Keeps **every placed part** on the canvas, hides the wires, and **flags unconnected pins in
pulsing red**, with a coach banner ("drag from a flagged pin to connect, or say 'wire it up' for
AI help"). Saying "wire it up" hands control back to the AI (returns to the picker). **Nothing
is ever cleared.** (`wireItMyself`, `hideWires`.)

> **Hand-wiring gesture (TO BUILD — represented but not functional in prototype):** support both
> **drag-from-pin** (press pin, drag, release on target — TinkerCAD) and **click-pin →
> click-pin** (KiCad/Fritzing), whichever the user starts. Mid-gesture, **valid target pins glow
> green and invalid pins dim** (magnetic affordance); releasing elsewhere cancels safely; Esc
> cancels. A hand-drawn wire is marked `protected` and is **never re-routed by AI actions.**

### 9.4 Edit flow (diff + ghost preview)
Edits (e.g. "add a buzzer", or dragging a buzzer onto a built circuit) run the same pipeline but
as a **netlist diff**: system steps ("Netlist diff — 1 part, 2 connections"; "Rule check — D8
free, passive buzzer OK") → **dashed ghost** of the new part/wires with a confirm bar
("Add BZ1 · piezo buzzer on D8 — your wiring untouched") → **Add it / Discard** (here Discard is
safe — it only drops the *unapplied* proposal). On confirm: code gains the relevant lines,
schematic updates, a history checkpoint is added, and the assistant explains with a Revert chip.
(`runBuzzerEdit`, `confirmBuzzer`.)

### 9.5 Assistant personas
Four writing styles, same action, different explanation depth (`genDoneMsg`, `valueChangeMsg`,
etc. show the exact tone per style):
- **Concise** — telegraphic ("Added BZ1 on D8. 2 wires.")
- **Plain English** (default) — friendly, explains the why in lay terms.
- **Technical** — netlist/EE notation ("BZ1 (passive piezo) → D8 + GND. ERC ✓.")
- **Teacher** — narrative, teaches concepts as it builds.

Explanations are produced **after** ERC passes, from the checked result.

---

## 10. Electrical Rule Check (ERC)

Pure deterministic functions over `netlist + library`. Each rule returns pass, or a
machine-readable error (fed back to the model) **and** a human explanation (shown as a friendly
flag, e.g. "LED2 needs a resistor"). This rule set is the growth path — each new part class adds
rules once and every circuit benefits. Unit-test against known-good and known-bad netlists.

| Rule | Check | Catches |
|---|---|---|
| ERC-01 | Every referenced pin exists on its part; every part exists in the library | Hallucinated pins/parts |
| ERC-02 | No net connects a supply pin directly to GND | Short circuits |
| ERC-03 | Current-limited parts (LEDs…) have required series resistance; computed current ≤ rating | Burned-out LEDs |
| ERC-04 | Polarized parts oriented correctly within their net path | Reversed LEDs / electrolytics |
| ERC-05 | Every input pin is driven (external pull, driving net, or declared `INPUT_PULLUP`) | Floating inputs |
| ERC-06 | Pin-capability match (PWM parts on PWM pins, analog on analog, I²C on SDA/SCL) | Servo on a non-PWM pin |
| ERC-07 | Per-pin current ≤ 20 mA (abs max 40); total board current ≤ regulator budget | Overloaded pins |
| ERC-08 | Voltage-domain compatibility (3.3 V part not fed 5 V without level shift) | Fried 3.3 V parts |
| ERC-09 | No unconnected pins the part declares as required | Half-wired parts |
| ERC-10 | Firmware contract consistent with wiring (D2 `INPUT_PULLUP` ⇒ button to GND, not 5 V) | Code/circuit mismatch |

---

## 11. Data model

### 11.1 Netlist schema (`ohmbase.netlist/1`)
The only artifact the model produces. Every `part` must exist in the library; every `pin` must
exist on that part's definition; anything else is rejected before ERC runs.

```json
{
  "schema": "ohmbase.netlist/1",
  "board": "arduino_uno_r3",
  "intent": "Push button lights LED while held",
  "parts": [
    { "ref": "R1",   "lib": "resistor",   "value": "220ohm" },
    { "ref": "LED1", "lib": "led_5mm",    "value": "red" },
    { "ref": "SW1",  "lib": "button_6mm" }
  ],
  "nets": [
    { "name": "LED_DRIVE", "pins": ["UNO.D13", "R1.1"] },
    { "name": "LED_A",     "pins": ["R1.2", "LED1.anode"] },
    { "name": "GND",       "pins": ["LED1.cathode", "SW1.2", "UNO.GND"] },
    { "name": "BTN_READ",  "pins": ["SW1.1", "UNO.D2"] }
  ],
  "firmware_contract": {
    "pins": { "D13": "OUTPUT", "D2": "INPUT_PULLUP" }
  }
}
```

Layout positions and wire geometry are **separate** from the netlist (the router owns geometry;
the model never touches it). The reference demo circuit's nets and three route variants are in
`proto-theme.jsx` (`NETS`, `ROUTES`, `ROUTE_META`).

### 11.2 Part definition format
Each part encodes its truth once, hand-reviewed, with a cited source.

```json
{
  "id": "led_5mm",
  "name": "LED 5 mm",
  "source": { "datasheet": "Kingbright WP7113ID rev V.6A", "reviewed": "2026-06-01" },
  "pins": [
    { "id": "anode",   "role": "power_in",  "polarity": "+" },
    { "id": "cathode", "role": "power_out", "polarity": "-" }
  ],
  "ratings": { "vf_typ": 2.0, "if_max_mA": 20 },
  "rules": [
    { "id": "needs_series_resistance", "params": { "min_ohm_at_5v": 150 } },
    { "id": "polarized" }
  ],
  "sim": { "model": "led", "params": { "vf": 2.0 } }
}
```

**Sourcing policy (credible data — the user stressed this):**
- Boards: official vendor docs only (Arduino docs; Espressif datasheets).
- Components: a named manufacturer datasheet **with revision**, recorded in `source`. No blog
  posts, no model recall.
- Every definition is human-reviewed before shipping; the library is versioned so a bad
  definition rolls back independently of the app.

### 11.3 Project document
`{ id, name, board, netlist, layout, code, history[], createdAt, modifiedAt, thumbnail }`.
All views render from this. History entries snapshot enough to restore (`{ label, stamp,
snapshot }`).

### 11.4 Routing engine
Deterministic orthogonal router (90° bends, grid-snapped) over placed parts; emits 2–3 scored
variants (wire length, crossings, tutorial-similarity) = the picker's A/B/C. **Colors assigned
by net role** (§4.3), not user-themeable. Hand-drawn wires are `protected`.

---

## 12. What's mocked vs. real

The prototype proves the **UX**; production must replace the scripted parts. Be explicit:

| Area | Prototype (mocked) | Production (build real) |
|---|---|---|
| AI generation | Scripted to the Button→LED demo; fixed 3 routes; canned persona copy | Real model call → netlist diff (§9), real router, real personas |
| ERC | Implied (messages say "rule check ✓") | Implement the 10 rules (§10) as tested code — **the gate** |
| Simulation | Hard-coded: LED lights on press, fixed serial lines, fixed probe readout | Real sim core (e.g. AVR8js + analog model) driving instruments |
| Part library | ~16 parts, 1 fully interactive (the demo) | Full library of reviewed part definitions (§11.2) |
| Hand-wiring | Represented (flags, banner) but not a working gesture | Implement the drag/click gesture (§9.3) |
| Board selector | UI only (always builds the Uno demo) | Board actually changes available pins, rules, generated code |
| Persistence | Settings + bubble position in localStorage | Full project documents in IndexedDB (§8.4) |
| Code editing | contentEditable, no real parsing | Real editor (CodeMirror), round-trips with netlist where feasible |

---

## 13. Build phases

1. **Foundation** — design system tokens, app shell, routing between the three screens,
   persistence interface (IndexedDB impl). Static Button→LED circuit rendering from a hard-coded
   netlist, both Wiring & Schematic views.
2. **The document core** — netlist data model, part-definition loader, the router (orthogonal,
   colored, 2–3 variants), code generation from netlist. All three views provably in sync.
3. **ERC** — the 10 rules as tested pure functions; the retry-loop harness. **This is the
   make-or-break milestone — gate everything else on it.**
4. **AI integration** — server function, structured output, the staged generation flow,
   iteration picker, edit/diff flow, personas, manual mode + hand-wiring gesture.
5. **Simulation** — real sim core; live canvas, serial, probe instruments.
6. **Library buildout** — reviewed part definitions for the full v1 set; per-board correctness.
7. **Polish** — history, settings, floating AI, onboarding, tablet/touch pass.

Ship nothing that lets an **unchecked** circuit reach the user (phase 3 gates phases 4–6).

---

## 14. Acceptance criteria (per the validated prototype)

- A new visitor lands on marketing → Get started → workspace; can't create an **untitled**
  project; name auto-derives from the prompt.
- Submitting a prompt **shows parts placing before wiring**, then a **3-option ghost picker**
  with the recommended first; "Use this wiring" builds it; **"Wire it myself"** keeps parts and
  flags pins (never clears).
- Tapping a part edits its value with a **live consequence explainer**; over-current is warned.
- Simulate lights the LED on button press and flips pin badges; serial/probe appear when enabled.
- Code panel stays in sync with the circuit; copy-all and per-line copy work; hover↔net glow.
- History is **timestamped**, hover-previews, and restores non-destructively; Undo steps back.
- Settings change accent, UI font, persona, AI panel mode, and canvas/sim toggles — and persist.
- **No circuit ever reaches the user without passing ERC.**
- Throughout: squared corners, warm palette, mono for values, no neon, no slop.

---

## 15. Repo map & open items

```
/BUILD_SPEC.md           ← this file (source of truth)
/README.md               ← orientation
/prototype/              ← interactive reference implementation (run OhmBase Prototype.html)
/docs/
  OhmBase Wiring Correctness Spec.html   ← print-ready architecture deep-dive (§3/§9/§10)
/explorations/           ← design-rationale: side-by-side option exploration (the "why")
/reference/legacy-app-v1/← the ABANDONED Nov-2025 Next.js app. Reference only; do not extend
                           blindly. Useful: src/lib/component-library.ts, src/lib/types.ts.
```

**Open decisions to confirm with the product owner before final build:**
1. **UI font default** (currently Hanken/Archivo) — not yet locked.
2. **Hand-wiring gesture** details — represented, not yet built.
3. **Per-board behavior** — Nano / ESP32 changing the actual circuit & code.
4. **Tablet/touch gestures** — deferred; needs its own pass.
5. **Simulation engine** choice (AVR8js vs. custom) — architectural, affects effort materially.

---

*End of specification. The prototype in `/prototype` is the living reference for every
interaction described here.*
