import {
  classifyInputEvent,
  evaluateArrangement,
  evaluateLayoutChoice,
  evaluateNumericAnswer,
} from '@features/mathIslands/engine/evaluator';
import {
  generateFirstBridgePuzzle,
  generatePuzzle,
} from '@features/mathIslands/engine/generator';

describe('Math Islands evaluator', () => {
  test('separates wrong math answer from invalid touch and cancelled drag', () => {
    const puzzle = generateFirstBridgePuzzle(0);

    expect(classifyInputEvent('drag-cancelled')).toBe('cancelled-drag');
    expect(classifyInputEvent('outside-touch')).toBe('invalid-touch');
    expect(classifyInputEvent('answer')).toBe('valid');

    const cancelled = evaluateNumericAnswer({
      puzzle,
      selectedAnswer: 4,
      validity: 'cancelled-drag',
      wrongAttempts: 0,
      helpState: 'none',
      assistance: 'none',
    });
    expect(cancelled.correct).toBe(false);
    expect(cancelled.wrongAttempts).toBe(0);
    expect(cancelled.assistance).toBe('none');
  });

  test('escalates support: 1st mistake recount, 2nd demo, 3rd guided', () => {
    const puzzle = generateFirstBridgePuzzle(0);

    const w1 = evaluateNumericAnswer({
      puzzle,
      selectedAnswer: 4,
      wrongAttempts: 0,
      helpState: 'none',
      assistance: 'none',
    });
    expect(w1.wrongAttempts).toBe(1);
    expect(w1.helpState).toBe('recount');
    expect(w1.assistance).toBe('hint');

    const w2 = evaluateNumericAnswer({
      puzzle,
      selectedAnswer: 6,
      wrongAttempts: w1.wrongAttempts,
      helpState: w1.helpState,
      assistance: w1.assistance,
    });
    expect(w2.wrongAttempts).toBe(2);
    expect(w2.helpState).toBe('demo');
    expect(w2.assistance).toBe('demo');

    const w3 = evaluateNumericAnswer({
      puzzle,
      selectedAnswer: 6,
      wrongAttempts: w2.wrongAttempts,
      helpState: w2.helpState,
      assistance: w2.assistance,
    });
    expect(w3.wrongAttempts).toBe(3);
    expect(w3.helpState).toBe('guided');
    expect(w3.assistance).toBe('guided');

    const ok = evaluateNumericAnswer({
      puzzle,
      selectedAnswer: 5,
      wrongAttempts: w3.wrongAttempts,
      helpState: w3.helpState,
      assistance: w3.assistance,
    });
    expect(ok.correct).toBe(true);
    expect(ok.assistance).toBe('guided');
  });

  test('rejects unequal berry share (4 and 2) and prompts to equalize', () => {
    const puzzle = generatePuzzle({ missionId: 'pp-1', stageIndex: 0, seed: 10 });
    expect(puzzle.operands.a).toBe(2);
    expect(puzzle.operands.c).toBe(6);

    const uneven = evaluateArrangement(puzzle, [4, 2], 0);
    expect(uneven.ok).toBe(false);
    expect(uneven.message).toBe('Can we make both plates the same?');
    expect(uneven.moveFromIndex).toBe(0);
    expect(uneven.moveToIndex).toBe(1);

    const even = evaluateArrangement(puzzle, [3, 3], 0);
    expect(even.ok).toBe(true);
  });

  test('rejects swapped groups (2 groups of 3 vs 3 groups of 2)', () => {
    const puzzle = generatePuzzle({ missionId: 'gg-1', stageIndex: 0, seed: 1 });
    expect(puzzle.operands.a).toBe(3);
    expect(puzzle.operands.b).toBe(2);

    const swapped = evaluateArrangement(puzzle, [3, 3], 0);
    expect(swapped.ok).toBe(false);
    expect(swapped.feedbackKey).toBe('feedback.wrong_group_order');

    const right = evaluateArrangement(puzzle, [2, 2, 2], 0);
    expect(right.ok).toBe(true);
  });

  test('layout choice gg-3 rejects swapped layout even with same total', () => {
    const puzzle = generatePuzzle({ missionId: 'gg-3', stageIndex: 0, seed: 1 });
    const swapped = puzzle.layoutOptions?.find(
      (opt) => opt.id !== puzzle.correctLayoutId && opt.groups * opt.perGroup === puzzle.correctAnswer,
    );
    expect(swapped).toBeDefined();

    const wrongRes = evaluateLayoutChoice(puzzle, swapped!.id);
    expect(wrongRes.ok).toBe(false);
    expect(wrongRes.feedbackKey).toBe('feedback.wrong_group_order');

    const rightRes = evaluateLayoutChoice(puzzle, puzzle.correctLayoutId!);
    expect(rightRes.ok).toBe(true);
  });
});
