import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  returnToHome,
  returnToVillage,
  validateMissionId,
} from '@core/navigation/navigationHelpers';
import { settleMissionCompletion } from '@core/profiles/profileSlice';
import { AppText, BigButton } from '@core/components/ui';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing } from '@core/theme';

import { speakPrompt, stopSpeech } from '../audio/narration';
import { playSfx } from '../audio/sfx';
import { DotPattern } from '../components/DotPattern';
import { HintButton } from '../components/HintButton';
import { ObjectTray } from '../components/ObjectTray';
import { TenFrame } from '../components/TenFrame';
import { MISSION_BY_ID, ROOF_COLOR_HEX } from '../content/missions';
import { formatPrompt } from '../content/prompts';
import { mathIslandsRepository } from '../data/repository';
import {
  escalateAssistance,
  evaluateArrangement,
  evaluateLayoutChoice,
  evaluateNumericAnswer,
} from '../engine/evaluator';
import { generatePuzzle } from '../engine/generator';
import { SCHEMA_VERSION } from '../engine/progression';
import type { MathIslandsStackParamList } from '../navigation/types';
import {
  completeMission,
  recordPuzzleResult,
  selectSnapshotFromState,
  setCheckpoint,
  setChosenRoofColor,
} from '../store/mathIslandsSlice';
import type {
  ActiveCheckpoint,
  AssistanceLevel,
  BridgeGapVisualState,
  HelpState,
  PuzzlePhase,
  PuzzleResultRecord,
  PuzzleSpec,
  RewardUnlock,
  RoofColor,
} from '../types';
import { createWorldInputState } from '../world/inputState';
import { MathIslandsCanvas } from '../world/MathIslandsCanvas';

const ROOF_OPTIONS = Object.keys(ROOF_COLOR_HEX) as RoofColor[];

function initBinsForPuzzle(puzzle: PuzzleSpec): { bins: number[]; trayRemaining: number } {
  const arr = puzzle.arrangement;
  if (!arr || puzzle.scene === 'group-layouts') {
    return { bins: [], trayRemaining: 0 };
  }
  if (arr.kind === 'equal-groups') {
    return { bins: Array(arr.groups).fill(0), trayRemaining: arr.total };
  }
  if (arr.kind === 'equal-share') {
    return { bins: Array(arr.recipients).fill(0), trayRemaining: arr.total };
  }
  // pack-bags
  return { bins: Array(arr.bagCount).fill(0), trayRemaining: arr.total };
}

export default function MissionScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MathIslandsStackParamList>>();
  const route = useRoute<RouteProp<MathIslandsStackParamList, 'Mission'>>();
  const dispatch = useAppDispatch();

  const miState = useAppSelector((s) => s.mathIslands);
  const settings = useAppSelector((s) => s.settings);
  const inputRef = useRef(createWorldInputState());

  const missionId = validateMissionId(route.params?.missionId) ?? 'bb-1';
  const mode = route.params.mode ?? (missionId === 'festival' ? 'festival' : 'story');
  const mission = MISSION_BY_ID[missionId];
  const isFirstBridgeVisit =
    missionId === 'bb-1' && !miState.completedMissions.includes('bb-1') && mode === 'story';

  const existingCheckpoint =
    miState.checkpoint && miState.checkpoint.missionId === missionId ? miState.checkpoint : null;

  const [stageIndex, setStageIndex] = useState<number>(existingCheckpoint?.stageIndex ?? 0);
  const [seed] = useState<number>(() => existingCheckpoint?.puzzle.seed ?? Date.now() % 100000);
  const [puzzle, setPuzzle] = useState<PuzzleSpec>(() => {
    if (existingCheckpoint) return existingCheckpoint.puzzle;
    return generatePuzzle({
      missionId,
      stageIndex: 0,
      seed: Date.now() % 100000,
      isFirstVisit: isFirstBridgeVisit,
      practice: miState.skillPractice[mission.skill],
    });
  });

  const [placedCount, setPlacedCount] = useState<number>(existingCheckpoint?.placedCount ?? 0);
  const [bins, setBins] = useState<number[]>(
    () => existingCheckpoint?.bins ?? initBinsForPuzzle(puzzle).bins,
  );
  const [trayRemaining, setTrayRemaining] = useState<number>(
    () => existingCheckpoint?.trayRemaining ?? initBinsForPuzzle(puzzle).trayRemaining,
  );
  const [selectedLayoutId, setSelectedLayoutId] = useState<string | null>(
    existingCheckpoint?.selectedLayoutId ?? null,
  );
  const [attempts, setAttempts] = useState<number>(existingCheckpoint?.attempts ?? 0);
  const [wrongAttempts, setWrongAttempts] = useState<number>(existingCheckpoint?.wrongAttempts ?? 0);
  const [helpState, setHelpState] = useState<HelpState>(existingCheckpoint?.helpState ?? 'none');
  const [assistance, setAssistance] = useState<AssistanceLevel>(
    existingCheckpoint?.assistance ?? 'none',
  );
  const [phase, setPhase] = useState<PuzzlePhase>(() => {
    if (existingCheckpoint) return existingCheckpoint.phase;
    return puzzle.predictFirst ? 'predict' : puzzle.interactiveTargetCount > 0 ? 'interact' : 'answer';
  });
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [highlightIndex, setHighlightIndex] = useState<number | undefined>(undefined);
  const [chosenRoof, setChosenRoof] = useState<RoofColor>(
    existingCheckpoint?.chosenRoofColor ?? miState.chosenRoofColor,
  );
  const [celebrateKey, setCelebrateKey] = useState<number>(0);

  const promptEntry = useMemo(
    () => formatPrompt(puzzle.promptKey, puzzle.promptParams),
    [puzzle.promptKey, puzzle.promptParams],
  );

  const persistCheckpoint = useCallback(
    (overrides: Partial<ActiveCheckpoint> = {}) => {
      const now = new Date().toISOString();
      const next: ActiveCheckpoint = {
        schemaVersion: SCHEMA_VERSION,
        visitId: miState.activeVisitId,
        mode,
        missionId,
        stageIndex: overrides.stageIndex ?? stageIndex,
        puzzle: overrides.puzzle ?? puzzle,
        placedCount: overrides.placedCount ?? placedCount,
        bins: overrides.bins ?? bins,
        trayRemaining: overrides.trayRemaining ?? trayRemaining,
        selectedLayoutId:
          overrides.selectedLayoutId !== undefined ? overrides.selectedLayoutId : selectedLayoutId,
        attempts: overrides.attempts ?? attempts,
        wrongAttempts: overrides.wrongAttempts ?? wrongAttempts,
        helpState: overrides.helpState ?? helpState,
        assistance: overrides.assistance ?? assistance,
        phase: overrides.phase ?? phase,
        chosenRoofColor: overrides.chosenRoofColor ?? chosenRoof,
        safeSpawnId: 'bridge-start',
        cameraHeading: 0,
        updatedAt: now,
      };
      dispatch(setCheckpoint(next));
      const snap = { ...selectSnapshotFromState(miState), checkpoint: next };
      void mathIslandsRepository.saveSnapshot(snap);
      return next;
    },
    [
      assistance,
      attempts,
      bins,
      chosenRoof,
      dispatch,
      helpState,
      miState,
      missionId,
      mode,
      phase,
      placedCount,
      puzzle,
      selectedLayoutId,
      stageIndex,
      trayRemaining,
      wrongAttempts,
    ],
  );

  useEffect(() => {
    if (phase === 'answer' || phase === 'predict' || phase === 'interact') {
      speakPrompt(promptEntry.text, settings.soundEnabled);
    }
    return () => stopSpeech();
  }, [phase, promptEntry.text, settings.soundEnabled]);

  const bridgeGaps = useMemo<BridgeGapVisualState[]>(() => {
    return [0, 1, 2].map((gapIndex) => {
      if (missionId !== 'bb-1') {
        return {
          gapIndex,
          laidCount: 5,
          totalNeeded: 5,
          repaired: miState.completedMissions.includes('bb-1'),
        };
      }
      if (gapIndex < stageIndex) return { gapIndex, laidCount: 5, totalNeeded: 5, repaired: true };
      if (gapIndex === stageIndex) {
        const totalNeeded = puzzle.operands.a + puzzle.operands.b;
        return {
          gapIndex,
          laidCount: puzzle.operands.a + placedCount,
          totalNeeded,
          repaired: phase === 'crossing' || phase === 'roof-choice' || phase === 'complete',
        };
      }
      return { gapIndex, laidCount: 0, totalNeeded: 5, repaired: false };
    });
  }, [miState.completedMissions, missionId, phase, placedCount, puzzle.operands.a, puzzle.operands.b, stageIndex]);

  const isArrangementScene = Boolean(puzzle.arrangement && puzzle.scene !== 'group-layouts');
  const isLayoutScene = puzzle.scene === 'group-layouts';

  const handleTapObject = () => {
    playSfx('snap', settings.soundEnabled);
    const nextPlaced = Math.min(puzzle.interactiveTargetCount, placedCount + 1);
    setPlacedCount(nextPlaced);
    const readyToAnswer = nextPlaced >= puzzle.interactiveTargetCount;
    const nextPhase: PuzzlePhase = readyToAnswer ? 'answer' : 'interact';
    setPhase(nextPhase);
    setFeedbackText(null);
    persistCheckpoint({ placedCount: nextPlaced, phase: nextPhase });
  };

  const handleAddToBin = (binIndex: number) => {
    if (trayRemaining <= 0) return;
    playSfx('snap', settings.soundEnabled);
    const nextBins = bins.map((count, i) => (i === binIndex ? count + 1 : count));
    const nextTray = trayRemaining - 1;
    setBins(nextBins);
    setTrayRemaining(nextTray);
    setFeedbackText(null);
    persistCheckpoint({ bins: nextBins, trayRemaining: nextTray });

    if (nextTray === 0) {
      const evalRes = evaluateArrangement(puzzle, nextBins, nextTray);
      if (evalRes.ok) {
        setPhase('answer');
        setFeedbackText(evalRes.message);
        persistCheckpoint({ bins: nextBins, trayRemaining: nextTray, phase: 'answer' });
      } else {
        setFeedbackText(evalRes.message);
        setHighlightIndex(evalRes.moveFromIndex);
        speakPrompt(evalRes.message, settings.soundEnabled);
      }
    }
  };

  const handleMoveFromBin = (binIndex: number) => {
    if ((bins[binIndex] ?? 0) <= 0) return;
    const nextBins = bins.map((count, i) => (i === binIndex ? count - 1 : count));
    const nextTray = trayRemaining + 1;
    setBins(nextBins);
    setTrayRemaining(nextTray);
    setFeedbackText(null);
    setHighlightIndex(undefined);
    persistCheckpoint({ bins: nextBins, trayRemaining: nextTray });
  };

  const handleShowMe = () => {
    const nextAssist = escalateAssistance(assistance, 'demo');
    setAssistance(nextAssist);
    setHelpState('demo');
    setFeedbackText(`Look: ${puzzle.equationText}`);
    speakPrompt(`Watch this step. ${puzzle.equationText}`, settings.soundEnabled);
    if (puzzle.predictFirst && phase === 'predict') {
      setPhase('interact');
      persistCheckpoint({ assistance: nextAssist, helpState: 'demo', phase: 'interact' });
    } else {
      persistCheckpoint({ assistance: nextAssist, helpState: 'demo' });
    }
  };

  const handleSelectLayout = (layoutId: string) => {
    setSelectedLayoutId(layoutId);
    const evalRes = evaluateLayoutChoice(puzzle, layoutId);
    if (evalRes.ok) {
      setPhase('answer');
      setFeedbackText(evalRes.message);
      persistCheckpoint({ selectedLayoutId: layoutId, phase: 'answer' });
    } else {
      const nextWrong = wrongAttempts + 1;
      const nextAssist = escalateAssistance(assistance, 'hint');
      setWrongAttempts(nextWrong);
      setAssistance(nextAssist);
      setFeedbackText(evalRes.message);
      speakPrompt(evalRes.message, settings.soundEnabled);
      persistCheckpoint({
        selectedLayoutId: layoutId,
        wrongAttempts: nextWrong,
        assistance: nextAssist,
      });
    }
  };

  const advanceAfterCorrect = () => {
    const now = new Date().toISOString();
    const result: PuzzleResultRecord = {
      puzzleId: puzzle.id,
      missionId,
      skill: puzzle.skill,
      maxRange: puzzle.maxRange,
      visitId: miState.activeVisitId,
      firstTryCorrect: wrongAttempts === 0,
      assistance,
      completedAt: now,
    };
    dispatch(recordPuzzleResult(result));

    const nextStage = stageIndex + 1;
    if (nextStage < mission.puzzleCount) {
      const nextPuzzle = generatePuzzle({
        missionId,
        stageIndex: nextStage,
        seed,
        isFirstVisit: isFirstBridgeVisit,
        practice: miState.skillPractice[mission.skill],
      });
      const initArr = initBinsForPuzzle(nextPuzzle);
      const nextPhase: PuzzlePhase = nextPuzzle.predictFirst
        ? 'predict'
        : nextPuzzle.interactiveTargetCount > 0
          ? 'interact'
          : 'answer';

      setStageIndex(nextStage);
      setPuzzle(nextPuzzle);
      setPlacedCount(0);
      setBins(initArr.bins);
      setTrayRemaining(initArr.trayRemaining);
      setSelectedLayoutId(null);
      setAttempts(0);
      setWrongAttempts(0);
      setHelpState('none');
      setAssistance('none');
      setFeedbackText(null);
      setHighlightIndex(undefined);
      setPhase(nextPhase);

      const cp = persistCheckpoint({
        stageIndex: nextStage,
        puzzle: nextPuzzle,
        placedCount: 0,
        bins: initArr.bins,
        trayRemaining: initArr.trayRemaining,
        selectedLayoutId: null,
        attempts: 0,
        wrongAttempts: 0,
        helpState: 'none',
        assistance: 'none',
        phase: nextPhase,
      });
      void mathIslandsRepository.commitCompletion({
        snapshot: selectSnapshotFromState(miState),
        result,
        nextCheckpoint: cp,
      });
      return;
    }

    // All stages done!
    const reward: RewardUnlock = {
      rewardId: mission.rewardId,
      kind: mission.rewardKind,
      color: chosenRoof,
      unlockedAt: now,
    };

    if (missionId === 'bb-1' && mode === 'story') {
      playSfx('fanfare', settings.soundEnabled);
      setCelebrateKey((k) => k + 1);
      setPhase('roof-choice');
      const cp = persistCheckpoint({ phase: 'roof-choice' });
      void mathIslandsRepository.commitCompletion({
        snapshot: selectSnapshotFromState(miState),
        result,
        reward,
        nextCheckpoint: cp,
      });
      return;
    }

    dispatch(completeMission({ missionId, reward, mode }));
    dispatch(
      settleMissionCompletion({
        profileId: settings.activeProfileId ?? 'younger',
        adventureId: 'math-islands',
        missionId,
        attempt: {
          attemptKey: `${settings.activeProfileId ?? 'younger'}/math-islands/${missionId}/${now}`,
          adventureId: 'math-islands',
          missionId,
          puzzleId: puzzle.id,
          skillId: mission.skill,
          visitId: miState.activeVisitId,
          band: 2,
          independent: wrongAttempts === 0 && assistance === 'none',
          assistance,
          activeSeconds: 45,
          completedAt: now,
        },
        timestamp: now,
      }),
    );
    dispatch(setCheckpoint(null));
    void mathIslandsRepository.commitCompletion({
      snapshot: selectSnapshotFromState(miState),
      result,
      reward,
      nextCheckpoint: null,
    });
    playSfx('fanfare', settings.soundEnabled);
    setCelebrateKey((k) => k + 1);
    setPhase('complete');
  };

  const handleSelectNumber = (choice: number) => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const evalRes = evaluateNumericAnswer({
      puzzle,
      selectedAnswer: choice,
      validity: 'valid',
      wrongAttempts,
      helpState,
      assistance,
    });

    if (evalRes.correct) {
      playSfx('chime', settings.soundEnabled);
      setCelebrateKey((k) => k + 1);
      setFeedbackText(`${puzzle.equationText} · ${evalRes.feedbackText}`);
      setHighlightIndex(undefined);
      speakPrompt(`${puzzle.equationText}. Great job!`, settings.soundEnabled);
      if (puzzle.predictFirst && placedCount < puzzle.interactiveTargetCount) {
        setPlacedCount(puzzle.interactiveTargetCount);
      }
      setPhase('crossing');
      persistCheckpoint({ attempts: nextAttempts, phase: 'crossing' });
      return;
    }

    setWrongAttempts(evalRes.wrongAttempts);
    setHelpState(evalRes.helpState);
    setAssistance(evalRes.assistance);
    setHighlightIndex(evalRes.highlightIndex);
    setFeedbackText(evalRes.feedbackText);
    playSfx('boop', settings.soundEnabled);
    speakPrompt(evalRes.feedbackText, settings.soundEnabled);
    persistCheckpoint({
      attempts: nextAttempts,
      wrongAttempts: evalRes.wrongAttempts,
      helpState: evalRes.helpState,
      assistance: evalRes.assistance,
    });
  };

  const handleRoofSelect = (color: RoofColor) => {
    setChosenRoof(color);
    dispatch(setChosenRoofColor(color));
    persistCheckpoint({ chosenRoofColor: color, phase: 'roof-choice' });
  };

  const handleFinishRoof = (destination: 'explore' | 'home') => {
    const reward: RewardUnlock = {
      rewardId: mission.rewardId,
      kind: mission.rewardKind,
      color: chosenRoof,
      unlockedAt: new Date().toISOString(),
    };
    const completedAt = new Date().toISOString();
    dispatch(completeMission({ missionId, reward, roofColor: chosenRoof, mode }));
    dispatch(
      settleMissionCompletion({
        profileId: settings.activeProfileId ?? 'younger',
        adventureId: 'math-islands',
        missionId,
        attempt: {
          attemptKey: `${settings.activeProfileId ?? 'younger'}/math-islands/${missionId}/${completedAt}`,
          adventureId: 'math-islands',
          missionId,
          puzzleId: puzzle.id,
          skillId: mission.skill,
          visitId: miState.activeVisitId,
          band: 2,
          independent: wrongAttempts === 0 && assistance === 'none',
          assistance,
          activeSeconds: 45,
          completedAt,
        },
        timestamp: completedAt,
      }),
    );
    dispatch(setCheckpoint(null));
    void mathIslandsRepository.saveSnapshot({
      ...selectSnapshotFromState(miState),
      chosenRoofColor: chosenRoof,
      checkpoint: null,
      completedMissions: miState.completedMissions.includes(missionId)
        ? miState.completedMissions
        : [...miState.completedMissions, missionId],
      rewards: miState.rewards.some((r) => r.rewardId === reward.rewardId)
        ? miState.rewards
        : [...miState.rewards, reward],
    });
    if (destination === 'home') {
      returnToHome(navigation);
    } else {
      returnToVillage(navigation);
    }
  };

  return (
    <View style={styles.root}>
      {/* Live 3D backdrop stays visible & animated during every puzzle */}
      <MathIslandsCanvas
        avatar={{
          ...miState.avatar,
          photoUri:
            settings.profilePhotoUris?.[settings.activeProfileId ?? 'younger'] ??
            miState.avatar.photoUri ??
            null,
        }}
        chosenRoofColor={chosenRoof}
        bridgeGaps={bridgeGaps}
        repairedLandmarks={miState.repairedLandmarks}
        festivalUnlocked={miState.repairedLandmarks.length >= 4}
        rewards={miState.rewards}
        plotPlacements={miState.plotPlacements}
        inputRef={inputRef}
        reducedMotion={settings.reducedMotion}
        graphicsPreset={miState.graphicsPreset}
        celebrateKey={celebrateKey}
        onExitHome={() => returnToHome(navigation)}
        puzzleFocus={{
          position: [0, 4.4, -0.5],
          lookAt: [0, 0.4, -6.5],
        }}
      />

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        {/* Top bar */}
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Village"
            onPress={() => {
              persistCheckpoint();
              navigation.goBack();
            }}
            style={styles.pillBtn}
          >
            <MaterialCommunityIcons name="arrow-left" size={22} color="#0F172A" />
            <AppText size={14} bold color="#0F172A">
              Village
            </AppText>
          </Pressable>

          <View style={styles.stagePill}>
            <AppText size={13} bold color="#0F766E">
              {mission.title} · {stageIndex + 1}/{mission.puzzleCount}
            </AppText>
            {mode === 'guided-preview' ? (
              <AppText size={11} bold color="#EA580C">
                Guided Preview
              </AppText>
            ) : null}
          </View>

          <HintButton
            variant="speak"
            label="Hear"
            onPress={() => speakPrompt(promptEntry.text, true)}
          />
        </View>

        {/* Bottom interactive puzzle card */}
        <View style={styles.cardWrap}>
          <ScrollView contentContainerStyle={styles.card}>
            {phase === 'roof-choice' ? (
              <>
                <AppText size={22} bold color="#0F172A" style={styles.center}>
                  Pick a Roof Colour for the Station!
                </AppText>
                <View style={styles.choiceRow}>
                  {ROOF_OPTIONS.map((colorKey) => {
                    const meta = ROOF_COLOR_HEX[colorKey];
                    const selected = chosenRoof === colorKey;
                    return (
                      <Pressable
                        key={colorKey}
                        accessibilityRole="button"
                        accessibilityLabel={`${meta.label} roof`}
                        testID={`mi-roof-${colorKey}`}
                        onPress={() => handleRoofSelect(colorKey)}
                        style={[
                          styles.roofBtn,
                          {
                            backgroundColor: meta.hex,
                            borderColor: selected ? '#0F172A' : '#FFFFFF',
                          },
                        ]}
                      >
                        <AppText size={14} bold color="#FFFFFF">
                          {meta.label}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.actionRow}>
                  <BigButton
                    label="Finish"
                    variant="secondary"
                    onPress={() => handleFinishRoof('home')}
                    style={{ flex: 1 }}
                  />
                  <BigButton
                    label="Explore"
                    icon="compass-outline"
                    testID="mi-roof-explore"
                    onPress={() => handleFinishRoof('explore')}
                    style={{ flex: 1 }}
                  />
                </View>
              </>
            ) : phase === 'complete' ? (
              <>
                <AppText size={24} bold color="#15803D" style={styles.center}>
                  Mission Complete!
                </AppText>
                <AppText size={16} semibold color="#0F172A" style={styles.center}>
                  You unlocked: {mission.rewardLabel}
                </AppText>
                <BigButton
                  label="Back to Village"
                  icon="island"
                  onPress={() => navigation.goBack()}
                />
              </>
            ) : (
              <>
                <AppText size={20} bold color="#0F172A" style={styles.center}>
                  {promptEntry.text}
                </AppText>

                {/* Visual quantity aid: TenFrame for track / larger sums */}
                {(puzzle.scene === 'ten-slot-track' || puzzle.skill === 'addition') &&
                puzzle.maxRange <= 20 &&
                !isArrangementScene &&
                !isLayoutScene ? (
                  <TenFrame
                    filled={puzzle.operands.a}
                    added={puzzle.scene === 'ten-slot-track' ? placedCount : placedCount}
                    totalSlots={puzzle.maxRange > 10 ? 20 : 10}
                    highlightIndex={highlightIndex}
                  />
                ) : null}

                {/* Interactive tray for planks/apples/crates/tracks */}
                {phase === 'interact' && !isArrangementScene && !isLayoutScene ? (
                  <ObjectTray
                    count={puzzle.interactiveTargetCount}
                    placed={placedCount}
                    unitSingular={puzzle.unitSingular}
                    showHandHint={isFirstBridgeVisit && stageIndex === 0 && placedCount === 0}
                    onTapItem={handleTapObject}
                  />
                ) : null}

                {/* Interactive arrangement bins (equal groups / equal sharing / bags) */}
                {isArrangementScene && phase !== 'crossing' ? (
                  <View style={styles.binsWrap}>
                    <AppText size={14} semibold color="#475569">
                      Left in tray: {trayRemaining} {puzzle.unitLabel}
                    </AppText>
                    <View style={styles.choiceRow}>
                      {bins.map((count, idx) => (
                        <Pressable
                          key={idx}
                          accessibilityRole="button"
                          accessibilityLabel={`Group ${idx + 1} has ${count}. Tap to add one.`}
                          onPress={() => handleAddToBin(idx)}
                          onLongPress={() => handleMoveFromBin(idx)}
                          style={[
                            styles.binCard,
                            highlightIndex === idx && { borderColor: '#EA580C', borderWidth: 3 },
                          ]}
                        >
                          <AppText size={12} bold color="#0F766E">
                            {puzzle.arrangement?.kind === 'pack-bags'
                              ? `Bag ${idx + 1}`
                              : `Group ${idx + 1}`}
                          </AppText>
                          <DotPattern count={count} color="#0F766E" size={9} />
                          <AppText size={18} bold color="#0F172A">
                            {count}
                          </AppText>
                        </Pressable>
                      ))}
                    </View>
                    <AppText size={12} color="#64748B">
                      Tap a group to place 1 item. Long-press to take 1 back.
                    </AppText>
                  </View>
                ) : null}

                {/* Layout choice cards for gg-3 */}
                {isLayoutScene && phase !== 'answer' && phase !== 'crossing' ? (
                  <View style={styles.choiceRow}>
                    {puzzle.layoutOptions?.map((opt) => (
                      <Pressable
                        key={opt.id}
                        accessibilityRole="button"
                        onPress={() => handleSelectLayout(opt.id)}
                        style={[
                          styles.layoutBtn,
                          selectedLayoutId === opt.id && { borderColor: '#0F766E', borderWidth: 3 },
                        ]}
                      >
                        <AppText size={14} bold color="#0F172A">
                          {opt.label}
                        </AppText>
                      </Pressable>
                    ))}
                  </View>
                ) : null}

                {/* Feedback banner */}
                {feedbackText ? (
                  <View
                    style={[
                      styles.feedbackBanner,
                      { backgroundColor: phase === 'crossing' ? '#DCFCE7' : '#FEF3C7' },
                    ]}
                  >
                    <AppText
                      size={15}
                      bold
                      color={phase === 'crossing' ? '#15803D' : '#92400E'}
                    >
                      {feedbackText}
                    </AppText>
                  </View>
                ) : null}

                {/* Numeric answer choices with dot patterns */}
                {(phase === 'answer' || phase === 'predict') ? (
                  <View style={styles.choiceRow}>
                    {puzzle.choices.map((val) => {
                      const isGuidedHighlight =
                        helpState === 'guided' && val === puzzle.correctAnswer;
                      return (
                        <Pressable
                          key={val}
                          accessibilityRole="button"
                          accessibilityLabel={`Answer ${val}`}
                          testID={`mi-answer-${val}`}
                          onPress={() => handleSelectNumber(val)}
                          style={({ pressed }) => [
                            styles.answerBtn,
                            isGuidedHighlight && styles.guidedAnswer,
                            pressed && styles.pressed,
                          ]}
                        >
                          <AppText size={28} bold color="#0F172A">
                            {val}
                          </AppText>
                          <DotPattern
                            count={val}
                            color={isGuidedHighlight ? '#15803D' : '#0F766E'}
                          />
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}

                {/* Action row */}
                <View style={styles.actionRow}>
                  {phase === 'crossing' ? (
                    <BigButton
                      label={
                        stageIndex + 1 < mission.puzzleCount
                          ? 'Walk Across!'
                          : 'Claim Reward!'
                      }
                      icon="walk"
                      testID="mi-next-stage"
                      onPress={advanceAfterCorrect}
                      style={{ flex: 1 }}
                    />
                  ) : (
                    <HintButton label="Show me" onPress={handleShowMe} />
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
  root: { flex: 1, backgroundColor: '#7DD3FC' },
  overlay: { flex: 1, justifyContent: 'space-between' },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    gap: spacing.sm,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: MIN_CHILD_TOUCH_TARGET - 6,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  stagePill: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  cardWrap: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    maxHeight: '58%',
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(15,118,110,0.2)',
  },
  center: { textAlign: 'center' },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  answerBtn: {
    minWidth: 96,
    minHeight: 82,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.lg,
    backgroundColor: '#F0FDFA',
    borderWidth: 3,
    borderColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  guidedAnswer: {
    backgroundColor: '#DCFCE7',
    borderColor: '#16A34A',
    borderWidth: 4,
  },
  roofBtn: {
    minWidth: 92,
    minHeight: MIN_CHILD_TOUCH_TARGET + 8,
    borderRadius: radius.lg,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  binsWrap: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.xs,
  },
  binCard: {
    minWidth: 98,
    minHeight: 92,
    padding: 10,
    borderRadius: radius.lg,
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  layoutBtn: {
    minWidth: 140,
    minHeight: MIN_CHILD_TOUCH_TARGET,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    backgroundColor: '#F0FDFA',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackBanner: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.md,
    width: '100%',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
});
