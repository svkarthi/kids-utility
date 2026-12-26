import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BigButton, Card } from '@core/components/ui';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing, useTheme } from '@core/theme';

import { FREE_BUILD_SLOTS } from '../content/missions';
import { mathIslandsRepository } from '../data/repository';
import type { MathIslandsStackParamList } from '../navigation/types';
import {
  clearPlotSlot,
  selectSnapshotFromState,
  setPlotPlacement,
} from '../store/mathIslandsSlice';
import type { RewardUnlock } from '../types';

export default function BuildScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MathIslandsStackParamList>>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const state = useAppSelector((s) => s.mathIslands);
  const [selectedRewardId, setSelectedRewardId] = useState<string | null>(
    state.rewards[0]?.rewardId ?? null,
  );

  const handlePlace = (slotId: string) => {
    const now = new Date().toISOString();
    if (!selectedRewardId) {
      dispatch(clearPlotSlot({ slotId }));
      const nextPlacements = state.plotPlacements.filter((p) => p.slotId !== slotId);
      const snap = { ...selectSnapshotFromState(state), plotPlacements: nextPlacements };
      void mathIslandsRepository.savePlotPlacements(nextPlacements, snap);
      return;
    }

    dispatch(setPlotPlacement({ slotId, rewardId: selectedRewardId, updatedAt: now }));
    const nextPlacements = [
      ...state.plotPlacements.filter(
        (p) => p.slotId !== slotId && p.rewardId !== selectedRewardId,
      ),
      { slotId, rewardId: selectedRewardId, updatedAt: now },
    ];
    const snap = { ...selectSnapshotFromState(state), plotPlacements: nextPlacements };
    void mathIslandsRepository.savePlotPlacements(nextPlacements, snap);
  };

  const iconForReward = (kind: RewardUnlock['kind']) => {
    switch (kind) {
      case 'tree':
        return 'pine-tree';
      case 'lamp':
        return 'lamp';
      case 'bench':
        return 'seat-outline';
      case 'banner':
        return 'flag-variant-outline';
      case 'train-car':
        return 'train';
      default:
        return 'home-roof';
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Village"
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
          <AppText size={15} bold>
            Village
          </AppText>
        </Pressable>
        <AppText size={20} bold>
          Free-Build Plot
        </AppText>
        <View style={{ width: 92 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <AppText size={16} bold style={{ marginBottom: spacing.sm }}>
            Your Earned Pieces ({state.rewards.length})
          </AppText>
          {state.rewards.length === 0 ? (
            <AppText size={14} color={colors.muted}>
              Finish a mission to earn trees, lamps, benches, and roofs to arrange here!
            </AppText>
          ) : (
            <View style={styles.row}>
              {state.rewards.map((reward) => {
                const selected = selectedRewardId === reward.rewardId;
                return (
                  <Pressable
                    key={reward.rewardId}
                    accessibilityRole="button"
                    onPress={() =>
                      setSelectedRewardId(selected ? null : reward.rewardId)
                    }
                    style={[
                      styles.rewardChip,
                      {
                        backgroundColor: selected ? colors.primaryBg : colors.surface,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={iconForReward(reward.kind)}
                      size={22}
                      color={selected ? colors.primary : colors.text}
                    />
                    <AppText size={13} bold>
                      {reward.kind}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          )}
        </Card>

        <Card>
          <AppText size={16} bold style={{ marginBottom: spacing.sm }}>
            Tap a Spot to Place or Rearrange
          </AppText>
          <View style={styles.slotGrid}>
            {FREE_BUILD_SLOTS.map((slot) => {
              const placed = state.plotPlacements.find((p) => p.slotId === slot.id);
              const reward = placed
                ? state.rewards.find((r) => r.rewardId === placed.rewardId)
                : null;
              return (
                <Pressable
                  key={slot.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${slot.label} ${reward ? reward.kind : 'empty'}`}
                  onPress={() => handlePlace(slot.id)}
                  style={[
                    styles.slotCard,
                    {
                      backgroundColor: reward ? colors.primaryBg : colors.surface,
                      borderColor: reward ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={reward ? iconForReward(reward.kind) : 'plus-circle-outline'}
                    size={28}
                    color={reward ? colors.primary : colors.muted}
                  />
                  <AppText size={13} bold>
                    {slot.label}
                  </AppText>
                  <AppText size={12} color={colors.muted}>
                    {reward ? reward.kind : 'Empty'}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <BigButton
          label="Back to 3D Village"
          icon="island"
          onPress={() => navigation.goBack()}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: MIN_CHILD_TOUCH_TARGET - 6,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  rewardChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: MIN_CHILD_TOUCH_TARGET,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    borderWidth: 2,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  slotCard: {
    width: '31%',
    minWidth: 130,
    minHeight: 96,
    borderRadius: radius.lg,
    borderWidth: 2,
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
});
