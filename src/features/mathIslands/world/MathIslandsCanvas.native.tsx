import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber/native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@core/components/ui';
import { ErrorBoundary } from '@core/monitoring/ErrorBoundary';

import { MathIslandsScene, type MathIslandsSceneProps } from './sceneGeometry';

export type MathIslandsCanvasProps = MathIslandsSceneProps & {
  paused?: boolean;
};

/**
 * Native React Three Fiber + Expo GL canvas wrapper.
 * Delays GL surface creation until the screen transition completes and guards
 * EGL/WebGL calls for maximum compatibility across Android GPUs (Adreno/Mali).
 */
export function MathIslandsCanvas({ paused = false, ...sceneProps }: MathIslandsCanvasProps) {
  const [contextLost, setContextLost] = useState(false);
  const [glReady, setGlReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setGlReady(true), 120);
    return () => clearTimeout(timer);
  }, []);

  if (contextLost) {
    return (
      <View style={styles.fallback}>
        <AppText size={16} bold color="#FFFFFF">
          Rebuilding 3D world…
        </AppText>
      </View>
    );
  }

  if (!glReady) {
    return (
      <View style={styles.fallback}>
        <AppText size={16} bold color="#FFFFFF">
          Loading 3D island…
        </AppText>
      </View>
    );
  }

  return (
    <ErrorBoundary fallbackTitle="3D world paused">
      <View style={styles.root}>
        <Canvas
          frameloop={paused ? 'never' : 'always'}
          camera={{ fov: 52, near: 0.1, far: 140, position: [0, 5.5, 11] }}
          gl={{
            antialias: false,
            powerPreference: 'default',
          }}
          onCreated={({ gl }) => {
            try {
              const ratio =
                sceneProps.graphicsPreset === 'low'
                  ? 0.85
                  : sceneProps.graphicsPreset === 'high'
                    ? 1.5
                    : 1;
              if (typeof gl.setPixelRatio === 'function') {
                gl.setPixelRatio(ratio);
              }
              const dom = gl.domElement as unknown as {
                addEventListener?: (name: string, fn: () => void) => void;
              };
              dom?.addEventListener?.('webglcontextlost', () => setContextLost(true));
            } catch {
              // Ignore optional GL hint failures on restricted drivers
            }
          }}
        >
          <MathIslandsScene {...sceneProps} />
        </Canvas>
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
  },
});
