import { formatPrompt } from '../content/prompts';
import type {
  ArrangementEvaluation,
  AssistanceLevel,
  HelpState,
  InputValidity,
  NumericEvaluation,
  PuzzleSpec,
} from '../types';

export function escalateAssistance(
  current: AssistanceLevel,
  next: AssistanceLevel,
): AssistanceLevel {
  const rank: Record<AssistanceLevel, number> = {
    none: 0,
    hint: 1,
    demo: 2,
    guided: 3,
  };
  return rank[next] > rank[current] ? next : current;
}

/**
 * Classifies a raw user interaction so accidental touches or cancelled drags
 * are never recorded as mathematical mistakes.
 */
export function classifyInputEvent(
  eventType: 'answer' | 'drag-cancelled' | 'outside-touch',
): InputValidity {
  if (eventType === 'cancelled-drag' as never || eventType === 'drag-cancelled') {
    return 'cancelled-drag';
  }
  if (eventType === 'outside-touch') {
    return 'invalid-touch';
  }
  return 'valid';
}

export type EvaluateNumericParams = {
  puzzle: PuzzleSpec;
  selectedAnswer: number | null | undefined;
  validity?: InputValidity;
  wrongAttempts: number;
  helpState: HelpState;
  assistance: AssistanceLevel;
};

/**
 * Evaluates a numerical answer.
 * - First mistake invites recounting and gently highlights an uncounted item.
 * - Second mistake offers an animated demonstration of one step.
 * - Third+ guides the child directly to the answer.
 */
export function evaluateNumericAnswer(params: EvaluateNumericParams): NumericEvaluation {
  const {
    puzzle,
    selectedAnswer,
    validity = 'valid',
    wrongAttempts,
    helpState,
    assistance,
  } = params;

  if (validity !== 'valid' || typeof selectedAnswer !== 'number' || Number.isNaN(selectedAnswer)) {
    return {
      validity: validity === 'valid' ? 'invalid-touch' : validity,
      correct: false,
      wrongAttempts,
      helpState,
      assistance,
      feedbackKey: 'generic.tap_to_place',
      feedbackText: 'Tap one of the big number buttons.',
    };
  }

  if (selectedAnswer === puzzle.correctAnswer) {
    return {
      validity: 'valid',
      correct: true,
      wrongAttempts,
      helpState,
      assistance,
      feedbackKey: 'feedback.correct',
      feedbackText: formatPrompt('feedback.correct').text,
    };
  }

  const nextWrong = wrongAttempts + 1;
  if (nextWrong === 1) {
    return {
      validity: 'valid',
      correct: false,
      wrongAttempts: nextWrong,
      helpState: 'recount',
      assistance: escalateAssistance(assistance, 'hint'),
      highlightIndex: Math.max(0, puzzle.operands.a),
      feedbackKey: 'feedback.recount',
      feedbackText: formatPrompt('feedback.recount').text,
    };
  }

  if (nextWrong === 2) {
    return {
      validity: 'valid',
      correct: false,
      wrongAttempts: nextWrong,
      helpState: 'demo',
      assistance: escalateAssistance(assistance, 'demo'),
      highlightIndex: Math.max(0, puzzle.operands.a),
      demoStep: puzzle.equationText,
      feedbackKey: 'feedback.demo',
      feedbackText: formatPrompt('feedback.demo').text,
    };
  }

  return {
    validity: 'valid',
    correct: false,
    wrongAttempts: nextWrong,
    helpState: 'guided',
    assistance: escalateAssistance(assistance, 'guided'),
    highlightIndex: Math.max(0, puzzle.operands.a),
    demoStep: puzzle.equationText,
    feedbackKey: 'feedback.guided',
    feedbackText: formatPrompt('feedback.guided').text,
  };
}

/**
 * Validates arrangement tasks (equal groups, equal sharing, and bag packing).
 * Accepts equivalent placements regardless of tap order.
 * Rejects swapped group counts (e.g. 2 groups of 3 when asked for 3 groups of 2).
 */
export function evaluateArrangement(
  puzzle: PuzzleSpec,
  bins: number[],
  trayRemaining: number,
): ArrangementEvaluation {
  const spec = puzzle.arrangement;
  if (!spec) {
    return {
      ok: true,
      feedbackKey: 'feedback.correct',
      message: formatPrompt('feedback.correct').text,
    };
  }

  if (trayRemaining > 0) {
    return {
      ok: false,
      feedbackKey: 'feedback.leftover',
      message: formatPrompt('feedback.leftover').text,
    };
  }

  if (spec.kind === 'equal-groups') {
    const allMatch =
      bins.length === spec.groups && bins.every((count) => count === spec.perGroup);
    if (allMatch) {
      return {
        ok: true,
        feedbackKey: 'feedback.correct',
        message: formatPrompt('feedback.correct').text,
      };
    }

    const totalPlaced = bins.reduce((sum, n) => sum + n, 0);
    if (totalPlaced === spec.total) {
      return {
        ok: false,
        feedbackKey: 'feedback.wrong_group_order',
        message: formatPrompt('feedback.wrong_group_order').text,
      };
    }

    const moveFromIndex = bins.findIndex((c) => c > spec.perGroup);
    const moveToIndex = bins.findIndex((c) => c < spec.perGroup);
    return {
      ok: false,
      feedbackKey: 'feedback.unequal_share',
      moveFromIndex: moveFromIndex >= 0 ? moveFromIndex : undefined,
      moveToIndex: moveToIndex >= 0 ? moveToIndex : undefined,
      message: formatPrompt('feedback.unequal_share').text,
    };
  }

  if (spec.kind === 'equal-share') {
    const allMatch =
      bins.length === spec.recipients && bins.every((count) => count === spec.perRecipient);
    if (allMatch) {
      return {
        ok: true,
        feedbackKey: 'feedback.correct',
        message: formatPrompt('feedback.correct').text,
      };
    }

    const moveFromIndex = bins.findIndex((c) => c > spec.perRecipient);
    const moveToIndex = bins.findIndex((c) => c < spec.perRecipient);
    return {
      ok: false,
      feedbackKey: 'feedback.unequal_share',
      moveFromIndex: moveFromIndex >= 0 ? moveFromIndex : undefined,
      moveToIndex: moveToIndex >= 0 ? moveToIndex : undefined,
      message: formatPrompt('feedback.unequal_share').text,
    };
  }

  // pack-bags
  const fullBags = bins.filter((count) => count === spec.bagSize).length;
  const anyPartial = bins.some((count) => count !== spec.bagSize);
  if (fullBags === spec.bagCount && !anyPartial) {
    return {
      ok: true,
      feedbackKey: 'feedback.correct',
      message: formatPrompt('feedback.correct').text,
    };
  }

  const moveFromIndex = bins.findIndex((c) => c > spec.bagSize);
  const moveToIndex = bins.findIndex((c) => c < spec.bagSize);
  return {
    ok: false,
    feedbackKey: 'feedback.unequal_share',
    moveFromIndex: moveFromIndex >= 0 ? moveFromIndex : undefined,
    moveToIndex: moveToIndex >= 0 ? moveToIndex : undefined,
    message: formatPrompt('feedback.unequal_share').text,
  };
}

/**
 * Validates layout selection for `gg-3` ("Which layout shows 3 groups of 5?").
 * Rejects swapped layouts even if their total is the same.
 */
export function evaluateLayoutChoice(
  puzzle: PuzzleSpec,
  selectedLayoutId: string,
): { ok: boolean; feedbackKey: string; message: string } {
  if (selectedLayoutId === puzzle.correctLayoutId) {
    return {
      ok: true,
      feedbackKey: 'feedback.correct',
      message: formatPrompt('feedback.correct').text,
    };
  }

  const chosen = puzzle.layoutOptions?.find((opt) => opt.id === selectedLayoutId);
  if (
    chosen &&
    chosen.groups * chosen.perGroup === puzzle.correctAnswer &&
    (chosen.groups !== puzzle.operands.a || chosen.perGroup !== puzzle.operands.b)
  ) {
    return {
      ok: false,
      feedbackKey: 'feedback.wrong_group_order',
      message: formatPrompt('feedback.wrong_group_order').text,
    };
  }

  return {
    ok: false,
    feedbackKey: 'feedback.recount',
    message: formatPrompt('feedback.recount').text,
  };
}
