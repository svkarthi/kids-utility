import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';

import { setGraphicsPreset } from '@features/mathIslands/store/mathIslandsSlice';
import type { GraphicsPreset } from '@features/mathIslands/types';

import { ParentGateModal } from '../components/ParentGateModal';
import { AppText, BigButton, Card, Chip, useBottomInset } from '../components/ui';
import type { RootStackParamList } from '../navigation/types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setReducedMotion, setSoundEnabled, setThemeMode } from '../store/settingsSlice';
import { spacing, useTheme, type ThemeMode } from '../theme';

export default function SettingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const bottomInset = useBottomInset();

  const settings = useAppSelector((s) => s.settings);
  const graphicsPreset = useAppSelector((s) => s.mathIslands.graphicsPreset);
  const [gateOpen, setGateOpen] = useState(false);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}
    >
      <Card style={styles.section}>
        <AppText size={17} bold>
          Comfort & Sound
        </AppText>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <AppText size={15} semibold>
              Spoken Prompts & Sound
            </AppText>
            <AppText size={13} color={colors.muted}>
              Read mission instructions aloud offline
            </AppText>
          </View>
          <Switch
            value={settings.soundEnabled}
            onValueChange={(val) => {
              dispatch(setSoundEnabled(val));
            }}
          />
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <AppText size={15} semibold>
              Reduced Motion
            </AppText>
            <AppText size={13} color={colors.muted}>
              Turns off camera bob, shake, and sweeping transitions
            </AppText>
          </View>
          <Switch
            value={settings.reducedMotion}
            onValueChange={(val) => {
              dispatch(setReducedMotion(val));
            }}
          />
        </View>
      </Card>

      <Card style={styles.section}>
        <AppText size={17} bold>
          Appearance
        </AppText>
        <View style={styles.chips}>
          {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
            <Chip
              key={mode}
              label={mode.charAt(0).toUpperCase() + mode.slice(1)}
              active={settings.themeMode === mode}
              onPress={() => dispatch(setThemeMode(mode))}
            />
          ))}
        </View>
      </Card>

      <Card style={styles.section}>
        <AppText size={17} bold>
          3D Graphics Quality
        </AppText>
        <AppText size={13} color={colors.muted}>
          Keep Balanced for smooth 30 FPS on Samsung Galaxy Tab.
        </AppText>
        <View style={styles.chips}>
          {(['low', 'balanced', 'high'] as GraphicsPreset[]).map((preset) => (
            <Chip
              key={preset}
              label={preset.charAt(0).toUpperCase() + preset.slice(1)}
              active={graphicsPreset === preset}
              onPress={() => dispatch(setGraphicsPreset(preset))}
            />
          ))}
        </View>
      </Card>

      <Card style={styles.section}>
        <AppText size={17} bold>
          For Grown-Ups
        </AppText>
        <AppText size={13} color={colors.muted}>
          View learning progress, try guided island previews, or reset saved game data.
        </AppText>
        <BigButton
          label="Open Parent Area"
          icon="shield-lock-outline"
          testID="open-parent-gate-btn"
          onPress={() => setGateOpen(true)}
        />
      </Card>

      <ParentGateModal
        visible={gateOpen}
        onCancel={() => setGateOpen(false)}
        onPass={() => {
          setGateOpen(false);
          navigation.navigate('ParentArea');
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    gap: spacing.md,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  section: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 6,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
