import { useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { StyleSheet, View } from 'react-native';

import { ErrorBoundary } from '@core/monitoring/ErrorBoundary';
import { registerLiveCanvasOwner } from '@features/mathIslands/world/rendererLifecycle';

import { ThemedWorldScene, type ThemedWorldSceneProps } from './ThemedWorldScene';

export function ThemedWorldCanvas(
  props: ThemedWorldSceneProps & { paused?: boolean; onExitHome?: () => void },
) {
  const { paused = false, onExitHome, ...sceneProps } = props;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const release = registerLiveCanvasOwner();
    return release;
  }, []);

  const handleFirstFrame = useCallback(() => setReady(true), []);

  return (
    <ErrorBoundary fallbackTitle="3D world paused" onGoHome={onExitHome}>
      <View style={styles.root}>
        <Canvas
          frameloop={paused ? 'never' : 'always'}
          camera={{ fov: 50, near: 0.1, far: 120, position: [0, 4.2, 8.8] }}
          gl={{ antialias: true }}
        >
          <ThemedWorldScene {...sceneProps} onFirstFrame={handleFirstFrame} />
        </Canvas>
        {ready ? <View testID="mi-world-ready" pointerEvents="none" style={styles.marker} /> : null}
      </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  marker: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
