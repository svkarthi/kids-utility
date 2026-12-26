import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { ThemeMode } from '../theme/tokens';

export type SupportedLocale = 'en';

export type SettingsState = {
  themeMode: ThemeMode;
  soundEnabled: boolean;
  reducedMotion: boolean;
  locale: SupportedLocale;
};

const initialState: SettingsState = {
  themeMode: 'light',
  soundEnabled: true,
  reducedMotion: false,
  locale: 'en',
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    setSoundEnabled(state, action: PayloadAction<boolean>) {
      state.soundEnabled = action.payload;
    },
    setReducedMotion(state, action: PayloadAction<boolean>) {
      state.reducedMotion = action.payload;
    },
    setLocale(state, action: PayloadAction<SupportedLocale>) {
      state.locale = action.payload;
    },
  },
});

export const { setThemeMode, setSoundEnabled, setReducedMotion, setLocale } = settingsSlice.actions;
export default settingsSlice.reducer;
