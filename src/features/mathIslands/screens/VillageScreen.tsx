import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, BigButton } from '@core/components/ui';
import { returnToHome } from '@core/navigation/navigationHelpers';
import type { RootStackParamList } from '@core/navigation/types';
import { createDefaultYard, saveConstructionYard } from '@core/profiles/profileSlice';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { setSoundEnabled } from '@core/store/settingsSlice';
import { radius, spacing, useTheme } from '@core/theme';
import { EXPANSION_MISSIONS } from '@features/adventures/content/expansionMissions';
import { HOUSE_ROOF_COLORS, HOUSE_TILE_COLORS } from '@features/megaBuilders/engine/yardSimulation';
import { playSfx } from '../audio/sfx';

import { AvatarPickerModal } from '../components/AvatarPickerModal';
import { TouchControlsOverlay } from '../components/TouchControlsOverlay';
import { ISLANDS, MISSION_BY_ID, MISSIONS } from '../content/missions';
import { mathIslandsRepository } from '../data/repository';
import { getNextStoryMissionId, isMissionUnlocked } from '../engine/progression';
import type { MathIslandsStackParamList } from '../navigation/types';
import {
  selectSnapshotFromState,
  setAvatarConfig,
} from '../store/mathIslandsSlice';
import type { AvatarConfig, BridgeGapVisualState, FrameTimingStats, MissionId } from '../types';
import { clearWorldInputs, createWorldInputState } from '../world/inputState';
import { MathIslandsCanvas } from '../world/MathIslandsCanvas';
import type { NearbyInteractable } from '../world/sceneGeometry';

export default function VillageScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MathIslandsStackParamList>>();
  const route = useRoute<RouteProp<MathIslandsStackParamList, 'Village'>>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();

  const miState = useAppSelector((s) => s.mathIslands);
  const settings = useAppSelector((s) => s.settings);
  const activeProfileId = settings.activeProfileId ?? 'younger';
  const ibExpansionDone = useAppSelector(
    (s) => s.profiles.profiles[activeProfileId].adventures['math-islands']?.completedMissions ?? [],
  );
  const ibExpansionMissions = useMemo(
    () => EXPANSION_MISSIONS.filter((m) => m.adventureId === 'math-islands'),
    [],
  );
  const islandHouseYard = useAppSelector(
    (s) => s.profiles.profiles[activeProfileId].constructionYards['island-builders'],
  );
  const cementStage = islandHouseYard?.houseStage ?? 0;
  const cementTileColor = islandHouseYard?.houseTileColor ?? '#38BDF8';
  const cementRoofColor = islandHouseYard?.houseRoofColor ?? '#EF4444';

  const inputRef = useRef(createWorldInputState());
  const [nearby, setNearby] = useState<NearbyInteractable | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [cementModalOpen, setCementModalOpen] = useState(false);
  const [inHouseMode, setInHouseMode] = useState(false);
  const [houseActivityToast, setHouseActivityToast] = useState<string | null>(null);
  const [pickedTileColor, setPickedTileColor] = useState(cementTileColor);
  const [pickedRoofColor, setPickedRoofColor] = useState(cementRoofColor);
  const [isFocused, setIsFocused] = useState(true);
  const [respawnToast, setRespawnToast] = useState(false);
  const [frameStats, setFrameStats] = useState<FrameTimingStats | null>(null);
  const resumedOnceRef = useRef(false);

  const festivalUnlocked = miState.repairedLandmarks.length >= ISLANDS.length;
  const nextStoryId = getNextStoryMissionId(miState.completedMissions);

  // Android Back dismisses open map modal first, then returns cleanly to root Home
  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (mapOpen) {
          setMapOpen(false);
          return true;
        }
        clearWorldInputs(inputRef.current);
        void mathIslandsRepository.saveSnapshot(selectSnapshotFromState(miState)).catch(() => {});
        returnToHome(navigation);
        return true;
      });
      return () => {
        setIsFocused(false);
        clearWorldInputs(inputRef.current);
        sub.remove();
      };
    }, [mapOpen, miState, navigation]),
  );

  // Handle "Continue building" quick action from Home
  useEffect(() => {
    if (resumedOnceRef.current) return;
    if (route.params?.resumeCheckpoint && miState.checkpoint && miState.checkpoint.mode === 'story') {
      resumedOnceRef.current = true;
      navigation.navigate('Mission', {
        missionId: miState.checkpoint.missionId,
        mode: 'story',
        resume: true,
      });
      return;
    }
    if (route.params?.openMissionId) {
      resumedOnceRef.current = true;
      navigation.navigate('Mission', {
        missionId: route.params.openMissionId,
        mode: 'story',
      });
    }
  }, [miState.checkpoint, navigation, route.params]);

  const bridgeGaps = useMemo<BridgeGapVisualState[]>(() => {
    const bb1Done = miState.completedMissions.includes('bb-1');
    const cp = miState.checkpoint;
    const isActiveBb1 = cp && cp.missionId === 'bb-1';

    return [0, 1, 2].map((gapIndex) => {
      if (bb1Done) {
        return { gapIndex, laidCount: 5, totalNeeded: 5, repaired: true };
      }
      if (isActiveBb1) {
        if (gapIndex < cp.stageIndex) {
          return { gapIndex, laidCount: 5, totalNeeded: 5, repaired: true };
        }
        if (gapIndex === cp.stageIndex) {
          const base = cp.puzzle.operands.a;
          const totalNeeded = cp.puzzle.operands.a + cp.puzzle.operands.b;
          return {
            gapIndex,
            laidCount: base + cp.placedCount,
            totalNeeded,
            repaired: cp.phase === 'crossing' || cp.phase === 'complete' || cp.phase === 'roof-choice',
          };
        }
      }
      return { gapIndex, laidCount: gapIndex === 0 ? 3 : 0, totalNeeded: 5, repaired: false };
    });
  }, [miState.checkpoint, miState.completedMissions]);

  const handleConfirmAvatar = useCallback(
    (avatar: AvatarConfig) => {
      dispatch(setAvatarConfig(avatar));
      const snap = { ...selectSnapshotFromState(miState), avatar, hasChosenAvatar: true };
      void mathIslandsRepository.saveSnapshot(snap);
    },
    [dispatch, miState],
  );

  const handleHome = useCallback(() => {
    clearWorldInputs(inputRef.current);
    void mathIslandsRepository.saveSnapshot(selectSnapshotFromState(miState)).catch(() => {});
    returnToHome(navigation);
  }, [miState, navigation]);

  const handleAction = useCallback(() => {
    if (!nearby) return;
    clearWorldInputs(inputRef.current);
    if (nearby.kind === 'build-plot') {
      navigation.navigate('Build');
      return;
    }
    if (nearby.kind === 'festival' && festivalUnlocked) {
      navigation.navigate('Mission', { missionId: 'festival', mode: 'festival' });
      return;
    }
    if (nearby.missionId) {
      const unlocked = isMissionUnlocked(
        nearby.missionId,
        miState.completedMissions,
        miState.repairedLandmarks,
      );
      const targetId = unlocked ? nearby.missionId : nextStoryId ?? 'bb-1';
      navigation.navigate('Mission', {
        missionId: targetId,
        mode: 'story',
        resume: Boolean(miState.checkpoint && miState.checkpoint.missionId === targetId),
      });
    }
  }, [festivalUnlocked, miState.checkpoint, miState.completedMissions, miState.repairedLandmarks, navigation, nextStoryId, nearby]);

  const handleOpenMissionFromMap = (missionId: MissionId) => {
    setMapOpen(false);
    clearWorldInputs(inputRef.current);
    navigation.navigate('Mission', {
      missionId,
      mode: missionId === 'festival' ? 'festival' : 'story',
      resume: Boolean(miState.checkpoint && miState.checkpoint.missionId === missionId),
    });
  };

  const handleRespawn = useCallback(() => {
    setRespawnToast(true);
    setTimeout(() => setRespawnToast(false), 1800);
  }, []);

  const handleAdvanceCementHouse = (nextStage: number) => {
    const base = islandHouseYard ?? createDefaultYard('island-builders');
    playSfx(nextStage >= 7 ? 'fanfare' : 'snap', settings.soundEnabled);
    dispatch(
      saveConstructionYard({
        profileId: activeProfileId,
        yard: {
          ...base,
          houseStage: nextStage,
          houseTileColor: pickedTileColor,
          houseRoofColor: pickedRoofColor,
          updatedAt: new Date().toISOString(),
        },
      }),
    );
  };

  const handleWalkInsideHouse = () => {
    setCementModalOpen(false);
    setInHouseMode(true);
    inputRef.current.autoWalkTarget = { x: 3.2, z: 4.8 };
  };

  const handleHouseActivity = (
    kind: 'bath' | 'eat' | 'sleep' | 'pet' | 'outside',
  ) => {
    if (kind === 'outside') {
      setInHouseMode(false);
      setHouseActivityToast('Stepped back outside to the island!');
      inputRef.current.autoWalkTarget = { x: 3.2, z: 1.8 };
      setTimeout(() => setHouseActivityToast(null), 2200);
      return;
    }
    playSfx(kind === 'pet' ? 'fanfare' : 'chime', settings.soundEnabled);
    if (kind === 'bath') {
      inputRef.current.autoWalkTarget = { x: 4.1, z: 5.5 };
      setHouseActivityToast('🛁 Splish splash! Taking a warm bath — fresh and clean!');
    } else if (kind === 'eat') {
      inputRef.current.autoWalkTarget = { x: 4.1, z: 4.1 };
      setHouseActivityToast('🍽️ Yum yum! Eating a tasty meal at your dining table!');
    } else if (kind === 'sleep') {
      inputRef.current.autoWalkTarget = { x: 2.2, z: 5.5 };
      setHouseActivityToast('🛏️ Cozy rest on your soft bed — full energy!');
    } else {
      inputRef.current.autoWalkTarget = { x: 2.3, z: 4.2 };
      setHouseActivityToast('🐶 Woof! Playing with your puppy inside your house!');
    }
    setTimeout(() => setHouseActivityToast(null), 2600);
  };

  const showBridgeMarker =
    !miState.completedMissions.includes('bb-1') && !nearby;

  return (
    <View style={styles.root}>
      <MathIslandsCanvas
        paused={!isFocused || mapOpen || cementModalOpen || !miState.hasChosenAvatar}
        avatar={{
          ...miState.avatar,
          photoUri:
            settings.profilePhotoUris?.[settings.activeProfileId ?? 'younger'] ??
            miState.avatar.photoUri ??
            null,
        }}
        chosenRoofColor={miState.chosenRoofColor}
        bridgeGaps={bridgeGaps}
        repairedLandmarks={miState.repairedLandmarks}
        festivalUnlocked={festivalUnlocked}
        rewards={miState.rewards}
        plotPlacements={miState.plotPlacements}
        inputRef={inputRef}
        reducedMotion={settings.reducedMotion}
        graphicsPreset={miState.graphicsPreset}
        cementHouse={{
          stage: cementStage,
          tileColor: cementTileColor,
          roofColor: cementRoofColor,
        }}
        onNearbyChange={setNearby}
        onRespawn={handleRespawn}
        onExitHome={handleHome}
        onFrameStats={__DEV__ ? setFrameStats : undefined}
      />

      <TouchControlsOverlay
        inputRef={inputRef}
        nearby={nearby}
        disabled={!miState.hasChosenAvatar || mapOpen}
        showJoystickPulse={!miState.completedMissions.includes('bb-1')}
        soundEnabled={settings.soundEnabled}
        onAction={handleAction}
        onHome={handleHome}
        onOpenBuild={() => {
          clearWorldInputs(inputRef.current);
          navigation.navigate('Build');
        }}
        onToggleSound={() => dispatch(setSoundEnabled(!settings.soundEnabled))}
        bridgeMarkerVisible={showBridgeMarker}
        onAutoWalkBridge={() => {
          inputRef.current.autoWalkTarget = { x: 0, z: -2.8 };
        }}
      />

      {/* Quick island map + Walkable Cement House buttons */}
      {miState.hasChosenAvatar && !mapOpen && !cementModalOpen ? (
        <View style={styles.topPillsRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open island missions"
            testID="mi-map-button"
            onPress={() => {
              clearWorldInputs(inputRef.current);
              setMapOpen(true);
            }}
            style={styles.mapPillInline}
          >
            <MaterialCommunityIcons name="map-outline" size={20} color="#0F766E" />
            <AppText size={13} bold color="#0F172A">
              {miState.repairedLandmarks.length}/4 Islands
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Build or enter cement house"
            testID="mi-cement-house-button"
            onPress={() => {
              clearWorldInputs(inputRef.current);
              if (cementStage >= 7) {
                handleWalkInsideHouse();
              } else {
                setCementModalOpen(true);
              }
            }}
            style={[styles.mapPillInline, { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' }]}
          >
            <MaterialCommunityIcons name="home-plus-outline" size={20} color="#B45309" />
            <AppText size={13} bold color="#78350F">
              {cementStage >= 7 ? 'Enter My House' : `Build House (${cementStage}/7)`}
            </AppText>
          </Pressable>
        </View>
      ) : null}

      {/* Inside-House Life Controls (Take Bath, Eat Food, Rest, Play with Pet, Step Outside) */}
      {miState.hasChosenAvatar && cementStage >= 7 && inHouseMode && !mapOpen && !cementModalOpen ? (
        <View style={styles.houseLifeBar}>
          <Pressable style={styles.lifeBtn} onPress={() => handleHouseActivity('bath')}>
            <AppText size={13} bold color="#0369A1">🛁 Take Bath</AppText>
          </Pressable>
          <Pressable style={styles.lifeBtn} onPress={() => handleHouseActivity('eat')}>
            <AppText size={13} bold color="#B45309">🍽️ Eat Food</AppText>
          </Pressable>
          <Pressable style={styles.lifeBtn} onPress={() => handleHouseActivity('sleep')}>
            <AppText size={13} bold color="#4338CA">🛏️ Sleep</AppText>
          </Pressable>
          <Pressable style={styles.lifeBtn} onPress={() => handleHouseActivity('pet')}>
            <AppText size={13} bold color="#15803D">🐶 Pet</AppText>
          </Pressable>
          <Pressable
            style={[styles.lifeBtn, { backgroundColor: '#FEE2E2' }]}
            onPress={() => handleHouseActivity('outside')}
          >
            <AppText size={13} bold color="#B91C1C">🚪 Outside</AppText>
          </Pressable>
        </View>
      ) : null}

      {houseActivityToast ? (
        <View style={styles.toast} pointerEvents="none">
          <AppText size={14} bold color="#FFFFFF">
            {houseActivityToast}
          </AppText>
        </View>
      ) : null}

      {/* Dev-only lightweight frame timing pill */}
      {__DEV__ && frameStats ? (
        <View style={styles.perfPill} pointerEvents="none">
          <AppText size={11} semibold color="#FFFFFF">
            {frameStats.avgFps} FPS · p95 {frameStats.p95FrameMs}ms · {frameStats.preset}
          </AppText>
        </View>
      ) : null}

      {respawnToast ? (
        <View style={styles.toast} pointerEvents="none">
          <AppText size={14} bold color="#FFFFFF">
            Back on safe ground!
          </AppText>
        </View>
      ) : null}

      {/* First-visit explorer picker */}
      <AvatarPickerModal
        visible={miState.hydrated && !miState.hasChosenAvatar}
        initial={miState.avatar}
        onConfirm={handleConfirmAvatar}
      />

      {/* Island & mission quick-jump sheet */}
      <Modal visible={mapOpen} transparent animationType="fade" onRequestClose={() => setMapOpen(false)}>
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sheetHeader}>
              <AppText size={20} bold>
                Islands & Missions
              </AppText>
              <Pressable onPress={() => setMapOpen(false)} hitSlop={10}>
                <MaterialCommunityIcons name="close" size={26} color={colors.text} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={{ gap: spacing.sm }}>
              {ISLANDS.map((island) => (
                <View key={island.id} style={[styles.islandGroup, { backgroundColor: colors.surface }]}>
                  <View style={styles.islandHeader}>
                    <AppText size={16} bold color={island.tint}>
                      {island.symbol} {island.title}
                    </AppText>
                    {miState.repairedLandmarks.includes(island.id) ? (
                      <AppText size={12} bold color="#15803D">
                        Repaired
                      </AppText>
                    ) : null}
                  </View>
                  <View style={styles.missionRow}>
                    {island.missionIds.map((mId) => {
                      const mission = MISSION_BY_ID[mId];
                      const done = miState.completedMissions.includes(mId);
                      const unlocked = isMissionUnlocked(
                        mId,
                        miState.completedMissions,
                        miState.repairedLandmarks,
                      );
                      return (
                        <Pressable
                          key={mId}
                          accessibilityRole="button"
                          disabled={!unlocked}
                          onPress={() => handleOpenMissionFromMap(mId)}
                          style={[
                            styles.missionBtn,
                            {
                              backgroundColor: done
                                ? '#DCFCE7'
                                : unlocked
                                  ? '#FFFFFF'
                                  : '#E2E8F0',
                              borderColor: done
                                ? '#16A34A'
                                : unlocked
                                  ? island.tint
                                  : '#CBD5E1',
                              opacity: unlocked ? 1 : 0.65,
                            },
                          ]}
                        >
                          <MaterialCommunityIcons
                            name={done ? 'check-circle' : unlocked ? 'play-circle-outline' : 'lock-outline'}
                            size={18}
                            color={done ? '#15803D' : unlocked ? island.tint : '#64748B'}
                          />
                          <AppText size={12} bold color="#0F172A" numberOfLines={1}>
                            {mission.shortTitle}
                          </AppText>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}

              <View style={[styles.islandGroup, { backgroundColor: colors.surface }]}>
                <View style={styles.islandHeader}>
                  <AppText size={16} bold color="#0EA5E9">
                    ✨ Bonus Chapter (+5)
                  </AppText>
                </View>
                <View style={styles.missionRow}>
                  {ibExpansionMissions.map((em) => {
                    const done = ibExpansionDone.includes(em.missionId);
                    return (
                      <Pressable
                        key={em.missionId}
                        accessibilityRole="button"
                        onPress={() => {
                          setMapOpen(false);
                          const parentNav =
                            navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
                          parentNav?.navigate('ExpansionMissions', {
                            adventureId: 'math-islands',
                            missionId: em.missionId,
                          });
                        }}
                        style={[
                          styles.missionBtn,
                          {
                            backgroundColor: done ? '#DCFCE7' : '#FFFFFF',
                            borderColor: done ? '#16A34A' : '#0EA5E9',
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={done ? 'check-circle' : 'star-four-points'}
                          size={18}
                          color={done ? '#15803D' : '#0EA5E9'}
                        />
                        <AppText size={12} bold color="#0F172A" numberOfLines={1}>
                          {em.title}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <BigButton
                label={
                  festivalUnlocked
                    ? 'Start Train Festival!'
                    : `Festival (Repair all 4 landmarks · ${miState.repairedLandmarks.length}/4)`
                }
                icon="train"
                disabled={!festivalUnlocked}
                onPress={() => handleOpenMissionFromMap('festival')}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Cement House Builder & Walk-Inside Modal */}
      <Modal
        visible={cementModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCementModalOpen(false)}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sheetHeader}>
              <AppText size={20} bold>
                🏠 Build Your House from Scratch ({cementStage}/7)
              </AppText>
              <Pressable onPress={() => setCementModalOpen(false)} hitSlop={10}>
                <MaterialCommunityIcons name="close" size={26} color={colors.text} />
              </Pressable>
            </View>

            <View style={{ gap: spacing.sm }}>
              {cementStage === 0 ? (
                <>
                  <AppText size={14} color={colors.muted}>
                    Step 1 (Shovel & Pickaxe): Dig the foundation pit on your island!
                  </AppText>
                  <BigButton
                    label="Dig Foundation Pit (Shovel)"
                    icon="shovel"
                    onPress={() => handleAdvanceCementHouse(1)}
                  />
                </>
              ) : cementStage === 1 ? (
                <>
                  <AppText size={14} color={colors.muted}>
                    Step 2 (Cement Bags & Trowel): Mix cement & sand and pour the foundation slab!
                  </AppText>
                  <BigButton
                    label="Mix & Pour Cement Foundation"
                    icon="truck-delivery"
                    onPress={() => handleAdvanceCementHouse(2)}
                  />
                </>
              ) : cementStage === 2 ? (
                <>
                  <AppText size={14} color={colors.muted}>
                    Step 3 (Bricks & Cement Mortar): Stack bricks with cement to build the walls & doorway!
                  </AppText>
                  <BigButton
                    label="Lay Bricks & Cement Walls"
                    icon="wall"
                    onPress={() => handleAdvanceCementHouse(3)}
                  />
                </>
              ) : cementStage === 3 ? (
                <>
                  <AppText size={14} color={colors.muted}>
                    Step 4 (Wrench & Pliers): Fit water pipes for your bathtub and electric wires for your lights!
                  </AppText>
                  <BigButton
                    label="Fit Water Pipes & Electric Wires"
                    icon="pipe"
                    onPress={() => handleAdvanceCementHouse(4)}
                  />
                </>
              ) : cementStage === 4 ? (
                <>
                  <AppText size={14} color={colors.muted}>
                    Step 5 (Tile Cutter & Cement Plaster): Pick your floor tile color and lay the tiles!
                  </AppText>
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    {HOUSE_TILE_COLORS.map((tc) => (
                      <Pressable
                        key={tc.id}
                        onPress={() => setPickedTileColor(tc.hex)}
                        style={{
                          paddingHorizontal: 12,
                          paddingVertical: 8,
                          borderRadius: radius.pill,
                          backgroundColor: tc.hex,
                          borderWidth: pickedTileColor === tc.hex ? 3 : 1,
                          borderColor: '#0F172A',
                        }}
                      >
                        <AppText size={12} bold color="#0F172A">
                          {tc.label}
                        </AppText>
                      </Pressable>
                    ))}
                  </View>
                  <BigButton
                    label="Lay Floor Tiles & Smooth Plaster"
                    icon="grid"
                    onPress={() => handleAdvanceCementHouse(5)}
                  />
                </>
              ) : cementStage === 5 ? (
                <>
                  <AppText size={14} color={colors.muted}>
                    Step 6 (Hammer & Roof Beams): Pick your roof color and build the roof!
                  </AppText>
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    {HOUSE_ROOF_COLORS.map((rc) => (
                      <Pressable
                        key={rc.id}
                        onPress={() => setPickedRoofColor(rc.hex)}
                        style={{
                          paddingHorizontal: 12,
                          paddingVertical: 8,
                          borderRadius: radius.pill,
                          backgroundColor: rc.hex,
                          borderWidth: pickedRoofColor === rc.hex ? 3 : 1,
                          borderColor: '#0F172A',
                        }}
                      >
                        <AppText size={12} bold color="#FFFFFF">
                          {rc.label}
                        </AppText>
                      </Pressable>
                    ))}
                  </View>
                  <BigButton
                    label="Hammer Roof into Place"
                    icon="hammer"
                    onPress={() => handleAdvanceCementHouse(6)}
                  />
                </>
              ) : cementStage === 6 ? (
                <>
                  <AppText size={14} color={colors.muted}>
                    Step 7 (Home Setup): Move in your Bathtub, Dining Table with Food, Cozy Bed, Lamp & Puppy!
                  </AppText>
                  <BigButton
                    label="Add Bathtub, Food Table, Bed & Pet!"
                    icon="home-heart"
                    onPress={() => handleAdvanceCementHouse(7)}
                  />
                </>
              ) : (
                <>
                  <AppText size={15} bold color="#15803D">
                    Your Cement House is complete! Walk inside to take a bath, eat food, sleep on your bed, and play with your puppy!
                  </AppText>
                  <BigButton
                    label="Walk Inside My House!"
                    icon="door-open"
                    onPress={handleWalkInsideHouse}
                  />
                </>
              )}
              <BigButton
                label="Back to 3D Island"
                variant="secondary"
                onPress={() => setCementModalOpen(false)}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Hidden reference to ensure MISSIONS is bundled cleanly */}
      {MISSIONS.length < 0 ? null : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#7DD3FC' },
  topPillsRow: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mapPillInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.12)',
  },
  houseLifeBar: {
    position: 'absolute',
    top: 64,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  lifeBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPill: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.12)',
  },
  perfPill: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(15,23,42,0.6)',
  },
  toast: {
    position: 'absolute',
    top: 72,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: '#0F766E',
  },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  sheet: {
    width: '100%',
    maxWidth: 680,
    maxHeight: '88%',
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  islandGroup: {
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  islandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  missionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  missionBtn: {
    flex: 1,
    minWidth: 110,
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 2,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
