import type { SubAppPlugin } from '@core/plugins/types';

import type { AdventureCatalogue } from './types';

/**
 * Builds a compliant SubAppPlugin for any of the 10 new standalone adventures.
 * Never initializes GL, audio, or storage on registration.
 */
export function makeAdventurePlugin(catalogue: AdventureCatalogue): SubAppPlugin {
  return {
    id: catalogue.id,
    icon: catalogue.icon,
    tint: catalogue.tint,
    tintBg: catalogue.tintBg,
    darkTintBg: catalogue.darkTintBg,
    title: catalogue.title,
    shortTitle: catalogue.shortTitle,
    itemUnit: { one: 'mission', many: 'missions' },
    description: catalogue.description,
    route: catalogue.route,

    getCount(state) {
      const profileId = state.settings.activeProfileId ?? 'younger';
      return state.profiles.profiles[profileId]?.adventures[catalogue.id]?.completedMissions.length ?? 0;
    },

    getSummaryBadge(state) {
      const profileId = state.settings.activeProfileId ?? 'younger';
      const done =
        state.profiles.profiles[profileId]?.adventures[catalogue.id]?.completedMissions.length ?? 0;
      const total = catalogue.missions.length;
      if (catalogue.id === 'mega-builders') {
        return done > 0 ? `Dig & Drive · ${done}/${total}` : 'Dig & Drive · Free Backhoe';
      }
      return `${done} / ${total} missions`;
    },

    getQuickActions() {
      if (catalogue.id === 'mega-builders') {
        return [
          {
            id: 'mega-builders-dig-drive',
            label: 'Dig & Drive',
            icon: 'excavator',
            primary: true,
            target: { route: 'MegaBuilders' },
          },
        ];
      }
      return [];
    },

    getRecentActivity(state, limit) {
      const profileId = state.settings.activeProfileId ?? 'younger';
      const rec = state.profiles.profiles[profileId]?.adventures[catalogue.id];
      if (!rec || rec.completedMissions.length === 0 || !rec.lastPlayedAt) return [];
      return [
        {
          id: `adv-${catalogue.id}`,
          pluginId: catalogue.id,
          pluginTitle: catalogue.title,
          title: `${catalogue.title} · ${rec.completedMissions.length}/${catalogue.missions.length}`,
          subtitle: rec.trophyEarned ? `${catalogue.trophyLabel} earned!` : catalogue.description,
          icon: catalogue.icon,
          tint: catalogue.tint,
          tintBg: catalogue.tintBg,
          darkTintBg: catalogue.darkTintBg,
          timestamp: rec.lastPlayedAt,
          target: { route: catalogue.route },
        },
      ].slice(0, limit);
    },

    search(_state, query) {
      const q = query.trim().toLowerCase();
      if (!q) return [];
      const hay = `${catalogue.title} ${catalogue.tamilTitle} ${catalogue.description}`.toLowerCase();
      if (hay.includes(q)) {
        return [
          {
            id: `search-${catalogue.id}`,
            pluginId: catalogue.id,
            pluginTitle: catalogue.title,
            title: catalogue.title,
            subtitle: catalogue.description,
            icon: catalogue.icon,
            tint: catalogue.tint,
            tintBg: catalogue.tintBg,
            darkTintBg: catalogue.darkTintBg,
            target: { route: catalogue.route },
          },
        ];
      }
      return catalogue.missions
        .filter((m) => `${m.title} ${m.tamilTitle}`.toLowerCase().includes(q))
        .slice(0, 3)
        .map((m) => ({
          id: `search-${catalogue.id}-${m.missionId}`,
          pluginId: catalogue.id,
          pluginTitle: catalogue.title,
          title: m.title,
          subtitle: catalogue.title,
          icon: catalogue.icon,
          tint: catalogue.tint,
          tintBg: catalogue.tintBg,
          darkTintBg: catalogue.darkTintBg,
          target: { route: catalogue.route },
        }));
    },
  };
}
