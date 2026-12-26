import type { StorageEngine } from '@core/storage/types';

import type {
  ActiveCheckpoint,
  MathIslandsSnapshot,
  PlotPlacement,
  PuzzleResultRecord,
  RewardUnlock,
} from '../types';

export type CommitCompletionInput = {
  snapshot: MathIslandsSnapshot;
  result: PuzzleResultRecord;
  reward?: RewardUnlock;
  nextCheckpoint: ActiveCheckpoint | null;
};

export interface MathIslandsRepository {
  engine: StorageEngine;
  loadSnapshot(): Promise<MathIslandsSnapshot>;
  saveSnapshot(snapshot: MathIslandsSnapshot): Promise<void>;
  commitCompletion(input: CommitCompletionInput): Promise<void>;
  savePlotPlacements(placements: PlotPlacement[], snapshot: MathIslandsSnapshot): Promise<void>;
  resetAll(): Promise<MathIslandsSnapshot>;
}
