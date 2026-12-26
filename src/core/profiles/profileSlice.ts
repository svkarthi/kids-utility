import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { SupportedLocale } from '@core/i18n';
import {
  COIN_AWARDS,
  HOUSE_CATALOGUE,
  HOUSE_ITEM_BY_ID,
  VEHICLE_BY_ID,
  type CompanionId,
  type VehicleId,
  type VehicleWheelStyle,
} from '@core/rewards/catalogue';
import type { PlayerProfileId } from '@core/store/settingsSlice';

export type LedgerEvent = {
  eventKey: string;
  delta: number;
  reason: string;
  source: string;
  timestamp: string;
};

export type InventoryItem = {
  itemId: string;
  quantity: number;
  source: 'starter' | 'shop' | 'reward' | 'trophy';
  unlockedAt: string;
};

export type HousePlacement = {
  slotId: string;
  itemId: string;
  rotationDeg: 0 | 90 | 180 | 270;
  updatedAt: string;
};

export type VehicleCustomization = {
  colorHex: string;
  wheelStyle: VehicleWheelStyle;
};

export type AdventureMissionRecord = {
  completedMissions: string[];
  activeMissionId: string | null;
  activeStep: number;
  activeCheckpointJson: string | null;
  chaptersSettled: string[];
  trophyEarned: boolean;
  lastPlayedAt: string | null;
};

export type LearningAttemptRecord = {
  attemptKey: string;
  adventureId: string;
  missionId: string;
  puzzleId: string;
  skillId: string;
  visitId: string;
  band: 1 | 2 | 3;
  independent: boolean;
  assistance: 'none' | 'hint' | 'demo' | 'guided';
  errorCode?: string;
  activeSeconds: number;
  completedAt: string;
};

export type DailyActivityBucket = {
  dateKey: string; // YYYY-MM-DD local
  activeSeconds: number;
  completedMissions: number;
  independentCount: number;
  supportedCount: number;
};

export type DrawingStroke = {
  color: string;
  size: number;
  shape: 'dot' | 'line' | 'circle' | 'square' | 'star';
  points: [number, number][];
};

export type SavedDrawing = {
  id: string;
  icon: string;
  strokes: DrawingStroke[];
  framedInHouse: boolean;
  updatedAt: string;
};

export type ConstructionYardSave = {
  siteId: string;
  schemaVersion: number;
  /** Compact 8x8 height offsets (in discrete soil units, -3..+6). */
  heightGrid: number[];
  /** Compact 8x8 compacted road flags (0 or 1). */
  roadGrid: number[];
  /** Modular tunnel sections excavated (0..3). */
  tunnelSections: number;
  activeVehicleId: VehicleId;
  cameraMode: 'third-person' | 'cabin';
  bucketSoil: number;
  truckSoil: number;
  dumpedSoil: number;
  /** Guided Playground project stage (0..6, 6 = finished). */
  playgroundStage: number;
  playgroundRocksCleared: number;
  playgroundTruck1Scoops: number;
  playgroundTruck2Scoops: number;
  playgroundTrophyEarned: boolean;
  /** Guided 3D Town, House, Pipes, Electric & Swimming Pool project (0..8). */
  houseStage?: number;
  housePrepPasses?: number;
  houseDigScoops?: number;
  housePipesLaid?: number;
  houseElectricDone?: number;
  houseTilesLaid?: number;
  houseTileColor?: string;
  houseWallColor?: string;
  houseRoofColor?: string;
  updatedAt: string;
};

export type ProfileData = {
  profileId: PlayerProfileId;
  language: SupportedLocale;
  voiceEnabled: boolean;
  activeCompanionId: CompanionId;
  activeVehicleId: VehicleId;
  practiceBand: 1 | 2 | 3 | 'auto';
  sessionLimitMinutes: number; // 0 = off
  dailyLimitMinutes: number; // 0 = off
  ledger: LedgerEvent[];
  inventory: Record<string, InventoryItem>;
  achievements: Record<string, string>;
  house: {
    unlockedRooms: ('main' | 'garden' | 'sunroom' | 'workshop')[];
    placements: HousePlacement[];
    poolExcavated: boolean;
    framedDrawingId: string | null;
  };
  vehicleCustomizations: Partial<Record<VehicleId, VehicleCustomization>>;
  adventures: Record<string, AdventureMissionRecord>;
  attempts: LearningAttemptRecord[];
  dailyBuckets: Record<string, DailyActivityBucket>;
  constructionYards: Record<string, ConstructionYardSave>;
  drawings: SavedDrawing[];
};

export type MigrationStatus = {
  version: number;
  legacyDetected: boolean;
  legacyAssignedTo: PlayerProfileId | null;
  migratedAt: string | null;
  sourceDigest: string | null;
};

export type ProfilesState = {
  schemaVersion: number;
  profiles: Record<PlayerProfileId, ProfileData>;
  migration: MigrationStatus;
};

export function createStarterInventory(now = '2026-12-26T00:00:00.000Z'): Record<string, InventoryItem> {
  const inv: Record<string, InventoryItem> = {
    'vehicle:backhoe': { itemId: 'vehicle:backhoe', quantity: 1, source: 'starter', unlockedAt: now },
    'vehicle:bicycle': { itemId: 'vehicle:bicycle', quantity: 1, source: 'starter', unlockedAt: now },
    'companion:puppy': { itemId: 'companion:puppy', quantity: 1, source: 'starter', unlockedAt: now },
    'companion:dinosaur': { itemId: 'companion:dinosaur', quantity: 1, source: 'starter', unlockedAt: now },
    'companion:dragon': { itemId: 'companion:dragon', quantity: 1, source: 'starter', unlockedAt: now },
    'companion:robot': { itemId: 'companion:robot', quantity: 1, source: 'starter', unlockedAt: now },
  };
  for (const item of HOUSE_CATALOGUE) {
    if (item.starter) {
      inv[item.id] = { itemId: item.id, quantity: 1, source: 'starter', unlockedAt: now };
    }
  }
  return inv;
}

export function createDefaultYard(siteId: string, now = '2026-12-26T00:00:00.000Z'): ConstructionYardSave {
  // 8x8 grid with a starter sand pile in the center-north cells
  const heightGrid = Array<number>(64).fill(0);
  for (const idx of [18, 19, 20, 26, 27, 28]) {
    heightGrid[idx] = 3;
  }
  return {
    siteId,
    schemaVersion: 1,
    heightGrid,
    roadGrid: Array<number>(64).fill(0),
    tunnelSections: 0,
    activeVehicleId: 'backhoe',
    cameraMode: 'third-person',
    bucketSoil: 0,
    truckSoil: 0,
    dumpedSoil: 0,
    playgroundStage: 0,
    playgroundRocksCleared: 0,
    playgroundTruck1Scoops: 0,
    playgroundTruck2Scoops: 0,
    playgroundTrophyEarned: false,
    updatedAt: now,
  };
}

export function createEmptyProfile(profileId: PlayerProfileId): ProfileData {
  return {
    profileId,
    language: 'en',
    voiceEnabled: true,
    activeCompanionId: profileId === 'younger' ? 'puppy' : 'robot',
    activeVehicleId: 'backhoe',
    practiceBand: 'auto',
    sessionLimitMinutes: 0,
    dailyLimitMinutes: 0,
    ledger: [],
    inventory: createStarterInventory(),
    achievements: {},
    house: {
      unlockedRooms: ['main', 'garden'],
      placements: [
        { slotId: 'main-1', itemId: 'house-plant', rotationDeg: 0, updatedAt: '2026-12-26T00:00:00.000Z' },
        { slotId: 'main-3', itemId: 'house-shelf', rotationDeg: 0, updatedAt: '2026-12-26T00:00:00.000Z' },
      ],
      poolExcavated: false,
      framedDrawingId: null,
    },
    vehicleCustomizations: {},
    adventures: {},
    attempts: [],
    dailyBuckets: {},
    constructionYards: {
      'mega-builders': createDefaultYard('mega-builders'),
    },
    drawings: [],
  };
}

/** Recomputes coin balance strictly from the immutable ledger. */
export function computeCoinBalance(ledger: readonly LedgerEvent[]): number {
  let sum = 0;
  for (const ev of ledger) {
    sum += ev.delta;
  }
  return Math.max(0, sum);
}

export function getUniqueCompletedMissionsCount(profile: ProfileData): number {
  let total = 0;
  for (const adv of Object.values(profile.adventures)) {
    total += adv.completedMissions.length;
  }
  return total;
}

function evaluateAchievements(profile: ProfileData, now: string): void {
  const totalMissions = getUniqueCompletedMissionsCount(profile);
  const adventuresTouched = Object.values(profile.adventures).filter(
    (a) => a.completedMissions.length > 0,
  ).length;

  if (totalMissions >= 1 && !profile.achievements['first-fix']) {
    profile.achievements['first-fix'] = now;
  }
  if (totalMissions >= 5 && !profile.achievements['kind-helper']) {
    profile.achievements['kind-helper'] = now;
  }
  if (totalMissions >= 5 && !profile.achievements['friendly-explorer']) {
    profile.achievements['friendly-explorer'] = now;
  }
  if (adventuresTouched >= 3 && !profile.achievements['map-reader']) {
    profile.achievements['map-reader'] = now;
  }
  if (
    (profile.house.placements.length >= 3 || profile.drawings.length >= 1) &&
    !profile.achievements['creative-builder']
  ) {
    profile.achievements['creative-builder'] = now;
  }
  if (
    profile.constructionYards['mega-builders']?.playgroundTrophyEarned &&
    !profile.achievements['master-operator']
  ) {
    profile.achievements['master-operator'] = now;
  }
}

function ensureAdventureRecord(profile: ProfileData, adventureId: string): AdventureMissionRecord {
  if (!profile.adventures[adventureId]) {
    profile.adventures[adventureId] = {
      completedMissions: [],
      activeMissionId: null,
      activeStep: 0,
      activeCheckpointJson: null,
      chaptersSettled: [],
      trophyEarned: false,
      lastPlayedAt: null,
    };
  }
  return profile.adventures[adventureId];
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const initialProfilesState: ProfilesState = {
  schemaVersion: 2,
  profiles: {
    younger: createEmptyProfile('younger'),
    elder: createEmptyProfile('elder'),
  },
  migration: {
    version: 2,
    legacyDetected: false,
    legacyAssignedTo: null,
    migratedAt: null,
    sourceDigest: null,
  },
};

const profileSlice = createSlice({
  name: 'profiles',
  initialState: initialProfilesState,
  reducers: {
    setProfileLanguage(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; language: SupportedLocale }>,
    ) {
      state.profiles[action.payload.profileId].language = action.payload.language;
    },

    setProfileCompanion(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; companionId: CompanionId }>,
    ) {
      state.profiles[action.payload.profileId].activeCompanionId = action.payload.companionId;
    },

    setProfileVehicle(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; vehicleId: VehicleId }>,
    ) {
      state.profiles[action.payload.profileId].activeVehicleId = action.payload.vehicleId;
    },

    setProfileLimits(
      state,
      action: PayloadAction<{
        profileId: PlayerProfileId;
        sessionLimitMinutes: number;
        dailyLimitMinutes: number;
      }>,
    ) {
      const p = state.profiles[action.payload.profileId];
      p.sessionLimitMinutes = Math.max(0, action.payload.sessionLimitMinutes);
      p.dailyLimitMinutes = Math.max(0, action.payload.dailyLimitMinutes);
    },

    setProfilePracticeBand(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; band: 1 | 2 | 3 | 'auto' }>,
    ) {
      state.profiles[action.payload.profileId].practiceBand = action.payload.band;
    },

    /**
     * Atomic mission settlement: records completion, awards coins ONCE via
     * immutable source key (`story/{adventureId}/{missionId}`), grants chapter
     * bonus if all chapter missions are done, and updates daily buckets & achievements.
     */
    settleMissionCompletion(
      state,
      action: PayloadAction<{
        profileId: PlayerProfileId;
        adventureId: string;
        missionId: string;
        isChallenge?: boolean;
        chapterId?: string;
        chapterMissionIds?: string[];
        isFinale?: boolean;
        trophyItemId?: string;
        attempt?: LearningAttemptRecord;
        timestamp?: string;
      }>,
    ) {
      const {
        profileId,
        adventureId,
        missionId,
        isChallenge = false,
        chapterId,
        chapterMissionIds,
        isFinale = false,
        trophyItemId,
        attempt,
        timestamp = new Date().toISOString(),
      } = action.payload;

      const profile = state.profiles[profileId];
      const adv = ensureAdventureRecord(profile, adventureId);
      adv.lastPlayedAt = timestamp;
      adv.activeMissionId = null;
      adv.activeStep = 0;
      adv.activeCheckpointJson = null;

      if (!adv.completedMissions.includes(missionId)) {
        adv.completedMissions.push(missionId);
      }

      // Immutable coin settlement — never pays twice for the same mission.
      const eventKey = `story/${adventureId}/${missionId}`;
      if (!profile.ledger.some((e) => e.eventKey === eventKey)) {
        profile.ledger.push({
          eventKey,
          delta: isChallenge ? COIN_AWARDS.challengeMission : COIN_AWARDS.storyMission,
          reason: isChallenge ? 'Challenge mission completed' : 'Story mission completed',
          source: eventKey,
          timestamp,
        });
      }

      // Optional chapter completion bonus (100 coins, settled once per chapter).
      if (
        chapterId &&
        chapterMissionIds &&
        chapterMissionIds.length > 0 &&
        chapterMissionIds.every((id) => adv.completedMissions.includes(id)) &&
        !adv.chaptersSettled.includes(chapterId)
      ) {
        adv.chaptersSettled.push(chapterId);
        const chapterKey = `chapter/${adventureId}/${chapterId}`;
        if (!profile.ledger.some((e) => e.eventKey === chapterKey)) {
          profile.ledger.push({
            eventKey: chapterKey,
            delta: COIN_AWARDS.chapterComplete,
            reason: 'Chapter completed',
            source: chapterKey,
            timestamp,
          });
        }
      }

      // Finale trophy (unique collectible, settled once).
      if (isFinale && trophyItemId) {
        adv.trophyEarned = true;
        if (!profile.inventory[trophyItemId]) {
          profile.inventory[trophyItemId] = {
            itemId: trophyItemId,
            quantity: 1,
            source: 'trophy',
            unlockedAt: timestamp,
          };
        }
      }

      // Learning attempt + daily bucket rollup.
      const dateKey = timestamp.slice(0, 10);
      if (!profile.dailyBuckets[dateKey]) {
        profile.dailyBuckets[dateKey] = {
          dateKey,
          activeSeconds: 0,
          completedMissions: 0,
          independentCount: 0,
          supportedCount: 0,
        };
      }
      profile.dailyBuckets[dateKey].completedMissions += 1;

      if (attempt && !profile.attempts.some((a) => a.attemptKey === attempt.attemptKey)) {
        profile.attempts = [...profile.attempts.slice(-249), attempt];
        if (attempt.independent) {
          profile.dailyBuckets[dateKey].independentCount += 1;
        } else {
          profile.dailyBuckets[dateKey].supportedCount += 1;
        }
      }

      evaluateAchievements(profile, timestamp);
    },

    saveAdventureCheckpoint(
      state,
      action: PayloadAction<{
        profileId: PlayerProfileId;
        adventureId: string;
        missionId: string | null;
        step: number;
        checkpointJson?: string | null;
        timestamp?: string;
      }>,
    ) {
      const { profileId, adventureId, missionId, step, checkpointJson = null, timestamp } =
        action.payload;
      const profile = state.profiles[profileId];
      const adv = ensureAdventureRecord(profile, adventureId);
      adv.activeMissionId = missionId;
      adv.activeStep = step;
      adv.activeCheckpointJson = checkpointJson;
      adv.lastPlayedAt = timestamp ?? new Date().toISOString();
    },

    /**
     * Transactional purchase for Dream House items or Garage vehicles.
     * Validates catalogue price, ownership, and available balance; prevents
     * negative balances and duplicate purchases via `purchaseIntentId`.
     */
    purchaseCatalogueItem(
      state,
      action: PayloadAction<{
        profileId: PlayerProfileId;
        itemKey: string; // e.g. 'house-lamp' or 'vehicle:car'
        purchaseIntentId: string;
        timestamp?: string;
      }>,
    ) {
      const {
        profileId,
        itemKey,
        purchaseIntentId,
        timestamp = new Date().toISOString(),
      } = action.payload;
      const profile = state.profiles[profileId];

      // Idempotent guard on purchaseIntentId
      if (profile.ledger.some((e) => e.eventKey === purchaseIntentId)) return;
      if (profile.inventory[itemKey]) return;

      let cost = -1;
      let unlockRoom: 'sunroom' | 'workshop' | null = null;
      if (itemKey.startsWith('vehicle:')) {
        const vId = itemKey.replace('vehicle:', '') as VehicleId;
        const veh = VEHICLE_BY_ID[vId];
        if (!veh) return;
        cost = veh.cost;
      } else {
        const houseItem = HOUSE_ITEM_BY_ID[itemKey];
        if (!houseItem) return;
        cost = houseItem.cost;
        if (itemKey === 'house-room-sunroom') unlockRoom = 'sunroom';
        if (itemKey === 'house-room-workshop') unlockRoom = 'workshop';
      }

      if (cost < 0) return;
      const balance = computeCoinBalance(profile.ledger);
      if (balance < cost) return;

      if (cost > 0) {
        profile.ledger.push({
          eventKey: purchaseIntentId,
          delta: -cost,
          reason: `Unlocked ${itemKey}`,
          source: itemKey,
          timestamp,
        });
      }

      profile.inventory[itemKey] = {
        itemId: itemKey,
        quantity: 1,
        source: 'shop',
        unlockedAt: timestamp,
      };

      if (unlockRoom && !profile.house.unlockedRooms.includes(unlockRoom)) {
        profile.house.unlockedRooms.push(unlockRoom);
      }
    },

    placeHouseItem(
      state,
      action: PayloadAction<{
        profileId: PlayerProfileId;
        slotId: string;
        itemId: string;
        rotationDeg?: 0 | 90 | 180 | 270;
        timestamp?: string;
      }>,
    ) {
      const {
        profileId,
        slotId,
        itemId,
        rotationDeg = 0,
        timestamp = new Date().toISOString(),
      } = action.payload;
      const profile = state.profiles[profileId];
      if (!profile.inventory[itemId]) return;

      profile.house.placements = profile.house.placements.filter(
        (p) => p.slotId !== slotId && p.itemId !== itemId,
      );
      profile.house.placements.push({
        slotId,
        itemId,
        rotationDeg,
        updatedAt: timestamp,
      });
      evaluateAchievements(profile, timestamp);
    },

    removeHouseSlot(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; slotId: string }>,
    ) {
      const profile = state.profiles[action.payload.profileId];
      profile.house.placements = profile.house.placements.filter(
        (p) => p.slotId !== action.payload.slotId,
      );
    },

    setHousePoolExcavated(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; excavated: boolean }>,
    ) {
      state.profiles[action.payload.profileId].house.poolExcavated = action.payload.excavated;
    },

    customizeVehicle(
      state,
      action: PayloadAction<{
        profileId: PlayerProfileId;
        vehicleId: VehicleId;
        colorHex: string;
        wheelStyle: VehicleWheelStyle;
      }>,
    ) {
      const { profileId, vehicleId, colorHex, wheelStyle } = action.payload;
      state.profiles[profileId].vehicleCustomizations[vehicleId] = { colorHex, wheelStyle };
    },

    saveConstructionYard(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; yard: ConstructionYardSave }>,
    ) {
      const { profileId, yard } = action.payload;
      const profile = state.profiles[profileId];
      profile.constructionYards[yard.siteId] = yard;
      if (yard.playgroundTrophyEarned && !profile.inventory['trophy:playground']) {
        profile.inventory['trophy:playground'] = {
          itemId: 'trophy:playground',
          quantity: 1,
          source: 'trophy',
          unlockedAt: yard.updatedAt,
        };
      }
      evaluateAchievements(profile, yard.updatedAt);
    },

    saveDrawing(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; drawing: SavedDrawing }>,
    ) {
      const { profileId, drawing } = action.payload;
      const profile = state.profiles[profileId];
      const rest = profile.drawings.filter((d) => d.id !== drawing.id);
      profile.drawings = [drawing, ...rest].slice(0, 12);
      if (drawing.framedInHouse) {
        profile.house.framedDrawingId = drawing.id;
      }
      evaluateAchievements(profile, drawing.updatedAt);
    },

    deleteDrawing(
      state,
      action: PayloadAction<{ profileId: PlayerProfileId; drawingId: string }>,
    ) {
      const { profileId, drawingId } = action.payload;
      const profile = state.profiles[profileId];
      profile.drawings = profile.drawings.filter((d) => d.id !== drawingId);
      if (profile.house.framedDrawingId === drawingId) {
        profile.house.framedDrawingId = null;
      }
    },

    recordActivePlaySeconds(
      state,
      action: PayloadAction<{
        profileId: PlayerProfileId;
        seconds: number;
        dateKey?: string;
      }>,
    ) {
      const { profileId, seconds, dateKey = getLocalDateKey() } = action.payload;
      if (seconds <= 0 || seconds > 3600) return;
      const profile = state.profiles[profileId];
      if (!profile.dailyBuckets[dateKey]) {
        profile.dailyBuckets[dateKey] = {
          dateKey,
          activeSeconds: 0,
          completedMissions: 0,
          independentCount: 0,
          supportedCount: 0,
        };
      }
      profile.dailyBuckets[dateKey].activeSeconds += Math.round(seconds);
    },

    /**
     * Marks legacy v0.5.x completed missions as settled on the chosen profile
     * without inventing historical coins or overwriting the sibling's data.
     */
    assignLegacyMigration(
      state,
      action: PayloadAction<{
        targetProfileId: PlayerProfileId;
        legacyCompletedMissions: { adventureId: string; missionIds: string[] }[];
        sourceDigest: string;
        timestamp?: string;
      }>,
    ) {
      const {
        targetProfileId,
        legacyCompletedMissions,
        sourceDigest,
        timestamp = new Date().toISOString(),
      } = action.payload;
      if (state.migration.sourceDigest === sourceDigest && state.migration.legacyAssignedTo) {
        return; // Idempotent: already migrated
      }

      const profile = state.profiles[targetProfileId];
      for (const entry of legacyCompletedMissions) {
        const adv = ensureAdventureRecord(profile, entry.adventureId);
        for (const mId of entry.missionIds) {
          if (!adv.completedMissions.includes(mId)) {
            adv.completedMissions.push(mId);
          }
          // Mark already settled with 0-delta ledger sentinel so replaying never pays retroactively.
          const key = `story/${entry.adventureId}/${mId}`;
          if (!profile.ledger.some((e) => e.eventKey === key)) {
            profile.ledger.push({
              eventKey: key,
              delta: 0,
              reason: 'Migrated from v0.5.x save',
              source: 'migration',
              timestamp,
            });
          }
        }
      }

      state.migration = {
        version: 2,
        legacyDetected: true,
        legacyAssignedTo: targetProfileId,
        migratedAt: timestamp,
        sourceDigest,
      };
      evaluateAchievements(profile, timestamp);
    },

    resetSingleProfile(state, action: PayloadAction<{ profileId: PlayerProfileId }>) {
      state.profiles[action.payload.profileId] = createEmptyProfile(action.payload.profileId);
    },
  },
});

export const {
  setProfileLanguage,
  setProfileCompanion,
  setProfileVehicle,
  setProfileLimits,
  setProfilePracticeBand,
  settleMissionCompletion,
  saveAdventureCheckpoint,
  purchaseCatalogueItem,
  placeHouseItem,
  removeHouseSlot,
  setHousePoolExcavated,
  customizeVehicle,
  saveConstructionYard,
  saveDrawing,
  deleteDrawing,
  recordActivePlaySeconds,
  assignLegacyMigration,
  resetSingleProfile,
} = profileSlice.actions;

export default profileSlice.reducer;
