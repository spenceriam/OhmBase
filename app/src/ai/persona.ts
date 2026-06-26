import type { Netlist } from '@ohmbase/netlist';
import type { Persona } from './connectionStore';

// Same action, different prose (BUILD_SPEC §9.5). Generated AFTER ERC passes, from the checked result.
export function explainGeneration(persona: Persona, netlist: Netlist): string {
  const leds = netlist.parts.filter((p) => p.lib === 'led_5mm').length;
  const buttons = netlist.parts.filter((p) => p.lib === 'button_6mm').length;
  const resistors = netlist.parts.filter((p) => p.lib === 'resistor').length;
  const bits = [leds ? `${leds} LED` : '', buttons ? `${buttons} button` : '', resistors ? `${resistors} resistor` : ''].filter(Boolean);
  const summary = `${netlist.parts.length} parts (${bits.join(', ')})`;

  switch (persona) {
    case 'concise':
      return `Built. ${summary}. ERC ✓.`;
    case 'technical':
      return `Netlist: ${netlist.parts.length} parts, ${netlist.nets.length} nets. All ERC rules pass. Series resistance limits LED forward current; INPUT_PULLUP reads the switch active-low.`;
    case 'teacher':
      return `Here's what I built — ${summary}. The resistor limits the current so the LED isn't damaged, and the button uses the Arduino's internal pull-up so it reads cleanly. Every connection passed the electrical rule check before you saw it — try opening Code to see how the wiring becomes a sketch.`;
    default:
      return `Done! I wired up ${summary} and checked it against the electrical rules — everything passes. Use the A/B/C options (top-right) to compare wiring layouts, or open Code to see the sketch.`;
  }
}
