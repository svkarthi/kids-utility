import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { ISLANDS, MISSION_BY_ID } from '@features/mathIslands/content/missions';
import { mathIslandsRepository } from '@features/mathIslands/data/repository';
import { resetMathIslands } from '@features/mathIslands/store/mathIslandsSlice';
import { selectParentSummary } from '@features/mathIslands/store/selectors';

import { AppText, BigButton, Card, Chip, useBottomInset } from '../components/ui';
import type { RootStackParamList } from '../navigation/types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setSoundEnabled } from '../store/settingsSlice';
import { radius, spacing, useTheme } from '../theme';

export default function ParentAreaScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const bottomInset = useBottomInset();

  const summary = useAppSelector(selectParentSummary);
  const soundEnabled = useAppSelector((s) => s.settings.soundEnabled);
  const storageEngine = useAppSelector((s) => s.mathIslands.storageEngine);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleConfirmReset = async () => {
    const fresh = await mathIslandsRepository.resetAll();
    dispatch(resetMathIslands(fresh));
    setConfirmResetOpen(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}
    >
      <Card style={styles.section}>
        <AppText size={20} bold>
          Island Builders Progress
        </AppText>
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.successBg }]}>
            <AppText size={24} bold color={colors.success}>
              {summary.independentCount}
            </AppText>
            <AppText size={12} semibold color={colors.success}>
              Independent solves
            </AppText>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.warningBg }]}>
            <AppText size={24} bold color={colors.warning}>
              {summary.supportedCount}
            </AppText>
            <AppText size={12} semibold color={colors.warning}>
              Supported solves
            </AppText>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surface }]}>
            <AppText size={24} bold color={colors.primary}>
              {summary.repairedLandmarksCount}/4
            </AppText>
            <AppText size={12} semibold color={colors.text}>
              Landmarks
            </AppText>
          </View>
        </View>
        <AppText size={13} color={colors.muted}>
          Local storage engine: {storageEngine ?? 'initializing'}. No child names, accounts, or
          audio recordings are stored.
        </AppText>
      </Card>

      <Card style={styles.section}>
        <AppText size={17} bold>
          Suggested Hands-On Activity
        </AppText>
        <AppText size={15} color={colors.text}>
          {summary.suggestedActivity}
        </AppText>
      </Card>

      <Card style={styles.section}>
        <AppText size={17} bold>
          Guided Island Preview
        </AppText>
        <AppText size={13} color={colors.muted}>
          Try any island without changing story progress or checkpoints.
        </AppText>
        <View style={styles.chips}>
          {ISLANDS.map((island) => (
            <Chip
              key={island.id}
              label={`${island.symbol} ${island.title}`}
              icon="play-outline"
              onPress={() =>
                navigation.navigate('MathIslands', {
                  screen: 'Mission',
                  params: {
                    missionId: island.missionIds[0],
                    mode: 'guided-preview',
                  },
                })
              }
            />
          ))}
        </View>
      </Card>

      <Card style={styles.section}>
        <AppText size={17} bold>
          Recent Puzzles
        </AppText>
        {summary.recentResults.length === 0 ? (
          <AppText size={14} color={colors.muted}>
            No completed puzzles yet.
          </AppText>
        ) : (
          summary.recentResults.map((res) => (
            <View key={res.puzzleId} style={[styles.resultRow, { borderColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <AppText size={14} bold>
                  {MISSION_BY_ID[res.missionId]?.title ?? res.missionId}
                </AppText>
                <AppText size={12} color={colors.muted}>
                  {res.skill} · range {res.maxRange}
                </AppText>
              </View>
              <AppText
                size={12}
                bold
                color={
                  res.firstTryCorrect && res.assistance === 'none'
                    ? colors.success
                    : colors.warning
                }
              >
                {res.firstTryCorrect && res.assistance === 'none'
                  ? 'Independent'
                  : `Supported (${res.assistance})`}
              </AppText>
            </View>
          ))
        )}
      </Card>

      <Card style={styles.section}>
        <View style={styles.switchRow}>
          <AppText size={15} semibold>
            Spoken Instructions (English)
          </AppText>
          <Switch
            value={soundEnabled}
            onValueChange={(v) => {
              dispatch(setSoundEnabled(v));
            }}
          />
        </View>
        <AppText size={12} color={colors.muted}>
          A language selector will appear once a complete Tamil translation ships.
        </AppText>
      </Card>

      <Card style={styles.section}>
        <AppText size={17} bold color={colors.danger}>
          Reset Island Builders Data
        </AppText>
        <AppText size={13} color={colors.muted}>
          Erases only Island Builders progress, checkpoints, rewards, and plot placements. App theme
          and sound settings stay intact.
        </AppText>
        <BigButton
          label="Reset Island Builders"
          variant="danger"
          icon="trash-can-outline"
          testID="mi-reset-open-btn"
          onPress={() => setConfirmResetOpen(true)}
        />
      </Card>

      <Modal
        visible={confirmResetOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmResetOpen(false)}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <View style={[styles.confirmSheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <AppText size={20} bold color={colors.danger}>
              Confirm Reset
            </AppText>
            <AppText size={14} color={colors.text} style={{ lineHeight: 20 }}>
              This will permanently erase:
              {'\n'}• Active Island Builders checkpoint
              {'\n'}• Completed missions and repaired landmarks
              {'\n'}• Unlocked decorations and free-build plot placements
              {'\n'}• Recent independent and supported puzzle history
            </AppText>
            <BigButton
              label="Yes, Erase Island Builders Data"
              variant="danger"
              testID="mi-reset-confirm-btn"
              onPress={() => void handleConfirmReset()}
            />
            <BigButton
              label="Cancel"
              variant="secondary"
              onPress={() => setConfirmResetOpen(false)}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    gap: spacing.md,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  section: {
    gap: spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statBox: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  confirmSheet: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
