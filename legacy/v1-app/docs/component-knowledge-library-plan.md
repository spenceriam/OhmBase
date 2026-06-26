# Plan: Component Knowledge Library

Issue: #7
Branch: feat/component-knowledge-library-issue-7

## Goals
- Define a normalized schema for components (electrical properties, constraints, guidance).
- Seed data for: LED, resistor, button, potentiometer, 9V battery.
- Provide typed accessors and validation utilities.
- Integrate with AI flow for suggestion/validation (non-blocking suggestions).

## Data Model (TypeScript-first, JSON-exportable)
- `ComponentSpec`: id, kind, aliases, properties (ranges/units), safety guidance, connection rules.
- `PinGuidance`: recommended pin categories (digital/analog/PWM/power/gnd) and constraints.

## Deliverables
- `src/lib/knowledge/schema.ts` (types and interfaces).
- `src/lib/knowledge/data/` (seed component specifications).
- `src/lib/knowledge/index.ts` (query helpers, validation utilities).
- AI integration shim for component suggestions and validation.

## Component Specifications

### Resistor Library
- Standard E12/E24 series values (10Ω to 10MΩ)
- Power ratings (1/8W, 1/4W, 1/2W, 1W, etc.)
- Color code reference and calculator
- Current limiting recommendations for LEDs
- Pull-up/down resistor suggestions

### LED Library
- Types: Standard, High Brightness, RGB, IR, UV
- Forward voltage specifications (1.8V to 4V)
- Current requirements (5mA to 100mA)
- Color options and wavelength specifications
- Viewing angle and beam pattern information

### Battery Library
- 9V batteries (standard and lithium)
- Coin cell batteries (CR2032, CR2025, etc.)
- AA/AAA batteries and holders
- LiPo batteries with voltage specifications
- Battery capacity (mAh) and discharge rates

### Button Library
- Tactile switches (2-pin, 4-pin)
- Toggle switches (SPST, SPDT, DPDT)
- Push buttons with different actuator styles
- Switch bounce characteristics
- Pull-up resistor requirements

### Potentiometer Library
- Linear and logarithmic tapers
- Resistance values (1kΩ to 1MΩ)
- Power ratings and tolerance
- Mechanical rotation angles
- Connection guidelines for analog inputs

## Implementation Steps
1. Define TypeScript schema for component specifications.
2. Create seed data files for each component category.
3. Implement query and validation utilities.
4. Add basic AI integration for component suggestions.
5. Test programmatic lookup and validation functions.

## Acceptance Criteria
- Programmatic lookup by component id returns spec with units/ranges.
- Validation helper flags missing safety components for LED/button cases.
- Simple search by name/alias works.
- Data is extensible for future components and boards.

## Integration Points
- Support #5 (pin assignment) with authoritative component data.
- Support #6 (board capabilities) with connection guidelines.
- Enhance AI generation with component-specific suggestions.

## Technical Notes
- Keep schema extensible for future sensors and boards.
- Use TypeScript for compile-time validation.
- Export JSON for runtime queries and external tools.
- Maintain backward compatibility with existing component library.

## Follow-ups
- Full UI browser for knowledge base.
- External datasheet ingestion and advanced filtering.
- Component recommendation engine based on project context.
