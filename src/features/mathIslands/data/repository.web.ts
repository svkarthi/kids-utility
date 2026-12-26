import AsyncStorage from '@react-native-async-storage/async-storage';

import { createInitialSnapshot, SCHEMA_VERSION } from '../engine/progression';
import type { MathIslandsSnapshot, PlotPlacement } from '../types';
import type { CommitCompletionInput, MathIslandsRepository } from './repository.types';

const WEB_SNAPSHOT_KEY = 'kids-utility:math-islands:v1';

let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite(task: () => Promise<void>): Promise<void> {
  writeQueue = writeQueue.then(task, task);
  return writeQueue;
}

async function readRaw(): Promise<string | null> {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(WEB_SNAPSHOT_KEY);
    }
  } catch {
    // Fall back to AsyncStorage
  }
  return AsyncStorage.getItem(WEB_SNAPSHOT_KEY);
}

async function writeRaw(value: string): Promise<void> {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(WEB_SNAPSHOT_KEY, value);
      return;
    }
  } catch {
    // Fall back to AsyncStorage
  }
  await AsyncStorage.setItem(WEB_SNAPSHOT_KEY, value);
}

async function removeRaw(): Promise<void> {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(WEB_SNAPSHOT_KEY);
      return;
    }
  } catch {
    // Fall back to AsyncStorage
  }
  await AsyncStorage.removeItem(WEB_SNAPSHOT_KEY);
}

export const mathIslandsRepository: MathIslandsRepository = {
  engine: 'web-storage',

  async loadSnapshot(): Promise<MathIslandsSnapshot> {
    const raw = await readRaw();
    if (!raw) return createInitialSnapshot();
    try {
      const parsed = JSON.parse(raw) as Partial<MathIslandsSnapshot>;
      return {
        ...createInitialSnapshot(),
        ...parsed,
        schemaVersion: SCHEMA_VERSION,
      };
    } catch {
      return createInitialSnapshot();
    }
  },

  async saveSnapshot(snapshot: MathIslandsSnapshot): Promise<void> {
    await enqueueWrite(async () => {
      await writeRaw(JSON.stringify({ ...snapshot, schemaVersion: SCHEMA_VERSION }));
    });
  },

  async commitCompletion(input: CommitCompletionInput): Promise<void> {
    await enqueueWrite(async () => {
      const { snapshot, nextCheckpoint } = input;
      await writeRaw(
        JSON.stringify({
          ...snapshot,
          checkpoint: nextCheckpoint,
          schemaVersion: SCHEMA_VERSION,
        }),
      );
    });
  },

  async savePlotPlacements(
    placements: PlotPlacement[],
    snapshot: MathIslandsSnapshot,
  ): Promise<void> {
    await enqueueWrite(async () => {
      await writeRaw(
        JSON.stringify({
          ...snapshot,
          plotPlacements: placements,
          schemaVersion: SCHEMA_VERSION,
        }),
      );
    });
  },

  async resetAll(): Promise<MathIslandsSnapshot> {
    const fresh = createInitialSnapshot(`visit-${Date.now()}`);
    await enqueueWrite(async () => {
      await removeRaw();
    });
    return fresh;
  },
};
