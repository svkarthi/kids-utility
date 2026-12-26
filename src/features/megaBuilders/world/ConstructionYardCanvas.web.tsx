import { useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { StyleSheet, View } from 'react-native';

import { ErrorBoundary } from '@core/monitoring/ErrorBoundary';
import { registerLiveCanvasOwner } from '@features/mathIslands/world/rendererLifecycle';

import {
  ConstructionYardScene,
  type ConstructionYardSceneProps,
} from './ConstructionYardScene';

export function ConstructionYardCanvas(
  props: ConstructionYardSceneProps & { paused?: boolean; onExitHome?: () => void },
) {
  const { paused = false, onExitHome, ...sceneProps } = props;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const release = registerLiveCanvasOwner();
    return release;
  }, []);

  const handleFirstFrame = useCallback(() => setReady(true), []);

  return (
    <ErrorBoundary fallbackTitle="Construction Yard paused" onGoHome={onExitHome}>
      <View style={styles.root}>
        <Canvas
          frameloop={paused ? 'never' : 'always'}
          camera={{ fov: 54, near: 0.1, far: 120, position: [0, 5.2, 9.5] }}
          gl={{ antialias: true }}
        >
          <ConstructionYardScene {...sceneProps} onFirstFrame={handleFirstFrame} />
        </Canvas>
        {ready ? <View testID="mi-world-ready" pointerEvents="none" style={styles.marker} /> : null}
      </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#BAE6FD' },
  marker: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
