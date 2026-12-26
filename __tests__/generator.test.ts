import { MISSIONS } from '@features/mathIslands/content/missions';
import {
  buildNumericChoices,
  generateFestivalSuite,
  generateFirstBridgePuzzle,
  generatePuzzle,
} from '@features/mathIslands/engine/generator';

describe('Math Islands generator', () => {
  test('first bridge visit is deterministic with 3+2, 2+2, and predict gap 3', () => {
    const p0 = generateFirstBridgePuzzle(0);
    expect(p0.id).toBe('bb-1-s0-3p2-first');
    expect(p0.operands).toEqual({ a: 3, b: 2 });
    expect(p0.correctAnswer).toBe(5);
    expect(p0.choices).toEqual([4, 5, 6]);
    expect(p0.interactiveTargetCount).toBe(2);
    expect(p0.predictFirst).toBe(false);

    const p1 = generateFirstBridgePuzzle(1);
    expect(p1.operands).toEqual({ a: 2, b: 2 });
    expect(p1.correctAnswer).toBe(4);
    expect(p1.predictFirst).toBe(false);

    const p2 = generateFirstBridgePuzzle(2);
    expect(p2.predictFirst).toBe(true);
    expect(p2.correctAnswer).toBe(p2.operands.a + p2.operands.b);
    expect(p2.choices).toContain(p2.correctAnswer);
  });

  test('buildNumericChoices returns 3 unique nonnegative values with at most maxRange + 1', () => {
    for (const maxRange of [5, 10, 12, 20]) {
      for (let correct = 0; correct <= maxRange; correct += 1) {
        const choices = buildNumericChoices(correct, maxRange, 42 + correct);
        expect(choices).toHaveLength(3);
        expect(new Set(choices).size).toBe(3);
        expect(choices).toContain(correct);
        for (const c of choices) {
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThanOrEqual(maxRange + 1);
        }
      }
    }
  });

  test('all 12 missions generate valid, bounded puzzles across 25 seeds', () => {
    for (const mission of MISSIONS) {
      for (let seed = 1; seed <= 25; seed += 1) {
        for (let stage = 0; stage < mission.puzzleCount; stage += 1) {
          const puzzle = generatePuzzle({
            missionId: mission.id,
            stageIndex: stage,
            seed: seed * 13,
          });

          expect(puzzle.correctAnswer).toBeGreaterThanOrEqual(0);
          expect(puzzle.correctAnswer).toBeLessThanOrEqual(mission.maxRange);
          expect(puzzle.choices).toHaveLength(3);
          expect(new Set(puzzle.choices).size).toBe(3);
          expect(puzzle.choices.filter((c) => c === puzzle.correctAnswer)).toHaveLength(1);

          if (mission.skill === 'division' && puzzle.arrangement) {
            if (puzzle.arrangement.kind === 'equal-share') {
              const { recipients, perRecipient, total } = puzzle.arrangement;
              expect(recipients).toBeGreaterThan(0);
              expect(total).toBe(recipients * perRecipient);
              expect(total).toBeLessThanOrEqual(12);
              expect(total % recipients).toBe(0);
            } else if (puzzle.arrangement.kind === 'pack-bags') {
              const { bagSize, bagCount, total } = puzzle.arrangement;
              expect(bagSize).toBeGreaterThan(0);
              expect(total).toBe(bagSize * bagCount);
              expect(total).toBeLessThanOrEqual(12);
              expect(total % bagSize).toBe(0);
            }
          }

          if (mission.skill === 'multiplication') {
            expect(puzzle.correctAnswer).toBeLessThanOrEqual(20);
          }
        }
      }
    }
  });

  test('train festival generates consistent stages within ticket <= 20 and snack <= 12 bounds', () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const [s0, s1, s2, s3] = generateFestivalSuite(seed * 71);
      const red = s0.operands.redTickets ?? 0;
      const blue = s0.operands.blueTickets ?? 0;
      const departing = s1.operands.b;
      const carriages = s2.operands.a;
      const perCarriage = s2.operands.b;
      const totalSnacks = s3.operands.c ?? 0;

      expect(s0.correctAnswer).toBe(red + blue);
      expect(s0.correctAnswer).toBeLessThanOrEqual(20);
      expect(s1.correctAnswer).toBe(s0.correctAnswer - departing);
      expect(s2.correctAnswer).toBe(carriages * perCarriage);
      expect(s2.correctAnswer).toBe(s1.correctAnswer);
      expect(totalSnacks).toBeLessThanOrEqual(12);
      expect(totalSnacks % s1.correctAnswer).toBe(0);
      expect(s3.correctAnswer).toBe(totalSnacks / s1.correctAnswer);
    }
  });
});
