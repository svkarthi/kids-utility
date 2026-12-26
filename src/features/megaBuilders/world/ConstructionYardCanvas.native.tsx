import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber/native';
import { AppState, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { AppText, BigButton } from '@core/components/ui';
import { ErrorBoundary } from '@core/monitoring/ErrorBoundary';
import {
  clearLastAttemptMarker,
  recordDiagnostic,
  setLastAttemptMarker,
} from '@core/monitoring/logger';
import {
  canMountCanvas,
  createRendererLifecycle,
  FIRST_FRAME_TIMEOUT_MS,
  registerLiveCanvasOwner,
  transitionRenderer,
} from '@features/mathIslands/world/rendererLifecycle';

import {
  ConstructionYardScene,
  type ConstructionYardSceneProps,
} from './ConstructionYardScene';

export function ConstructionYardCanvas(
  props: ConstructionYardSceneProps & { paused?: boolean; onExitHome?: () => void },
) {
  const { paused = false, onExitHome, ...sceneProps } = props;
  const [lifecycle, dispatch] = useReducer(
    transitionRenderer,
    sceneProps.graphicsPreset,
    createRendererLifecycle,
  );
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const genRef = useRef(lifecycle.generation);

  useEffect(() => {
    genRef.current = lifecycle.generation;
  }, [lifecycle.generation]);

  useEffect(() => {
    const release = registerLiveCanvasOwner();
    return () => {
      release();
      dispatch({ type: 'DISPOSE' });
      void clearLastAttemptMarker();
    };
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      const active = nextState === 'active';
      setAppActive(active);
      if (!active) {
        dispatch({ type: 'PAUSE' });
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const ready = canMountCanvas({
      appActive,
      routeFocused: !paused,
      width: layout.width,
      height: layout.height,
      navSettled: true,
    });
    dispatch({ type: 'READINESS_CHANGED', ready });
  }, [appActive, layout.height, layout.width, paused]);

  useEffect(() => {
    if (
      lifecycle.phase !== 'mounting' &&
      lifecycle.phase !== 'first-frame' &&
      lifecycle.phase !== 'recovering'
    ) {
      return;
    }
    const attemptGen = lifecycle.generation;
    void setLastAttemptMarker('3d-yard-canvas', lifecycle.phase);
    const timer = setTimeout(() => {
      recordDiagnostic({
        action: 'renderer.timeout',
        category: 'warn',
        rendererGen: attemptGen,
        firstFrame: false,
      });
      dispatch({ type: 'FIRST_FRAME_TIMEOUT', generation: attemptGen });
    }, FIRST_FRAME_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [lifecycle.generation, lifecycle.phase]);

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setLayout((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    }
  }, []);

  const handleFirstFrame = useCallback(() => {
    const activeGen = genRef.current;
    void clearLastAttemptMarker();
    dispatch({ type: 'FIRST_FRAME', generation: activeGen });
  }, []);

  const shouldMountCanvas =
    !paused &&
    appActive &&
    layout.width > 0 &&
    layout.height > 0 &&
    (lifecycle.phase === 'mounting' ||
      lifecycle.phase === 'first-frame' ||
      lifecycle.phase === 'running' ||
      lifecycle.phase === 'recovering');

  if (lifecycle.phase === 'failed') {
    return (
      <View style={styles.fallback} testID="mi-world-failed">
        <AppText size={20} bold color="#FFFFFF" style={styles.center}>
          The Construction Yard needed a break.
        </AppText>
        <AppText size={14} color="#E0F2FE" style={styles.center}>
          Your work site is saved safely.
        </AppText>
        <View style={styles.fallbackActions}>
          <BigButton
            label="Retry"
            icon="refresh"
            onPress={() => dispatch({ type: 'MANUAL_RETRY' })}
          />
          {onExitHome ? (
            <BigButton
              label="Home"
              variant="secondary"
              icon="home-outline"
              onPress={onExitHome}
            />
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <ErrorBoundary fallbackTitle="Construction Yard paused" onGoHome={onExitHome}>
      <View style={styles.root} onLayout={handleLayout}>
        {shouldMountCanvas ? (
          <Canvas
            key={`yard-gl-gen-${lifecycle.generation}`}
            frameloop={paused || !appActive ? 'never' : 'always'}
            camera={{ fov: 54, near: 0.1, far: 120, position: [0, 5.2, 9.5] }}
            gl={{ antialias: false, powerPreference: 'default' }}
            onCreated={() => {
              const attemptGen = genRef.current;
              dispatch({ type: 'CANVAS_CREATED', generation: attemptGen });
            }}
          >
            <ConstructionYardScene
              {...sceneProps}
              graphicsPreset={lifecycle.activePreset}
              onFirstFrame={handleFirstFrame}
            />
          </Canvas>
        ) : (
          <View style={styles.fallback}>
            <AppText size={16} bold color="#FFFFFF">
              {lifecycle.phase === 'recovering'
                ? 'Trying lighter graphics…'
                : 'Loading Construction Yard…'}
            </AppText>
          </View>
        )}
        {lifecycle.phase === 'running' ? (
          <View testID="mi-world-ready" pointerEvents="none" style={styles.marker} />
        ) : null}
      </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#BAE6FD' },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0369A1',
    padding: 24,
    gap: 12,
  },
  fallbackActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  center: { textAlign: 'center' },
  marker: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
