import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { StorageEngine } from '@core/storage/types';

import { ISLAND_BY_ID, MISSION_BY_ID } from '../content/missions';
import {
  createInitialSnapshot,
  getRepairedLandmarksFromMissions,
  updateSkillPractice,
} from '../engine/progression';
import type {
  ActiveCheckpoint,
  AvatarConfig,
  GraphicsPreset,
  MathIslandsSnapshot,
  MissionId,
  PlotPlacement,
  PuzzleResultRecord,
  RewardUnlock,
  RoofColor,
} from '../types';

export type MathIslandsState = MathIslandsSnapshot & {
  hydrated: boolean;
  storageEngine: StorageEngine | null;
  graphicsPreset: GraphicsPreset;
};

const initialState: MathIslandsState = {
  ...createInitialSnapshot(),
  hydrated: false,
  storageEngine: null,
  graphicsPreset: 'balanced',
};

const mathIslandsSlice = createSlice({
  name: 'mathIslands',
  initialState,
  reducers: {
    hydrateMathIslands(
      state,
      action: PayloadAction<{ snapshot: MathIslandsSnapshot; engine: StorageEngine }>,
    ) {
      return {
        ...state,
        ...action.payload.snapshot,
        hydrated: true,
        storageEngine: action.payload.engine,
      };
    },

    beginVisit(state, action: PayloadAction<{ visitId: string }>) {
      if (!state.activeVisitId) {
        state.activeVisitId = action.payload.visitId;
        state.visitCount += 1;
      }
      state.lastPlayedAt = new Date().toISOString();
    },

    endVisit(state) {
      state.activeVisitId = `visit-${state.visitCount + 1}-${Date.now()}`;
      state.visitCount += 1;
    },

    setAvatarConfig(state, action: PayloadAction<AvatarConfig>) {
      state.avatar = action.payload;
      state.hasChosenAvatar = true;
    },

    setGraphicsPreset(state, action: PayloadAction<GraphicsPreset>) {
      state.graphicsPreset = action.payload;
    },

    setCheckpoint(state, action: PayloadAction<ActiveCheckpoint | null>) {
      state.checkpoint = action.payload;
      if (action.payload) {
        state.lastPlayedAt = action.payload.updatedAt;
      }
    },

    recordPuzzleResult(state, action: PayloadAction<PuzzleResultRecord>) {
      const result = action.payload;
      const exists = state.results.some((r) => r.puzzleId === result.puzzleId);
      if (!exists) {
        state.results.push(result);
        const skill = result.skill;
        state.skillPractice[skill] = updateSkillPractice(
          state.skillPractice[skill],
          state.results,
          result,
        );
      }
      state.lastPlayedAt = result.completedAt;
    },

    completeMission(
      state,
      action: PayloadAction<{
        missionId: MissionId;
        reward?: RewardUnlock;
        roofColor?: RoofColor;
        mode: 'story' | 'guided-preview' | 'festival';
      }>,
    ) {
      const { missionId, reward, roofColor, mode } = action.payload;
      if (roofColor) {
        state.chosenRoofColor = roofColor;
      }

      if (mode === 'festival' || missionId === 'festival') {
        state.festivalCompletedCount += 1;
        if (reward && !state.rewards.some((r) => r.rewardId === reward.rewardId)) {
          state.rewards.push(reward);
        }
        state.lastPlayedAt = new Date().toISOString();
        return;
      }

      // Guided preview never mutates story unlocks or progression.
      if (mode === 'guided-preview') {
        state.lastPlayedAt = new Date().toISOString();
        return;
      }

      if (!state.completedMissions.includes(missionId)) {
        state.completedMissions.push(missionId);
      }

      if (reward && !state.rewards.some((r) => r.rewardId === reward.rewardId)) {
        state.rewards.push(reward);
      }

      const previousLandmarks = new Set(state.repairedLandmarks);
      const nextLandmarks = getRepairedLandmarksFromMissions(state.completedMissions);
      state.repairedLandmarks = nextLandmarks;

      const mission = MISSION_BY_ID[missionId];
      if (mission && !previousLandmarks.has(mission.islandId) && nextLandmarks.includes(mission.islandId)) {
        state.lastCompletedLandmark = mission.islandId;
      } else if (mission && ISLAND_BY_ID[mission.islandId] && !state.lastCompletedLandmark) {
        if (nextLandmarks.includes(mission.islandId)) {
          state.lastCompletedLandmark = mission.islandId;
        }
      }

      state.lastPlayedAt = new Date().toISOString();
    },

    setChosenRoofColor(state, action: PayloadAction<RoofColor>) {
      state.chosenRoofColor = action.payload;
      if (state.checkpoint) {
        state.checkpoint.chosenRoofColor = action.payload;
      }
    },

    setPlotPlacement(state, action: PayloadAction<PlotPlacement>) {
      const { slotId, rewardId, updatedAt } = action.payload;
      // Remove reward from any previous slot so each piece lives in one slot.
      state.plotPlacements = state.plotPlacements.filter(
        (p) => p.slotId !== slotId && p.rewardId !== rewardId,
      );
      state.plotPlacements.push({ slotId, rewardId, updatedAt });
    },

    clearPlotSlot(state, action: PayloadAction<{ slotId: string }>) {
      state.plotPlacements = state.plotPlacements.filter((p) => p.slotId !== action.payload.slotId);
    },

    resetMathIslands(state, action: PayloadAction<MathIslandsSnapshot | undefined>) {
      const fresh = action.payload ?? createInitialSnapshot(`visit-${Date.now()}`);
      return {
        ...state,
        ...fresh,
        hydrated: true,
      };
    },
  },
});

export const {
  hydrateMathIslands,
  beginVisit,
  endVisit,
  setAvatarConfig,
  setGraphicsPreset,
  setCheckpoint,
  recordPuzzleResult,
  completeMission,
  setChosenRoofColor,
  setPlotPlacement,
  clearPlotSlot,
  resetMathIslands,
} = mathIslandsSlice.actions;

export function selectSnapshotFromState(state: MathIslandsState): MathIslandsSnapshot {
  const { hydrated: _h, storageEngine: _e, graphicsPreset: _g, ...snapshot } = state;
  return snapshot;
}

export default mathIslandsSlice.reducer;
