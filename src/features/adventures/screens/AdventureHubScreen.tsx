import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BigButton } from '@core/components/ui';
import { t } from '@core/i18n';
import { returnToHome } from '@core/navigation/navigationHelpers';
import {
  getUniqueCompletedMissionsCount,
  saveAdventureCheckpoint,
  saveDrawing,
  settleMissionCompletion,
} from '@core/profiles/profileSlice';
import { getCompanionStage } from '@core/rewards/catalogue';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing } from '@core/theme';
import { speakPrompt, stopSpeech } from '@features/mathIslands/audio/narration';
import { playSfx } from '@features/mathIslands/audio/sfx';
import ConstructionYardScreen from '@features/megaBuilders/screens/ConstructionYardScreen';

import { EXPANSION_MISSIONS } from '../content/expansionMissions';
import { NEW_ADVENTURE_BY_ROUTE } from '../content/newAdventuresCatalogue';
import {
  evaluateBlockSupport,
  evaluateClockTime,
  evaluateEqualFractions,
  evaluateFarmIrrigation,
  evaluateOrderedSequence,
  evaluateRupeeTokens,
  evaluateTileBuilder,
  simulateRobotProgram,
} from '../engine/evaluators';
import type { AdventureCatalogue, AdventureMissionDef } from '../types';
import { ThemedWorldCanvas } from '../world/ThemedWorldCanvas';

/**
 * Shared 3D interactive host for all 10 new standalone adventures.
 * - For `MegaBuilders`, launches directly into the 3D Construction Yard (free Backhoe!)
 *   with a 1-tap toggle to its 6 Building Missions.
 * - For the other 9 adventures, renders that adventure's distinct 3D world + companion
 *   and tailored interactive controls (tile builder, robot interpreter, rupee till,
 *   clock hands, fraction cutter, block support grid, farm irrigation, creative studio).
 */
export default function AdventureHubScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  const expansionParams =
    route.name === 'ExpansionMissions'
      ? (route.params as
          | { adventureId: 'math-islands' | 'Science' | 'SocialScience'; missionId?: string }
          | undefined)
      : undefined;

  const catalogue: AdventureCatalogue = useMemo(() => {
    if (expansionParams?.adventureId) {
      const advId = expansionParams.adventureId;
      const meta =
        advId === 'math-islands'
          ? {
              title: 'Island Builders · Bonus',
              tamilTitle: 'தீவு கட்டுமானம் · போனஸ்',
              tint: '#0EA5E9',
              worldTheme: {
                skyColor: '#7DD3FC',
                groundColor: '#86EFAC',
                accentColor: '#0EA5E9',
                landmarkKind: 'pirate-cove' as const,
              },
              icon: 'island' as const,
            }
          : advId === 'Science'
            ? {
                title: 'Wild Wonders · Bonus',
                tamilTitle: 'இயற்கை அதிசயங்கள் · போனஸ்',
                tint: '#16A34A',
                worldTheme: {
                  skyColor: '#BAE6FD',
                  groundColor: '#4ADE80',
                  accentColor: '#16A34A',
                  landmarkKind: 'farm-barn' as const,
                },
                icon: 'sprout' as const,
              }
            : {
                title: 'Town Trails · Bonus',
                tamilTitle: 'நகரப் பயணம் · போனஸ்',
                tint: '#EA580C',
                worldTheme: {
                  skyColor: '#FED7AA',
                  groundColor: '#FDE68A',
                  accentColor: '#EA580C',
                  landmarkKind: 'market-stall' as const,
                },
                icon: 'map-marker-path' as const,
              };
      return {
        id: advId,
        route: 'ExpansionMissions' as AdventureCatalogue['route'],
        slug: `${advId}-bonus`,
        titleKey: `adv.${advId}.bonus`,
        title: meta.title,
        tamilTitle: meta.tamilTitle,
        shortTitle: meta.title,
        description: 'Bonus chapter missions with new hands-on puzzles!',
        tint: meta.tint,
        tintBg: '#F0F9FF',
        darkTintBg: '#0C4A6E',
        trophyItemId: `trophy-${advId}-bonus`,
        trophyLabel: `${meta.title} Trophy`,
        worldTheme: meta.worldTheme,
        icon: meta.icon,
        missions: EXPANSION_MISSIONS.filter((m) => m.adventureId === advId),
      };
    }
    return NEW_ADVENTURE_BY_ROUTE[route.name] ?? Object.values(NEW_ADVENTURE_BY_ROUTE)[0];
  }, [expansionParams?.adventureId, route.name]);
  const settings = useAppSelector((s) => s.settings);
  const profileId = settings.activeProfileId ?? 'younger';
  const profile = useAppSelector((s) => s.profiles.profiles[profileId]);
  const graphicsPreset = useAppSelector((s) => s.mathIslands.graphicsPreset);
  const locale = profile.language;

  const advProgress = profile.adventures[catalogue.id];
  const completedIds = advProgress?.completedMissions ?? [];
  const uniqueCount = getUniqueCompletedMissionsCount(profile);
  const companionStage = getCompanionStage(uniqueCount);

  // Mega Builders opens directly in Construction Yard ("Dig & Drive") by default!
  const [inYard, setInYard] = useState(catalogue.id === 'mega-builders');
  const [activeMission, setActiveMission] = useState<AdventureMissionDef | null>(() => {
    if (expansionParams?.missionId) {
      return catalogue.missions.find((m) => m.missionId === expansionParams.missionId) ?? null;
    }
    return null;
  });
  const [variationIdx, setVariationIdx] = useState(0);
  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);
  const [selectedCoins, setSelectedCoins] = useState<number[]>([]);
  const [irrigationBeds, setIrrigationBeds] = useState<boolean[]>([false, false, false, false]);
  const [placedBlocks, setPlacedBlocks] = useState<{ col: number; row: number }[]>([]);
  const [clockHour, setClockHour] = useState(12);
  const [clockMinute, setClockMinute] = useState<0 | 30>(0);
  const [strokesCount, setStrokesCount] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);

  const variation = useMemo(
    () => (activeMission ? activeMission.variations[variationIdx % 3] : null),
    [activeMission, variationIdx],
  );

  useEffect(() => {
    if (variation && !inYard) {
      const prompt = locale === 'ta' ? variation.tamilPrompt : variation.prompt;
      speakPrompt(prompt, settings.soundEnabled);
    }
    return () => stopSpeech();
  }, [inYard, locale, settings.soundEnabled, variation]);

  if (inYard && catalogue.id === 'mega-builders') {
    return (
      <ConstructionYardScreen
        siteId="mega-builders"
        onOpenMissions={() => setInYard(false)}
      />
    );
  }

  const startMissionActivity = (mission: AdventureMissionDef) => {
    playSfx('tap', settings.soundEnabled);
    setActiveMission(mission);
    setVariationIdx(0);
    setSelectedTokens([]);
    setSelectedCoins([]);
    setIrrigationBeds([false, false, false, false]);
    setPlacedBlocks([]);
    setClockHour(12);
    setClockMinute(0);
    setStrokesCount(0);
    setFeedback(null);
    setSolved(false);
    setUsedHint(false);
    dispatch(
      saveAdventureCheckpoint({
        profileId,
        adventureId: catalogue.id,
        missionId: mission.missionId,
        step: 0,
      }),
    );
  };

  const handleMarkSolved = (msg: string) => {
    if (!activeMission || !variation) return;
    playSfx('fanfare', settings.soundEnabled);
    setCelebrateKey((k) => k + 1);
    setFeedback(msg);
    setSolved(true);

    const chapterMissionIds = catalogue.missions
      .filter((m) => m.chapterId === activeMission.chapterId)
      .map((m) => m.missionId);
    const isFinale =
      activeMission.missionId === catalogue.missions[catalogue.missions.length - 1]?.missionId;

    dispatch(
      settleMissionCompletion({
        profileId,
        adventureId: catalogue.id,
        missionId: activeMission.missionId,
        isChallenge: activeMission.isChallenge,
        chapterId: activeMission.chapterId,
        chapterMissionIds,
        isFinale,
        trophyItemId: isFinale ? catalogue.trophyItemId : undefined,
        attempt: {
          attemptKey: `${profileId}/${activeMission.missionId}/${variation.id}`,
          adventureId: catalogue.id,
          missionId: activeMission.missionId,
          puzzleId: variation.id,
          skillId: activeMission.skillId,
          visitId: `v-${new Date().toISOString().slice(0, 10)}`,
          band: 1,
          independent: !usedHint,
          assistance: usedHint ? 'hint' : 'none',
          activeSeconds: 20,
          completedAt: new Date().toISOString(),
        },
      }),
    );
  };

  const handleCheckAnswer = () => {
    if (!activeMission || !variation) return;
    const kind = activeMission.interactionType;

    if (kind === 'tile-builder') {
      const res = evaluateTileBuilder(
        variation.target,
        selectedTokens,
        catalogue.id === 'chola-kingdom' ? 'ta' : 'en',
      );
      if (res.status === 'solved') handleMarkSolved(res.message);
      else {
        playSfx('boop', settings.soundEnabled);
        setFeedback(res.message);
      }
      return;
    }

    if (kind === 'robot-commands') {
      const parts = variation.target.split('|');
      const [gx, gy] = parts[0].split(',').map(Number);
      const parcelPart = parts.find((p) => p.startsWith('parcel:'));
      const obsPart = parts.find((p) => p.startsWith('obs:'));
      const parcel = parcelPart
        ? (parcelPart.replace('parcel:', '').split(',').map(Number) as [number, number])
        : undefined;
      const obstacles = obsPart
        ? [obsPart.replace('obs:', '').split(',').map(Number) as [number, number]]
        : undefined;
      const res = simulateRobotProgram(selectedTokens, {
        gridSize: 5,
        start: [0, 0],
        goal: [gx, gy],
        parcel,
        obstacles,
      });
      if (res.status === 'solved') handleMarkSolved(res.message);
      else {
        playSfx('boop', settings.soundEnabled);
        setFeedback(res.message);
      }
      return;
    }

    if (kind === 'rupee-till') {
      const res = evaluateRupeeTokens(Number(variation.target), selectedCoins);
      if (res.status === 'solved') handleMarkSolved(res.message);
      else {
        playSfx('boop', settings.soundEnabled);
        setFeedback(res.message);
      }
      return;
    }

    if (kind === 'farm-irrigation') {
      const targetBeds = Number(variation.target);
      const used = irrigationBeds.filter(Boolean).length;
      const res = evaluateFarmIrrigation(irrigationBeds, targetBeds, used, 4);
      if (res.status === 'solved') handleMarkSolved(res.message);
      else {
        playSfx('boop', settings.soundEnabled);
        setFeedback(res.message);
      }
      return;
    }

    if (kind === 'block-support') {
      const res = evaluateBlockSupport(placedBlocks, Number(variation.target));
      if (res.status === 'solved') handleMarkSolved(res.message);
      else {
        playSfx('boop', settings.soundEnabled);
        setFeedback(res.message);
      }
      return;
    }

    if (kind === 'clock-hands') {
      const [h, m] = variation.target.split(':').map(Number);
      const res = evaluateClockTime(h, (m === 30 ? 30 : 0), clockHour, clockMinute);
      if (res.status === 'solved') handleMarkSolved(res.message);
      else {
        playSfx('boop', settings.soundEnabled);
        setFeedback(res.message);
      }
      return;
    }

    if (kind === 'fraction-cut') {
      const slices = (selectedTokens[0] ?? '').split(',').map(Number).filter((n) => !Number.isNaN(n));
      const res = evaluateEqualFractions(Number(variation.target) === 4 ? 4 : 2, slices);
      if (res.status === 'solved') handleMarkSolved(res.message);
      else {
        playSfx('boop', settings.soundEnabled);
        setFeedback(res.message);
      }
      return;
    }

    if (kind === 'unit-measure') {
      const needed = Number(variation.target);
      if (selectedTokens.length === needed) {
        handleMarkSolved(`Measured ${needed} equal units!`);
      } else {
        playSfx('boop', settings.soundEnabled);
        setFeedback(`Lay ${needed} units end-to-end (currently ${selectedTokens.length}).`);
      }
      return;
    }

    if (kind === 'creative-studio') {
      // Creative play NEVER shows a wrong-answer message!
      dispatch(
        saveDrawing({
          profileId,
          drawing: {
            id: `art-${profileId}-${activeMission.missionId}-${variationIdx}-${strokesCount}`,
            icon: 'palette',
            strokes: Array.from({ length: Math.max(1, strokesCount) }).map((_, i) => ({
              color: variation.tokens[i % variation.tokens.length] ?? '#EC4899',
              size: 8,
              shape: 'star',
              points: [[i * 20, i * 15]],
            })),
            framedInHouse: true,
            updatedAt: new Date().toISOString(),
          },
        }),
      );
      handleMarkSolved('Saved to your Gallery & framed in your Dream House!');
      return;
    }

    // order-sequence / clue-board / interactive-sort
    const expected = variation.target.split('|');
    const res = evaluateOrderedSequence(expected, selectedTokens);
    if (res.status === 'solved') handleMarkSolved(res.message);
    else {
      playSfx('boop', settings.soundEnabled);
      setFeedback(res.message);
    }
  };

  return (
    <View style={styles.root}>
      <ThemedWorldCanvas
        theme={catalogue.worldTheme}
        companionId={profile.activeCompanionId}
        companionStage={companionStage}
        reducedMotion={settings.reducedMotion}
        graphicsPreset={graphicsPreset}
        celebrateKey={celebrateKey}
        onExitHome={() => returnToHome(navigation)}
      />

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        {/* Top Bar */}
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            testID="mi-home-button"
            onPress={() => returnToHome(navigation)}
            style={styles.pill}
          >
            <MaterialCommunityIcons name="home-outline" size={22} color="#0F172A" />
            <AppText size={14} bold color="#0F172A">
              {t('common.home', locale)}
            </AppText>
          </Pressable>

          <View style={styles.pill}>
            <AppText size={14} bold color={catalogue.tint}>
              {locale === 'ta' ? catalogue.tamilTitle : catalogue.title} · {completedIds.length}/
              {catalogue.missions.length}
            </AppText>
          </View>

          {catalogue.id === 'mega-builders' ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setInYard(true)}
              style={[styles.pill, { backgroundColor: '#FDE047' }]}
            >
              <AppText size={13} bold color="#78350F">
                🚜 {t('home.digAndDrive', locale)}
              </AppText>
            </Pressable>
          ) : null}
        </View>

        {/* Bottom Panel: Mission Picker OR Active Interactive Mission */}
        <View style={styles.sheetWrap}>
          <ScrollView contentContainerStyle={styles.sheet}>
            {!activeMission || !variation ? (
              <>
                <AppText size={18} bold color="#0F172A">
                  Choose a Mission
                </AppText>
                <View style={styles.missionGrid}>
                  {catalogue.missions.map((m) => {
                    const done = completedIds.includes(m.missionId);
                    return (
                      <Pressable
                        key={m.missionId}
                        accessibilityRole="button"
                        testID={`adv-mission-${m.missionId}`}
                        onPress={() => startMissionActivity(m)}
                        style={[
                          styles.missionCard,
                          {
                            borderColor: done ? '#16A34A' : catalogue.tint,
                            backgroundColor: done ? '#DCFCE7' : '#F8FAFC',
                          },
                        ]}
                      >
                        <AppText size={14} bold color="#0F172A">
                          {done ? '★ ' : ''}
                          {locale === 'ta' ? m.tamilTitle : m.title}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : (
              <>
                <View style={styles.missionHeader}>
                  <AppText size={16} bold color={catalogue.tint}>
                    {locale === 'ta' ? activeMission.tamilTitle : activeMission.title}
                  </AppText>
                  <Pressable onPress={() => setActiveMission(null)} hitSlop={8}>
                    <AppText size={13} bold color="#64748B">
                      All Missions
                    </AppText>
                  </Pressable>
                </View>

                <AppText size={16} bold color="#0F172A" style={{ textAlign: 'center' }}>
                  {locale === 'ta' ? variation.tamilPrompt : variation.prompt}
                </AppText>

                {/* Tailored Interactive Controls */}
                {activeMission.interactionType === 'rupee-till' ? (
                  <>
                    <AppText size={15} bold color="#0F766E">
                      Tray Total: ₹{selectedCoins.reduce((a, b) => a + b, 0)}
                    </AppText>
                    <View style={styles.tokenRow}>
                      {variation.tokens.map((tok) => (
                        <Pressable
                          key={tok}
                          style={styles.tokenBtn}
                          onPress={() => {
                            playSfx('snap', settings.soundEnabled);
                            setSelectedCoins((c) => [...c, Number(tok)]);
                          }}
                        >
                          <AppText size={16} bold color="#0F172A">+₹{tok}</AppText>
                        </Pressable>
                      ))}
                      <Pressable
                        style={[styles.tokenBtn, { backgroundColor: '#FEE2E2' }]}
                        onPress={() => setSelectedCoins((c) => c.slice(0, -1))}
                      >
                        <AppText size={14} bold color="#DC2626">Undo</AppText>
                      </Pressable>
                    </View>
                  </>
                ) : activeMission.interactionType === 'farm-irrigation' ? (
                  <View style={styles.tokenRow}>
                    {irrigationBeds.map((on, idx) => (
                      <Pressable
                        key={idx}
                        style={[
                          styles.tokenBtn,
                          { backgroundColor: on ? '#38BDF8' : '#E2E8F0' },
                        ]}
                        onPress={() => {
                          playSfx('snap', settings.soundEnabled);
                          setIrrigationBeds((prev) => prev.map((v, i) => (i === idx ? !v : v)));
                        }}
                      >
                        <AppText size={14} bold color={on ? '#FFFFFF' : '#0F172A'}>
                          Bed {idx + 1} {on ? '💧' : ''}
                        </AppText>
                      </Pressable>
                    ))}
                  </View>
                ) : activeMission.interactionType === 'block-support' ? (
                  <View style={styles.tokenRow}>
                    {[
                      { label: 'Base L', col: 0, row: 0 },
                      { label: 'Base M', col: 1, row: 0 },
                      { label: 'Base R', col: 2, row: 0 },
                      { label: 'Top L', col: 0, row: 1 },
                      { label: 'Top M', col: 1, row: 1 },
                      { label: 'Top R', col: 2, row: 1 },
                    ].map((cell) => {
                      const active = placedBlocks.some(
                        (b) => b.col === cell.col && b.row === cell.row,
                      );
                      return (
                        <Pressable
                          key={cell.label}
                          style={[
                            styles.tokenBtn,
                            { backgroundColor: active ? '#F59E0B' : '#E2E8F0' },
                          ]}
                          onPress={() => {
                            playSfx('snap', settings.soundEnabled);
                            setPlacedBlocks((prev) =>
                              active
                                ? prev.filter((b) => !(b.col === cell.col && b.row === cell.row))
                                : [...prev, { col: cell.col, row: cell.row }],
                            );
                          }}
                        >
                          <AppText size={13} bold color={active ? '#FFFFFF' : '#0F172A'}>
                            {cell.label}
                          </AppText>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : activeMission.interactionType === 'clock-hands' ? (
                  <View style={styles.tokenRow}>
                    <AppText size={20} bold color="#0F172A">
                      🕒 {clockHour}:{clockMinute === 0 ? '00' : '30'}
                    </AppText>
                    <Pressable
                      style={styles.tokenBtn}
                      onPress={() => setClockHour((h) => (h % 12) + 1)}
                    >
                      <AppText size={14} bold color="#0F172A">+1 Hour</AppText>
                    </Pressable>
                    <Pressable
                      style={styles.tokenBtn}
                      onPress={() => setClockMinute((m) => (m === 0 ? 30 : 0))}
                    >
                      <AppText size={14} bold color="#0F172A">
                        {clockMinute === 0 ? ':30 Half' : ':00 O’Clock'}
                      </AppText>
                    </Pressable>
                  </View>
                ) : activeMission.interactionType === 'creative-studio' ? (
                  <View style={styles.tokenRow}>
                    {variation.tokens.map((tok, i) => (
                      <Pressable
                        key={`${tok}-${i}`}
                        style={[
                          styles.tokenBtn,
                          { backgroundColor: tok.startsWith('#') ? tok : '#FCE7F3' },
                        ]}
                        onPress={() => {
                          playSfx('snap', settings.soundEnabled);
                          setStrokesCount((c) => c + 1);
                        }}
                      >
                        <AppText size={14} bold color="#0F172A">
                          ✨ {tok.startsWith('#') ? 'Paint' : tok}
                        </AppText>
                      </Pressable>
                    ))}
                    <AppText size={14} bold color="#EC4899">
                      Marks: {strokesCount}
                    </AppText>
                  </View>
                ) : (
                  <>
                    <AppText size={14} semibold color="#0F766E">
                      Placed: {selectedTokens.join(' → ') || '—'}
                    </AppText>
                    <View style={styles.tokenRow}>
                      {variation.tokens.map((tok, idx) => (
                        <Pressable
                          key={`${tok}-${idx}`}
                          style={styles.tokenBtn}
                          onPress={() => {
                            playSfx('snap', settings.soundEnabled);
                            setSelectedTokens((prev) => [...prev, tok]);
                          }}
                        >
                          <AppText size={15} bold color="#0F172A">{tok}</AppText>
                        </Pressable>
                      ))}
                      <Pressable
                        style={[styles.tokenBtn, { backgroundColor: '#FEE2E2' }]}
                        onPress={() => setSelectedTokens((prev) => prev.slice(0, -1))}
                      >
                        <AppText size={14} bold color="#DC2626">Undo</AppText>
                      </Pressable>
                    </View>
                  </>
                )}

                {feedback ? (
                  <View
                    style={[
                      styles.feedbackBox,
                      { backgroundColor: solved ? '#DCFCE7' : '#FEF3C7' },
                    ]}
                  >
                    <AppText size={14} bold color={solved ? '#15803D' : '#92400E'}>
                      {feedback}
                    </AppText>
                  </View>
                ) : null}

                <View style={styles.actionRow}>
                  {!solved ? (
                    <>
                      <BigButton
                        label={t('common.hint', locale)}
                        variant="secondary"
                        onPress={() => {
                          setUsedHint(true);
                          setFeedback(variation.hint);
                          speakPrompt(variation.hint, settings.soundEnabled);
                        }}
                      />
                      <BigButton
                        label={
                          activeMission.interactionType === 'creative-studio'
                            ? 'Save & Frame'
                            : 'Check!'
                        }
                        icon="check-bold"
                        testID="adv-check-btn"
                        onPress={handleCheckAnswer}
                        style={{ flex: 1 }}
                      />
                    </>
                  ) : (
                    <>
                      <BigButton
                        label="Another Variation"
                        variant="secondary"
                        onPress={() => {
                          setVariationIdx((v) => (v + 1) % 3);
                          setSelectedTokens([]);
                          setSelectedCoins([]);
                          setPlacedBlocks([]);
                          setFeedback(null);
                          setSolved(false);
                        }}
                      />
                      <BigButton
                        label="Next Mission"
                        icon="arrow-right"
                        onPress={() => setActiveMission(null)}
                        style={{ flex: 1 }}
                      />
                    </>
                  )}
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'space-between', padding: spacing.sm },
  topRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.94)',
  },
  sheetWrap: { maxHeight: '56%' },
  sheet: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: 'center',
  },
  missionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, width: '100%' },
  missionCard: {
    width: '48%',
    minHeight: MIN_CHILD_TOUCH_TARGET,
    padding: 10,
    borderRadius: radius.lg,
    borderWidth: 2,
    justifyContent: 'center',
  },
  missionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  tokenRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tokenBtn: {
    minWidth: MIN_CHILD_TOUCH_TARGET,
    minHeight: MIN_CHILD_TOUCH_TARGET - 4,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    backgroundColor: '#E0F2FE',
    borderWidth: 2,
    borderColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackBox: {
    width: '100%',
    padding: 10,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  actionRow: { flexDirection: 'row', gap: 8, width: '100%' },
});
