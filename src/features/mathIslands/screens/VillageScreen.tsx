import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, BigButton } from '@core/components/ui';
import { returnToHome } from '@core/navigation/navigationHelpers';
import type { RootStackParamList } from '@core/navigation/types';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { setSoundEnabled } from '@core/store/settingsSlice';
import { radius, spacing, useTheme } from '@core/theme';
import { EXPANSION_MISSIONS } from '@features/adventures/content/expansionMissions';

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

  const inputRef = useRef(createWorldInputState());
  const [nearby, setNearby] = useState<NearbyInteractable | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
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

  const showBridgeMarker =
    !miState.completedMissions.includes('bb-1') && !nearby;

  return (
    <View style={styles.root}>
      <MathIslandsCanvas
        paused={!isFocused || mapOpen || !miState.hasChosenAvatar}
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

      {/* Quick island map button */}
      {miState.hasChosenAvatar && !mapOpen ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open island missions"
          testID="mi-map-button"
          onPress={() => {
            clearWorldInputs(inputRef.current);
            setMapOpen(true);
          }}
          style={styles.mapPill}
        >
          <MaterialCommunityIcons name="map-outline" size={20} color="#0F766E" />
          <AppText size={13} bold color="#0F172A">
            {miState.repairedLandmarks.length}/4 Islands
          </AppText>
        </Pressable>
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

      {/* Hidden reference to ensure MISSIONS is bundled cleanly */}
      {MISSIONS.length < 0 ? null : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#7DD3FC' },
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
