import { ISLANDS, MISSION_BY_ID, MISSIONS, STORY_MISSION_IDS } from '../content/missions';
import type {
  IslandId,
  MathIslandsSnapshot,
  MathSkill,
  MissionId,
  PuzzleResultRecord,
  SkillPracticeState,
} from '../types';

export const SCHEMA_VERSION = 1;

export function createInitialSkillPractice(): Record<MathSkill, SkillPracticeState> {
  return {
    addition: { skill: 'addition', level: 1, maxRange: 5, useObjects: true, consecutiveSupported: 0 },
    subtraction: { skill: 'subtraction', level: 1, maxRange: 5, useObjects: true, consecutiveSupported: 0 },
    multiplication: { skill: 'multiplication', level: 1, maxRange: 10, useObjects: true, consecutiveSupported: 0 },
    division: { skill: 'division', level: 1, maxRange: 6, useObjects: true, consecutiveSupported: 0 },
  };
}

export function createInitialSnapshot(visitId = 'visit-1'): MathIslandsSnapshot {
  return {
    schemaVersion: SCHEMA_VERSION,
    avatar: { style: 'cub', scarfColor: 'coral' },
    hasChosenAvatar: false,
    activeVisitId: visitId,
    visitCount: 1,
    completedMissions: [],
    repairedLandmarks: [],
    festivalCompletedCount: 0,
    rewards: [],
    plotPlacements: [],
    results: [],
    skillPractice: createInitialSkillPractice(),
    checkpoint: null,
    chosenRoofColor: 'coral',
    lastPlayedAt: null,
    lastCompletedLandmark: null,
  };
}

export function getNextStoryMissionId(completedMissions: MissionId[]): MissionId | null {
  for (const id of STORY_MISSION_IDS) {
    if (!completedMissions.includes(id)) {
      return id;
    }
  }
  return null;
}

export function isMissionUnlocked(
  missionId: MissionId,
  completedMissions: MissionId[],
  repairedLandmarks: IslandId[],
): boolean {
  if (missionId === 'festival') {
    return repairedLandmarks.length >= ISLANDS.length;
  }
  if (completedMissions.includes(missionId)) return true;
  const next = getNextStoryMissionId(completedMissions);
  return next === missionId;
}

export function getRepairedLandmarksFromMissions(completedMissions: MissionId[]): IslandId[] {
  const repaired: IslandId[] = [];
  for (const island of ISLANDS) {
    const allDone = island.missionIds.every((id) => completedMissions.includes(id));
    if (allDone) repaired.push(island.id);
  }
  return repaired;
}

/**
 * Pure helper for adaptive practice difficulty:
 * - Advance after 4 of the last 5 distinct puzzles for a skill are solved
 *   independently (firstTryCorrect && assistance === 'none') across >= 2 visits.
 * - Reduce range or restore objects after 2 consecutive supported puzzles.
 * - Never affects story mission access.
 */
export function updateSkillPractice(
  current: SkillPracticeState,
  allResults: PuzzleResultRecord[],
  newResult: PuzzleResultRecord,
): SkillPracticeState {
  const isIndependent = newResult.firstTryCorrect && newResult.assistance === 'none';

  // Deduplicate by puzzleId so retries never count as new evidence.
  const distinctMap = new Map<string, PuzzleResultRecord>();
  for (const r of allResults) {
    if (r.skill === current.skill && !distinctMap.has(r.puzzleId)) {
      distinctMap.set(r.puzzleId, r);
    }
  }
  if (!distinctMap.has(newResult.puzzleId)) {
    distinctMap.set(newResult.puzzleId, newResult);
  }

  const ordered = Array.from(distinctMap.values()).sort((a, b) =>
    a.completedAt.localeCompare(b.completedAt),
  );
  const lastFive = ordered.slice(-5);
  const independentInLastFive = lastFive.filter(
    (r) => r.firstTryCorrect && r.assistance === 'none',
  );
  const distinctVisits = new Set(lastFive.map((r) => r.visitId));

  const maxCapBySkill: Record<MathSkill, [number, number, number]> = {
    addition: [5, 10, 20],
    subtraction: [5, 10, 20],
    multiplication: [10, 15, 20],
    division: [6, 9, 12],
  };

  if (!isIndependent) {
    const consecutive = current.consecutiveSupported + 1;
    if (consecutive >= 2) {
      const nextLevel = (Math.max(1, current.level - 1) as 1 | 2 | 3);
      return {
        ...current,
        level: nextLevel,
        maxRange: maxCapBySkill[current.skill][nextLevel - 1],
        useObjects: true,
        consecutiveSupported: 0,
      };
    }
    return {
      ...current,
      consecutiveSupported: consecutive,
    };
  }

  if (
    lastFive.length === 5 &&
    independentInLastFive.length >= 4 &&
    distinctVisits.size >= 2 &&
    current.level < 3
  ) {
    const nextLevel = (current.level + 1) as 1 | 2 | 3;
    return {
      ...current,
      level: nextLevel,
      maxRange: maxCapBySkill[current.skill][nextLevel - 1],
      useObjects: nextLevel === 1,
      consecutiveSupported: 0,
    };
  }

  return {
    ...current,
    consecutiveSupported: 0,
  };
}

export type ParentSummaryReport = {
  independentCount: number;
  supportedCount: number;
  totalCompletedMissions: number;
  repairedLandmarksCount: number;
  festivalUnlocked: boolean;
  recentResults: PuzzleResultRecord[];
  suggestedActivity: string;
};

export function buildParentSummary(snapshot: MathIslandsSnapshot): ParentSummaryReport {
  const independentCount = snapshot.results.filter(
    (r) => r.firstTryCorrect && r.assistance === 'none',
  ).length;
  const supportedCount = snapshot.results.length - independentCount;
  const nextMissionId = getNextStoryMissionId(snapshot.completedMissions) ?? 'bb-1';
  const nextMission = MISSION_BY_ID[nextMissionId] ?? MISSIONS[0];

  return {
    independentCount,
    supportedCount,
    totalCompletedMissions: snapshot.completedMissions.length,
    repairedLandmarksCount: snapshot.repairedLandmarks.length,
    festivalUnlocked: snapshot.repairedLandmarks.length >= ISLANDS.length,
    recentResults: [...snapshot.results]
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
      .slice(0, 12),
    suggestedActivity: nextMission.parentActivity,
  };
}
