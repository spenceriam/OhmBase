// Project document + geometry types. The netlist is connectivity; layout and routes are geometry.
// These live alongside the netlist (pure types, no deps) so the router/app share one definition.
import type { Board, Netlist } from './index';

export interface PartPlacement {
  ref: string;
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
}

/** A hand-drawn wire — marked protected so AI re-routes never touch it (BUILD_SPEC §9.3). */
export interface ProtectedWire {
  id: string;
  net: string;
  d: string;
  color: string;
}

export interface Layout {
  placements: PartPlacement[];
  protectedWires: ProtectedWire[];
}

/** One drawn wire segment-path, colored by net role (colors are fixed; BUILD_SPEC §4.3). */
export interface WirePath {
  d: string;
  role: string;
  color: string;
}

/** One of the router's 2–3 scored layout options (BUILD_SPEC §9.2 / §11.4). */
export interface RouteVariant {
  id: 'A' | 'B' | 'C';
  segmentsByNet: Record<string, WirePath[]>;
  score: { length: number; crossings: number; tutorialSimilarity: number };
  recommended: boolean;
  meta: { name: string; sub: string };
}

export interface HistoryEntry {
  id: string;
  label: string;
  stamp: number;
  author: 'ai' | 'user';
  snapshot: { netlist: Netlist; layout: Layout };
}

/** The single source of truth all views render from (BUILD_SPEC §11.3). */
export interface ProjectDocument {
  id: string;
  name: string;
  board: Board;
  netlist: Netlist;
  layout: Layout;
  code: string;
  history: HistoryEntry[];
  createdAt: number;
  modifiedAt: number;
  thumbnail?: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  board: Board;
  createdAt: number;
  modifiedAt: number;
  thumbnail?: string;
}
