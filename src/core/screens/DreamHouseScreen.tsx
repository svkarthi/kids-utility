import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, BigButton, Card, useBottomInset } from '@core/components/ui';
import { t } from '@core/i18n';
import {
  computeCoinBalance,
  getUniqueCompletedMissionsCount,
  placeHouseItem,
  purchaseCatalogueItem,
  removeHouseSlot,
  setHousePoolExcavated,
  setProfileCompanion,
} from '@core/profiles/profileSlice';
import {
  ACHIEVEMENTS,
  COMPANIONS,
  getCompanionStage,
  HOUSE_CATALOGUE,
  HOUSE_ITEM_BY_ID,
  HOUSE_SNAP_SLOTS,
  type HouseItemDefinition,
} from '@core/rewards/catalogue';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing, useTheme } from '@core/theme';
import { playSfx } from '@features/mathIslands/audio/sfx';

export default function DreamHouseScreen() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const bottomInset = useBottomInset();
  const settings = useAppSelector((s) => s.settings);
  const profileId = settings.activeProfileId ?? 'younger';
  const profile = useAppSelector((s) => s.profiles.profiles[profileId]);
  const locale = profile.language;

  const balance = computeCoinBalance(profile.ledger);
  const uniqueMissions = getUniqueCompletedMissionsCount(profile);
  const stageIdx = getCompanionStage(uniqueMissions);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [confirmItem, setConfirmItem] = useState<HouseItemDefinition | null>(null);
  const [companionCheer, setCompanionCheer] = useState<string | null>(null);

  const handleConfirmPurchase = () => {
    if (!confirmItem) return;
    playSfx('fanfare', settings.soundEnabled);
    dispatch(
      purchaseCatalogueItem({
        profileId,
        itemKey: confirmItem.id,
        purchaseIntentId: `buy/${profileId}/${confirmItem.id}/${Date.now()}`,
      }),
    );
    setSelectedItemId(confirmItem.id);
    setConfirmItem(null);
  };

  const handleSlotTap = (slotId: string) => {
    if (selectedItemId && profile.inventory[selectedItemId]) {
      playSfx('snap', settings.soundEnabled);
      dispatch(placeHouseItem({ profileId, slotId, itemId: selectedItemId }));
    } else {
      playSfx('tap', settings.soundEnabled);
      dispatch(removeHouseSlot({ profileId, slotId }));
    }
  };

  const unlockedSlots = HOUSE_SNAP_SLOTS.filter((slot) =>
    profile.house.unlockedRooms.includes(slot.room),
  );
  const trophies = Object.values(profile.inventory).filter((i) => i.source === 'trophy');

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}
    >
      {/* Balance & Achievements summary */}
      <Card variant="hero" style={styles.hero}>
        <AppText size={22} bold color={colors.heroText}>
          {t('home.house', locale)} · 🪙 {balance} {t('home.coins', locale)}
        </AppText>
        <AppText size={14} color={colors.heroMuted}>
          Rooms unlocked: {profile.house.unlockedRooms.join(', ')} · Trophies: {trophies.length} ·
          Achievements: {Object.keys(profile.achievements).length}/{ACHIEVEMENTS.length}
        </AppText>
      </Card>

      {/* Four Free Companions */}
      <Card style={styles.section}>
        <AppText size={17} bold>
          Your Companion (Stage {stageIdx + 1}/3)
        </AppText>
        {companionCheer ? (
          <AppText size={14} semibold color={colors.primary}>
            {companionCheer}
          </AppText>
        ) : null}
        <View style={styles.grid}>
          {COMPANIONS.map((c) => {
            const active = profile.activeCompanionId === c.id;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                onPress={() => {
                  playSfx('chime', settings.soundEnabled);
                  dispatch(setProfileCompanion({ profileId, companionId: c.id }));
                  setCompanionCheer(`${c.name} (${c.stages[stageIdx]}): ${c.cheerText}`);
                }}
                style={[
                  styles.tile,
                  {
                    borderColor: active ? c.bodyColor : colors.border,
                    backgroundColor: active ? c.accentColor : colors.surface,
                  },
                ]}
              >
                <AppText size={15} bold color="#0F172A">
                  {locale === 'ta' ? c.tamilName : c.name}
                </AppText>
                <AppText size={12} color="#334155">
                  {c.stages[stageIdx]} · {active ? 'Active' : 'Free'}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* Snap-slot room & garden layout */}
      <Card style={styles.section}>
        <AppText size={17} bold>
          Place & Rearrange Furniture
        </AppText>
        <AppText size={13} color={colors.muted}>
          Tap an owned piece below, then tap any room or garden spot. Tap a spot with nothing
          selected to clear it.
        </AppText>
        <View style={styles.grid}>
          {unlockedSlots.map((slot) => {
            const placed = profile.house.placements.find((p) => p.slotId === slot.id);
            const meta = placed ? HOUSE_ITEM_BY_ID[placed.itemId] : null;
            return (
              <Pressable
                key={slot.id}
                accessibilityRole="button"
                testID={`house-slot-${slot.id}`}
                onPress={() => handleSlotTap(slot.id)}
                style={[
                  styles.slotCard,
                  {
                    backgroundColor: meta ? colors.primaryBg : colors.surface,
                    borderColor: meta ? colors.primary : colors.border,
                  },
                ]}
              >
                <AppText size={13} bold>
                  {slot.label}
                </AppText>
                <AppText size={12} color={colors.muted}>
                  {meta ? meta.name : 'Empty spot'}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <BigButton
          label={
            profile.house.poolExcavated
              ? 'Garden Swimming Pool Ready!'
              : 'Dig Garden Swimming Pool (Backhoe Project)'
          }
          variant={profile.house.poolExcavated ? 'secondary' : 'primary'}
          icon="pool"
          onPress={() => {
            playSfx('fanfare', settings.soundEnabled);
            dispatch(
              setHousePoolExcavated({
                profileId,
                excavated: !profile.house.poolExcavated,
              }),
            );
          }}
        />
      </Card>

      {/* Dream House Shop & Inventory */}
      <Card style={styles.section}>
        <AppText size={17} bold>
          Decorations & Room Expansions
        </AppText>
        <View style={styles.grid}>
          {HOUSE_CATALOGUE.map((item) => {
            const owned = Boolean(profile.inventory[item.id]);
            const selected = selectedItemId === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                testID={`house-item-${item.id}`}
                onPress={() => {
                  if (owned) {
                    setSelectedItemId(selected ? null : item.id);
                  } else {
                    setConfirmItem(item);
                  }
                }}
                style={[
                  styles.tile,
                  {
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? colors.primaryBg : colors.card,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="home-variant-outline"
                  size={20}
                  color={item.color}
                />
                <AppText size={14} bold>
                  {locale === 'ta' ? item.tamilName : item.name}
                </AppText>
                <AppText size={12} bold color={owned ? colors.success : colors.primary}>
                  {owned ? (selected ? 'Selected' : t('common.owned', locale)) : `🪙 ${item.cost}`}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* Purchase confirmation modal */}
      <Modal
        visible={Boolean(confirmItem)}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmItem(null)}
      >
        <View style={styles.backdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            {confirmItem ? (
              <>
                <AppText size={20} bold>
                  {confirmItem.name}
                </AppText>
                <AppText size={15} color={colors.muted}>
                  Your coins: 🪙 {balance} → Cost: 🪙 {confirmItem.cost} → Left: 🪙{' '}
                  {Math.max(0, balance - confirmItem.cost)}
                </AppText>
                <BigButton
                  label={balance >= confirmItem.cost ? t('common.confirm', locale) : 'Earn more coins'}
                  disabled={balance < confirmItem.cost}
                  testID="house-confirm-buy"
                  onPress={handleConfirmPurchase}
                />
                <BigButton
                  label={t('common.cancel', locale)}
                  variant="secondary"
                  onPress={() => setConfirmItem(null)}
                />
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md, maxWidth: 960, width: '100%', alignSelf: 'center' },
  hero: { padding: spacing.md, gap: 4 },
  section: { gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    width: '48%',
    minHeight: MIN_CHILD_TOUCH_TARGET + 12,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 2,
    gap: 2,
  },
  slotCard: {
    width: '31%',
    minWidth: 110,
    minHeight: 68,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
