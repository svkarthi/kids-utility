import { STORY_MISSION_IDS } from '@features/mathIslands/content/missions';
import {
  createInitialSkillPractice,
  getNextStoryMissionId,
  updateSkillPractice,
} from '@features/mathIslands/engine/progression';
import reducer, {
  completeMission,
  recordPuzzleResult,
  setCheckpoint,
  setChosenRoofColor,
} from '@features/mathIslands/store/mathIslandsSlice';
import type { PuzzleResultRecord } from '@features/mathIslands/types';

function makeResult(
  id: string,
  visitId: string,
  independent: boolean,
  time: string,
): PuzzleResultRecord {
  return {
    puzzleId: id,
    missionId: 'bb-1',
    skill: 'addition',
    maxRange: 5,
    visitId,
    firstTryCorrect: independent,
    assistance: independent ? 'none' : 'guided',
    completedAt: time,
  };
}

describe('Math Islands progression and store', () => {
  test('advances difficulty only after 4/5 independent distinct puzzles across >= 2 visits', () => {
    let practice = createInitialSkillPractice().addition;
    const singleVisit = [
      makeResult('p1', 'v1', true, '2026-12-01T10:00:00Z'),
      makeResult('p2', 'v1', true, '2026-12-01T10:01:00Z'),
      makeResult('p3', 'v1', true, '2026-12-01T10:02:00Z'),
      makeResult('p4', 'v1', true, '2026-12-01T10:03:00Z'),
      makeResult('p5', 'v1', true, '2026-12-01T10:04:00Z'),
    ];
    // Same visit -> must NOT advance yet
    practice = updateSkillPractice(practice, singleVisit, singleVisit[4]);
    expect(practice.level).toBe(1);

    // 5th distinct puzzle in a second visit -> advances!
    const twoVisits = [
      ...singleVisit.slice(0, 4),
      makeResult('p6', 'v2', true, '2026-12-02T10:00:00Z'),
    ];
    practice = updateSkillPractice(practice, twoVisits, twoVisits[4]);
    expect(practice.level).toBe(2);
    expect(practice.maxRange).toBe(10);
  });

  test('guided completions never trigger advancement and 2 consecutive reduce range', () => {
    let practice = { ...createInitialSkillPractice().addition, level: 2 as 1 | 2 | 3, maxRange: 10 };
    const r1 = makeResult('g1', 'v1', false, '2026-12-01T10:00:00Z');
    const r2 = makeResult('g2', 'v1', false, '2026-12-01T10:01:00Z');

    practice = updateSkillPractice(practice, [r1], r1);
    expect(practice.level).toBe(2);
    practice = updateSkillPractice(practice, [r1, r2], r2);
    expect(practice.level).toBe(1);
    expect(practice.maxRange).toBe(5);
    expect(practice.useObjects).toBe(true);
  });

  test('duplicate rewards are prevented on mission replay', () => {
    let state = reducer(undefined, { type: '@@INIT' });
    const reward = {
      rewardId: 'reward-roof-station',
      kind: 'roof' as const,
      color: 'sky',
      unlockedAt: '2026-12-26T10:00:00Z',
    };

    state = reducer(
      state,
      completeMission({ missionId: 'bb-1', reward, roofColor: 'sky', mode: 'story' }),
    );
    state = reducer(
      state,
      completeMission({ missionId: 'bb-1', reward, roofColor: 'coral', mode: 'story' }),
    );

    expect(state.completedMissions).toEqual(['bb-1']);
    expect(state.rewards).toHaveLength(1);
    expect(state.repairedLandmarks).toHaveLength(0);
    expect(getNextStoryMissionId(state.completedMissions)).toBe('bb-2');
  });

  test('completing all 12 story missions repairs 4 landmarks and unlocks festival even at level 1', () => {
    let state = reducer(undefined, { type: '@@INIT' });
    for (const missionId of STORY_MISSION_IDS) {
      state = reducer(state, completeMission({ missionId, mode: 'story' }));
    }
    expect(state.completedMissions).toHaveLength(12);
    expect(state.repairedLandmarks).toHaveLength(4);
    expect(state.skillPractice.addition.level).toBe(1);
    expect(getNextStoryMissionId(state.completedMissions)).toBeNull();
  });

  test('guided preview never changes story progress or checkpoint', () => {
    let state = reducer(undefined, { type: '@@INIT' });
    state = reducer(
      state,
      completeMission({ missionId: 'pp-3', mode: 'guided-preview' }),
    );
    expect(state.completedMissions).toHaveLength(0);
    expect(state.repairedLandmarks).toHaveLength(0);
    expect(state.rewards).toHaveLength(0);

    state = reducer(state, setChosenRoofColor('sun'));
    state = reducer(state, setCheckpoint(null));
    expect(state.chosenRoofColor).toBe('sun');

    // Retrying same puzzleId never duplicates result record
    const rec = makeResult('dup-1', 'v1', true, '2026-12-26T10:00:00Z');
    state = reducer(state, recordPuzzleResult(rec));
    state = reducer(state, recordPuzzleResult(rec));
    expect(state.results).toHaveLength(1);
  });
});
