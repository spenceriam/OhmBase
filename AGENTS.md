# AGENTS.md

## Project Overview

OhmBase (formerly "Arduinomatic") is an Arduino schematic design application built with Next.js, featuring AI-powered schematic generation using Google's Gemini AI. The app allows users to:

- Generate Arduino schematics from natural language descriptions using AI
- Drag and drop components from a categorized component library
- Create and edit circuit diagrams with smart layout algorithms
- Export projects as JSON backups or PNG images
- Collaborate with AI to modify existing schematics

## Technology Stack

- **Framework**: Next.js 15.3.3 with React 18
- **AI Integration**: Google AI (Genkit) for schematic generation and prompt enhancement
- **UI Components**: Radix UI component library with Tailwind CSS
- **Styling**: Tailwind CSS with custom design system
- **Icons**: Lucide React icons
- **Type Safety**: Full TypeScript implementation
- **Development**: Turbopack for fast development builds

## Setup Commands

- Install dependencies: `npm install`
- Start development server: `npm run dev` (runs on port 9002)
- Start AI development server: `npm run genkit:dev`
- Build for production: `npm run build`
- Run type checking: `npm run typecheck`
- Run linter: `npm run lint`

## Development Workflow

### AI Integration Setup
1. Ensure Google AI API key is configured in environment variables
2. Run `npm run genkit:dev` to start the AI development server
3. The AI server handles schematic generation from natural language prompts
4. AI flows are located in `src/ai/flows/` directory

### Component Development
- Component library is defined in `src/lib/component-library.ts`
- Available components: Arduino Uno, LED, Resistor, Button, Potentiometer, 9V Battery
- Each component declares its pins **once** via `pinDefs` (id, local x/y, escape side, electrical type, aliases); `pinPositions`, SVG pin markers and routing derive from it. Never add a second hand-coded pin table.
- Canvas components support rotation (applied to SVG, pin positions and escape sides), color customization, and value settings

### Pin validation, routing & simulation
- `src/lib/pins/registry.ts` — canonical spec lookup, pin normalisation, pin types, wire colours
- `src/lib/pins/validate.ts` — AI netlist validation/normalisation + ERC warnings/errors
- `src/lib/geometry/transform.ts` — rotation-aware pin/escape/body geometry
- `src/lib/layout.ts` — human-like placement: horizontal LED symbol, 30px Uno pin pitch, rows aligned to board pins, vertical pull-down shunts, rotated pot, centred composition; canvas auto-fits on load
- `src/lib/routing/router.ts` — coordinate-compressed lattice A* router (bend/crossing/overlap penalties, pin escape stubs, goal-side rules, unified ground nets) + hop arcs and junction-dot detection
- `src/lib/routing/checks.ts` — routing invariants used by tests and gauntlet
- `src/lib/simulation/circuit.ts` — logic-level circuit evaluator (LED current, button states, overcurrent warnings)
- `src/lib/ai/` — shared prompt builder, netlist-first pipeline with repair loop, provider abstraction (gemini/nexus/ollama)

### Testing & Gauntlet
- `npm test` runs Vitest unit tests plus the deterministic fixture gauntlet
- `npm run gauntlet:fixtures` runs the reference-circuit gauntlet offline (Tinkercad/Arduino/Flux.ai-style netlists, routing invariants, simulation)
- `npm run gauntlet:live` / `gauntlet:ollama` run the gauntlet against a live model (requires `NEXUS_API_KEY` / `OLLAMA_API_KEY`)
- Reports: `gauntlet/latest-report.md` / `gauntlet/latest-report.json`
- TypeScript type-checking is enforced in builds (`next.config.ts` no longer ignores build errors)

## Code Style Guidelines

- **TypeScript**: Strict mode enabled, prefer explicit types
- **React**: Functional components with hooks, avoid class components
- **Imports**: Use absolute imports with `@/` prefix for src directory
- **File Naming**: Use kebab-case for component files, PascalCase for types
- **SVG Components**: Components render as SVG elements for the canvas
- **Error Handling**: Comprehensive error boundaries and user feedback

## AI Prompt Guidelines

### Schematic Generation Prompts
- Be specific about component connections (e.g., "LED connected to pin 13")
- Include safety components (resistors for LEDs, pull-downs for buttons)
- Specify wire colors when important (red for power, black for ground)
- Use exact component names: `arduino_uno`, `led`, `resistor`, `button`, `battery_9v`, `potentiometer`

### Example Prompts
- "Arduino with LED on pin 13 and button on pin 2"
- "Simple LED blink circuit with current limiting resistor"
- "Button controlled LED with Arduino Uno"
- "Potentiometer controlling LED brightness"

## Architecture Notes

### Canvas System
- SVG-based rendering for precise component positioning
- Grid snapping functionality for alignment
- Smart layout algorithm that organizes components by category
- Wire connection system with color coding support

### Component Categories
- **Boards**: Arduino Uno and other microcontroller boards
- **Input**: Buttons, potentiometers, sensors
- **Output**: LEDs, displays, actuators
- **Power**: Batteries, power supplies
- **Passive**: Resistors, capacitors, inductors

### State Management
- React state for component positions and connections
- Local storage persistence for project state
- Real-time status updates with user feedback
- Error boundaries for graceful failure handling

## Deployment

- Built with Next.js App Router for optimal performance
- Static export capability for deployment
- Environment variables required for AI functionality
- Responsive design works on desktop and mobile devices

## Key Features to Test

1. **AI Schematic Generation**: Test natural language to schematic conversion
2. **Component Drag & Drop**: Verify smooth component placement
3. **Wire Connections**: Test connection creation and editing
4. **Project Export/Import**: Test JSON backup functionality
5. **Smart Layout**: Verify automatic component organization
6. **Responsive Design**: Test on different screen sizes
7. **Error Handling**: Test edge cases and error scenarios

## Contributing

- Follow TypeScript strict mode guidelines
- Test AI prompts with various complexity levels
- Ensure component library accuracy
- Maintain consistent code formatting
- Update this AGENTS.md file when adding new features
