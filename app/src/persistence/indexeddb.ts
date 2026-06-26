import { openDB } from 'idb';
import type { IDBPDatabase } from 'idb';
import type { ProjectDocument } from '@ohmbase/netlist';
import type { ProjectStore, ProjectSummary } from './types';

const DB_NAME = 'ohmbase';
const STORE = 'projects';
const VERSION = 1;

let dbp: Promise<IDBPDatabase> | null = null;
function db(): Promise<IDBPDatabase> {
  if (!dbp) {
    dbp = openDB(DB_NAME, VERSION, {
      upgrade(d) {
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: 'id' });
      },
    });
  }
  return dbp;
}

function summarize(doc: ProjectDocument): ProjectSummary {
  return {
    id: doc.id,
    name: doc.name,
    board: doc.board,
    createdAt: doc.createdAt,
    modifiedAt: doc.modifiedAt,
    thumbnail: doc.thumbnail,
  };
}

export const indexedDbStore: ProjectStore = {
  async list() {
    const all = (await (await db()).getAll(STORE)) as ProjectDocument[];
    return all.map(summarize).sort((a, b) => b.modifiedAt - a.modifiedAt);
  },
  async get(id) {
    const doc = (await (await db()).get(STORE, id)) as ProjectDocument | undefined;
    return doc ?? null;
  },
  async put(doc) {
    await (await db()).put(STORE, doc);
  },
  async delete(id) {
    await (await db()).delete(STORE, id);
  },
};
