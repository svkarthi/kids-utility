import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, BigButton, Card, Chip, useBottomInset } from '@core/components/ui';
import { t } from '@core/i18n';
import type { RootStackParamList } from '@core/navigation/types';
import {
  computeCoinBalance,
  customizeVehicle,
  purchaseCatalogueItem,
  setProfileVehicle,
} from '@core/profiles/profileSlice';
import {
  CONSTRUCTION_FLEET,
  VEHICLE_PAINT_COLORS,
  VEHICLE_WHEEL_STYLES,
  VEHICLES,
  type VehicleDefinition,
  type VehicleWheelStyle,
} from '@core/rewards/catalogue';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing, useTheme } from '@core/theme';
import { playSfx } from '@features/mathIslands/audio/sfx';

export default function GarageScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const bottomInset = useBottomInset();
  const settings = useAppSelector((s) => s.settings);
  const profileId = settings.activeProfileId ?? 'younger';
  const profile = useAppSelector((s) => s.profiles.profiles[profileId]);
  const locale = profile.language;
  const balance = computeCoinBalance(profile.ledger);

  const [selectedId, setSelectedId] = useState(profile.activeVehicleId);
  const selectedVeh = VEHICLES.find((v) => v.id === selectedId) ?? VEHICLES[0];
  const currentCustom = profile.vehicleCustomizations[selectedVeh.id] ?? {
    colorHex: selectedVeh.defaultColor,
    wheelStyle: 'standard' as VehicleWheelStyle,
  };

  const isOwned = (v: VehicleDefinition) =>
    v.cost === 0 || v.freeInYard || Boolean(profile.inventory[`vehicle:${v.id}`]);

  const handleEquipOrBuy = (v: VehicleDefinition) => {
    if (isOwned(v)) {
      playSfx('tap', settings.soundEnabled);
      dispatch(setProfileVehicle({ profileId, vehicleId: v.id }));
      setSelectedId(v.id);
      return;
    }
    if (balance >= v.cost) {
      playSfx('fanfare', settings.soundEnabled);
      dispatch(
        purchaseCatalogueItem({
          profileId,
          itemKey: `vehicle:${v.id}`,
          purchaseIntentId: `buy/${profileId}/vehicle:${v.id}`,
        }),
      );
      dispatch(setProfileVehicle({ profileId, vehicleId: v.id }));
      setSelectedId(v.id);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}
    >
      <Card variant="hero" style={styles.hero}>
        <AppText size={22} bold color={colors.heroText}>
          {t('home.garage', locale)} · 14 Vehicles · 🪙 {balance}
        </AppText>
        <AppText size={14} color={colors.heroMuted}>
          All 8 construction machines are free to drive in Construction Yard!
        </AppText>
      </Card>

      {/* Customization panel for selected vehicle */}
      <Card style={styles.section}>
        <AppText size={17} bold>
          Customize: {locale === 'ta' ? selectedVeh.tamilName : selectedVeh.name}
        </AppText>
        <AppText size={13} color={colors.muted}>
          {selectedVeh.toolSummary}
        </AppText>
        <View style={styles.swatchRow}>
          {VEHICLE_PAINT_COLORS.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={`${c.label} paint`}
              onPress={() => {
                playSfx('tap', settings.soundEnabled);
                dispatch(
                  customizeVehicle({
                    profileId,
                    vehicleId: selectedVeh.id,
                    colorHex: c.hex,
                    wheelStyle: currentCustom.wheelStyle,
                  }),
                );
              }}
              style={[
                styles.swatch,
                {
                  backgroundColor: c.hex,
                  borderColor: currentCustom.colorHex === c.hex ? '#0F172A' : '#FFFFFF',
                  borderWidth: currentCustom.colorHex === c.hex ? 4 : 2,
                },
              ]}
            />
          ))}
        </View>
        <View style={styles.chips}>
          {VEHICLE_WHEEL_STYLES.map((ws) => (
            <Chip
              key={ws}
              label={`Wheels: ${ws}`}
              active={currentCustom.wheelStyle === ws}
              onPress={() =>
                dispatch(
                  customizeVehicle({
                    profileId,
                    vehicleId: selectedVeh.id,
                    colorHex: currentCustom.colorHex,
                    wheelStyle: ws,
                  }),
                )
              }
            />
          ))}
        </View>
        <BigButton
          label="Test Drive in Construction Yard"
          icon="excavator"
          onPress={() => navigation.navigate('MegaBuilders')}
        />
      </Card>

      {/* Construction Fleet (8 machines) */}
      <Card style={styles.section}>
        <AppText size={17} bold>
          Construction Fleet ({CONSTRUCTION_FLEET.length} Free in Yard)
        </AppText>
        <View style={styles.grid}>
          {CONSTRUCTION_FLEET.map((v) => {
            const active = profile.activeVehicleId === v.id;
            return (
              <Pressable
                key={v.id}
                accessibilityRole="button"
                onPress={() => handleEquipOrBuy(v)}
                style={[
                  styles.tile,
                  {
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active ? colors.primaryBg : colors.card,
                  },
                ]}
              >
                <AppText size={14} bold>
                  {locale === 'ta' ? v.tamilName : v.name}
                </AppText>
                <AppText size={12} color={colors.success}>
                  {active ? t('common.equipped', locale) : 'Free in Yard'}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* Explorer Transport Vehicles */}
      <Card style={styles.section}>
        <AppText size={17} bold>
          Explorer Vehicles
        </AppText>
        <View style={styles.grid}>
          {VEHICLES.filter((v) => v.inGarageTransport).map((v) => {
            const owned = isOwned(v);
            const active = profile.activeVehicleId === v.id;
            return (
              <Pressable
                key={v.id}
                accessibilityRole="button"
                onPress={() => handleEquipOrBuy(v)}
                style={[
                  styles.tile,
                  {
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active ? colors.primaryBg : colors.card,
                  },
                ]}
              >
                <AppText size={14} bold>
                  {locale === 'ta' ? v.tamilName : v.name}
                </AppText>
                <AppText size={12} bold color={owned ? colors.success : colors.primary}>
                  {active
                    ? t('common.equipped', locale)
                    : owned
                      ? t('common.owned', locale)
                      : `🪙 ${v.cost}`}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md, maxWidth: 960, width: '100%', alignSelf: 'center' },
  hero: { padding: spacing.md, gap: 4 },
  section: { gap: spacing.sm },
  swatchRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  swatch: { width: 44, height: 44, borderRadius: 22 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    width: '48%',
    minHeight: MIN_CHILD_TOUCH_TARGET + 8,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 2,
    justifyContent: 'center',
    gap: 2,
  },
});
