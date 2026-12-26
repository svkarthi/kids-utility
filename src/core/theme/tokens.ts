export type ThemeMode = 'system' | 'light' | 'dark';

export type ThemePalette = {
  isDark: boolean;
  bg: string;
  card: string;
  elevated: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  primaryDark: string;
  primaryBg: string;
  heroBg: string;
  heroSurface: string;
  heroText: string;
  heroMuted: string;
  heroAccent: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  neutral: string;
  neutralBg: string;
  overlay: string;
  inputBg: string;
  webCanvas: string;
};

export const lightPalette: ThemePalette = {
  isDark: false,
  bg: '#F2F9F6',
  card: '#FFFFFF',
  elevated: '#FFFFFF',
  surface: '#E6F4EE',
  border: '#D5EAE0',
  text: '#10241B',
  muted: '#4E6B5E',
  primary: '#15803D',
  primaryDark: '#14532D',
  primaryBg: '#DCFCE7',
  heroBg: '#0F766E',
  heroSurface: '#115E59',
  heroText: '#FFFFFF',
  heroMuted: '#CCFBF1',
  heroAccent: '#FDE68A',
  success: '#15803D',
  successBg: '#DCFCE7',
  warning: '#B45309',
  warningBg: '#FEF3C7',
  danger: '#DC2626',
  dangerBg: '#FEE2E2',
  neutral: '#3F5A4F',
  neutralBg: '#E2EFE9',
  overlay: 'rgba(16, 36, 27, 0.52)',
  inputBg: '#F6FCF9',
  webCanvas: '#E3F2EC',
};

export const darkPalette: ThemePalette = {
  isDark: true,
  bg: '#091410',
  card: '#11221B',
  elevated: '#183027',
  surface: '#1A342A',
  border: '#25473A',
  text: '#ECFDF5',
  muted: '#94B8A8',
  primary: '#22C55E',
  primaryDark: '#DCFCE7',
  primaryBg: '#123A24',
  heroBg: '#134E4A',
  heroSurface: '#115E59',
  heroText: '#F0FDFA',
  heroMuted: '#99F6E4',
  heroAccent: '#FCD34D',
  success: '#4ADE80',
  successBg: '#143524',
  warning: '#FBBF24',
  warningBg: '#3B2B10',
  danger: '#F87171',
  dangerBg: '#3D1920',
  neutral: '#CBD5E1',
  neutralBg: '#1E3A30',
  overlay: 'rgba(4, 12, 9, 0.78)',
  inputBg: '#0D1B16',
  webCanvas: '#040A08',
};

export const colors = lightPalette;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const MIN_CHILD_TOUCH_TARGET = 56;
