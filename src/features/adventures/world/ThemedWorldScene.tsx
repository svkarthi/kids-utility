import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { COMPANIONS, type CompanionId } from '@core/rewards/catalogue';
import type { GraphicsPreset } from '@features/mathIslands/types';

import type { WorldTheme } from '../types';

export type ThemedWorldSceneProps = {
  theme: WorldTheme;
  companionId: CompanionId;
  companionStage: 0 | 1 | 2;
  reducedMotion: boolean;
  graphicsPreset: GraphicsPreset;
  celebrateKey?: number;
  onFirstFrame?: () => void;
};

/**
 * Renders a distinct 3D low-poly landmark and environment for each adventure
 * alongside the explorer's active companion (puppy, dinosaur, dragon, or robot).
 */
export function ThemedWorldScene({
  theme,
  companionId,
  companionStage,
  reducedMotion,
  celebrateKey = 0,
  onFirstFrame,
}: ThemedWorldSceneProps) {
  const { scene } = useThree();
  const landmarkRef = useRef<THREE.Group>(null);
  const companionRef = useRef<THREE.Group>(null);
  const firstFrameRef = useRef(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    return () => {
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
    };
  }, [scene]);

  const companion = COMPANIONS.find((c) => c.id === companionId) ?? COMPANIONS[0];
  const compScale = 0.8 + companionStage * 0.18;

  useFrame((_, rawDelta) => {
    if (!firstFrameRef.current) {
      firstFrameRef.current = true;
      onFirstFrame?.();
    }
    if (reducedMotion) return;
    const dt = Math.min(0.05, rawDelta);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (landmarkRef.current) {
      landmarkRef.current.rotation.y = Math.sin(t * 0.35) * 0.12 + celebrateKey * 0.25;
    }
    if (companionRef.current) {
      companionRef.current.position.y = 0.45 + Math.abs(Math.sin(t * 3.2)) * 0.16;
      companionRef.current.rotation.y = Math.sin(t * 1.1) * 0.3;
    }
  });

  return (
    <>
      <color attach="background" args={[theme.skyColor]} />
      <hemisphereLight args={['#FFFFFF', theme.groundColor, theme.isSpace ? 0.85 : 1.05]} />
      <directionalLight position={[10, 16, 12]} intensity={1.15} color="#FFFBEB" />

      {/* Main island / terrain ground */}
      <mesh position={[0, -0.5, 0]}>
        <boxGeometry args={[14, 1.0, 12]} />
        <meshStandardMaterial color={theme.groundColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, -1.6, 0]}>
        <boxGeometry args={[12, 1.4, 10]} />
        <meshStandardMaterial color="#78350F" roughness={0.95} />
      </mesh>

      {theme.hasWater ? (
        <mesh position={[0, -1.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#0EA5E9" roughness={0.35} />
        </mesh>
      ) : null}

      {/* Distinct 3D landmark per adventure */}
      <group ref={landmarkRef} position={[0, 0, -2.5]}>
        {theme.landmarkKind === 'pirate-cove' ? (
          <>
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[3.8, 0.9, 1.8]} />
              <meshStandardMaterial color="#92400E" />
            </mesh>
            <mesh position={[0, 2.0, 0]}>
              <boxGeometry args={[0.18, 2.6, 0.18]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
            <mesh position={[0.6, 2.3, 0]}>
              <boxGeometry args={[1.6, 1.4, 0.1]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
          </>
        ) : theme.landmarkKind === 'chola-gopuram' ? (
          <>
            <mesh position={[0, 0.6, 0]}>
              <boxGeometry args={[3.4, 1.2, 2.6]} />
              <meshStandardMaterial color="#D97706" />
            </mesh>
            <mesh position={[0, 1.7, 0]}>
              <boxGeometry args={[2.5, 1.0, 2.0]} />
              <meshStandardMaterial color="#B45309" />
            </mesh>
            <mesh position={[0, 2.6, 0]}>
              <boxGeometry args={[1.6, 0.85, 1.3]} />
              <meshStandardMaterial color="#F59E0B" />
            </mesh>
            <mesh position={[0, 3.25, 0]}>
              <boxGeometry args={[0.9, 0.45, 0.7]} />
              <meshStandardMaterial color="#FACC15" />
            </mesh>
          </>
        ) : theme.landmarkKind === 'robot-arch' ? (
          <>
            <mesh position={[-1.8, 1.5, 0]}>
              <boxGeometry args={[0.6, 3.0, 0.8]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[1.8, 1.5, 0]}>
              <boxGeometry args={[0.6, 3.0, 0.8]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[0, 2.8, 0]}>
              <boxGeometry args={[4.4, 0.6, 0.9]} />
              <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.4} />
            </mesh>
          </>
        ) : theme.landmarkKind === 'planet-orbit' ? (
          <>
            <mesh position={[0, 2.0, 0]}>
              <boxGeometry args={[1.6, 1.6, 1.6]} />
              <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.7} />
            </mesh>
            <mesh position={[2.8, 2.0, 0.4]}>
              <boxGeometry args={[0.85, 0.85, 0.85]} />
              <meshStandardMaterial color="#38BDF8" />
            </mesh>
            <mesh position={[-2.6, 2.3, -0.5]}>
              <boxGeometry args={[0.7, 0.7, 0.7]} />
              <meshStandardMaterial color="#EF4444" />
            </mesh>
          </>
        ) : theme.landmarkKind === 'farm-barn' ? (
          <>
            <mesh position={[0, 1.1, 0]}>
              <boxGeometry args={[3.6, 2.2, 2.6]} />
              <meshStandardMaterial color="#DC2626" />
            </mesh>
            <mesh position={[0, 2.5, 0]}>
              <boxGeometry args={[4.0, 0.7, 3.0]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
          </>
        ) : theme.landmarkKind === 'race-track' ? (
          <>
            <mesh position={[-1.8, 1.4, 0]}>
              <boxGeometry args={[0.25, 2.8, 0.25]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[1.8, 1.4, 0]}>
              <boxGeometry args={[0.25, 2.8, 0.25]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[0, 2.6, 0]}>
              <boxGeometry args={[4.0, 0.55, 0.2]} />
              <meshStandardMaterial color="#EF4444" />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[0, 1.1, 0]}>
              <boxGeometry args={[3.2, 2.2, 2.2]} />
              <meshStandardMaterial color={theme.accentColor} />
            </mesh>
            <mesh position={[0, 2.5, 0]}>
              <boxGeometry args={[3.6, 0.6, 2.6]} />
              <meshStandardMaterial color="#FACC15" />
            </mesh>
          </>
        )}
      </group>

      {/* Active Companion (grows across 3 stages!) */}
      <group ref={companionRef} position={[-2.6, 0.45, 2.0]} scale={compScale}>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.62, 0.5, 0.72]} />
          <meshStandardMaterial color={companion.bodyColor} />
        </mesh>
        <mesh position={[0, 0.65, 0.2]}>
          <boxGeometry args={[0.48, 0.44, 0.48]} />
          <meshStandardMaterial color={companion.accentColor} />
        </mesh>
      </group>
    </>
  );
}
