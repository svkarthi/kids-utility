import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@core/components/ui';

import { MathIslandsScene, type MathIslandsSceneProps } from './sceneGeometry';

export type MathIslandsCanvasProps = MathIslandsSceneProps & {
  paused?: boolean;
};

export function MathIslandsCanvas({ paused = false, ...sceneProps }: MathIslandsCanvasProps) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <View style={styles.fallback}>
        <AppText size={16} bold color="#FFFFFF">
          3D graphics paused. Re-open the island to restore.
        </AppText>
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
    <View style={styles.root}>
      <Canvas
        dpr={dpr}
        frameloop={paused ? 'never' : 'always'}
        camera={{ fov: 52, near: 0.1, far: 140, position: [0, 5.5, 11] }}
        gl={{ antialias: sceneProps.graphicsPreset !== 'low' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <MathIslandsScene {...sceneProps} />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#7DD3FC' },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F766E',
  },
});
