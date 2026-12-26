import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { VEHICLE_BY_ID } from '@core/rewards/catalogue';
import type { GraphicsPreset } from '@features/mathIslands/types';

import {
  CELL_WORLD_SIZE,
  GRID_SIZE,
  type YardRuntimeState,
} from '../engine/yardSimulation';

export type ConstructionYardSceneProps = {
  runtime: YardRuntimeState;
  vehicleColorHex?: string;
  reducedMotion: boolean;
  graphicsPreset: GraphicsPreset;
  onFirstFrame?: () => void;
};

export function ConstructionYardScene({
  runtime,
  vehicleColorHex,
  reducedMotion,
  onFirstFrame,
}: ConstructionYardSceneProps) {
  const { camera, scene } = useThree();
  const firstFrameRef = useRef(false);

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

  const { pose, save, mode } = runtime;
  const bodyColor =
    vehicleColorHex ?? VEHICLE_BY_ID[save.activeVehicleId]?.defaultColor ?? '#FACC15';

  useFrame((_, rawDelta) => {
    if (!firstFrameRef.current) {
      firstFrameRef.current = true;
      onFirstFrame?.();
    }
    const dt = Math.min(0.05, rawDelta);
    const lerp = reducedMotion ? 1 : Math.min(1, dt * 6);

    if (save.cameraMode === 'cabin') {
      // Cabin view: inside operator cab facing active tool (front or rear digger)
      const lookSign = mode === 'rear-digger' ? -1 : 1;
      const targetPos = new THREE.Vector3(pose.x, 1.85, pose.z);
      camera.position.lerp(targetPos, lerp);
      camera.lookAt(
        pose.x + Math.sin(pose.yaw) * 6 * lookSign,
        0.9,
        pose.z + Math.cos(pose.yaw) * 6 * lookSign,
      );
    } else {
      // Third-person follow view; flips cleanly to frame the rear digger when active
      const backDist = mode === 'rear-digger' ? 6.5 : -7.5;
      const targetPos = new THREE.Vector3(
        pose.x + Math.sin(pose.yaw) * backDist,
        5.2,
        pose.z + Math.cos(pose.yaw) * backDist,
      );
      camera.position.lerp(targetPos, lerp);
      camera.lookAt(pose.x, 1.0, pose.z);
    }
  });

  return (
    <>
      <color attach="background" args={['#BAE6FD']} />
      <hemisphereLight args={['#F0F9FF', '#78350F', 1.05]} />
      <directionalLight position={[12, 18, 10]} intensity={1.2} color="#FFFBEB" />

      {/* Solid yard base slab */}
      <mesh position={[0, -0.8, 0]}>
        <boxGeometry args={[20, 1.2, 20]} />
        <meshStandardMaterial color="#92400E" roughness={0.95} />
      </mesh>

      {/* Editable 8x8 height-grid terrain + compacted road tiles */}
      {save.heightGrid.map((h, idx) => {
        const gx = idx % GRID_SIZE;
        const gz = Math.floor(idx / GRID_SIZE);
        const wx = -7 + gx * CELL_WORLD_SIZE;
        const wz = -7 + gz * CELL_WORLD_SIZE;
        const isRoad = save.roadGrid[idx] === 1;
        const cellHeight = Math.max(0.25, 0.6 + h * 0.32);
        const cellColor = isRoad
          ? '#64748B'
          : h > 0
            ? '#FDE047'
            : h < 0
              ? '#78350F'
              : '#D97706';
        return (
          <mesh key={idx} position={[wx, cellHeight * 0.5 - 0.25, wz]}>
            <boxGeometry args={[CELL_WORLD_SIZE - 0.08, cellHeight, CELL_WORLD_SIZE - 0.08]} />
            <meshStandardMaterial color={cellColor} roughness={0.9} />
          </mesh>
        );
      })}

      {/* Waiting Dump Truck (visibly fills with soil!) */}
      <group position={[5.2, 0.45, -3.5]}>
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[1.9, 0.7, 2.8]} />
          <meshStandardMaterial color="#EA580C" />
        </mesh>
        <mesh position={[0, 0.95, 1.0]}>
          <boxGeometry args={[1.6, 0.9, 1.0]} />
          <meshStandardMaterial color="#F97316" />
        </mesh>
        {save.truckSoil > 0 ? (
          <mesh position={[0, 0.72 + save.truckSoil * 0.06, -0.35]}>
            <boxGeometry args={[1.6, 0.25 + save.truckSoil * 0.1, 1.7]} />
            <meshStandardMaterial color="#FDE047" />
          </mesh>
        ) : null}
      </group>

      {/* Modular Tunnel Site (east edge) */}
      <group position={[-6.5, 0.8, -5.0]}>
        <mesh position={[0, 0.7, 0]}>
          <boxGeometry args={[3.2, 2.0, 2.6]} />
          <meshStandardMaterial color="#78716C" />
        </mesh>
        {save.tunnelSections > 0 ? (
          <mesh position={[0, 0.2, 0.9]}>
            <boxGeometry args={[1.6, 1.4, 1.2 + save.tunnelSections * 0.35]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        ) : null}
      </group>

      {/* Finished Playground landmark once stage 6 is reached */}
      {save.playgroundStage >= 6 ? (
        <group position={[-5.5, 0.3, 5.2]}>
          <mesh position={[-1, 1.1, 0]}>
            <boxGeometry args={[0.18, 2.2, 0.18]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
          <mesh position={[1, 1.1, 0]}>
            <boxGeometry args={[0.18, 2.2, 0.18]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
          <mesh position={[0, 2.2, 0]}>
            <boxGeometry args={[2.4, 0.2, 0.2]} />
            <meshStandardMaterial color="#FACC15" />
          </mesh>
        </group>
      ) : null}

      {/* Articulated Active Construction Machine (JCB-style Backhoe / Fleet) */}
      <group position={[pose.x, 0.45, pose.z]} rotation={[0, pose.yaw, 0]}>
        {/* Chassis */}
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[1.5, 0.65, 2.3]} />
          <meshStandardMaterial color={bodyColor} roughness={0.6} />
        </mesh>
        {/* Operator Cabin */}
        <mesh position={[0, 1.05, -0.1]}>
          <boxGeometry args={[1.25, 0.95, 1.2]} />
          <meshStandardMaterial color="#1E293B" roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.56, -0.1]}>
          <boxGeometry args={[1.38, 0.14, 1.32]} />
          <meshStandardMaterial color={bodyColor} />
        </mesh>
        {/* Wheels */}
        {[
          [-0.82, 0.1, 0.78],
          [0.82, 0.1, 0.78],
          [-0.82, 0.16, -0.78],
          [0.82, 0.16, -0.78],
        ].map(([wx, wy, wz], i) => (
          <mesh key={i} position={[wx, wy, wz]}>
            <boxGeometry args={[0.32, i >= 2 ? 0.82 : 0.64, i >= 2 ? 0.82 : 0.64]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
        ))}

        {/* Headlights */}
        <mesh position={[-0.45, 0.5, 1.18]}>
          <boxGeometry args={[0.24, 0.18, 0.08]} />
          <meshStandardMaterial
            color={pose.headlightsOn ? '#FEF08A' : '#CBD5E1'}
            emissive={pose.headlightsOn ? '#FACC15' : '#000000'}
            emissiveIntensity={pose.headlightsOn ? 0.9 : 0}
          />
        </mesh>
        <mesh position={[0.45, 0.5, 1.18]}>
          <boxGeometry args={[0.24, 0.18, 0.08]} />
          <meshStandardMaterial
            color={pose.headlightsOn ? '#FEF08A' : '#CBD5E1'}
            emissive={pose.headlightsOn ? '#FACC15' : '#000000'}
            emissiveIntensity={pose.headlightsOn ? 0.9 : 0}
          />
        </mesh>

        {/* Articulated Front Loader Arm + Shovel */}
        <group position={[0, 0.5, 1.1]} rotation={[-pose.frontArmAngle, 0, 0]}>
          <mesh position={[-0.65, 0.05, 0.65]}>
            <boxGeometry args={[0.16, 0.16, 1.35]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0.65, 0.05, 0.65]}>
            <boxGeometry args={[0.16, 0.16, 1.35]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <group position={[0, 0.05, 1.35]} rotation={[pose.frontBucketAngle, 0, 0]}>
            <mesh>
              <boxGeometry args={[1.65, 0.52, 0.65]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
            {save.bucketSoil > 0 ? (
              <mesh position={[0, 0.24, 0]}>
                <boxGeometry args={[1.4, 0.25 + save.bucketSoil * 0.06, 0.5]} />
                <meshStandardMaterial color="#FDE047" />
              </mesh>
            ) : null}
          </group>
        </group>

        {/* Articulated Rear Digging Arm (Boom + Dipper + Rear Bucket + Stabilizers) */}
        <group position={[0, 0.45, -1.2]} rotation={[0, pose.rearSwingAngle, 0]}>
          {pose.stabilizersDown ? (
            <>
              <mesh position={[-1.1, -0.35, 0]}>
                <boxGeometry args={[0.24, 0.85, 0.24]} />
                <meshStandardMaterial color="#DC2626" />
              </mesh>
              <mesh position={[1.1, -0.35, 0]}>
                <boxGeometry args={[0.24, 0.85, 0.24]} />
                <meshStandardMaterial color="#DC2626" />
              </mesh>
            </>
          ) : null}
          <group rotation={[pose.rearBoomAngle, 0, 0]}>
            <mesh position={[0, 0.45, -0.55]}>
              <boxGeometry args={[0.24, 0.24, 1.35]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
            <group position={[0, 0.55, -1.2]} rotation={[pose.rearDipperAngle, 0, 0]}>
              <mesh position={[0, -0.45, -0.2]}>
                <boxGeometry args={[0.2, 1.1, 0.2]} />
                <meshStandardMaterial color="#F59E0B" />
              </mesh>
              <group position={[0, -1.0, -0.25]} rotation={[pose.rearBucketAngle, 0, 0]}>
                <mesh>
                  <boxGeometry args={[0.55, 0.45, 0.55]} />
                  <meshStandardMaterial color="#334155" />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </>
  );
}
