import type { NavigatorScreenParams } from '@react-navigation/native';

import type { MathIslandsStackParamList } from '../../features/mathIslands/navigation/types';

export type RootStackParamList = {
  Science: { mission?: string } | undefined;
  SocialScience: { mission?: string } | undefined;
  Home: undefined;
  Settings: undefined;
  ParentArea: undefined;
  MathIslands: NavigatorScreenParams<MathIslandsStackParamList> | undefined;
};
