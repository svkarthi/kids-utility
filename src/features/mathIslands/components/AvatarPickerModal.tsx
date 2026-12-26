import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText, BigButton } from '@core/components/ui';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing, useTheme } from '@core/theme';

import { SCARF_COLOR_HEX } from '../content/missions';
import type { AvatarConfig, ExplorerStyle, ScarfColor } from '../types';

type Props = {
  visible: boolean;
  initial: AvatarConfig;
  onConfirm: (avatar: AvatarConfig) => void;
};

const STYLES: { id: ExplorerStyle; label: string; color: string }[] = [
  { id: 'cub', label: 'Blue Cub', color: '#3B82F6' },
  { id: 'sprout', label: 'Green Sprout', color: '#10B981' },
  { id: 'star', label: 'Star Scout', color: '#6366F1' },
];

const SCARVES = Object.keys(SCARF_COLOR_HEX) as ScarfColor[];

export function AvatarPickerModal({ visible, initial, onConfirm }: Props) {
  const { colors } = useTheme();
  const [style, setStyle] = useState<ExplorerStyle>(initial.style);
  const [scarfColor, setScarfColor] = useState<ScarfColor>(initial.scarfColor);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <AppText size={22} bold style={styles.title}>
            Pick Your Explorer
          </AppText>

          <AppText size={14} semibold color={colors.muted} style={styles.label}>
            Outfit
          </AppText>
          <View style={styles.row}>
            {STYLES.map((opt) => {
              const selected = style === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  accessibilityRole="button"
                  accessibilityLabel={opt.label}
                  onPress={() => setStyle(opt.id)}
                  style={[
                    styles.styleTile,
                    {
                      backgroundColor: opt.color,
                      borderColor: selected ? '#FDE047' : 'transparent',
                    },
                  ]}
                >
                  <AppText size={13} bold color="#FFFFFF">
                    {opt.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <AppText size={14} semibold color={colors.muted} style={styles.label}>
            Scarf Colour
          </AppText>
          <View style={styles.row}>
            {SCARVES.map((colorId) => {
              const meta = SCARF_COLOR_HEX[colorId];
              const selected = scarfColor === colorId;
              return (
                <Pressable
                  key={colorId}
                  accessibilityRole="button"
                  accessibilityLabel={`${meta.label} scarf`}
                  onPress={() => setScarfColor(colorId)}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: meta.hex,
                      borderColor: selected ? '#10241B' : '#FFFFFF',
                      borderWidth: selected ? 4 : 2,
                    },
                  ]}
                />
              );
            })}
          </View>

          <BigButton
            label="Let’s Go!"
            icon="compass-outline"
            testID="mi-avatar-confirm"
            onPress={() => onConfirm({ style, scarfColor })}
            style={{ marginTop: spacing.lg }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  label: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  styleTile: {
    flex: 1,
    minWidth: 100,
    minHeight: MIN_CHILD_TOUCH_TARGET,
    borderRadius: radius.lg,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  swatch: {
    width: MIN_CHILD_TOUCH_TARGET,
    height: MIN_CHILD_TOUCH_TARGET,
    borderRadius: MIN_CHILD_TOUCH_TARGET / 2,
  },
});
