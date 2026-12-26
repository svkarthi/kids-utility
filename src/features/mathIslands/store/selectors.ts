import type { RootState } from '@core/store';

import { ISLANDS, ISLAND_BY_ID } from '../content/missions';
import {
  buildParentSummary,
  getNextStoryMissionId,
  isMissionUnlocked,
} from '../engine/progression';
import type { MissionId } from '../types';
import { selectSnapshotFromState } from './mathIslandsSlice';

export const selectMathIslandsState = (state: RootState) => state.mathIslands;

export const selectRepairedLandmarksCount = (state: RootState) =>
  state.mathIslands.repairedLandmarks.length;

export const selectTotalLandmarksCount = () => ISLANDS.length;

export const selectFestivalUnlocked = (state: RootState) =>
  state.mathIslands.repairedLandmarks.length >= ISLANDS.length;

export const selectNextStoryMissionId = (state: RootState) =>
  getNextStoryMissionId(state.mathIslands.completedMissions);

export const selectHasActiveStoryCheckpoint = (state: RootState) =>
  Boolean(state.mathIslands.checkpoint && state.mathIslands.checkpoint.mode === 'story');

export const selectIsMissionUnlocked = (missionId: MissionId) => (state: RootState) =>
  isMissionUnlocked(
    missionId,
    state.mathIslands.completedMissions,
    state.mathIslands.repairedLandmarks,
  );

export const selectLastCompletedLandmarkMeta = (state: RootState) => {
  const id = state.mathIslands.lastCompletedLandmark;
  if (!id || !state.mathIslands.repairedLandmarks.includes(id)) return null;
  return ISLAND_BY_ID[id] ?? null;
};

export const selectParentSummary = (state: RootState) =>
  buildParentSummary(selectSnapshotFromState(state.mathIslands));
