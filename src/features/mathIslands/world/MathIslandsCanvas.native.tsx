import { useState } from 'react';
import { Canvas } from '@react-three/fiber/native';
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
          Rebuilding 3D world…
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Canvas
        frameloop={paused ? 'never' : 'always'}
        camera={{ fov: 52, near: 0.1, far: 140, position: [0, 5.5, 11] }}
        gl={{ antialias: sceneProps.graphicsPreset !== 'low', powerPreference: 'default' }}
        onCreated={({ gl }) => {
          const ratio =
            sceneProps.graphicsPreset === 'low'
              ? 0.85
              : sceneProps.graphicsPreset === 'high'
                ? 2
                : 1.25;
          gl.setPixelRatio(ratio);
          const dom = gl.domElement as unknown as {
            addEventListener?: (name: string, fn: () => void) => void;
          };
          dom?.addEventListener?.('webglcontextlost', () => setContextLost(true));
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
