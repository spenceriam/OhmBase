import { create } from 'zustand';
import type { ProjectDocument } from '@ohmbase/netlist';

interface ProjectState {
  doc: ProjectDocument | null;
  view: 'wiring' | 'schematic';
  setView: (v: 'wiring' | 'schematic') => void;
  loadDoc: (doc: ProjectDocument | null) => void;
  rename: (name: string) => void;
}

/** Holds the single ProjectDocument all views render from (BUILD_SPEC §2). */
export const useProjectStore = create<ProjectState>((set) => ({
  doc: null,
  view: 'wiring',
  setView: (view) => set({ view }),
  loadDoc: (doc) => set({ doc }),
  rename: (name) =>
    set((s) => (s.doc ? { doc: { ...s.doc, name, modifiedAt: Date.now() } } : {})),
}));
