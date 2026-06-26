import { getBoard } from '@ohmbase/library';
import type { Layout, Netlist } from '@ohmbase/netlist';

/** Place the board + generated parts in a simple grid to the right of the board.
 *  The deterministic router then computes wire geometry from these positions. */
export function autoLayout(netlist: Netlist): Layout {
  const board = getBoard(netlist.board);
  const placements: Layout['placements'] = [];
  if (board) placements.push({ ref: board.ref, x: 60, y: 120, rotation: 0 });

  netlist.parts.forEach((part, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    placements.push({ ref: part.ref, x: 500 + col * 220, y: 180 + row * 160, rotation: 0 });
  });

  return { placements, protectedWires: [] };
}
