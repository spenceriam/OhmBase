# Plan: Intelligent Pin Connection Algorithm

Issue: #5
Branch: feat/pin-assignment-algorithm-issue-5

## Goals
- Deterministic, safe pin assignment for Arduino Uno.
- Auto-add required safety components (LED series resistor, button pull-down).
- Prevent conflicts and enforce constraints.
 - Data-driven: rely on component knowledge base (#7) and board data (#6).

## Deliverables
- `src/lib/pin-rules.ts`: Board capability matrix.
- `src/lib/pin-assignment.ts`: Core assignment and validation logic.
- Flow integration in `src/ai/flows/generate-schematic-from-prompt.ts`.
- Minimal UI messaging for conflicts (graceful error).

## Algorithm Outline
0. Load board capability data; prefer first-available pins while considering secondary purposes (avoid serial pins when possible; prefer PWM when needed).
1. Build capability sets (digital, analog, power, GND) from Uno rules.
2. Scan schematic components; normalize and index.
3. Assign per type:
   - LED: digital out (prefer D13), add series resistor if missing.
   - Button: digital in with pull-down; add resistor if missing.
   - Potentiometer: analog input (A0+).
   - Battery: VIN/5V and GND.
4. Maintain used pin registry; enforce uniqueness.
5. Validate schematic; throw actionable error if constraints violated.
6. Return updated schematic.

## Dependencies
- #7: Component knowledge library provides specifications and guidance
- #6: Board support (e.g., Nano, Mega) extends capability matrices

This work is blocked until #7 and #6 deliver the required data.

## Types & Integration
- Reuse `Schematic`, `Component`, `Connection` in `src/lib/types.ts`.
- Export `assignPins` and call after AI generation, before layout.

## Testing (manual)
- Prompts for LED, button, pot, and mixed circuits.
- Exhaustion cases (too many LEDs/buttons).
- Determinism across runs.

## Follow-ups
- Extend capability matrices for Nano/Mega.
- User override of auto-assignments.
