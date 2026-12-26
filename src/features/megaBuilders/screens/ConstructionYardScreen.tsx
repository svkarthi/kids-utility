import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BigButton } from '@core/components/ui';
import { t } from '@core/i18n';
import { returnToHome } from '@core/navigation/navigationHelpers';
import type { RootStackParamList } from '@core/navigation/types';
import { saveConstructionYard } from '@core/profiles/profileSlice';
import { CONSTRUCTION_FLEET, FUN_CARS, type VehicleId } from '@core/rewards/catalogue';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing } from '@core/theme';
import { playSfx } from '@features/mathIslands/audio/sfx';

import {
  adjustBackhoeJoint,
  advanceHousePoolStep,
  advancePlaygroundStep,
  createYardRuntime,
  HOUSE_ROOF_COLORS,
  HOUSE_TILE_COLORS,
  performDump,
  performMachineSpecialTool,
  performScoop,
  refillSandPile,
  resetVehicleOnly,
  stepVehicleDrive,
  switchBackhoeMode,
  switchConstructionMachine,
  undoLastYardAction,
  type BackhoeMode,
  type YardRuntimeState,
} from '../engine/yardSimulation';
import { ConstructionYardCanvas } from '../world/ConstructionYardCanvas';

export default function ConstructionYardScreen({
  siteId = 'mega-builders',
  onOpenMissions,
}: {
  siteId?: string;
  onOpenMissions?: () => void;
}) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const settings = useAppSelector((s) => s.settings);
  const profileId = settings.activeProfileId ?? 'younger';
  const profile = useAppSelector((s) => s.profiles.profiles[profileId]);
  const graphicsPreset = useAppSelector((s) => s.mathIslands.graphicsPreset);
  const locale = profile.language;

  const [runtime, setRuntime] = useState<YardRuntimeState>(() =>
    createYardRuntime(profile.constructionYards[siteId], siteId),
  );
  const [fleetOpen, setFleetOpen] = useState(false);
  const [fleetTab, setFleetTab] = useState<'machines' | 'cars'>('machines');
  const [playgroundOpen, setPlaygroundOpen] = useState(false);
  const [playgroundMsg, setPlaygroundMsg] = useState('Clear 5 rocks to start your playground!');
  const [houseOpen, setHouseOpen] = useState(false);
  const [houseMsg, setHouseMsg] = useState(
    'Use the JCB to clear the plot, dig a pit, lay pipes, wire electric lights, pour cement, lay tiles, and build your House & Swimming Pool!',
  );
  const [pickedTileColor, setPickedTileColor] = useState('#38BDF8');
  const [pickedRoofColor, setPickedRoofColor] = useState('#EF4444');

  const commitYard = useCallback(
    (next: YardRuntimeState) => {
      setRuntime(next);
      dispatch(saveConstructionYard({ profileId, yard: next.save }));
    },
    [dispatch, profileId],
  );

  const handleMode = (mode: BackhoeMode) => {
    playSfx('tap', settings.soundEnabled);
    setRuntime((prev) => switchBackhoeMode(prev, mode));
  };

  const handleDrive = (throttle: number, steer: number) => {
    setRuntime((prev) => stepVehicleDrive(prev, throttle, steer, 0.08));
  };

  const handleToggleCamera = () => {
    playSfx('tap', settings.soundEnabled);
    commitYard({
      ...runtime,
      save: {
        ...runtime.save,
        cameraMode: runtime.save.cameraMode === 'third-person' ? 'cabin' : 'third-person',
      },
    });
  };

  const handleScoop = () => {
    playSfx('snap', settings.soundEnabled);
    commitYard(performScoop(runtime));
  };

  const handleDump = (target: 'truck' | 'ground') => {
    playSfx('chime', settings.soundEnabled);
    commitYard(performDump(runtime, target));
  };

  const handleSpecial = () => {
    playSfx('snap', settings.soundEnabled);
    commitYard(performMachineSpecialTool(runtime));
  };

  const handleSwitchMachine = (vId: VehicleId) => {
    playSfx('tap', settings.soundEnabled);
    commitYard(switchConstructionMachine(runtime, vId));
    setFleetOpen(false);
  };

  const handlePlaygroundAction = (
    action: Parameters<typeof advancePlaygroundStep>[1],
  ) => {
    const res = advancePlaygroundStep(runtime.save, action);
    playSfx(res.stageCompleted ? 'fanfare' : 'snap', settings.soundEnabled);
    setPlaygroundMsg(res.message);
    commitYard({ ...runtime, save: res.save, lastMessage: res.message });
  };

  const handleHouseAction = (
    action: Parameters<typeof advanceHousePoolStep>[1],
  ) => {
    const res = advanceHousePoolStep(runtime.save, action);
    playSfx(res.stageCompleted ? 'fanfare' : 'snap', settings.soundEnabled);
    setHouseMsg(res.message);
    commitYard({ ...runtime, save: res.save, lastMessage: res.message });
  };

  const activeCustomColor =
    profile.vehicleCustomizations[runtime.save.activeVehicleId]?.colorHex;

  return (
    <View style={styles.root}>
      <ConstructionYardCanvas
        runtime={runtime}
        vehicleColorHex={activeCustomColor}
        reducedMotion={settings.reducedMotion}
        graphicsPreset={graphicsPreset}
        paused={fleetOpen || playgroundOpen}
        onExitHome={() => returnToHome(navigation)}
      />

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        {/* Top bar */}
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            testID="mi-home-button"
            onPress={() => {
              dispatch(saveConstructionYard({ profileId, yard: runtime.save }));
              returnToHome(navigation);
            }}
            style={styles.pill}
          >
            <MaterialCommunityIcons name="home-outline" size={22} color="#0F172A" />
            <AppText size={13} bold color="#0F172A">
              {t('common.home', locale)}
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            testID="yard-fleet-button"
            onPress={() => setFleetOpen(true)}
            style={styles.pill}
          >
            <MaterialCommunityIcons name="car-multiple" size={22} color="#B45309" />
            <AppText size={13} bold color="#0F172A">
              Cars & JCB
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            testID="yard-house-pool-button"
            onPress={() => setHouseOpen(true)}
            style={[styles.pill, { backgroundColor: '#E0F2FE' }]}
          >
            <MaterialCommunityIcons name="home-city-outline" size={20} color="#0369A1" />
            <AppText size={13} bold color="#0C4A6E">
              House & Pool
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            testID="yard-playground-button"
            onPress={() => setPlaygroundOpen(true)}
            style={styles.pill}
          >
            <MaterialCommunityIcons name="slide" size={20} color="#0F766E" />
            <AppText size={13} bold color="#0F172A">
              {t('yard.playground', locale)}
            </AppText>
          </Pressable>

          {onOpenMissions ? (
            <Pressable
              accessibilityRole="button"
              testID="yard-missions-button"
              onPress={onOpenMissions}
              style={[styles.pill, { backgroundColor: '#FEF3C7' }]}
            >
              <MaterialCommunityIcons name="star-outline" size={20} color="#B45309" />
              <AppText size={13} bold color="#78350F">
                Missions
              </AppText>
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            testID="yard-camera-toggle"
            onPress={handleToggleCamera}
            style={styles.pill}
          >
            <MaterialCommunityIcons name="camera-switch-outline" size={20} color="#0F172A" />
            <AppText size={12} bold color="#0F172A">
              {runtime.save.cameraMode === 'cabin'
                ? t('yard.cameraCabin', locale)
                : t('yard.cameraThird', locale)}
            </AppText>
          </Pressable>
        </View>

        {/* Live status banner */}
        <View style={styles.statusBanner} pointerEvents="none">
          <AppText size={13} bold color="#0F172A">
            {runtime.lastMessage} · Bucket {runtime.save.bucketSoil} · Truck {runtime.save.truckSoil}
          </AppText>
        </View>

        {/* Bottom Backhoe / Machine Controls */}
        <View style={styles.bottomDeck}>
          {/* Mode selector */}
          <View style={styles.modeRow}>
            {(['drive', 'front-shovel', 'rear-digger'] as BackhoeMode[]).map((m) => {
              const active = runtime.mode === m;
              return (
                <Pressable
                  key={m}
                  accessibilityRole="button"
                  testID={`yard-mode-${m}`}
                  onPress={() => handleMode(m)}
                  style={[styles.modeBtn, active && styles.modeBtnActive]}
                >
                  <AppText size={13} bold color={active ? '#FFFFFF' : '#0F172A'}>
                    {m === 'drive'
                      ? t('yard.modeDrive', locale)
                      : m === 'front-shovel'
                        ? t('yard.modeFront', locale)
                        : t('yard.modeRear', locale)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          {/* Context-aware controls for selected mode */}
          <View style={styles.controlRow}>
            {runtime.mode === 'drive' ? (
              <>
                <Pressable style={styles.ctrlBtn} onPress={() => handleDrive(1, -0.7)}>
                  <AppText size={13} bold color="#FFFFFF">↖ Left</AppText>
                </Pressable>
                <Pressable style={styles.ctrlBtn} onPress={() => handleDrive(1, 0)}>
                  <AppText size={13} bold color="#FFFFFF">▲ Drive</AppText>
                </Pressable>
                <Pressable style={styles.ctrlBtn} onPress={() => handleDrive(-0.8, 0)}>
                  <AppText size={13} bold color="#FFFFFF">▼ Back</AppText>
                </Pressable>
                <Pressable style={styles.ctrlBtn} onPress={() => handleDrive(1, 0.7)}>
                  <AppText size={13} bold color="#FFFFFF">↗ Right</AppText>
                </Pressable>
                <Pressable
                  style={[styles.ctrlBtn, { backgroundColor: '#EA580C' }]}
                  onPress={() => playSfx('boop', settings.soundEnabled)}
                >
                  <AppText size={13} bold color="#FFFFFF">📯 {t('yard.horn', locale)}</AppText>
                </Pressable>
                <Pressable
                  style={[styles.ctrlBtn, { backgroundColor: '#EAB308' }]}
                  onPress={() =>
                    setRuntime((p) => ({
                      ...p,
                      pose: { ...p.pose, headlightsOn: !p.pose.headlightsOn },
                    }))
                  }
                >
                  <AppText size={13} bold color="#0F172A">💡 {t('yard.lights', locale)}</AppText>
                </Pressable>
              </>
            ) : runtime.mode === 'front-shovel' ? (
              <>
                <Pressable
                  style={styles.ctrlBtn}
                  onPress={() => setRuntime((p) => adjustBackhoeJoint(p, 'frontArmAngle', 0.18))}
                >
                  <AppText size={13} bold color="#FFFFFF">Arm ▲</AppText>
                </Pressable>
                <Pressable
                  style={styles.ctrlBtn}
                  onPress={() => setRuntime((p) => adjustBackhoeJoint(p, 'frontArmAngle', -0.18))}
                >
                  <AppText size={13} bold color="#FFFFFF">Arm ▼</AppText>
                </Pressable>
                <Pressable
                  style={styles.ctrlBtn}
                  onPress={() => setRuntime((p) => adjustBackhoeJoint(p, 'frontBucketAngle', 0.2))}
                >
                  <AppText size={13} bold color="#FFFFFF">Curl</AppText>
                </Pressable>
                <Pressable
                  style={[styles.ctrlBtn, { backgroundColor: '#16A34A' }]}
                  testID="yard-scoop-btn"
                  onPress={handleScoop}
                >
                  <AppText size={13} bold color="#FFFFFF">⛏ {t('yard.scoop', locale)}</AppText>
                </Pressable>
                <Pressable
                  style={[styles.ctrlBtn, { backgroundColor: '#EA580C' }]}
                  testID="yard-dump-truck-btn"
                  onPress={() => handleDump('truck')}
                >
                  <AppText size={13} bold color="#FFFFFF">🚚 Load Truck</AppText>
                </Pressable>
                <Pressable
                  style={[styles.ctrlBtn, { backgroundColor: '#B45309' }]}
                  onPress={() => handleDump('ground')}
                >
                  <AppText size={13} bold color="#FFFFFF">⬇ {t('yard.dump', locale)}</AppText>
                </Pressable>
              </>
            ) : (
              <>
                <Pressable
                  style={styles.ctrlBtn}
                  onPress={() => setRuntime((p) => adjustBackhoeJoint(p, 'rearSwingAngle', -0.25))}
                >
                  <AppText size={13} bold color="#FFFFFF">⟲ Swing L</AppText>
                </Pressable>
                <Pressable
                  style={styles.ctrlBtn}
                  onPress={() => setRuntime((p) => adjustBackhoeJoint(p, 'rearSwingAngle', 0.25))}
                >
                  <AppText size={13} bold color="#FFFFFF">⟳ Swing R</AppText>
                </Pressable>
                <Pressable
                  style={styles.ctrlBtn}
                  onPress={() => setRuntime((p) => adjustBackhoeJoint(p, 'rearBoomAngle', 0.2))}
                >
                  <AppText size={13} bold color="#FFFFFF">Boom ▲</AppText>
                </Pressable>
                <Pressable
                  style={styles.ctrlBtn}
                  onPress={() => setRuntime((p) => adjustBackhoeJoint(p, 'rearDipperAngle', 0.2))}
                >
                  <AppText size={13} bold color="#FFFFFF">Dipper ↔</AppText>
                </Pressable>
                <Pressable
                  style={[styles.ctrlBtn, { backgroundColor: '#16A34A' }]}
                  testID="yard-rear-dig-btn"
                  onPress={handleScoop}
                >
                  <AppText size={13} bold color="#FFFFFF">⛏ Dig Trench</AppText>
                </Pressable>
                <Pressable
                  style={[styles.ctrlBtn, { backgroundColor: '#EA580C' }]}
                  onPress={() => handleDump('truck')}
                >
                  <AppText size={13} bold color="#FFFFFF">🚚 Load Truck</AppText>
                </Pressable>
              </>
            )}
          </View>

          {/* Utility actions */}
          <View style={styles.utilRow}>
            <Pressable style={styles.utilPill} onPress={handleSpecial}>
              <AppText size={12} bold color="#0F766E">⚡ Machine Tool</AppText>
            </Pressable>
            <Pressable
              style={styles.utilPill}
              onPress={() => commitYard(undoLastYardAction(runtime))}
            >
              <AppText size={12} bold color="#0F172A">↩ {t('common.undo', locale)}</AppText>
            </Pressable>
            <Pressable
              style={styles.utilPill}
              onPress={() => commitYard(refillSandPile(runtime))}
            >
              <AppText size={12} bold color="#B45309">⛰ {t('yard.refill', locale)}</AppText>
            </Pressable>
            <Pressable
              style={styles.utilPill}
              onPress={() => setRuntime((p) => resetVehicleOnly(p))}
            >
              <AppText size={12} bold color="#475569">🔄 {t('yard.resetVehicle', locale)}</AppText>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>

      {/* Cars & Construction Fleet Switcher Modal */}
      <Modal visible={fleetOpen} transparent animationType="fade" onRequestClose={() => setFleetOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <AppText size={20} bold color="#0F172A">
              Choose Vehicle (All Free!)
            </AppText>
            <View style={styles.modeRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setFleetTab('machines')}
                style={[styles.modeBtn, fleetTab === 'machines' && styles.modeBtnActive]}
              >
                <AppText size={13} bold color={fleetTab === 'machines' ? '#FFFFFF' : '#0F172A'}>
                  🚜 8 JCB & Machines
                </AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setFleetTab('cars')}
                style={[styles.modeBtn, fleetTab === 'cars' && styles.modeBtnActive]}
              >
                <AppText size={13} bold color={fleetTab === 'cars' ? '#FFFFFF' : '#0F172A'}>
                  🚗 Indian Cars & Rides
                </AppText>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.fleetGrid}>
              {(fleetTab === 'machines' ? CONSTRUCTION_FLEET : FUN_CARS).map((v) => {
                const active = runtime.save.activeVehicleId === v.id;
                return (
                  <Pressable
                    key={v.id}
                    accessibilityRole="button"
                    onPress={() => handleSwitchMachine(v.id)}
                    style={[
                      styles.fleetTile,
                      {
                        borderColor: active ? '#0F766E' : '#CBD5E1',
                        backgroundColor: active ? '#CCFBF1' : '#F8FAFC',
                      },
                    ]}
                  >
                    <AppText size={14} bold color="#0F172A">
                      {locale === 'ta' ? v.tamilName : v.name}
                    </AppText>
                    <AppText size={11} color="#475569">
                      {v.toolSummary}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>
            <BigButton label="Close" variant="secondary" onPress={() => setFleetOpen(false)} />
          </View>
        </View>
      </Modal>

      {/* Guided 8-Stage Build House, Pipes, Electric, Cement, Tiles & Swimming Pool Modal */}
      <Modal visible={houseOpen} transparent animationType="fade" onRequestClose={() => setHouseOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <AppText size={20} bold color="#0F172A">
              Build Town, House & Pool (Stage {Math.min(8, (runtime.save.houseStage ?? 0) + 1)}/8)
            </AppText>
            <AppText size={14} color="#334155">
              {houseMsg}
            </AppText>

            {(runtime.save.houseStage ?? 0) === 0 ? (
              <BigButton
                label={`JCB Site Prep (${runtime.save.housePrepPasses ?? 0}/3)`}
                icon="bulldozer"
                onPress={() => handleHouseAction({ type: 'prep-plot' })}
              />
            ) : (runtime.save.houseStage ?? 0) === 1 ? (
              <BigButton
                label={`Dig Pit & Trench (${runtime.save.houseDigScoops ?? 0}/3)`}
                icon="shovel"
                onPress={() => handleHouseAction({ type: 'dig-foundation' })}
              />
            ) : (runtime.save.houseStage ?? 0) === 2 ? (
              <BigButton
                label={`Lay Water & Drain Pipe (${runtime.save.housePipesLaid ?? 0}/3)`}
                icon="pipe"
                onPress={() => handleHouseAction({ type: 'lay-pipe' })}
              />
            ) : (runtime.save.houseStage ?? 0) === 3 ? (
              <BigButton
                label={`Electric Work & Town Lights (${runtime.save.houseElectricDone ?? 0}/3)`}
                icon="flash"
                onPress={() => handleHouseAction({ type: 'electric-work' })}
              />
            ) : (runtime.save.houseStage ?? 0) === 4 ? (
              <BigButton
                label="Cover Pipes & Slab with Cement"
                icon="truck-delivery"
                onPress={() => handleHouseAction({ type: 'pour-concrete' })}
              />
            ) : (runtime.save.houseStage ?? 0) === 5 ? (
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                  {HOUSE_TILE_COLORS.map((tc) => (
                    <Pressable
                      key={tc.id}
                      onPress={() => setPickedTileColor(tc.hex)}
                      style={[
                        styles.utilPill,
                        {
                          backgroundColor: tc.hex,
                          borderWidth: pickedTileColor === tc.hex ? 3 : 1,
                          borderColor: '#0F172A',
                        },
                      ]}
                    >
                      <AppText size={12} bold color="#0F172A">
                        {tc.label}
                      </AppText>
                    </Pressable>
                  ))}
                </View>
                <BigButton
                  label={`Lay Floor & Pool Tile (${runtime.save.houseTilesLaid ?? 0}/6)`}
                  icon="grid"
                  onPress={() => handleHouseAction({ type: 'lay-tile', tileColor: pickedTileColor })}
                />
              </View>
            ) : (runtime.save.houseStage ?? 0) === 6 ? (
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                  {HOUSE_ROOF_COLORS.map((rc) => (
                    <Pressable
                      key={rc.id}
                      onPress={() => setPickedRoofColor(rc.hex)}
                      style={[
                        styles.utilPill,
                        {
                          backgroundColor: rc.hex,
                          borderWidth: pickedRoofColor === rc.hex ? 3 : 1,
                          borderColor: '#0F172A',
                        },
                      ]}
                    >
                      <AppText size={12} bold color="#FFFFFF">
                        {rc.label}
                      </AppText>
                    </Pressable>
                  ))}
                </View>
                <BigButton
                  label="Lift House Walls & Roof (Crane)"
                  icon="home-plus"
                  onPress={() => handleHouseAction({ type: 'build-house', roofColor: pickedRoofColor })}
                />
              </View>
            ) : (runtime.save.houseStage ?? 0) === 7 ? (
              <BigButton
                label="Fill Swimming Pool with Water!"
                icon="pool"
                onPress={() => handleHouseAction({ type: 'fill-pool' })}
              />
            ) : (
              <AppText size={16} bold color="#15803D">
                🏠🏊 Town, House & Swimming Pool Complete! Drive your XUV 700, Honda City, Innova, or JCB around town!
              </AppText>
            )}

            <BigButton label="Back to 3D Yard" variant="secondary" onPress={() => setHouseOpen(false)} />
          </View>
        </View>
      </Modal>

      {/* Guided Build a Playground Project Modal */}
      <Modal
        visible={playgroundOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPlaygroundOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <AppText size={20} bold color="#0F172A">
              Build a Playground (Stage {Math.min(6, runtime.save.playgroundStage + 1)}/6)
            </AppText>
            <AppText size={14} color="#334155">
              {playgroundMsg}
            </AppText>

            {runtime.save.playgroundStage === 0 ? (
              <BigButton
                label={`Move Rock (${runtime.save.playgroundRocksCleared}/5)`}
                icon="terrain"
                onPress={() => handlePlaygroundAction({ type: 'clear-rock' })}
              />
            ) : runtime.save.playgroundStage === 1 ? (
              <BigButton
                label="Dig Playground Pit"
                icon="shovel"
                onPress={() => handlePlaygroundAction({ type: 'dig-pit' })}
              />
            ) : runtime.save.playgroundStage === 2 ? (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <BigButton
                  label={`Truck 1 (${runtime.save.playgroundTruck1Scoops}/3)`}
                  onPress={() => handlePlaygroundAction({ type: 'load-truck', truck: 1 })}
                  style={{ flex: 1 }}
                />
                <BigButton
                  label={`Truck 2 (${runtime.save.playgroundTruck2Scoops}/3)`}
                  onPress={() => handlePlaygroundAction({ type: 'load-truck', truck: 2 })}
                  style={{ flex: 1 }}
                />
              </View>
            ) : runtime.save.playgroundStage === 3 ? (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {[5, 6, 7].map((val) => (
                  <BigButton
                    key={val}
                    label={`${val} scoops`}
                    onPress={() => handlePlaygroundAction({ type: 'answer-total', total: val })}
                    style={{ flex: 1 }}
                  />
                ))}
              </View>
            ) : runtime.save.playgroundStage === 4 ? (
              <BigButton
                label="Spread with Bulldozer & Roll Path"
                icon="road-variant"
                onPress={() => handlePlaygroundAction({ type: 'spread-and-roll' })}
              />
            ) : runtime.save.playgroundStage === 5 ? (
              <BigButton
                label="Install Swings & Slide with Crane"
                icon="crane"
                onPress={() => handlePlaygroundAction({ type: 'install-equipment' })}
              />
            ) : (
              <AppText size={16} bold color="#15803D">
                Playground Open! Trophy unlocked in your Dream House!
              </AppText>
            )}

            <BigButton
              label="Back to Digging"
              variant="secondary"
              onPress={() => setPlaygroundOpen(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#BAE6FD' },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'space-between', padding: spacing.sm },
  topRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.94)',
  },
  statusBanner: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  bottomDeck: {
    backgroundColor: 'rgba(255,255,255,0.93)',
    borderRadius: radius.xl,
    padding: spacing.sm,
    gap: 8,
  },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.md,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeBtnActive: { backgroundColor: '#0F766E' },
  controlRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  ctrlBtn: {
    minWidth: 88,
    minHeight: MIN_CHILD_TOUCH_TARGET - 4,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  utilPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: '#F1F5F9',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  modalCard: {
    width: '100%',
    maxWidth: 620,
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
  },
  fleetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fleetTile: {
    width: '48%',
    minHeight: 74,
    padding: 10,
    borderRadius: radius.lg,
    borderWidth: 2,
    gap: 4,
  },
});
