import { useCallback, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { StyleSheet, View } from 'react-native';

import { AppText, BigButton } from '@core/components/ui';
import { ErrorBoundary } from '@core/monitoring/ErrorBoundary';

import { MathIslandsScene, type MathIslandsSceneProps } from './sceneGeometry';

export type MathIslandsCanvasProps = MathIslandsSceneProps & {
  paused?: boolean;
  onExitHome?: () => void;
};

export function MathIslandsCanvas({
  paused = false,
  onExitHome,
  ...sceneProps
}: MathIslandsCanvasProps) {
  const [contextLost, setContextLost] = useState(false);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const handleFirstFrame = useCallback(() => {
    setReady(true);
  }, []);

  if (contextLost) {
    return (
      <View style={styles.fallback} testID="mi-world-failed">
        <AppText size={18} bold color="#FFFFFF">
          The 3D island needed a break.
        </AppText>
        <View style={styles.actions}>
          <BigButton
            label="Retry"
            icon="refresh"
            onPress={() => {
              setContextLost(false);
              setReady(false);
              setAttempt((a) => a + 1);
            }}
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

  const dpr: [number, number] =
    sceneProps.graphicsPreset === 'low'
      ? [0.75, 1]
      : sceneProps.graphicsPreset === 'high'
        ? [1, 2]
        : [1, 1.5];

  return (
    <ErrorBoundary fallbackTitle="3D world paused" onGoHome={onExitHome}>
      <View style={styles.root}>
        <Canvas
          key={`web-gl-${attempt}`}
          dpr={dpr}
          frameloop={paused ? 'never' : 'always'}
          camera={{ fov: 52, near: 0.1, far: 140, position: [0, 5.5, 11] }}
          gl={{ antialias: sceneProps.graphicsPreset !== 'low' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
            gl.domElement.addEventListener('webglcontextrestored', () => {
              setContextLost(false);
            });
          }}
        >
          <MathIslandsScene {...sceneProps} onFirstFrame={handleFirstFrame} />
        </Canvas>
        {ready ? (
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
    gap: 12,
    padding: 24,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  readyMarker: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
});
