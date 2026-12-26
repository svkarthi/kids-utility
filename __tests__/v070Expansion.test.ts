import { hasCompleteTranslationParity, segmentGraphemes, t } from '@core/i18n';
import {
  buildHomeSuggestions,
  computeWeeklySummary,
  evaluateAdaptiveBand,
  isPlayLimitReached,
} from '@core/learning/adaptiveEngine';
import profileReducer, {
  assignLegacyMigration,
  computeCoinBalance,
  initialProfilesState,
  placeHouseItem,
  purchaseCatalogueItem,
  recordActivePlaySeconds,
  setProfileLimits,
  settleMissionCompletion,
} from '@core/profiles/profileSlice';
import {
  COMPANIONS,
  CONSTRUCTION_FLEET,
  FUN_CARS,
  getCompanionStage,
  HOUSE_CATALOGUE,
  VEHICLES,
} from '@core/rewards/catalogue';
import { EXPANSION_MISSIONS } from '@features/adventures/content/expansionMissions';
import { NEW_ADVENTURES } from '@features/adventures/content/newAdventuresCatalogue';
import {
  evaluateBlockSupport,
  evaluateClockTime,
  evaluateEqualFractions,
  evaluateFarmIrrigation,
  evaluateOrderedSequence,
  evaluateRupeeTokens,
  evaluateTileBuilder,
  simulateRobotProgram,
} from '@features/adventures/engine/evaluators';
import { MISSIONS as ISLAND_BUILDERS_MISSIONS } from '@features/mathIslands/content/missions';
import {
  advanceHousePoolStep,
  advancePlaygroundStep,
  createYardRuntime,
  performDump,
  performMachineSpecialTool,
  performScoop,
  refillSandPile,
  resetVehicleOnly,
  stepVehicleDrive,
  switchBackhoeMode,
  switchConstructionMachine,
  totalConservedSoil,
  undoLastYardAction,
} from '@features/megaBuilders/engine/yardSimulation';
import { SUB_APPS } from '@features/registry';
import { course as wildCourse } from '@features/science/plugin';
import { course as townCourse } from '@features/socialScience/plugin';

describe('Kids Utility v0.7.0 · Catalogue & Registry integrity', () => {
  test('registers exactly 13 independent adventure plugins and 111 story missions', () => {
    expect(SUB_APPS).toHaveLength(13);
    expect(new Set(SUB_APPS.map((p) => p.id)).size).toBe(13);
    expect(new Set(SUB_APPS.map((p) => p.route)).size).toBe(13);

    const existingCount =
      ISLAND_BUILDERS_MISSIONS.length + wildCourse.missions.length + townCourse.missions.length;
    const expansionCount = EXPANSION_MISSIONS.length;
    const newCount = NEW_ADVENTURES.reduce((acc, a) => acc + a.missions.length, 0);

    expect(existingCount).toBe(36);
    expect(expansionCount).toBe(15);
    expect(newCount).toBe(60);
    expect(existingCount + expansionCount + newCount).toBe(111);

    // Every new & expansion mission has 3 variations and unique IDs
    const allNewIds = [
      ...EXPANSION_MISSIONS.map((m) => m.missionId),
      ...NEW_ADVENTURES.flatMap((a) => a.missions.map((m) => m.missionId)),
    ];
    expect(new Set(allNewIds).size).toBe(75);
    for (const m of [...EXPANSION_MISSIONS, ...NEW_ADVENTURES.flatMap((a) => a.missions)]) {
      expect(m.variations).toHaveLength(3);
    }
  });

  test('provides 26 distinct vehicles (8 construction, 6 transport, 12 Indian & fun cars) and 4 free companions', () => {
    expect(VEHICLES).toHaveLength(26);
    expect(CONSTRUCTION_FLEET).toHaveLength(8);
    expect(FUN_CARS).toHaveLength(12);
    expect(FUN_CARS.map((c) => c.id)).toEqual(
      expect.arrayContaining(['xuv700', 'honda-city', 'innova', 'thar', 'swift', 'nexon', 'monster-truck', 'police-car', 'fire-truck']),
    );
    expect(VEHICLES.filter((v) => v.id === 'tractor')).toHaveLength(1);
    expect(COMPANIONS).toHaveLength(4);
    expect(getCompanionStage(0)).toBe(0);
    expect(getCompanionStage(5)).toBe(1);
    expect(getCompanionStage(15)).toBe(2);
    expect(HOUSE_CATALOGUE.length).toBeGreaterThanOrEqual(12);
  });

  test('guided 8-stage Town, House, Pipes, Electric, Cement, Tiles & Swimming Pool project', () => {
    let save = createYardRuntime().save;
    for (let i = 0; i < 3; i++) save = advanceHousePoolStep(save, { type: 'prep-plot' }).save;
    expect(save.houseStage).toBe(1);
    for (let i = 0; i < 3; i++) save = advanceHousePoolStep(save, { type: 'dig-foundation' }).save;
    expect(save.houseStage).toBe(2);
    for (let i = 0; i < 3; i++) save = advanceHousePoolStep(save, { type: 'lay-pipe' }).save;
    expect(save.houseStage).toBe(3);
    for (let i = 0; i < 3; i++) save = advanceHousePoolStep(save, { type: 'electric-work' }).save;
    expect(save.houseStage).toBe(4);
    save = advanceHousePoolStep(save, { type: 'pour-concrete' }).save;
    expect(save.houseStage).toBe(5);
    for (let i = 0; i < 6; i++) {
      save = advanceHousePoolStep(save, { type: 'lay-tile', tileColor: '#34D399' }).save;
    }
    expect(save.houseStage).toBe(6);
    expect(save.houseTileColor).toBe('#34D399');
    save = advanceHousePoolStep(save, { type: 'build-house', roofColor: '#2563EB' }).save;
    expect(save.houseStage).toBe(7);
    expect(save.houseRoofColor).toBe('#2563EB');
    save = advanceHousePoolStep(save, { type: 'fill-pool' }).save;
    expect(save.houseStage).toBe(8);
  });
});

describe('M2 & M4 · Dual profiles, immutable ledger, Dream House & migration', () => {
  test('first bridge pays 20 coins once, buying 10-coin lamp leaves 10 coins, sibling isolated', () => {
    let state = initialProfilesState;
    state = profileReducer(
      state,
      settleMissionCompletion({
        profileId: 'younger',
        adventureId: 'math-islands',
        missionId: 'bb-1',
      }),
    );
    // Replaying or double-tapping must NOT pay again!
    state = profileReducer(
      state,
      settleMissionCompletion({
        profileId: 'younger',
        adventureId: 'math-islands',
        missionId: 'bb-1',
      }),
    );
    expect(computeCoinBalance(state.profiles.younger.ledger)).toBe(20);
    expect(computeCoinBalance(state.profiles.elder.ledger)).toBe(0);

    // Buy 10-coin Cozy Lamp once
    state = profileReducer(
      state,
      purchaseCatalogueItem({
        profileId: 'younger',
        itemKey: 'house-lamp',
        purchaseIntentId: 'buy/younger/lamp/1',
      }),
    );
    // Duplicate purchase intent is idempotent
    state = profileReducer(
      state,
      purchaseCatalogueItem({
        profileId: 'younger',
        itemKey: 'house-lamp',
        purchaseIntentId: 'buy/younger/lamp/1',
      }),
    );
    expect(computeCoinBalance(state.profiles.younger.ledger)).toBe(10);
    expect(state.profiles.younger.inventory['house-lamp']).toBeDefined();
    expect(state.profiles.elder.inventory['house-lamp']).toBeUndefined();

    // Place lamp in Dream House
    state = profileReducer(
      state,
      placeHouseItem({ profileId: 'younger', slotId: 'main-2', itemId: 'house-lamp' }),
    );
    expect(state.profiles.younger.house.placements.some((p) => p.itemId === 'house-lamp')).toBe(
      true,
    );
    expect(state.profiles.younger.achievements['creative-builder']).toBeDefined();

    // Attempt to buy 100-coin room with only 10 coins -> blocked, balance stays 10
    state = profileReducer(
      state,
      purchaseCatalogueItem({
        profileId: 'younger',
        itemKey: 'house-room-sunroom',
        purchaseIntentId: 'buy/younger/sunroom/1',
      }),
    );
    expect(computeCoinBalance(state.profiles.younger.ledger)).toBe(10);
  });

  test('legacy v0.5.x migration is idempotent and does not invent historical coins', () => {
    let state = initialProfilesState;
    const payload = {
      targetProfileId: 'elder' as const,
      legacyCompletedMissions: [{ adventureId: 'math-islands', missionIds: ['bb-1', 'bb-2'] }],
      sourceDigest: 'digest-v050',
    };
    state = profileReducer(state, assignLegacyMigration(payload));
    state = profileReducer(state, assignLegacyMigration(payload));

    expect(state.profiles.elder.adventures['math-islands'].completedMissions).toEqual([
      'bb-1',
      'bb-2',
    ]);
    expect(computeCoinBalance(state.profiles.elder.ledger)).toBe(0);
    expect(state.profiles.younger.adventures['math-islands']).toBeUndefined();
  });
});

describe('M3 · Backhoe, 8 construction machines, soil conservation & Playground project', () => {
  test('conserves total soil strictly across 100 scoop, load, dump & undo cycles', () => {
    let yard = createYardRuntime();
    const initialSoil = totalConservedSoil(yard.save);

    for (let i = 0; i < 100; i += 1) {
      yard = switchBackhoeMode(yard, i % 2 === 0 ? 'front-shovel' : 'rear-digger');
      yard = performScoop(yard);
      expect(totalConservedSoil(yard.save)).toBe(initialSoil);

      yard = performDump(yard, i % 3 === 0 ? 'truck' : 'ground');
      expect(totalConservedSoil(yard.save)).toBe(initialSoil);

      if (i % 10 === 0) {
        yard = switchConstructionMachine(yard, 'dump-truck');
        yard = performDump(yard, 'ground');
        expect(totalConservedSoil(yard.save)).toBe(initialSoil);
        yard = switchConstructionMachine(yard, 'backhoe');
      }
    }

    // Stabilizers down prevents driving
    yard = switchBackhoeMode(yard, 'rear-digger');
    expect(yard.pose.stabilizersDown).toBe(true);
    const xBefore = yard.pose.x;
    const zBefore = yard.pose.z;
    yard = stepVehicleDrive(yard, 1, 0, 0.05);
    expect(yard.pose.x).toBe(xBefore);
    expect(yard.pose.z).toBe(zBefore);

    // Undo and Refill work; Reset vehicle preserves terrain
    const beforeResetGrid = [...yard.save.heightGrid];
    yard = resetVehicleOnly(yard);
    expect(yard.save.heightGrid).toEqual(beforeResetGrid);

    yard = refillSandPile(yard);
    expect(totalConservedSoil(yard.save)).toBeGreaterThanOrEqual(initialSoil);
    yard = undoLastYardAction(yard);
    expect(totalConservedSoil(yard.save)).toBe(initialSoil);

    // All 8 machines change the world cleanly
    for (const v of CONSTRUCTION_FLEET) {
      yard = switchConstructionMachine(yard, v.id);
      yard = performMachineSpecialTool(yard);
      expect(yard.save.activeVehicleId).toBe(v.id);
    }
  });

  test('Playground Project requires 3 scoops in EACH truck (6 in one truck cannot pass)', () => {
    let save = createYardRuntime().save;
    for (let i = 0; i < 5; i += 1) {
      save = advancePlaygroundStep(save, { type: 'clear-rock' }).save;
    }
    expect(save.playgroundStage).toBe(1);
    save = advancePlaygroundStep(save, { type: 'dig-pit' }).save;
    expect(save.playgroundStage).toBe(2);

    // 6 scoops into truck 1 alone caps at 3 and does NOT advance stage 2!
    for (let i = 0; i < 6; i += 1) {
      save = advancePlaygroundStep(save, { type: 'load-truck', truck: 1 }).save;
    }
    expect(save.playgroundTruck1Scoops).toBe(3);
    expect(save.playgroundStage).toBe(2);

    // Now fill truck 2 with 3 scoops -> advances to stage 3!
    for (let i = 0; i < 3; i += 1) {
      save = advancePlaygroundStep(save, { type: 'load-truck', truck: 2 }).save;
    }
    expect(save.playgroundStage).toBe(3);

    expect(advancePlaygroundStep(save, { type: 'answer-total', total: 5 }).stageCompleted).toBe(
      false,
    );
    save = advancePlaygroundStep(save, { type: 'answer-total', total: 6 }).save;
    save = advancePlaygroundStep(save, { type: 'spread-and-roll' }).save;
    save = advancePlaygroundStep(save, { type: 'install-equipment' }).save;
    expect(save.playgroundStage).toBe(6);
    expect(save.playgroundTrophyEarned).toBe(true);
  });
});

describe('M5–M8 · All new evaluators, Tamil graphemes, adaptive engine & Parent Dashboard', () => {
  test('Tamil & English i18n parity and grapheme segmentation preserve combining marks', () => {
    expect(hasCompleteTranslationParity().ok).toBe(true);
    expect(t('home.continue', 'ta')).toBe('தொடரவும்');
    expect(segmentGraphemes('பூ', 'ta')).toEqual(['பூ']);
    expect(segmentGraphemes('மீன்', 'ta')).toEqual(['மீ', 'ன்']);
    expect(segmentGraphemes('மரம்', 'ta')).toEqual(['ம', 'ர', 'ம்']);
  });

  test('evaluates tile words, robot commands, rupee combinations, clock, fractions, blocks & irrigation', () => {
    expect(evaluateTileBuilder('cat', ['c', 'a', 't']).status).toBe('solved');
    expect(evaluateTileBuilder('book', ['b', 'o', 'o', 'k']).status).toBe('solved');
    expect(evaluateTileBuilder('மரம்', ['ம', 'ர', 'ம்'], 'ta').status).toBe('solved');

    const robotOk = simulateRobotProgram(['forward', 'pickup', 'right', 'forward'], {
      gridSize: 4,
      start: [0, 0],
      parcel: [1, 0],
      goal: [1, 1],
    });
    expect(robotOk.status).toBe('solved');
    expect(
      simulateRobotProgram(['left', 'forward'], { gridSize: 4, start: [0, 0], goal: [1, 0] })
        .hitWall,
    ).toBe(true);

    expect(evaluateRupeeTokens(7, [5, 2]).status).toBe('solved');
    expect(evaluateRupeeTokens(7, [2, 2, 2, 1]).status).toBe('solved');
    expect(evaluateClockTime(4, 30, 4, 30).status).toBe('solved');
    expect(evaluateEqualFractions(2, [70, 30]).status).toBe('try-again');
    expect(evaluateEqualFractions(2, [50, 50]).status).toBe('solved');
    expect(evaluateBlockSupport([{ col: 0, row: 1 }], 1).status).toBe('try-again');
    expect(evaluateBlockSupport([{ col: 0, row: 0 }, { col: 0, row: 1 }], 2).status).toBe('solved');
    expect(evaluateFarmIrrigation([true, false, true, true], 3, 3, 4).status).toBe('try-again');
    expect(evaluateFarmIrrigation([true, true, true, false], 3, 3, 4).status).toBe('solved');
    expect(evaluateOrderedSequence(['A', 'B'], ['A', 'B']).status).toBe('solved');
  });

  test('adaptive engine, weekly parent summary (<5 samples), suggestions & play limits', () => {
    let band = { skillId: 'add', band: 1 as 1 | 2 | 3, useVisualCues: true, consecutiveSupported: 0 };
    const mk = (id: string, visitId: string, independent: boolean, ts: string) => ({
      attemptKey: id,
      adventureId: 'math-islands',
      missionId: 'bb-1',
      puzzleId: id,
      skillId: 'add',
      visitId,
      band: 1 as const,
      independent,
      assistance: independent ? ('none' as const) : ('hint' as const),
      activeSeconds: 15,
      completedAt: ts,
    });
    const hist = [
      mk('1', 'v1', true, '2026-12-20T10:00:00Z'),
      mk('2', 'v1', true, '2026-12-20T10:01:00Z'),
      mk('3', 'v1', true, '2026-12-20T10:02:00Z'),
      mk('4', 'v1', true, '2026-12-20T10:03:00Z'),
      mk('5', 'v2', true, '2026-12-21T10:00:00Z'),
    ];
    band = evaluateAdaptiveBand(band, hist, hist[4]);
    expect(band.band).toBe(2);

    let pState = initialProfilesState;
    pState = profileReducer(
      pState,
      setProfileLimits({ profileId: 'younger', sessionLimitMinutes: 10, dailyLimitMinutes: 30 }),
    );
    pState = profileReducer(
      pState,
      recordActivePlaySeconds({ profileId: 'younger', seconds: 600, dateKey: '2026-12-26' }),
    );

    const summary = computeWeeklySummary(pState.profiles.younger, new Date('2026-12-26T12:00:00Z'));
    expect(summary.totalMinutes).toBe(10);
    expect(summary.independentPercent).toBeNull(); // < 5 samples -> "Still learning about this"
    expect(isPlayLimitReached(pState.profiles.younger, 600, '2026-12-26').limited).toBe(true);
    expect(
      buildHomeSuggestions(
        pState.profiles.younger,
        SUB_APPS.map((p) => p.id),
      ),
    ).toHaveLength(3);
  });
});
