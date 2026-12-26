import { course as wild } from '@features/science/plugin';
import { course as town } from '@features/socialScience/plugin';
import discovery, { initialBooks, startMission, matchCard, resetBook } from '@features/discovery/model';
import { initialProfilesState } from '@core/profiles/profileSlice';
import type { RootState } from '@core/store';
import { mathIslandsPlugin } from '@features/mathIslands/plugin';
import reducer, { completeMission } from '@features/mathIslands/store/mathIslandsSlice';
import {
  SUB_APPS, collectQuickActions,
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
      activeProfileId: 'younger',
      profilePhotoUris: { younger: null, elder: null },
    },
    profiles: initialProfilesState,
    discovery: initialBooks,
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

describe('Adventure launcher', () => {
  test('all 13 distinct destinations use play names with zero subject jargon', () => {
    const state = buildState();
    expect(SUB_APPS.map(p => p.title)).toEqual([
      'Island Builders',
      'Wild Wonders',
      'Town Trails',
      'Mega Builders',
      "Pirate's Treasure",
      'Chola Kingdom',
      'Robot Factory',
      'Secret Agents',
      'Galaxy Explorers',
      'Happy Farm',
      'Mini Tycoon',
      'Magic Studio',
      'Turbo Racers',
    ]);
    expect(new Set(SUB_APPS.map(p => p.route)).size).toBe(13);
    const labels = SUB_APPS.flatMap(p => [
      p.title, p.shortTitle, p.description, p.getSummaryBadge?.(state),
      ...collectQuickActions([p], state).map(q => q.label),
    ]);
    expect(labels.join(' ')).not.toMatch(/math|science/i);
    expect(runUniversalSearch(state, 'Coimbatore')[0].target.route).toBe('SocialScience');
    expect(runUniversalSearch(state, 'caterpillar')[0].target.route).toBe('Science');
  });

  test.each([wild, town])('$title awards each star once and keeps other checkpoints intact', course => {
    const subject = course.route;
    const other = subject === 'Science' ? 'SocialScience' : 'Science';
    let books = discovery(initialBooks, startMission({subject:other,id:'test'}));
    expect(new Set(course.missions.map(m => m.id)).size).toBe(12);
    for (const {id,cards,clues} of course.missions) {
      expect(new Set(cards).size).toBe(3);
      expect(new Set(clues).size).toBe(3);
      for (const time of ['2026-01-01','2026-01-02']) {
        books = discovery(books,startMission({subject,id}));
        for (const card of [2,0,0,1,2]) {
          books = discovery(books,matchCard({subject,id,card,time}));
        }
        expect(books[subject].completed[id]).toBe('2026-01-01');
      }
    }
    expect(Object.keys(books[subject].completed)).toHaveLength(12);
    expect(books[other]).toEqual({active:'test',completed:{},step:0});
    expect(discovery(books,resetBook(subject))[other]).toEqual(books[other]);
  });
});
