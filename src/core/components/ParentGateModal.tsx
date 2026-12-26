import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { MIN_CHILD_TOUCH_TARGET, radius, spacing, useTheme } from '../theme';
import { AppText, BigButton } from './ui';

type Props = {
  visible: boolean;
  onCancel: () => void;
  onPass: () => void;
  title?: string;
};

const HOLD_DURATION_MS = 3000;

/**
 * Parent gate for v1:
 * Step 1: Deliberate 3-second hold on the lock button.
 * Step 2: Adult-readable instruction confirmation.
 */
export function ParentGateModal({ visible, onCancel, onPass, title = 'For Grown-Ups' }: Props) {
  const { colors } = useTheme();
  const [step, setStep] = useState<'hold' | 'confirm'>('hold');
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef<number | null>(null);

  const clearHold = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    startRef.current = null;
    setProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      startRef.current = null;
    };
  }, []);

  const handleCancel = useCallback(() => {
    clearHold();
    setStep('hold');
    onCancel();
  }, [clearHold, onCancel]);

  const handlePass = useCallback(() => {
    clearHold();
    setStep('hold');
    onPass();
  }, [clearHold, onPass]);

  const handlePressIn = useCallback(() => {
    if (step !== 'hold') return;
    clearHold();
    startRef.current = Date.now();
    timerRef.current = setInterval(() => {
      if (startRef.current === null) return;
      const elapsed = Date.now() - startRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(next);
      if (next >= 1) {
        clearHold();
        setStep('confirm');
      }
    }, 50);
  }, [clearHold, step]);

  const handlePressOut = useCallback(() => {
    if (step === 'hold') {
      clearHold();
    }
  }, [clearHold, step]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCancel}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.headerRow}>
            <MaterialCommunityIcons name="shield-lock-outline" size={28} color={colors.primary} />
            <AppText size={20} bold>
              {title}
            </AppText>
          </View>

          {step === 'hold' ? (
            <>
              <AppText size={15} color={colors.muted} style={styles.body}>
                Press and hold the button below for three seconds to open the Parent Area.
              </AppText>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hold for three seconds to unlock parent area"
                testID="parent-gate-hold-button"
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={[styles.holdButton, { backgroundColor: colors.surface, borderColor: colors.primary }]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: colors.primaryBg,
                      width: `${Math.round(progress * 100)}%`,
                    },
                  ]}
                />
                <AppText size={16} bold color={colors.primaryDark}>
                  {progress > 0 ? `Keep holding… ${Math.ceil((1 - progress) * 3)}s` : 'Hold for 3 seconds'}
                </AppText>
              </Pressable>
            </>
          ) : (
            <>
              <AppText size={15} color={colors.muted} style={styles.body}>
                Adult check: Tap “Open Parent Area” below to view learning progress, choose a
                guided island, or manage saved data.
              </AppText>
              <BigButton
                testID="parent-gate-confirm-button"
                label="Open Parent Area"
                icon="lock-open-variant-outline"
                onPress={handlePass}
              />
            </>
          )}

          <BigButton
            label="Cancel"
            variant="secondary"
            onPress={handleCancel}
            style={{ marginTop: spacing.sm }}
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
  sheet: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: spacing.sm,
  },
  body: {
    marginBottom: spacing.md,
    lineHeight: 22,
  },
  holdButton: {
    height: MIN_CHILD_TOUCH_TARGET + 8,
    borderRadius: radius.lg,
    borderWidth: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
});
