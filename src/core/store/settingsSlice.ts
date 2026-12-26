import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { ThemeMode } from '../theme/tokens';

export type SupportedLocale = 'en';

export type PlayerProfileId = 'younger' | 'elder';

export type PlayerProfileMeta = {
  id: PlayerProfileId;
  label: string;
  accent: string;
  bg: string;
  defaultStyle: 'cub' | 'sprout' | 'star';
  defaultScarf: 'coral' | 'sky' | 'sun' | 'berry' | 'mint';
};

export const PLAYER_PROFILES: PlayerProfileMeta[] = [
  {
    id: 'younger',
    label: 'Younger Explorer',
    accent: '#0284C7',
    bg: '#E0F2FE',
    defaultStyle: 'cub',
    defaultScarf: 'sky',
  },
  {
    id: 'elder',
    label: 'Elder Explorer',
    accent: '#0F766E',
    bg: '#CCFBF1',
    defaultStyle: 'star',
    defaultScarf: 'sun',
  },
];

export type SettingsState = {
  themeMode: ThemeMode;
  soundEnabled: boolean;
  reducedMotion: boolean;
  locale: SupportedLocale;
  activeProfileId: PlayerProfileId;
  profilePhotoUris: Record<PlayerProfileId, string | null>;
};

const initialState: SettingsState = {
  themeMode: 'light',
  soundEnabled: true,
  reducedMotion: false,
  locale: 'en',
  activeProfileId: 'younger',
  profilePhotoUris: {
    younger: null,
    elder: null,
  },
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
    setActiveProfile(state, action: PayloadAction<PlayerProfileId>) {
      state.activeProfileId = action.payload;
    },
    setProfilePhotoUri(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; uri: string | null }>,
    ) {
      if (!state.profilePhotoUris) {
        state.profilePhotoUris = { younger: null, elder: null };
      }
      state.profilePhotoUris[action.payload.profileId] = action.payload.uri;
    },
  },
});

export const {
  setThemeMode,
  setSoundEnabled,
  setReducedMotion,
  setLocale,
  setActiveProfile,
  setProfilePhotoUri,
} = settingsSlice.actions;
export default settingsSlice.reducer;
