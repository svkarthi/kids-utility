import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';

import { mathIslandsRepository } from '../../features/mathIslands/data/repository';
import { createInitialSnapshot } from '../../features/mathIslands/engine/progression';
import mathIslands, {
  hydrateMathIslands,
} from '../../features/mathIslands/store/mathIslandsSlice';
import { captureLocalError } from '../monitoring/logger';
import settings from './settingsSlice';

export const rootReducer = combineReducers({
  settings,
  mathIslands,
});

// Only preferences are stored in Redux Persist.
// Game progress lives exclusively in the platform storage repository (SQLite / web storage).
const persistedReducer = persistReducer<RootState>(
  {
    key: 'kids-utility-settings',
    version: 1,
    storage: AsyncStorage,
    whitelist: ['settings'],
  },
  rootReducer,
);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefault) =>
    getDefault({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export async function bootstrapLocalDatabases(): Promise<void> {
  try {
    const snapshot = await mathIslandsRepository.loadSnapshot();
    store.dispatch(
      hydrateMathIslands({ snapshot, engine: mathIslandsRepository.engine }),
    );
  } catch (err) {
    captureLocalError(err, 'storage.mathIslands.bootstrap');
    store.dispatch(
      hydrateMathIslands({
        snapshot: createInitialSnapshot(),
        engine: mathIslandsRepository.engine,
      }),
    );
  }
}

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
