import type {
  PluginActivityItem,
  PluginQuickAction,
  PluginSearchHit,
  SubAppPlugin,
} from '@core/plugins/types';
import type { RootState } from '@core/store';

import { sciencePlugin } from './science/plugin';
import { socialSciencePlugin } from './socialScience/plugin';
import { mathIslandsPlugin } from './mathIslands/plugin';

/**
 * All sub-apps registered in Kids Utility.
 * Adding a plugin here lights up Home tiles, quick actions, recent earned
 * landmarks, and universal search without editing HomeScreen.
 */
export const SUB_APPS: SubAppPlugin[] = [mathIslandsPlugin, sciencePlugin, socialSciencePlugin];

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
