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
} from './rendererLifecycle';
import { MathIslandsScene, type MathIslandsSceneProps } from './sceneGeometry';

export type MathIslandsCanvasProps = MathIslandsSceneProps & {
  paused?: boolean;
  onExitHome?: () => void;
};

/**
 * Native React Three Fiber + Expo GL canvas wrapper with an explicit lifecycle FSM:
 * - Waits for active app, focused state, and valid nonzero layout (no blind 120ms timer).
 * - Uses generation IDs to ignore stale callbacks from prior mounts.
 * - Enforces a bounded 10s first-frame timeout with 1 automatic low-quality retry,
 *   then shows a safe Retry / Home fallback (never an infinite rebuilding screen).
 * - Disables MSAA (`antialias: false`) to prevent native EGL crashes on Android GPUs.
 */
export function MathIslandsCanvas({
  paused = false,
  onExitHome,
  ...sceneProps
}: MathIslandsCanvasProps) {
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

  // Track single live owner count for navigation leak checks.
  useEffect(() => {
    const release = registerLiveCanvasOwner();
    return () => {
      release();
      dispatch({ type: 'DISPOSE' });
      void clearLastAttemptMarker();
    };
  }, []);

  // Track foreground/background transitions.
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

  // Drive readiness from real layout + focus + app state.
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

  // Bounded first-frame timeout with generation guard.
  useEffect(() => {
    if (lifecycle.phase !== 'mounting' && lifecycle.phase !== 'first-frame' && lifecycle.phase !== 'recovering') {
      return;
    }
    const attemptGen = lifecycle.generation;
    void setLastAttemptMarker('3d-canvas', lifecycle.phase);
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
    recordDiagnostic({
      action: 'renderer.first-frame',
      category: 'info',
      rendererGen: activeGen,
      firstFrame: true,
    });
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
          The 3D island needed a break.
        </AppText>
        <AppText size={14} color="#CCFBF1" style={styles.center}>
          Your progress is saved safely.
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
    <ErrorBoundary fallbackTitle="3D world paused" onGoHome={onExitHome}>
      <View style={styles.root} onLayout={handleLayout}>
        {shouldMountCanvas ? (
          <Canvas
            key={`gl-gen-${lifecycle.generation}`}
            frameloop={paused || !appActive ? 'never' : 'always'}
            camera={{ fov: 52, near: 0.1, far: 140, position: [0, 5.5, 11] }}
            gl={{
              antialias: false,
              powerPreference: 'default',
            }}
            onCreated={({ gl }) => {
              const attemptGen = genRef.current;
              try {
                const ratio =
                  lifecycle.activePreset === 'low'
                    ? 0.75
                    : lifecycle.activePreset === 'high'
                      ? 1.5
                      : 1;
                if (typeof gl.setPixelRatio === 'function') {
                  gl.setPixelRatio(ratio);
                }
                const dom = gl.domElement as unknown as {
                  addEventListener?: (name: string, fn: () => void) => void;
                };
                dom?.addEventListener?.('webglcontextlost', () => {
                  dispatch({
                    type: 'CONTEXT_LOST',
                    generation: attemptGen,
                    reason: 'WebGL context lost',
                  });
                });
                dispatch({ type: 'CANVAS_CREATED', generation: attemptGen });
              } catch {
                dispatch({
                  type: 'CONTEXT_LOST',
                  generation: attemptGen,
                  reason: 'GL initialization failed',
                });
              }
            }}
          >
            <MathIslandsScene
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
                : 'Loading 3D island…'}
            </AppText>
          </View>
        )}

        {lifecycle.phase === 'running' ? (
          <View testID="mi-world-ready" pointerEvents="none" style={styles.readyMarker} />
        ) : null}
      </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#7DD3FC' },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F766E',
    padding: 24,
    gap: 12,
  },
  fallbackActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  center: {
    textAlign: 'center',
  },
  readyMarker: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
});
