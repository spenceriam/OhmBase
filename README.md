# OhmBase

An AI-powered Arduino schematic design application built with Next.js. Transform natural language descriptions into interactive circuit diagrams using Google's Gemini AI.

## Features

- **AI Schematic Generation** - Generate Arduino circuits from plain English descriptions
- **Interactive Canvas** - Drag-and-drop component placement with SVG rendering
- **Smart Layout** - Automatic component organization and positioning
- **Component Library** - Arduino Uno, LEDs, resistors, buttons, potentiometers, batteries
- **Project Management** - Export as JSON/PNG with local storage persistence
- **Validated Wiring** - Pin names are validated against a canonical pin registry; unknown pins are reported instead of silently dropped
- **Obstacle-Aware Routing** - A* grid router with bend/crossing penalties, component body avoidance, and hop (bridge) symbols at wire crossings
- **Circuit Checks** - Basic ERC (power/ground shorts, missing LED resistor, button pull resistor) and a logic-level LED simulation
- **Gauntlet Validation** - Reference circuits (Tinkercad / Arduino / Flux.ai style) run end-to-end through generation, validation, routing and simulation (`npm run gauntlet:fixtures` / `gauntlet:live`)

## Quick Start

```bash
npm install
npm run dev        # Development server (http://localhost:9002)
npm run genkit:dev # AI development server
```

## AI Prompt Examples

- "Arduino with LED on pin 13 and button on pin 2"
- "Simple LED blink circuit with current limiting resistor"
- "Button controlled LED with Arduino Uno"
- "Potentiometer controlling LED brightness"

## Development

Built with Next.js 15, React 18, TypeScript, and Tailwind CSS. AI flows in `src/ai/flows/`, components in `src/lib/component-library.ts`.

**Available Commands:**
- `npm run dev` - Start development server
- `npm run genkit:dev` - Start AI server
- `npm run build` - Build for production
- `npm run typecheck` - TypeScript checks
- `npm run lint` - ESLint
- `npm test` - Unit tests + deterministic gauntlet fixtures
- `npm run gauntlet:fixtures` - Offline gauntlet (no API key required)
- `npm run gauntlet:live` - Live gauntlet via Nexus provider (`NEXUS_API_KEY`)
- `npm run gauntlet:ollama` - Live gauntlet via Ollama Cloud (`OLLAMA_API_KEY`)

For detailed development guidelines, see [AGENTS.md](AGENTS.md) and [docs/revival-plan.md](docs/revival-plan.md).
