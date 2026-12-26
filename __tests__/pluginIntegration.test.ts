import type { RootState } from '@core/store';
import { mathIslandsPlugin } from '@features/mathIslands/plugin';
import reducer, { completeMission } from '@features/mathIslands/store/mathIslandsSlice';
import {
  collectQuickActions,
  collectRecentActivity,
  runUniversalSearch,
} from '@features/registry';

function buildState(completedMissions: RootState['mathIslands']['completedMissions'] = []): RootState {
  let mi = reducer(undefined, { type: '@@INIT' });
  for (const mId of completedMissions) {
    mi = reducer(mi, completeMission({ missionId: mId, mode: 'story' }));
  }
  return {
    settings: {
      themeMode: 'light',
      soundEnabled: true,
      reducedMotion: false,
      locale: 'en',
    },
    mathIslands: mi,
  };
}

describe('Kids Utility plugin integration', () => {
  test('empty registry produces empty collections without throwing', () => {
    const state = buildState();
    expect(collectQuickActions([], state)).toEqual([]);
    expect(collectRecentActivity(state, 5, [])).toEqual([]);
    expect(runUniversalSearch(state, 'bridge', [])).toEqual([]);
  });

  test('plugin exposes summary, Continue quick action, and no mistakes on Home', () => {
    const fresh = buildState();
    expect(mathIslandsPlugin.getCount?.(fresh)).toBe(0);
    expect(mathIslandsPlugin.getSummaryBadge?.(fresh)).toBe('0 / 4 landmarks');
    expect(mathIslandsPlugin.getRecentActivity?.(fresh, 5)).toEqual([]);

    const quick = mathIslandsPlugin.getQuickActions?.(fresh) ?? [];
    expect(quick.some((q) => q.label === 'Continue building')).toBe(true);

    // Complete Bridge Bay (3 missions) -> landmark repaired shows up on Home
    const bayDone = buildState(['bb-1', 'bb-2', 'bb-3']);
    expect(mathIslandsPlugin.getCount?.(bayDone)).toBe(1);
    const activity = mathIslandsPlugin.getRecentActivity?.(bayDone, 5) ?? [];
    expect(activity).toHaveLength(1);
    expect(activity[0].title).toContain('Station Bridge');
  });

  test('search returns locked preview pointing to next available story mission', () => {
    const state = buildState();
    const hits = runUniversalSearch(state, 'picnic');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].subtitle.toLowerCase()).toContain('locked');
    expect(hits[0].target.route).toBe('MathIslands');
  });
});
