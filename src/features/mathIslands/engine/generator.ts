import { MISSION_BY_ID } from '../content/missions';
import type {
  GroupLayoutOption,
  MissionId,
  PuzzleSpec,
  SkillPracticeState,
} from '../types';
import { createSeededRandom, randomInt, shuffleWithRng } from './seededRandom';

/**
 * Generates 1 correct answer + 2 distinct plausible nonnegative distractors.
 * A distractor may exceed `maxRange` by 1 (e.g. [4, 5, 6] for the 3 + 2 bridge gap).
 */
export function buildNumericChoices(
  correct: number,
  maxRange: number,
  _seed: number,
): number[] {
  const maxAllowedDistractor = maxRange + 1;
  const set = new Set<number>([correct]);
  const offsets = [1, -1, 2, -2, 3, -3];

  for (const offset of offsets) {
    if (set.size >= 3) break;
    const candidate = correct + offset;
    if (candidate >= 0 && candidate <= maxAllowedDistractor) {
      set.add(candidate);
    }
  }

  let fallback = 0;
  while (set.size < 3) {
    if (!set.has(fallback)) {
      set.add(fallback);
    }
    fallback += 1;
  }

  return Array.from(set).sort((a, b) => a - b);
}

export function stablePuzzleId(
  missionId: MissionId,
  stageIndex: number,
  seed: number,
  operandsKey: string,
): string {
  return `${missionId}-s${stageIndex}-${operandsKey}-${Math.abs(seed % 10000)}`;
}

/**
 * First-visit deterministic bridge mission (`bb-1`):
 * - Stage 0: 3 + 2 = 5, choices [4, 5, 6]
 * - Stage 1: 2 + 2 = 4, choices [3, 4, 5]
 * - Stage 2: 3 + 1 = 4, predict total before placing planks
 */
export function generateFirstBridgePuzzle(stageIndex: number, seed = 101): PuzzleSpec {
  if (stageIndex === 0) {
    return {
      id: 'bb-1-s0-3p2-first',
      missionId: 'bb-1',
      stageIndex: 0,
      skill: 'addition',
      scene: 'bridge-planks',
      maxRange: 5,
      seed,
      operands: { a: 3, b: 2 },
      correctAnswer: 5,
      choices: [4, 5, 6],
      equationText: '3 + 2 = 5',
      promptKey: 'bb1.count_total',
      promptParams: {},
      interactiveTargetCount: 2,
      predictFirst: false,
      unitLabel: 'planks',
      unitSingular: 'plank',
      questionUnit: 'total',
    };
  }
  if (stageIndex === 1) {
    return {
      id: 'bb-1-s1-2p2-first',
      missionId: 'bb-1',
      stageIndex: 1,
      skill: 'addition',
      scene: 'bridge-planks',
      maxRange: 5,
      seed,
      operands: { a: 2, b: 2 },
      correctAnswer: 4,
      choices: [3, 4, 5],
      equationText: '2 + 2 = 4',
      promptKey: 'bb1.count_total',
      promptParams: {},
      interactiveTargetCount: 2,
      predictFirst: false,
      unitLabel: 'planks',
      unitSingular: 'plank',
      questionUnit: 'total',
    };
  }
  return {
    id: 'bb-1-s2-3p1-first',
    missionId: 'bb-1',
    stageIndex: 2,
    skill: 'addition',
    scene: 'bridge-planks',
    maxRange: 5,
    seed,
    operands: { a: 3, b: 1 },
    correctAnswer: 4,
    choices: [3, 4, 5],
    equationText: '3 + 1 = 4',
    promptKey: 'bb1.predict',
    promptParams: {},
    interactiveTargetCount: 1,
    predictFirst: true,
    unitLabel: 'planks',
    unitSingular: 'plank',
    questionUnit: 'total',
  };
}

/**
 * Generates all four connected Train Festival stages from one seed so quantities
 * stay mathematically consistent and bounded (tickets ≤ 20, snacks ≤ 12).
 */
export function generateFestivalSuite(seed: number): PuzzleSpec[] {
  const rng = createSeededRandom(seed);
  // Choose carriage count and riders per carriage first (guaranteeing snacks pile ≤ 12).
  const carriages = randomInt(rng, 2, 3);
  const ridersPerCarriage = carriages === 2 ? randomInt(rng, 2, 3) : 2;
  const remainingRiders = carriages * ridersPerCarriage; // 4 or 6
  const maxDepart = Math.min(4, 20 - remainingRiders);
  const departingRiders = randomInt(rng, 1, maxDepart);
  const initialTickets = remainingRiders + departingRiders; // ≤ 10, strictly ≤ 20
  const redTickets = randomInt(rng, Math.max(1, initialTickets - 5), initialTickets - 1);
  const blueTickets = initialTickets - redTickets;
  const snacksPerRider = remainingRiders <= 4 ? randomInt(rng, 1, 3) : randomInt(rng, 1, 2);
  const totalSnacks = remainingRiders * snacksPerRider; // ≤ 12

  const s0: PuzzleSpec = {
    id: stablePuzzleId('festival', 0, seed, `${redTickets}r${blueTickets}b`),
    missionId: 'festival',
    stageIndex: 0,
    skill: 'addition',
    scene: 'festival-tickets',
    maxRange: 20,
    seed,
    operands: {
      a: redTickets,
      b: blueTickets,
      redTickets,
      blueTickets,
      carriages,
      ridersPerCarriage,
      departingRiders,
      snacksPerRider,
    },
    correctAnswer: initialTickets,
    choices: buildNumericChoices(initialTickets, 20, seed + 1),
    equationText: `${redTickets} + ${blueTickets} = ${initialTickets}`,
    promptKey: 'festival.tickets',
    promptParams: { redTickets, blueTickets },
    interactiveTargetCount: initialTickets,
    predictFirst: false,
    unitLabel: 'tickets',
    unitSingular: 'ticket',
    questionUnit: 'total',
  };

  const s1: PuzzleSpec = {
    id: stablePuzzleId('festival', 1, seed, `${initialTickets}m${departingRiders}`),
    missionId: 'festival',
    stageIndex: 1,
    skill: 'subtraction',
    scene: 'festival-depart',
    maxRange: 20,
    seed,
    operands: {
      a: initialTickets,
      b: departingRiders,
      redTickets,
      blueTickets,
      carriages,
      ridersPerCarriage,
      departingRiders,
      snacksPerRider,
    },
    correctAnswer: remainingRiders,
    choices: buildNumericChoices(remainingRiders, 20, seed + 2),
    equationText: `${initialTickets} − ${departingRiders} = ${remainingRiders}`,
    promptKey: 'festival.depart',
    promptParams: { a: initialTickets, b: departingRiders },
    interactiveTargetCount: departingRiders,
    predictFirst: false,
    unitLabel: 'riders',
    unitSingular: 'rider',
    questionUnit: 'left',
  };

  const s2: PuzzleSpec = {
    id: stablePuzzleId('festival', 2, seed, `${carriages}x${ridersPerCarriage}`),
    missionId: 'festival',
    stageIndex: 2,
    skill: 'multiplication',
    scene: 'festival-carriages',
    maxRange: 20,
    seed,
    operands: {
      a: carriages,
      b: ridersPerCarriage,
      redTickets,
      blueTickets,
      carriages,
      ridersPerCarriage,
      departingRiders,
      snacksPerRider,
    },
    correctAnswer: remainingRiders,
    choices: buildNumericChoices(remainingRiders, 20, seed + 3),
    equationText: `${carriages} × ${ridersPerCarriage} = ${remainingRiders}`,
    promptKey: 'festival.carriages',
    promptParams: { a: carriages, b: ridersPerCarriage },
    interactiveTargetCount: remainingRiders,
    predictFirst: false,
    arrangement: {
      kind: 'equal-groups',
      groups: carriages,
      perGroup: ridersPerCarriage,
      total: remainingRiders,
    },
    unitLabel: 'riders',
    unitSingular: 'rider',
    questionUnit: 'total',
  };

  const s3: PuzzleSpec = {
    id: stablePuzzleId('festival', 3, seed, `${totalSnacks}d${remainingRiders}`),
    missionId: 'festival',
    stageIndex: 3,
    skill: 'division',
    scene: 'festival-snacks',
    maxRange: 12,
    seed,
    operands: {
      a: remainingRiders,
      b: snacksPerRider,
      c: totalSnacks,
      redTickets,
      blueTickets,
      carriages,
      ridersPerCarriage,
      departingRiders,
      snacksPerRider,
    },
    correctAnswer: snacksPerRider,
    choices: buildNumericChoices(snacksPerRider, 12, seed + 4),
    equationText: `${totalSnacks} ÷ ${remainingRiders} = ${snacksPerRider}`,
    promptKey: 'festival.snacks',
    promptParams: { total: totalSnacks, a: remainingRiders },
    interactiveTargetCount: totalSnacks,
    predictFirst: false,
    arrangement: {
      kind: 'equal-share',
      recipients: remainingRiders,
      perRecipient: snacksPerRider,
      total: totalSnacks,
    },
    unitLabel: 'snacks',
    unitSingular: 'snack',
    questionUnit: 'each',
  };

  return [s0, s1, s2, s3];
}

export type GeneratePuzzleOptions = {
  missionId: MissionId;
  stageIndex: number;
  seed: number;
  isFirstVisit?: boolean;
  practice?: SkillPracticeState;
};

/**
 * Main seeded puzzle generator for all 12 launch missions + Train Festival.
 */
export function generatePuzzle(options: GeneratePuzzleOptions): PuzzleSpec {
  const { missionId, stageIndex, seed, isFirstVisit = false, practice } = options;
  const mission = MISSION_BY_ID[missionId];
  const rng = createSeededRandom(seed + stageIndex * 997);

  if (missionId === 'bb-1' && isFirstVisit && stageIndex < 3) {
    return generateFirstBridgePuzzle(stageIndex, seed);
  }

  if (missionId === 'festival') {
    const suite = generateFestivalSuite(seed);
    return suite[Math.max(0, Math.min(suite.length - 1, stageIndex))];
  }

  const effectiveMax = practice
    ? Math.max(mission.minRange, Math.min(mission.maxRange, practice.maxRange))
    : mission.maxRange;

  switch (missionId) {
    case 'bb-1': {
      const cap = Math.min(5, Math.max(2, effectiveMax));
      const a = randomInt(rng, 0, Math.max(0, cap - 1));
      const b = randomInt(rng, 0, cap - a);
      const total = a + b;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${a}p${b}`),
        missionId,
        stageIndex,
        skill: 'addition',
        scene: 'bridge-planks',
        maxRange: 5,
        seed,
        operands: { a, b },
        correctAnswer: total,
        choices: buildNumericChoices(total, 5, seed),
        equationText: `${a} + ${b} = ${total}`,
        promptKey: stageIndex === 2 ? 'bb1.predict' : 'bb1.count_total',
        promptParams: {},
        interactiveTargetCount: b,
        predictFirst: stageIndex === 2,
        unitLabel: 'planks',
        unitSingular: 'plank',
        questionUnit: 'total',
      };
    }

    case 'bb-2': {
      const cap = Math.min(10, Math.max(4, effectiveMax));
      const a = stageIndex === 0 ? 4 : randomInt(rng, 1, cap - 1);
      const b = stageIndex === 0 ? Math.min(3, cap - a) : randomInt(rng, 0, cap - a);
      const total = a + b;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${a}p${b}`),
        missionId,
        stageIndex,
        skill: 'addition',
        scene: 'train-carriages',
        maxRange: 10,
        seed,
        operands: { a, b },
        correctAnswer: total,
        choices: buildNumericChoices(total, 10, seed),
        equationText: `${a} + ${b} = ${total}`,
        promptKey: 'bb2.combine_riders',
        promptParams: {},
        interactiveTargetCount: b,
        predictFirst: false,
        unitLabel: 'riders',
        unitSingular: 'rider',
        questionUnit: 'total',
      };
    }

    case 'bb-3': {
      const a = stageIndex === 0 ? 6 : randomInt(rng, 0, 10);
      const missing = 10 - a;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${a}t10`),
        missionId,
        stageIndex,
        skill: 'addition',
        scene: 'ten-slot-track',
        maxRange: 10,
        seed,
        operands: { a, b: missing, c: 10 },
        correctAnswer: missing,
        choices: buildNumericChoices(missing, 10, seed),
        equationText: `${a} + ${missing} = 10`,
        promptKey: 'bb3.complete_ten',
        promptParams: {},
        interactiveTargetCount: missing,
        predictFirst: false,
        unitLabel: 'tracks',
        unitSingular: 'track',
        questionUnit: 'missing',
      };
    }

    case 'oh-1': {
      const cap = Math.min(5, Math.max(2, effectiveMax));
      const a = stageIndex === 0 ? Math.min(5, cap) : randomInt(rng, 1, cap);
      const b = stageIndex === 0 ? Math.min(2, a) : randomInt(rng, 0, a);
      const left = a - b;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${a}m${b}`),
        missionId,
        stageIndex,
        skill: 'subtraction',
        scene: 'orchard-apples',
        maxRange: 5,
        seed,
        operands: { a, b },
        correctAnswer: left,
        choices: buildNumericChoices(left, 5, seed),
        equationText: `${a} − ${b} = ${left}`,
        promptKey: 'oh1.apples_left',
        promptParams: { a, b },
        interactiveTargetCount: b,
        predictFirst: false,
        unitLabel: 'apples',
        unitSingular: 'apple',
        questionUnit: 'left',
      };
    }

    case 'oh-2': {
      const cap = Math.min(10, Math.max(4, effectiveMax));
      const a = stageIndex === 0 ? Math.min(8, cap) : randomInt(rng, 2, cap);
      const b = stageIndex === 0 ? Math.min(3, a) : randomInt(rng, 0, a);
      const left = a - b;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${a}m${b}`),
        missionId,
        stageIndex,
        skill: 'subtraction',
        scene: 'wagon-crates',
        maxRange: 10,
        seed,
        operands: { a, b },
        correctAnswer: left,
        choices: buildNumericChoices(left, 10, seed),
        equationText: `${a} − ${b} = ${left}`,
        promptKey: 'oh2.crates_left',
        promptParams: { a, b },
        interactiveTargetCount: b,
        predictFirst: false,
        unitLabel: 'crates',
        unitSingular: 'crate',
        questionUnit: 'left',
      };
    }

    case 'oh-3': {
      const cap = Math.min(10, Math.max(4, effectiveMax));
      const a = stageIndex === 0 ? Math.min(7, cap) : randomInt(rng, 2, cap);
      const b = stageIndex === 0 ? Math.min(5, a) : randomInt(rng, 0, a);
      const diff = a - b;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${a}c${b}`),
        missionId,
        stageIndex,
        skill: 'subtraction',
        scene: 'compare-trees',
        maxRange: 10,
        seed,
        operands: { a, b },
        correctAnswer: diff,
        choices: buildNumericChoices(diff, 10, seed),
        equationText: `${a} − ${b} = ${diff}`,
        promptKey: 'oh3.how_many_more',
        promptParams: { a, b },
        interactiveTargetCount: b,
        predictFirst: false,
        unitLabel: 'trees',
        unitSingular: 'tree',
        questionUnit: 'difference',
      };
    }

    case 'gg-1': {
      // Groups of 2, then 5, then 3; totals capped at 20.
      const groups = stageIndex === 0 ? 3 : randomInt(rng, 2, 4);
      const perGroupOptions = [2, 3, 5].filter((v) => v * groups <= 20);
      const perGroup =
        stageIndex === 0
          ? 2
          : perGroupOptions[randomInt(rng, 0, perGroupOptions.length - 1)];
      const total = groups * perGroup;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${groups}x${perGroup}`),
        missionId,
        stageIndex,
        skill: 'multiplication',
        scene: 'flower-beds',
        maxRange: 20,
        seed,
        operands: { a: groups, b: perGroup },
        correctAnswer: total,
        choices: buildNumericChoices(total, 20, seed),
        equationText: `${groups} × ${perGroup} = ${total}`,
        promptKey: 'gg1.plant_groups',
        promptParams: { a: groups, b: perGroup },
        interactiveTargetCount: total,
        predictFirst: false,
        arrangement: {
          kind: 'equal-groups',
          groups,
          perGroup,
          total,
        },
        unitLabel: 'flowers',
        unitSingular: 'flower',
        questionUnit: 'total',
      };
    }

    case 'gg-2': {
      const groups = stageIndex === 0 ? 4 : randomInt(rng, 2, 4);
      const perGroup = stageIndex === 0 ? 2 : randomInt(rng, 2, Math.floor(20 / groups));
      const total = groups * perGroup;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${groups}x${perGroup}`),
        missionId,
        stageIndex,
        skill: 'multiplication',
        scene: 'fence-rows',
        maxRange: 20,
        seed,
        operands: { a: groups, b: perGroup },
        correctAnswer: total,
        choices: buildNumericChoices(total, 20, seed),
        equationText: `${groups} × ${perGroup} = ${total}`,
        promptKey: 'gg2.fence_rows',
        promptParams: { a: groups, b: perGroup },
        interactiveTargetCount: total,
        predictFirst: false,
        arrangement: {
          kind: 'equal-groups',
          groups,
          perGroup,
          total,
        },
        unitLabel: 'blocks',
        unitSingular: 'block',
        questionUnit: 'total',
      };
    }

    case 'gg-3': {
      const groups = stageIndex === 0 ? 3 : 2;
      const perGroup = stageIndex === 0 ? 5 : randomInt(rng, 3, 5);
      const total = groups * perGroup;
      const correctLayoutId = `layout-${groups}x${perGroup}`;
      const swappedLayoutId = `layout-${perGroup}x${groups}`;
      const extraLayoutId = `layout-${groups}x${Math.max(1, perGroup - 1)}`;

      const rawOptions: GroupLayoutOption[] = [
        {
          id: correctLayoutId,
          groups,
          perGroup,
          label: `${groups} groups of ${perGroup}`,
        },
        {
          id: swappedLayoutId,
          groups: perGroup,
          perGroup: groups,
          label: `${perGroup} groups of ${groups}`,
        },
        {
          id: extraLayoutId,
          groups,
          perGroup: Math.max(1, perGroup - 1),
          label: `${groups} groups of ${Math.max(1, perGroup - 1)}`,
        },
      ];
      const layoutOptions = shuffleWithRng(rawOptions, rng);

      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${groups}x${perGroup}L`),
        missionId,
        stageIndex,
        skill: 'multiplication',
        scene: 'group-layouts',
        maxRange: 20,
        seed,
        operands: { a: groups, b: perGroup },
        correctAnswer: total,
        choices: buildNumericChoices(total, 20, seed),
        equationText: `${Array(groups).fill(perGroup).join(' + ')} = ${total}`,
        promptKey: 'gg3.pick_layout',
        promptParams: { a: groups, b: perGroup },
        interactiveTargetCount: 1,
        predictFirst: false,
        arrangement: {
          kind: 'equal-groups',
          groups,
          perGroup,
          total,
        },
        layoutOptions,
        correctLayoutId,
        unitLabel: 'dots',
        unitSingular: 'dot',
        questionUnit: 'total',
      };
    }

    case 'pp-1': {
      const recipients = stageIndex === 0 ? 2 : randomInt(rng, 2, 3);
      const maxQuotient = Math.floor(12 / recipients);
      const perRecipient =
        stageIndex === 0 ? 3 : randomInt(rng, 1, Math.min(4, maxQuotient));
      const total = recipients * perRecipient;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${total}d${recipients}`),
        missionId,
        stageIndex,
        skill: 'division',
        scene: 'bird-berries',
        maxRange: 12,
        seed,
        operands: { a: recipients, b: perRecipient, c: total },
        correctAnswer: perRecipient,
        choices: buildNumericChoices(perRecipient, 12, seed),
        equationText: `${total} ÷ ${recipients} = ${perRecipient}`,
        promptKey: 'pp1.share_berries',
        promptParams: { total, a: recipients },
        interactiveTargetCount: total,
        predictFirst: false,
        arrangement: {
          kind: 'equal-share',
          recipients,
          perRecipient,
          total,
        },
        unitLabel: 'berries',
        unitSingular: 'berry',
        questionUnit: 'each',
      };
    }

    case 'pp-2': {
      const recipients = stageIndex === 0 ? 3 : randomInt(rng, 2, 3);
      const maxQuotient = Math.floor(12 / recipients);
      const perRecipient = stageIndex === 0 ? 4 : randomInt(rng, 2, maxQuotient);
      const total = recipients * perRecipient;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${total}d${recipients}`),
        missionId,
        stageIndex,
        skill: 'division',
        scene: 'table-biscuits',
        maxRange: 12,
        seed,
        operands: { a: recipients, b: perRecipient, c: total },
        correctAnswer: perRecipient,
        choices: buildNumericChoices(perRecipient, 12, seed),
        equationText: `${total} ÷ ${recipients} = ${perRecipient}`,
        promptKey: 'pp2.share_biscuits',
        promptParams: { total, a: recipients },
        interactiveTargetCount: total,
        predictFirst: false,
        arrangement: {
          kind: 'equal-share',
          recipients,
          perRecipient,
          total,
        },
        unitLabel: 'biscuits',
        unitSingular: 'biscuit',
        questionUnit: 'each',
      };
    }

    case 'pp-3': {
      const bagSize = stageIndex === 0 ? 3 : randomInt(rng, 2, 3);
      const maxBags = Math.floor(12 / bagSize);
      const bagCount = stageIndex === 0 ? 4 : randomInt(rng, 2, Math.min(4, maxBags));
      const total = bagSize * bagCount;
      return {
        id: stablePuzzleId(missionId, stageIndex, seed, `${total}b${bagSize}`),
        missionId,
        stageIndex,
        skill: 'division',
        scene: 'shell-bags',
        maxRange: 12,
        seed,
        operands: { a: bagCount, b: bagSize, c: total },
        correctAnswer: bagCount,
        choices: buildNumericChoices(bagCount, 12, seed),
        equationText: `${total} ÷ ${bagSize} = ${bagCount}`,
        promptKey: 'pp3.pack_shells',
        promptParams: { total, b: bagSize },
        interactiveTargetCount: total,
        predictFirst: false,
        arrangement: {
          kind: 'pack-bags',
          bagSize,
          bagCount,
          total,
        },
        unitLabel: 'bags',
        unitSingular: 'bag',
        questionUnit: 'bags',
      };
    }
  }
}
