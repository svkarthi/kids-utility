import { CommonActions } from '@react-navigation/native';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

import {
  __resetLoggerForTests,
  getDiagnosticLog,
  recordDiagnostic,
  sanitizeDiagnosticText,
} from '@core/monitoring/logger';
import {
  createNavigationGuard,
  returnToHome,
  validateMissionId,
} from '@core/navigation/navigationHelpers';
import discoveryReducer, {
  initialBooks,
  matchCard,
  startMission,
} from '@features/discovery/model';
import {
  __resetLiveCanvasOwnersForTests,
  canMountCanvas,
  createRendererLifecycle,
  getLiveCanvasOwnerCount,
  registerLiveCanvasOwner,
  transitionRenderer,
} from '@features/mathIslands/world/rendererLifecycle';
import { course as wildCourse } from '@features/science/plugin';
import { course as townCourse } from '@features/socialScience/plugin';

describe('Navigation stack & route guards (A04 / T03 / T10 / T13)', () => {
  test('20 rounds of opening all 3 adventures and calling returnToHome keep stack at 1 Home', () => {
    let stack = { index: 0, routes: [{ name: 'Home' }] };
    const nav = {
      getState: () => stack,
      dispatch: (action: unknown) => {
        const act = action as { type?: string; payload?: { index: number; routes: { name: string }[] } };
        if (act.type === 'RESET' && act.payload) {
          stack = { index: act.payload.index, routes: act.payload.routes };
        }
      },
      getParent: () => undefined,
    };

    for (let round = 0; round < 20; round += 1) {
      for (const route of ['MathIslands', 'Science', 'SocialScience']) {
        stack = {
          index: stack.routes.length,
          routes: [...stack.routes, { name: route }],
        };
        returnToHome(nav);
        expect(stack.routes).toEqual([{ name: 'Home' }]);
        expect(stack.index).toBe(0);
      }
    }
  });

  test('direct deep link without Home resets cleanly to a single Home', () => {
    let stack = { index: 0, routes: [{ name: 'MathIslands' }] };
    const nav = {
      getState: () => stack,
      dispatch: (action: unknown) => {
        const act = action as ReturnType<typeof CommonActions.reset>;
        if (act.type === 'RESET' && act.payload) {
          stack = act.payload as { index: number; routes: { name: string }[] };
        }
      },
    };
    returnToHome(nav);
    expect(stack.routes).toEqual([{ name: 'Home' }]);
  });

  test('validateMissionId accepts valid catalogue IDs and rejects invalid/outdated routes', () => {
    expect(validateMissionId('bb-1')).toBe('bb-1');
    expect(validateMissionId('festival')).toBe('festival');
    expect(validateMissionId('unknown-99')).toBeNull();
    expect(validateMissionId(undefined)).toBeNull();
  });

  test('navigation guard blocks rapid duplicate taps and allows release', () => {
    const guard = createNavigationGuard(300);
    expect(guard.tryAcquire(1000)).toBe(true);
    expect(guard.tryAcquire(1100)).toBe(false);
    expect(guard.tryAcquire(1400)).toBe(true);
    guard.release();
    expect(guard.tryAcquire(1410)).toBe(true);
  });
});

describe('3D renderer lifecycle FSM (A06 / T11 / T12)', () => {
  beforeEach(() => {
    __resetLiveCanvasOwnersForTests();
  });

  test('waits for nonzero layout, active app, focus, and settled navigation', () => {
    expect(
      canMountCanvas({ appActive: true, routeFocused: true, width: 0, height: 800, navSettled: true }),
    ).toBe(false);
    expect(
      canMountCanvas({ appActive: false, routeFocused: true, width: 1200, height: 800, navSettled: true }),
    ).toBe(false);
    expect(
      canMountCanvas({ appActive: true, routeFocused: true, width: 1200, height: 800, navSettled: true }),
    ).toBe(true);
  });

  test('ignores stale callbacks from older generation IDs and caps retry to 1 low-quality attempt', () => {
    let s = createRendererLifecycle('balanced');
    s = transitionRenderer(s, { type: 'READINESS_CHANGED', ready: true });
    expect(s.phase).toBe('mounting');
    const gen1 = s.generation;

    s = transitionRenderer(s, { type: 'CANVAS_CREATED', generation: gen1 });
    expect(s.phase).toBe('first-frame');

    // Stale timeout from wrong generation is ignored.
    const ignored = transitionRenderer(s, { type: 'FIRST_FRAME_TIMEOUT', generation: gen1 + 99 });
    expect(ignored.phase).toBe('first-frame');

    // Real timeout triggers single retry at low preset.
    s = transitionRenderer(s, { type: 'FIRST_FRAME_TIMEOUT', generation: gen1 });
    expect(s.phase).toBe('recovering');
    expect(s.activePreset).toBe('low');
    expect(s.retryCount).toBe(1);

    // Second failure stops at failed (never infinite rebuilding).
    s = transitionRenderer(s, { type: 'CONTEXT_LOST', generation: s.generation });
    expect(s.phase).toBe('failed');

    // Manual retry resets cleanly.
    s = transitionRenderer(s, { type: 'MANUAL_RETRY' });
    expect(s.phase).toBe('mounting');
    expect(s.retryCount).toBe(0);

    // Dispose freezes terminal state.
    s = transitionRenderer(s, { type: 'DISPOSE' });
    expect(transitionRenderer(s, { type: 'MANUAL_RETRY' }).phase).toBe('disposed');
  });

  test('live canvas owner counter tracks mount and idempotent release', () => {
    expect(getLiveCanvasOwnerCount()).toBe(0);
    const release = registerLiveCanvasOwner();
    expect(getLiveCanvasOwnerCount()).toBe(1);
    release();
    release(); // idempotent
    expect(getLiveCanvasOwnerCount()).toBe(0);
  });
});

describe('Bounded redacted local logger (A07)', () => {
  beforeEach(() => {
    __resetLoggerForTests();
  });

  test('redacts URIs, data URLs, and emails from diagnostic text', () => {
    const out = sanitizeDiagnosticText(
      'Failed loading file:///data/user/0/photo.jpg and data:image/jpeg;base64,ABC parent@example.com',
    );
    expect(out).not.toContain('photo.jpg');
    expect(out).not.toContain('base64,ABC');
    expect(out).not.toContain('parent@example.com');
    expect(out).toContain('[redacted]');
  });

  test('enforces maximum of 100 events in memory buffer', () => {
    for (let i = 0; i < 140; i += 1) {
      recordDiagnostic({ action: `evt-${i}`, category: 'info' });
    }
    const log = getDiagnosticLog();
    expect(log).toHaveLength(100);
    expect(log[0].action).toBe('evt-40');
    expect(log[99].action).toBe('evt-139');
  });
});

describe('Discovery catalogues full enumeration (T07 / T08)', () => {
  test.each([
    ['Science', wildCourse] as const,
    ['SocialScience', townCourse] as const,
  ])('%s completes all 12 missions with independent stars and valid clues', (subject, course) => {
    expect(course.missions).toHaveLength(12);
    let state = initialBooks;

    for (const mission of course.missions) {
      expect(mission.clues).toHaveLength(3);
      state = discoveryReducer(state, startMission({ subject, id: mission.id }));
      expect(state[subject].active).toBe(mission.id);
      expect(state[subject].step).toBe(0);

      // Wrong card does not advance step.
      state = discoveryReducer(
        state,
        matchCard({ subject, id: mission.id, card: 1, time: '2026-12-26T12:00:00Z' }),
      );
      expect(state[subject].step).toBe(0);

      // Match all 3 clues in sequence (cards 0, 1, 2).
      for (const answer of [0, 1, 2]) {
        state = discoveryReducer(
          state,
          matchCard({ subject, id: mission.id, card: answer, time: '2026-12-26T12:01:00Z' }),
        );
      }

      expect(state[subject].completed[mission.id]).toBeDefined();
    }

    expect(Object.keys(state[subject].completed)).toHaveLength(12);
    const otherSubject = subject === 'Science' ? 'SocialScience' : 'Science';
    expect(Object.keys(state[otherSubject].completed)).toHaveLength(0);
  });
});
