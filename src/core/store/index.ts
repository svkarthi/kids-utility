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

import discovery from '../../features/discovery/model';
import { mathIslandsRepository } from '../../features/mathIslands/data/repository';
import { createInitialSnapshot } from '../../features/mathIslands/engine/progression';
import mathIslands, {
  hydrateMathIslands,
} from '../../features/mathIslands/store/mathIslandsSlice';
import { captureLocalError, recordDiagnostic } from '../monitoring/logger';
import profiles from '../profiles/profileSlice';
import settings from './settingsSlice';

export type HydrationPhase = 'loading' | 'ready' | 'error';
let hydrationPhase: HydrationPhase = 'loading';

export function getHydrationPhase(): HydrationPhase {
  return hydrationPhase;
}

export const rootReducer = combineReducers({
  settings,
  profiles,
  discovery,
  mathIslands,
});

// Persist preferences, per-explorer profiles/ledgers/yards, and discovery journals.
// Island Builders uses its own SQLite / web repository.
const persistedReducer = persistReducer<RootState>(
  {
    key: 'kids-utility-settings',
    version: 2,
    storage: AsyncStorage,
    whitelist: ['settings', 'profiles', 'discovery'],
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
  hydrationPhase = 'loading';
  try {
    const snapshot = await mathIslandsRepository.loadSnapshot();
    store.dispatch(
      hydrateMathIslands({ snapshot, engine: mathIslandsRepository.engine }),
    );
    hydrationPhase = 'ready';
    recordDiagnostic({
      action: 'storage.bootstrap',
      storagePhase: 'ready',
      category: 'info',
    });
  } catch (err) {
    hydrationPhase = 'error';
    captureLocalError(err, 'storage.mathIslands.bootstrap');
    // Keep hydrated=false or safe in-memory defaults without overwriting durable storage.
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
