import type { IconName } from '@core/components/ui';
import type { PluginRootRoute } from '@core/plugins/types';

export type InteractionType =
  | 'tile-builder'
  | 'robot-commands'
  | 'clue-board'
  | 'order-sequence'
  | 'farm-irrigation'
  | 'rupee-till'
  | 'clock-hands'
  | 'fraction-cut'
  | 'unit-measure'
  | 'block-support'
  | 'creative-studio'
  | 'interactive-sort';

export type WorldTheme = {
  skyColor: string;
  groundColor: string;
  accentColor: string;
  landmarkKind:
    | 'pirate-cove'
    | 'chola-gopuram'
    | 'robot-arch'
    | 'mystery-vault'
    | 'planet-orbit'
    | 'farm-barn'
    | 'market-stall'
    | 'builder-tower'
    | 'art-gazebo'
    | 'race-track';
  hasWater?: boolean;
  isSpace?: boolean;
};

export type MissionVariation = {
  id: string;
  prompt: string;
  tamilPrompt: string;
  /** Target string, ordered items, rupee target, hour:minute, or command goal. */
  target: string;
  /** Shuffled interactive tokens/items/options (never a static trivia quiz). */
  tokens: string[];
  /** Optional hint demonstration text. */
  hint: string;
};

export type AdventureMissionDef = {
  adventureId: string;
  missionId: string;
  contentVersion: number;
  chapterId: string;
  skillId: string;
  prerequisites: string[];
  title: string;
  tamilTitle: string;
  interactionType: InteractionType;
  isChallenge?: boolean;
  variations: [MissionVariation, MissionVariation, MissionVariation];
};

export type AdventureCatalogue = {
  id: string;
  route: PluginRootRoute;
  slug: string;
  titleKey: string;
  title: string;
  shortTitle: string;
  tamilTitle: string;
  description: string;
  icon: IconName;
  tint: string;
  tintBg: string;
  darkTintBg: string;
  trophyItemId: string;
  trophyLabel: string;
  worldTheme: WorldTheme;
  missions: AdventureMissionDef[];
};
