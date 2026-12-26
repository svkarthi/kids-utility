import type {
  PluginActivityItem,
  PluginQuickAction,
  PluginSearchHit,
  SubAppPlugin,
} from '@core/plugins/types';
import type { RootState } from '@core/store';

import { NEW_ADVENTURES } from './adventures/content/newAdventuresCatalogue';
import { makeAdventurePlugin } from './adventures/makeAdventurePlugin';
import { mathIslandsPlugin } from './mathIslands/plugin';
import { sciencePlugin } from './science/plugin';
import { socialSciencePlugin } from './socialScience/plugin';

const newAdventurePlugins: SubAppPlugin[] = NEW_ADVENTURES.map(makeAdventurePlugin);

/**
 * All 13 independent adventure sub-apps registered in Kids Utility v0.7.0.
 * Preserves existing `math-islands`, `Science`, and `SocialScience` plugin IDs.
 */
export const SUB_APPS: SubAppPlugin[] = [
  mathIslandsPlugin,
  sciencePlugin,
  socialSciencePlugin,
  ...newAdventurePlugins,
];

export function collectQuickActions(
  registry: SubAppPlugin[] = SUB_APPS,
  state?: RootState,
): PluginQuickAction[] {
  return registry.flatMap((plugin) => plugin.getQuickActions?.(state) ?? []);
}

export function collectRecentActivity(
  state: RootState,
  limit = 5,
  registry: SubAppPlugin[] = SUB_APPS,
): PluginActivityItem[] {
  return registry
    .flatMap((plugin) => plugin.getRecentActivity?.(state, limit) ?? [])
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, limit);
}

export function runUniversalSearch(
  state: RootState,
  query: string,
  registry: SubAppPlugin[] = SUB_APPS,
): PluginSearchHit[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  return registry.flatMap((plugin) => plugin.search?.(state, trimmed) ?? []);
}
