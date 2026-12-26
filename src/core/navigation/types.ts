import type { NavigatorScreenParams } from '@react-navigation/native';

import type { MathIslandsStackParamList } from '../../features/mathIslands/navigation/types';

export type RootStackParamList = {
  Home: undefined;
  Settings: undefined;
  ParentArea: undefined;
  DreamHouse: undefined;
  Garage: undefined;
  MathIslands: NavigatorScreenParams<MathIslandsStackParamList> | undefined;
  Science: { mission?: string } | undefined;
  SocialScience: { mission?: string } | undefined;
  MegaBuilders: undefined;
  PirateTreasure: undefined;
  CholaKingdom: undefined;
  RobotFactory: undefined;
  SecretAgents: undefined;
  GalaxyExplorers: undefined;
  HappyFarm: undefined;
  MiniTycoon: undefined;
  MagicStudio: undefined;
  TurboRacers: undefined;
  ExpansionMissions: {
    adventureId: 'math-islands' | 'Science' | 'SocialScience';
    missionId?: string;
  };
};
