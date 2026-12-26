import { segmentGraphemes } from '@core/i18n';

export type EvalOutcome = {
  status: 'invalid' | 'try-again' | 'guided' | 'solved';
  message: string;
};

/**
 * Evaluates English or Tamil tile-built words/sentences using grapheme clusters
 * (handles duplicate letters like 'o' in "book" and Tamil combining marks like பூ/மரம்).
 */
export function evaluateTileBuilder(
  target: string,
  placedTiles: readonly string[],
  locale: 'en' | 'ta' = 'en',
): EvalOutcome {
  if (placedTiles.length === 0) {
    return { status: 'invalid', message: 'Tap a tile to place it first.' };
  }
  const expected = segmentGraphemes(target.trim(), locale);
  const actual = placedTiles.join('');
  if (actual === target.trim()) {
    return { status: 'solved', message: `Yes! You built "${target}"!` };
  }
  if (placedTiles.length < expected.length) {
    return {
      status: 'try-again',
      message: `Almost there! Add ${expected.length - placedTiles.length} more tile(s).`,
    };
  }
  return {
    status: 'try-again',
    message: 'Look closely at the sound order and try swapping a tile.',
  };
}

export type RobotCommand = 'forward' | 'left' | 'right' | 'pickup' | 'repeat2';

const ALLOWED_ROBOT_COMMANDS = new Set<string>(['forward', 'left', 'right', 'pickup', 'repeat2']);
const MAX_ROBOT_STEPS = 24;

export type RobotSimResult = {
  status: 'invalid' | 'try-again' | 'solved';
  path: [number, number][];
  pickedUp: boolean;
  reachedGoal: boolean;
  hitWall: boolean;
  message: string;
};

/**
 * Safe allowlisted visual command interpreter for Robot Factory.
 * Never evaluates user code; enforces bounded step budget and obstacle collisions.
 */
export function simulateRobotProgram(
  commands: readonly string[],
  config: {
    gridSize: number;
    start: [number, number];
    goal: [number, number];
    parcel?: [number, number];
    obstacles?: [number, number][];
  },
): RobotSimResult {
  if (commands.length === 0) {
    return {
      status: 'invalid',
      path: [config.start],
      pickedUp: false,
      reachedGoal: false,
      hitWall: false,
      message: 'Add at least one robot command.',
    };
  }

  // Expand bounded repeat2 (no unbounded nesting)
  const expanded: RobotCommand[] = [];
  for (let i = 0; i < commands.length; i += 1) {
    const cmd = commands[i];
    if (!ALLOWED_ROBOT_COMMANDS.has(cmd)) {
      return {
        status: 'invalid',
        path: [config.start],
        pickedUp: false,
        reachedGoal: false,
        hitWall: false,
        message: 'Unknown command ignored.',
      };
    }
    if (cmd === 'repeat2' && expanded.length > 0) {
      expanded.push(expanded[expanded.length - 1]);
    } else if (cmd !== 'repeat2') {
      expanded.push(cmd as RobotCommand);
    }
    if (expanded.length >= MAX_ROBOT_STEPS) break;
  }

  // Facing: 0=East(+x), 1=South(+y), 2=West(-x), 3=North(-y)
  const dirs: [number, number][] = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  let [x, y] = config.start;
  let dir = 0;
  let pickedUp = !config.parcel;
  const path: [number, number][] = [[x, y]];
  const blocked = new Set((config.obstacles ?? []).map(([ox, oy]) => `${ox},${oy}`));

  for (const cmd of expanded) {
    if (cmd === 'left') {
      dir = (dir + 3) % 4;
    } else if (cmd === 'right') {
      dir = (dir + 1) % 4;
    } else if (cmd === 'pickup') {
      if (config.parcel && x === config.parcel[0] && y === config.parcel[1]) {
        pickedUp = true;
      }
    } else if (cmd === 'forward') {
      const nx = x + dirs[dir][0];
      const ny = y + dirs[dir][1];
      if (
        nx < 0 ||
        ny < 0 ||
        nx >= config.gridSize ||
        ny >= config.gridSize ||
        blocked.has(`${nx},${ny}`)
      ) {
        return {
          status: 'try-again',
          path,
          pickedUp,
          reachedGoal: false,
          hitWall: true,
          message: 'Oops! The robot bumped a wall. Edit the turn and try again.',
        };
      }
      x = nx;
      y = ny;
      path.push([x, y]);
    }
  }

  const reachedGoal = x === config.goal[0] && y === config.goal[1];
  if (reachedGoal && pickedUp) {
    return {
      status: 'solved',
      path,
      pickedUp,
      reachedGoal: true,
      hitWall: false,
      message: 'Robot reached the goal!',
    };
  }

  return {
    status: 'try-again',
    path,
    pickedUp,
    reachedGoal,
    hitWall: false,
    message: !pickedUp
      ? 'Remember to pick up the parcel on the way!'
      : 'Almost there! Add one more step to reach the glowing pad.',
  };
}

/**
 * Evaluates whole-rupee token combinations (₹1, ₹2, ₹5, ₹10).
 * Accepts EVERY equivalent combination totalling `targetAmount`.
 */
export function evaluateRupeeTokens(
  targetAmount: number,
  selectedCoins: readonly number[],
): EvalOutcome {
  if (selectedCoins.length === 0) {
    return { status: 'invalid', message: 'Tap rupee coins to add them to the tray.' };
  }
  const allowed = new Set([1, 2, 5, 10]);
  if (selectedCoins.some((c) => !allowed.has(c))) {
    return { status: 'invalid', message: 'Use ₹1, ₹2, ₹5, or ₹10 coins.' };
  }
  const sum = selectedCoins.reduce((acc, c) => acc + c, 0);
  if (sum === targetAmount) {
    return { status: 'solved', message: `Exact match: ₹${targetAmount}!` };
  }
  if (sum < targetAmount) {
    return { status: 'try-again', message: `You have ₹${sum}. Add ₹${targetAmount - sum} more!` };
  }
  return { status: 'try-again', message: `You have ₹${sum}. Take back ₹${sum - targetAmount}.` };
}

/**
 * Evaluates Clock Tower whole-hour and half-hour matching.
 */
export function evaluateClockTime(
  targetHour: number,
  targetMinute: 0 | 30,
  hour: number,
  minute: 0 | 30,
): EvalOutcome {
  const normTarget = ((targetHour - 1 + 12) % 12) + 1;
  const normHour = ((hour - 1 + 12) % 12) + 1;
  if (normTarget === normHour && targetMinute === minute) {
    return {
      status: 'solved',
      message: `Ding-dong! The clock shows ${normHour}:${minute === 0 ? '00' : '30'}!`,
    };
  }
  return { status: 'try-again', message: 'Turn the hands slowly and check both hands.' };
}

/**
 * Evaluates Picnic Pieces equal roti cuts (halves = [50, 50], quarters = [25, 25, 25, 25]).
 * Rejects unequal slices even if the piece count matches!
 */
export function evaluateEqualFractions(
  expectedPieces: 2 | 4,
  slicePercentages: readonly number[],
): EvalOutcome {
  if (slicePercentages.length !== expectedPieces) {
    return {
      status: 'try-again',
      message: `Cut into ${expectedPieces} equal pieces.`,
    };
  }
  const sum = slicePercentages.reduce((a, b) => a + b, 0);
  const expectedEach = 100 / expectedPieces;
  const allEqual = slicePercentages.every((s) => Math.abs(s - expectedEach) <= 1);
  if (Math.abs(sum - 100) <= 1 && allEqual) {
    return { status: 'solved', message: `Fair share! ${expectedPieces} equal pieces!` };
  }
  return {
    status: 'try-again',
    message: 'Are all pieces the same size? Make every piece equal!',
  };
}

/**
 * Evaluates deterministic block support grid for Mega Builders.
 * Rejects floating unsupported blocks (any block at row > 0 must sit on a block at row - 1).
 */
export function evaluateBlockSupport(
  blocks: readonly { col: number; row: number }[],
  minBlocks: number,
): EvalOutcome {
  if (blocks.length < minBlocks) {
    return {
      status: 'try-again',
      message: `Place at least ${minBlocks} sturdy blocks.`,
    };
  }
  const occupied = new Set(blocks.map((b) => `${b.col},${b.row}`));
  for (const b of blocks) {
    if (b.row > 0 && !occupied.has(`${b.col},${b.row - 1}`)) {
      return {
        status: 'try-again',
        message: 'One block is floating! Put a support block underneath it.',
      };
    }
  }
  return { status: 'solved', message: 'Rock solid! Your structure holds steady!' };
}

/**
 * Evaluates Happy Farm irrigation channels: only beds connected to the water source (col 0)
 * receive water, within the water budget.
 */
export function evaluateFarmIrrigation(
  connectedCols: readonly boolean[],
  targetBeds: number,
  waterUsed: number,
  waterBudget: number,
): EvalOutcome {
  if (waterUsed > waterBudget) {
    return { status: 'try-again', message: 'Too much water used! Undo one channel.' };
  }
  let watered = 0;
  for (const cell of connectedCols) {
    if (!cell) break; // Water stops at the first disconnected gap!
    watered += 1;
  }
  if (watered >= targetBeds) {
    return { status: 'solved', message: `All ${targetBeds} beds are watered and blooming!` };
  }
  return {
    status: 'try-again',
    message: `Water reached ${watered} of ${targetBeds} beds. Connect the gap!`,
  };
}

/**
 * Evaluates ordered sequences (planet order, food chain, body path, clues, unit measurement).
 */
export function evaluateOrderedSequence(
  expectedOrder: readonly string[],
  actualOrder: readonly string[],
): EvalOutcome {
  if (actualOrder.length === 0) {
    return { status: 'invalid', message: 'Tap items in order to start.' };
  }
  if (
    actualOrder.length === expectedOrder.length &&
    actualOrder.every((v, i) => v === expectedOrder[i])
  ) {
    return { status: 'solved', message: 'Spot on! Every step is in the right order!' };
  }
  if (actualOrder.length < expectedOrder.length) {
    return { status: 'try-again', message: 'Keep adding the next item in order!' };
  }
  return { status: 'try-again', message: 'Check the order and try swapping two items.' };
}
