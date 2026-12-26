import type { SubAppPlugin } from '@core/plugins/types';

import { ISLAND_BY_ID, ISLANDS, MISSIONS } from './content/missions';
import { getNextStoryMissionId, isMissionUnlocked } from './engine/progression';

export const mathIslandsPlugin: SubAppPlugin = {
  id: 'math-islands',
  icon: 'island',
  tint: '#0F766E',
  tintBg: '#CCFBF1',
  darkTintBg: '#134E4A',
  title: 'Island Builders',
  shortTitle: 'Builders',
  itemUnit: { one: 'landmark', many: 'landmarks' },
  description: 'Fix bridges, grow gardens and get the train rolling!',
  route: 'MathIslands',

  getCount(state) {
    return state.mathIslands.repairedLandmarks.length;
  },

  getSummaryBadge(state) {
    const count = state.mathIslands.repairedLandmarks.length;
    if (count === 0) return '0 / 4 landmarks';
    if (count >= ISLANDS.length) return 'All 4 landmarks · Festival ready!';
    return `${count} / 4 landmarks`;
  },

  getQuickActions() {
    return [
      {
        id: 'math-islands-continue',
        label: 'Continue building',
        icon: 'play-circle-outline',
        primary: true,
        target: {
          route: 'MathIslands',
          params: {
            screen: 'Village',
            params: { resumeCheckpoint: true },
          },
        },
      },
      {
        id: 'math-islands-build',
        label: 'Free-build plot',
        icon: 'hammer-wrench',
        primary: false,
        target: {
          route: 'MathIslands',
          params: { screen: 'Build' },
        },
      },
    ];
  },

  getRecentActivity(state, limit) {
    const landmarkId = state.mathIslands.lastCompletedLandmark;
    if (!landmarkId || !state.mathIslands.repairedLandmarks.includes(landmarkId)) {
      return [];
    }
    const island = ISLAND_BY_ID[landmarkId];
    if (!island) return [];

    return [
      {
        id: `landmark-${island.id}`,
        pluginId: 'math-islands',
        pluginTitle: 'Island Builders',
        title: `${island.landmarkName} repaired`,
        subtitle: `${island.title} · ${island.skillLabel}`,
        icon: 'check-decagram' as const,
        tint: island.tint,
        tintBg: island.tintBg,
        darkTintBg: island.darkTintBg,
        timestamp: state.mathIslands.lastPlayedAt ?? new Date().toISOString(),
        target: {
          route: 'MathIslands' as const,
          params: { screen: 'Village' as const },
        },
      },
    ].slice(0, limit);
  },

  search(state, query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const nextStory = getNextStoryMissionId(state.mathIslands.completedMissions) ?? 'bb-1';
    const hits: import('@core/plugins/types').PluginSearchHit[] = [];

    for (const island of ISLANDS) {
      const hay = `${island.title} ${island.skillLabel} ${island.landmarkName} ${island.symbol}`.toLowerCase();
      if (!hay.includes(q)) continue;

      const unlocked = island.missionIds.some((id) =>
        isMissionUnlocked(id, state.mathIslands.completedMissions, state.mathIslands.repairedLandmarks),
      );
      const targetMission = unlocked ? island.missionIds[0] : nextStory;

      hits.push({
        id: `mi-island-${island.id}`,
        pluginId: 'math-islands',
        pluginTitle: 'Island Builders',
        title: island.title,
        subtitle: unlocked
          ? `${island.skillLabel} · Open island`
          : `${island.skillLabel} · Locked (next: ${MISSIONS.find((m) => m.id === nextStory)?.title ?? 'Bridge'})`,
        icon: unlocked ? 'island' : 'lock-outline',
        tint: island.tint,
        tintBg: island.tintBg,
        darkTintBg: island.darkTintBg,
        target: {
          route: 'MathIslands',
          params: {
            screen: 'Mission',
            params: {
              missionId: targetMission,
              mode: unlocked ? 'story' : 'story',
            },
          },
        },
      });
    }

    for (const mission of MISSIONS) {
      const hay = `${mission.title} ${mission.shortTitle} ${mission.skill}`.toLowerCase();
      if (!hay.includes(q)) continue;

      const unlocked = isMissionUnlocked(
        mission.id,
        state.mathIslands.completedMissions,
        state.mathIslands.repairedLandmarks,
      );
      const island = ISLAND_BY_ID[mission.islandId];

      hits.push({
        id: `mi-mission-${mission.id}`,
        pluginId: 'math-islands',
        pluginTitle: 'Island Builders',
        title: mission.title,
        subtitle: unlocked
          ? `${island.title} · ${island.skillLabel}`
          : `${island.title} · Locked (try next available mission)`,
        icon: unlocked ? 'star-outline' : 'lock-outline',
        tint: island.tint,
        tintBg: island.tintBg,
        darkTintBg: island.darkTintBg,
        target: {
          route: 'MathIslands',
          params: {
            screen: 'Mission',
            params: {
              missionId: unlocked ? mission.id : nextStory,
              mode: 'story',
            },
          },
        },
      });
    }

    return hits.slice(0, 8);
  },
};
