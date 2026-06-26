# Plan: Arduino Nano & Mega Board Support

Issue: #6
Branch: feat/arduino-nano-mega-support-issue-6

## Goals
- Add accurate board capability matrices and pin maps for Nano and Mega.
- Create SVG components with correct footprints and labeled pins.
- Update component registry to include new boards.
- Ensure layout and wire-connection logic recognize new pin coordinates.

## Deliverables
- `src/lib/boards/arduino-nano.ts`, `src/lib/boards/arduino-mega.ts` (pin definitions, capabilities).
- `src/components/svg/arduino-nano.tsx`, `src/components/svg/arduino-mega.tsx` (visuals).
- Registry updates in `src/lib/component-library.ts`.
- Basic validation: pins exist, coordinates align, labels match.

## Board Specifications

### Arduino Nano
- ATmega328P microcontroller (same as Uno)
- 30-pin DIP package layout
- Digital pins: D0-D13 (6 PWM: D3,D5,D6,D9,D10,D11)
- Analog pins: A0-A7
- Power pins: 5V, 3.3V, GND, VIN, RESET
- Additional: AREF, SDA (A4), SCL (A5)
- USB: mini-USB connector

### Arduino Mega
- ATmega2560 microcontroller
- 54 digital I/O pins (D0-D53, 15 PWM)
- 16 analog input pins (A0-A15)
- 4 serial ports (Serial, Serial1, Serial2, Serial3)
- Power pins: 5V, 3.3V, GND, VIN, RESET
- Additional: AREF, SDA (D20), SCL (D21)

## Implementation Steps
1. Research authoritative pinout diagrams for both boards.
2. Create board capability matrices with pin categories.
3. Design SVG components matching real board dimensions.
4. Update component library registry.
5. Test pin coordinate alignment and connection snapping.

## Acceptance Criteria
- Nano and Mega can be added to canvas with all pins rendered and labeled.
- Pins have correct categories (digital, analog, PWM, power, GND).
- Connections snap to correct pin coordinates.
- No broken layout or collisions on standard viewport.

## Technical Notes
- Use coordinate system matching Uno scale for consistency.
- Seed capability data to be reused by #5 (pin assignment) and #7 (knowledge base).
- Maintain backward compatibility with existing Uno projects.

## Follow-ups
- Board selection UX and project-wide board switching.
- Advanced metadata integration with #7 component knowledge library.
