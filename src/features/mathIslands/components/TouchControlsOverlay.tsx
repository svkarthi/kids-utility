import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import {
  AppState,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@core/components/ui';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing } from '@core/theme';

import { playSfx } from '../audio/sfx';
import { clearWorldInputs, type WorldInputState } from '../world/inputState';
import type { NearbyInteractable } from '../world/sceneGeometry';

type Props = {
  inputRef: MutableRefObject<WorldInputState>;
  nearby: NearbyInteractable | null;
  disabled?: boolean;
  showJoystickPulse?: boolean;
  soundEnabled: boolean;
  onAction: () => void;
  onHome: () => void;
  onOpenBuild: () => void;
  menuLabel?: string;
  onToggleSound: () => void;
  onAutoWalkBridge?: () => void;
  bridgeMarkerVisible?: boolean;
};

const JOYSTICK_RADIUS = 56;
const KNOB_RADIUS = 24;

export function TouchControlsOverlay({
  inputRef,
  nearby,
  disabled = false,
  showJoystickPulse = false,
  soundEnabled,
  onAction,
  onHome,
  onOpenBuild,
  menuLabel = 'Build',
  onToggleSound,
  onAutoWalkBridge,
  bridgeMarkerVisible = false,
}: Props) {
  const insets = useSafeAreaInsets();
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const lastOrbitRef = useRef<{ x: number; y: number } | null>(null);

  const resetInputs = useCallback(() => {
    clearWorldInputs(inputRef.current);
    setKnob({ x: 0, y: 0 });
    lastOrbitRef.current = null;
  }, [inputRef]);

  useEffect(() => {
    if (disabled) {
      clearWorldInputs(inputRef.current);
      lastOrbitRef.current = null;
    }
  }, [disabled, inputRef]);

  useEffect(() => {
    const input = inputRef.current;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        resetInputs();
      }
    });
    return () => {
      sub.remove();
      clearWorldInputs(input);
    };
  }, [inputRef, resetInputs]);

  const joystickResponder = useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled,
        onMoveShouldSetPanResponder: () => !disabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          if (disabled) return;
          const { locationX, locationY } = evt.nativeEvent;
          const dx = locationX - JOYSTICK_RADIUS;
          const dy = locationY - JOYSTICK_RADIUS;
          const dist = Math.hypot(dx, dy);
          const clamped = Math.min(JOYSTICK_RADIUS, dist);
          const angle = Math.atan2(dy, dx);
          const kx = Math.cos(angle) * clamped;
          const ky = Math.sin(angle) * clamped;
          setKnob({ x: kx, y: ky });
          inputRef.current.moveX = kx / JOYSTICK_RADIUS;
          inputRef.current.moveY = -ky / JOYSTICK_RADIUS;
          inputRef.current.autoWalkTarget = null;
        },
        onPanResponderMove: (_, gesture) => {
          if (disabled) return;
          const dist = Math.hypot(gesture.dx, gesture.dy);
          const clamped = Math.min(JOYSTICK_RADIUS, dist);
          const angle = Math.atan2(gesture.dy, gesture.dx);
          const kx = Math.cos(angle) * clamped;
          const ky = Math.sin(angle) * clamped;
          setKnob({ x: kx, y: ky });
          inputRef.current.moveX = kx / JOYSTICK_RADIUS;
          inputRef.current.moveY = -ky / JOYSTICK_RADIUS;
          inputRef.current.autoWalkTarget = null;
        },
        onPanResponderRelease: () => {
          setKnob({ x: 0, y: 0 });
          inputRef.current.moveX = 0;
          inputRef.current.moveY = 0;
        },
        onPanResponderTerminate: () => {
          setKnob({ x: 0, y: 0 });
          inputRef.current.moveX = 0;
          inputRef.current.moveY = 0;
        },
      }),
    [disabled, inputRef],
  );

  const orbitResponder = useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled,
        onMoveShouldSetPanResponder: () => !disabled,
        onPanResponderGrant: (evt) => {
          lastOrbitRef.current = { x: evt.nativeEvent.pageX, y: evt.nativeEvent.pageY };
        },
        onPanResponderMove: (evt) => {
          if (disabled || !lastOrbitRef.current) return;
          const dx = evt.nativeEvent.pageX - lastOrbitRef.current.x;
          const dy = evt.nativeEvent.pageY - lastOrbitRef.current.y;
          lastOrbitRef.current = { x: evt.nativeEvent.pageX, y: evt.nativeEvent.pageY };
          inputRef.current.orbitDeltaYaw -= dx * 0.008;
          inputRef.current.orbitDeltaPitch += dy * 0.005;
        },
        onPanResponderRelease: () => {
          lastOrbitRef.current = null;
        },
        onPanResponderTerminate: () => {
          lastOrbitRef.current = null;
        },
      }),
    [disabled, inputRef],
  );

  if (disabled) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Right-side invisible camera orbit touch zone (starts clear of controls) */}
      <View
        {...orbitResponder.panHandlers}
        style={styles.orbitZone}
        pointerEvents="box-only"
        accessibilityLabel="Drag to look around"
      />

      {/* Top HUD bar */}
      <View
        style={[
          styles.topBar,
          { top: Math.max(insets.top, 10), left: Math.max(insets.left, 12), right: Math.max(insets.right, 12) },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.topGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save and return Home"
            testID="mi-home-button"
            onPress={onHome}
            style={({ pressed }) => [styles.hudPill, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="home-outline" size={22} color="#0F172A" />
            <AppText size={14} bold color="#0F172A">
              Home
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={menuLabel === 'Build' ? 'Open free build plot' : menuLabel}
            onPress={onOpenBuild}
            style={({ pressed }) => [styles.hudPill, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name={menuLabel === 'Build' ? 'hammer-wrench' : 'map-outline'} size={20} color="#0F766E" />
            <AppText size={14} bold color="#0F172A">
              {menuLabel}
            </AppText>
          </Pressable>
        </View>

        <View style={styles.topGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Recenter camera"
            onPress={() => {
              inputRef.current.recenterRequested = true;
            }}
            style={({ pressed }) => [styles.iconCircle, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="camera-retake-outline" size={22} color="#0F172A" />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={soundEnabled ? 'Mute sound' : 'Turn sound on'}
            onPress={onToggleSound}
            style={({ pressed }) => [styles.iconCircle, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons
              name={soundEnabled ? 'volume-high' : 'volume-off'}
              size={22}
              color={soundEnabled ? '#0F766E' : '#DC2626'}
            />
          </Pressable>
        </View>
      </View>

      {/* Assisted movement tappable bridge marker */}
      {bridgeMarkerVisible && onAutoWalkBridge ? (
        <View style={[styles.markerWrap, { top: Math.max(insets.top, 10) + 64 }]} pointerEvents="box-none">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Walk to the bridge"
            testID="mi-bridge-marker"
            onPress={onAutoWalkBridge}
            style={({ pressed }) => [styles.markerPill, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="walk" size={20} color="#78350F" />
            <AppText size={14} bold color="#78350F">
              Go to Bridge
            </AppText>
          </Pressable>
        </View>
      ) : null}

      {/* Left virtual joystick */}
      <View
        style={[
          styles.joystickBase,
          {
            left: Math.max(insets.left, 20),
            bottom: Math.max(insets.bottom, 20),
            borderColor: showJoystickPulse ? '#FDE047' : 'rgba(255,255,255,0.75)',
          },
        ]}
        {...joystickResponder.panHandlers}
        accessibilityLabel="Move joystick"
      >
        <View
          style={[
            styles.joystickKnob,
            { transform: [{ translateX: knob.x }, { translateY: knob.y }] },
          ]}
        />
      </View>

      {/* Right action & jump buttons */}
      <View
        style={[
          styles.rightControls,
          {
            right: Math.max(insets.right, 20),
            bottom: Math.max(insets.bottom, 20),
          },
        ]}
        pointerEvents="box-none"
      >
        {nearby ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Interact with ${nearby.label}`}
            testID="mi-action-button"
            onPress={onAction}
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="hand-pointing-up" size={26} color="#FFFFFF" />
            <AppText size={13} bold color="#FFFFFF">
              {nearby.label}
            </AppText>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Jump"
          testID="mi-jump-button"
          onPressIn={() => {
            if (!inputRef.current.jumpHeld) {
              playSfx('jump', soundEnabled);
            }
            inputRef.current.jumpHeld = true;
          }}
          onPressOut={() => {
            inputRef.current.jumpHeld = false;
          }}
          style={({ pressed }) => [
            styles.jumpButton,
            pressed && { transform: [{ scale: 0.94 }], opacity: 0.9 },
          ]}
        >
          <MaterialCommunityIcons name="arrow-up-bold" size={32} color="#FFFFFF" />
          <AppText size={12} bold color="#FFFFFF">
            Jump
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  orbitZone: {
    position: 'absolute',
    top: 76,
    bottom: 110,
    left: '40%',
    right: 0,
  },
  topBar: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  hudPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: MIN_CHILD_TOUCH_TARGET - 4,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.12)',
  },
  iconCircle: {
    width: MIN_CHILD_TOUCH_TARGET - 4,
    height: MIN_CHILD_TOUCH_TARGET - 4,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.12)',
  },
  markerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  markerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    backgroundColor: '#FDE047',
    borderWidth: 2,
    borderColor: '#D97706',
  },
  joystickBase: {
    position: 'absolute',
    width: JOYSTICK_RADIUS * 2,
    height: JOYSTICK_RADIUS * 2,
    borderRadius: JOYSTICK_RADIUS,
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joystickKnob: {
    width: KNOB_RADIUS * 2,
    height: KNOB_RADIUS * 2,
    borderRadius: KNOB_RADIUS,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 2,
    borderColor: '#0F766E',
  },
  rightControls: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
  },
  actionButton: {
    minWidth: 82,
    minHeight: 72,
    paddingHorizontal: 14,
    borderRadius: radius.xl,
    backgroundColor: '#EA580C',
    borderWidth: 3,
    borderColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpButton: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#0F766E',
    borderWidth: 3,
    borderColor: '#CCFBF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});
