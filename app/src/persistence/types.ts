import type { ProjectDocument, ProjectSummary } from '@ohmbase/netlist';

export type { ProjectSummary };

/** Storage interface (BUILD_SPEC §8.4). IndexedDB now; a server DB can replace it later. */
export interface ProjectStore {
  list(): Promise<ProjectSummary[]>;
  get(id: string): Promise<ProjectDocument | null>;
  put(doc: ProjectDocument): Promise<void>;
  delete(id: string): Promise<void>;
}
