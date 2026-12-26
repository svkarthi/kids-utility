import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { fonts, type ThemePalette } from '../theme';

export function buildHeaderOptions(colors: ThemePalette): NativeStackNavigationOptions {
  return {
    headerStyle: {
      backgroundColor: colors.heroBg,
    },
    headerTintColor: colors.heroText,
    headerTitleStyle: {
      fontFamily: fonts.bold,
      fontSize: 18,
      color: colors.heroText,
    },
    headerShadowVisible: false,
    contentStyle: {
      backgroundColor: colors.bg,
    },
  };
}
