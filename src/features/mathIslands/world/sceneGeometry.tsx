import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import {
  FREE_BUILD_SLOTS,
  ROOF_COLOR_HEX,
  SCARF_COLOR_HEX,
} from '../content/missions';
import type {
  AvatarConfig,
  BridgeGapVisualState,
  FrameTimingStats,
  GraphicsPreset,
  IslandId,
  MissionId,
  PlotPlacement,
  RewardUnlock,
  RoofColor,
} from '../types';
import type { WorldInputState } from './inputState';
import {
  buildBridgeColliders,
  createInitialCameraState,
  createInitialPlayerState,
  FIXED_DT,
  STATIC_GROUND_SURFACES,
  STATIC_OBSTACLES,
  stepPlayerPhysics,
  stepThirdPersonCamera,
  type CameraState,
  type PlayerPhysicsState,
} from './physics';

export type NearbyInteractable = {
  id: string;
  label: string;
  missionId?: MissionId;
  kind: 'mission' | 'build-plot' | 'festival';
};

export type MathIslandsSceneProps = {
  avatar: AvatarConfig;
  chosenRoofColor: RoofColor;
  bridgeGaps: BridgeGapVisualState[];
  repairedLandmarks: IslandId[];
  festivalUnlocked: boolean;
  rewards: RewardUnlock[];
  plotPlacements: PlotPlacement[];
  inputRef: MutableRefObject<WorldInputState>;
  initialSpawn?: [number, number, number];
  initialCameraHeading?: number;
  reducedMotion: boolean;
  graphicsPreset: GraphicsPreset;
  puzzleFocus?: {
    position: [number, number, number];
    lookAt: [number, number, number];
  } | null;
  onNearbyChange?: (target: NearbyInteractable | null) => void;
  onPlayerMovePersist?: (pos: [number, number, number], heading: number) => void;
  onRespawn?: () => void;
  onFrameStats?: (stats: FrameTimingStats) => void;
};

const INTERACT_POINTS: {
  id: string;
  label: string;
  position: [number, number, number];
  radius: number;
  missionId?: MissionId;
  kind: 'mission' | 'build-plot' | 'festival';
}[] = [
  { id: 'bridge-start', label: 'Fix Bridge', position: [0, 0, -3.1], radius: 2.5, missionId: 'bb-1', kind: 'mission' },
  { id: 'bay-carriages', label: 'Carriages', position: [3.6, 0, -1.8], radius: 2.2, missionId: 'bb-2', kind: 'mission' },
  { id: 'bay-ten-track', label: 'Ten Track', position: [6.4, 0, 1.5], radius: 2.2, missionId: 'bb-3', kind: 'mission' },
  { id: 'orchard-apples', label: 'Apples', position: [16, 0.8, -5], radius: 2.5, missionId: 'oh-1', kind: 'mission' },
  { id: 'orchard-crates', label: 'Crates', position: [18.5, 0.8, -8], radius: 2.5, missionId: 'oh-2', kind: 'mission' },
  { id: 'orchard-trees', label: 'Tree Rows', position: [21, 0.8, -4.5], radius: 2.5, missionId: 'oh-3', kind: 'mission' },
  { id: 'garden-flowers', label: 'Flowers', position: [14, 0.5, 14], radius: 2.5, missionId: 'gg-1', kind: 'mission' },
  { id: 'garden-fence', label: 'Fence', position: [17, 0.5, 16.5], radius: 2.5, missionId: 'gg-2', kind: 'mission' },
  { id: 'garden-layouts', label: 'Groups', position: [15.5, 0.5, 19.5], radius: 2.5, missionId: 'gg-3', kind: 'mission' },
  { id: 'picnic-berries', label: 'Berries', position: [-1, 0.2, 16], radius: 2.5, missionId: 'pp-1', kind: 'mission' },
  { id: 'picnic-biscuits', label: 'Biscuits', position: [-3.5, 0.2, 19], radius: 2.5, missionId: 'pp-2', kind: 'mission' },
  { id: 'picnic-shells', label: 'Shells', position: [0.5, 0.2, 20.5], radius: 2.5, missionId: 'pp-3', kind: 'mission' },
  { id: 'build-plot', label: 'Build Plot', position: [-4.6, 0, 3.8], radius: 2.4, kind: 'build-plot' },
  { id: 'train-festival', label: 'Festival', position: [0, 0, -9.8], radius: 2.6, missionId: 'festival', kind: 'festival' },
];

function FloatingIslandBlock({
  position,
  width,
  depth,
  grassColor,
  dirtColor = '#B07D4F',
}: {
  position: [number, number, number];
  width: number;
  depth: number;
  grassColor: string;
  dirtColor?: string;
}) {
  return (
    <group position={position}>
      {/* Grass top slab */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <boxGeometry args={[width, 0.4, depth]} />
        <meshStandardMaterial color={grassColor} roughness={0.85} />
      </mesh>
      {/* Dirt body */}
      <mesh position={[0, -1.25, 0]}>
        <boxGeometry args={[width * 0.9, 1.7, depth * 0.9]} />
        <meshStandardMaterial color={dirtColor} roughness={0.95} />
      </mesh>
      {/* Underside taper block */}
      <mesh position={[0, -2.4, 0]}>
        <boxGeometry args={[width * 0.65, 0.7, depth * 0.65]} />
        <meshStandardMaterial color="#8B5E34" roughness={0.98} />
      </mesh>
    </group>
  );
}

function BlockTree({
  position,
  foliageColor = '#22C55E',
  scale = 1,
}: {
  position: [number, number, number];
  foliageColor?: string;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.38, 1.1, 0.38]} />
        <meshStandardMaterial color="#854D0E" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[1.25, 0.95, 1.25]} />
        <meshStandardMaterial color={foliageColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.05, 0]}>
        <boxGeometry args={[0.8, 0.45, 0.8]} />
        <meshStandardMaterial color={foliageColor} roughness={0.75} />
      </mesh>
    </group>
  );
}

function DecorationProp({
  reward,
  position,
}: {
  reward: RewardUnlock;
  position: [number, number, number];
}) {
  switch (reward.kind) {
    case 'tree':
      return <BlockTree position={position} foliageColor={reward.rewardId.includes('blossom') ? '#F472B6' : '#16A34A'} scale={0.72} />;
    case 'lamp':
      return (
        <group position={position}>
          <mesh position={[0, 0.6, 0]}>
            <boxGeometry args={[0.16, 1.2, 0.16]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 1.35, 0]}>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.45} />
          </mesh>
        </group>
      );
    case 'bench':
      return (
        <group position={position}>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[1.1, 0.14, 0.48]} />
            <meshStandardMaterial color="#B45309" />
          </mesh>
          <mesh position={[-0.4, 0.18, 0]}>
            <boxGeometry args={[0.14, 0.36, 0.38]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
          <mesh position={[0.4, 0.18, 0]}>
            <boxGeometry args={[0.14, 0.36, 0.38]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
        </group>
      );
    default:
      return (
        <group position={position}>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[0.12, 1.6, 0.12]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0.32, 1.3, 0]}>
            <boxGeometry args={[0.6, 0.42, 0.08]} />
            <meshStandardMaterial color="#38BDF8" />
          </mesh>
        </group>
      );
  }
}

export function MathIslandsScene({
  avatar,
  chosenRoofColor,
  bridgeGaps,
  repairedLandmarks,
  festivalUnlocked,
  rewards,
  plotPlacements,
  inputRef,
  initialSpawn = [0, 0.05, 2.2],
  initialCameraHeading = 0,
  reducedMotion,
  graphicsPreset,
  puzzleFocus,
  onNearbyChange,
  onPlayerMovePersist,
  onRespawn,
  onFrameStats,
}: MathIslandsSceneProps) {
  const { camera, scene } = useThree();
  const avatarGroupRef = useRef<THREE.Group>(null);
  const avatarBodyRef = useRef<THREE.Group>(null);
  const birdRef = useRef<THREE.Group>(null);
  const trainRef = useRef<THREE.Group>(null);

  const playerStateRef = useRef<PlayerPhysicsState>(
    createInitialPlayerState({
      x: initialSpawn[0],
      y: initialSpawn[1],
      z: initialSpawn[2],
    }),
  );
  const camStateRef = useRef<CameraState>(createInitialCameraState(initialCameraHeading));
  const accumulatorRef = useRef(0);
  const lastNearbyIdRef = useRef<string | null>(null);
  const persistTimerRef = useRef(0);
  const frameTimesRef = useRef<number[]>([]);
  const clockElapsedRef = useRef(0);

  const allGroundSurfaces = useMemo(
    () => [...STATIC_GROUND_SURFACES, ...buildBridgeColliders(bridgeGaps)],
    [bridgeGaps],
  );

  // Release scene-owned GPU resources cleanly on unmount
  useEffect(() => {
    return () => {
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) {
          mesh.geometry.dispose();
        }
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
    };
  }, [scene]);

  const scarfHex = SCARF_COLOR_HEX[avatar.scarfColor]?.hex ?? '#F97316';
  const roofHex = ROOF_COLOR_HEX[chosenRoofColor]?.hex ?? '#F97316';
  const bodyColor =
    avatar.style === 'sprout' ? '#10B981' : avatar.style === 'star' ? '#6366F1' : '#3B82F6';

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    clockElapsedRef.current += dt;

    // Frame timing sampler (for hardware profiling)
    if (onFrameStats) {
      frameTimesRef.current.push(rawDelta * 1000);
      if (frameTimesRef.current.length >= 120) {
        const sorted = [...frameTimesRef.current].sort((a, b) => a - b);
        const avgMs = sorted.reduce((s, v) => s + v, 0) / sorted.length;
        const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? avgMs;
        onFrameStats({
          preset: graphicsPreset,
          samples: sorted.length,
          avgFps: avgMs > 0 ? Math.round(1000 / avgMs) : 0,
          p95FrameMs: Math.round(p95 * 10) / 10,
          maxFrameMs: Math.round((sorted[sorted.length - 1] ?? avgMs) * 10) / 10,
        });
        frameTimesRef.current = [];
      }
    }

    const input = inputRef.current;

    if (!puzzleFocus) {
      // Cancel auto-walk immediately on joystick input
      if (Math.hypot(input.moveX, input.moveY) >= 0.14 && input.autoWalkTarget) {
        input.autoWalkTarget = null;
      }

      // Bounded fixed-step physics
      accumulatorRef.current = Math.min(0.1, accumulatorRef.current + dt);
      while (accumulatorRef.current >= FIXED_DT) {
        const { player: nextPlayer, reachedAutoWalkTarget } = stepPlayerPhysics(
          playerStateRef.current,
          {
            moveX: input.moveX,
            moveY: input.moveY,
            cameraYaw: camStateRef.current.yaw,
            jumpHeld: input.jumpHeld,
            autoWalkTarget: input.autoWalkTarget,
          },
          allGroundSurfaces,
          STATIC_OBSTACLES,
          FIXED_DT,
        );
        playerStateRef.current = nextPlayer;
        if (reachedAutoWalkTarget) {
          input.autoWalkTarget = null;
        }
        if (nextPlayer.respawnedThisStep) {
          onRespawn?.();
        }
        accumulatorRef.current -= FIXED_DT;
      }

      // Third-person camera update
      const orbitYaw = input.orbitDeltaYaw;
      const orbitPitch = input.orbitDeltaPitch;
      const shouldRecenter = input.recenterRequested;
      input.orbitDeltaYaw = 0;
      input.orbitDeltaPitch = 0;
      input.recenterRequested = false;

      camStateRef.current = stepThirdPersonCamera(
        camStateRef.current,
        playerStateRef.current,
        STATIC_OBSTACLES,
        {
          orbitDeltaYaw: orbitYaw,
          orbitDeltaPitch: orbitPitch,
          recenter: shouldRecenter,
          reducedMotion,
          dt,
        },
      );

      camera.position.set(
        camStateRef.current.position.x,
        camStateRef.current.position.y,
        camStateRef.current.position.z,
      );
      camera.lookAt(
        camStateRef.current.lookAt.x,
        camStateRef.current.lookAt.y,
        camStateRef.current.lookAt.z,
      );

      // Periodic safe position notification (throttled)
      persistTimerRef.current += dt;
      if (persistTimerRef.current > 2.5 && onPlayerMovePersist) {
        persistTimerRef.current = 0;
        const safe = playerStateRef.current.lastSafePosition;
        onPlayerMovePersist([safe.x, safe.y, safe.z], camStateRef.current.yaw);
      }

      // Nearby interactable detection (never activate through walls)
      if (onNearbyChange) {
        const px = playerStateRef.current.position.x;
        const pz = playerStateRef.current.position.z;
        let closest: (typeof INTERACT_POINTS)[number] | null = null;
        let bestDist = Infinity;
        for (const pt of INTERACT_POINTS) {
          const d = Math.hypot(px - pt.position[0], pz - pt.position[2]);
          if (d <= pt.radius && d < bestDist) {
            bestDist = d;
            closest = pt;
          }
        }
        const nextId = closest?.id ?? null;
        if (nextId !== lastNearbyIdRef.current) {
          lastNearbyIdRef.current = nextId;
          onNearbyChange(
            closest
              ? {
                  id: closest.id,
                  label: closest.label,
                  missionId: closest.missionId,
                  kind: closest.kind,
                }
              : null,
          );
        }
      }
    } else {
      // Smoothly frame the puzzle area while keeping the world genuinely 3D
      const lerpFactor = reducedMotion ? 1 : Math.min(1, dt * 4);
      camera.position.x += (puzzleFocus.position[0] - camera.position.x) * lerpFactor;
      camera.position.y += (puzzleFocus.position[1] - camera.position.y) * lerpFactor;
      camera.position.z += (puzzleFocus.position[2] - camera.position.z) * lerpFactor;
      camera.lookAt(puzzleFocus.lookAt[0], puzzleFocus.lookAt[1], puzzleFocus.lookAt[2]);
    }

    // Update avatar mesh transform outside React state
    const p = playerStateRef.current;
    if (avatarGroupRef.current) {
      avatarGroupRef.current.position.set(p.position.x, p.position.y, p.position.z);
      avatarGroupRef.current.rotation.y = p.facingYaw;
    }
    if (avatarBodyRef.current) {
      const bob =
        reducedMotion || !p.isMoving || !p.grounded ? 0 : Math.abs(Math.sin(p.walkPhase)) * 0.1;
      avatarBodyRef.current.position.y = bob;
    }

    // Square companion bird gentle bob
    if (birdRef.current && !reducedMotion) {
      birdRef.current.position.y = 0.55 + Math.sin(clockElapsedRef.current * 3.5) * 0.08;
    }

    // Animated festival train once all four landmarks are repaired
    if (trainRef.current && festivalUnlocked && !reducedMotion) {
      const t = clockElapsedRef.current * 0.6;
      trainRef.current.position.x = Math.sin(t) * 2.8;
      trainRef.current.rotation.y = Math.cos(t) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  });

  const rewardMap = useMemo(() => {
    const map = new Map<string, RewardUnlock>();
    rewards.forEach((r) => map.set(r.rewardId, r));
    return map;
  }, [rewards]);

  const gapZCenters = [-4.5, -6.6, -8.7];

  return (
    <>
      <color attach="background" args={['#7DD3FC']} />
      <fog attach="fog" args={['#7DD3FC', 28, 78]} />

      {/* Simple, crisp tablet-friendly lighting */}
      <hemisphereLight args={['#E0F2FE', '#14532D', 0.95]} />
      <directionalLight position={[12, 20, 10]} intensity={1.15} color="#FFFBEB" />

      {/* Floating Island 1: Bridge Bay */}
      <FloatingIslandBlock position={[0, 0, 2]} width={18} depth={11} grassColor="#4ADE80" />
      {/* Walkable slope ramp + raised overlook platform */}
      <mesh position={[7, 0.55, 0]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[3.2, 0.25, 3]} />
        <meshStandardMaterial color="#86EFAC" roughness={0.85} />
      </mesh>
      <mesh position={[7.75, 0.55, 3]}>
        <boxGeometry args={[2.5, 1.1, 3]} />
        <meshStandardMaterial color="#22C55E" roughness={0.85} />
      </mesh>
      {/* Solid obstacle stone block (prototype test obstacle) */}
      <mesh position={[-6.1, 0.7, -1.1]}>
        <boxGeometry args={[1.4, 1.4, 1.4]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.95} />
      </mesh>

      {/* Bridge Bay north landing + Village Station House */}
      <FloatingIslandBlock position={[0, 0, -12]} width={10} depth={5} grassColor="#4ADE80" />
      <group position={[0, 0, -12]}>
        {/* Station walls */}
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[4.2, 2.2, 2.4]} />
          <meshStandardMaterial color="#FEF3C7" roughness={0.8} />
        </mesh>
        {/* Door */}
        <mesh position={[0, 0.65, 1.22]}>
          <boxGeometry args={[0.9, 1.3, 0.08]} />
          <meshStandardMaterial color="#92400E" />
        </mesh>
        {/* Dynamic chosen roof color */}
        <mesh position={[0, 2.55, 0]}>
          <boxGeometry args={[4.8, 0.75, 3.0]} />
          <meshStandardMaterial color={roofHex} roughness={0.65} />
        </mesh>
        <mesh position={[0, 3.05, 0]}>
          <boxGeometry args={[3.2, 0.38, 1.9]} />
          <meshStandardMaterial color={roofHex} roughness={0.6} />
        </mesh>
      </group>

      {/* Three-gap interactive bridge */}
      {gapZCenters.map((zCenter, gapIdx) => {
        const gap = bridgeGaps[gapIdx] ?? {
          gapIndex: gapIdx,
          laidCount: 0,
          totalNeeded: 5,
          repaired: false,
        };
        const plankCount = gap.repaired ? gap.totalNeeded : gap.laidCount;
        return (
          <group key={gapIdx} position={[0, -0.05, zCenter]}>
            {/* Side rails */}
            <mesh position={[-1.45, 0.25, 0]}>
              <boxGeometry args={[0.18, 0.45, 2.1]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
            <mesh position={[1.45, 0.25, 0]}>
              <boxGeometry args={[0.18, 0.45, 2.1]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
            {/* Dynamic planks based on saved placement state */}
            {Array.from({ length: Math.min(gap.totalNeeded, Math.max(1, plankCount)) }).map(
              (_, pIdx) => {
                const offset = -0.78 + (pIdx / Math.max(1, gap.totalNeeded - 1)) * 1.56;
                const isPlaced = pIdx < plankCount;
                if (!isPlaced) return null;
                return (
                  <mesh key={pIdx} position={[0, 0.04, offset]}>
                    <boxGeometry args={[2.75, 0.14, 0.32]} />
                    <meshStandardMaterial
                      color={gap.repaired ? '#F59E0B' : '#FDE047'}
                      roughness={0.7}
                    />
                  </mesh>
                );
              },
            )}
            {/* Glowing marker when unrepaired */}
            {!gap.repaired ? (
              <mesh position={[0, 0.9, 0]}>
                <boxGeometry args={[0.42, 0.42, 0.42]} />
                <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.6} />
              </mesh>
            ) : null}
          </group>
        );
      })}

      {/* Little square companion bird beside the bridge */}
      <group ref={birdRef} position={[1.9, 0.55, -2.6]}>
        <mesh>
          <boxGeometry args={[0.48, 0.42, 0.48]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.6} />
        </mesh>
        {/* Beak */}
        <mesh position={[0, 0, -0.28]}>
          <boxGeometry args={[0.18, 0.14, 0.14]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        {/* Wing */}
        <mesh position={[0.26, 0, 0]}>
          <boxGeometry args={[0.1, 0.24, 0.28]} />
          <meshStandardMaterial color="#0284C7" />
        </mesh>
      </group>

      {/* Floating Island 2: Orchard Hill */}
      <FloatingIslandBlock position={[18.5, 0.8, -5.5]} width={13} depth={13} grassColor="#86EFAC" />
      <mesh position={[10.5, 0.35, -0.7]} rotation={[0, 0, 0.18]}>
        <boxGeometry args={[4.4, 0.22, 3]} />
        <meshStandardMaterial color="#FCD34D" />
      </mesh>
      {/* Orchard Apple Barn */}
      <group position={[21.2, 0.8, -9.6]}>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[3.5, 2.2, 2.8]} />
          <meshStandardMaterial color={repairedLandmarks.includes('orchard-hill') ? '#EA580C' : '#CBD5E1'} />
        </mesh>
        <mesh position={[0, 2.5, 0]}>
          <boxGeometry args={[4.0, 0.7, 3.2]} />
          <meshStandardMaterial color="#9A3412" />
        </mesh>
      </group>
      <BlockTree position={[15.5, 0.8, -3.5]} foliageColor="#EF4444" scale={0.9} />
      <BlockTree position={[17.8, 0.8, -2.5]} foliageColor="#22C55E" scale={0.85} />

      {/* Floating Island 3: Garden Grove */}
      <FloatingIslandBlock position={[17, 0.5, 16.5]} width={13} depth={12} grassColor="#4ADE80" />
      <mesh position={[17, 0.5, 5.8]}>
        <boxGeometry args={[3, 0.22, 10]} />
        <meshStandardMaterial color="#FDE68A" />
      </mesh>
      <BlockTree position={[20.5, 0.5, 14]} foliageColor="#F472B6" scale={1.0} />
      <BlockTree position={[13.2, 0.5, 19]} foliageColor="#A855F7" scale={0.85} />

      {/* Floating Island 4: Picnic Port */}
      <FloatingIslandBlock position={[-1.5, 0.2, 18]} width={13} depth={11} grassColor="#34D399" />
      <mesh position={[-1, 0.05, 10]}>
        <boxGeometry args={[3, 0.22, 5.8]} />
        <meshStandardMaterial color="#FDE68A" />
      </mesh>
      <mesh position={[7.8, 0.3, 17.5]}>
        <boxGeometry args={[6, 0.22, 3]} />
        <meshStandardMaterial color="#FDE68A" />
      </mesh>

      {/* Free-build plot pad & earned decorations */}
      <mesh position={[-4.6, 0.02, 3.8]}>
        <boxGeometry args={[4.8, 0.06, 4.2]} />
        <meshStandardMaterial color="#FEF9C3" roughness={0.95} />
      </mesh>
      {plotPlacements.map((placement) => {
        const slot = FREE_BUILD_SLOTS.find((s) => s.id === placement.slotId);
        const reward = rewardMap.get(placement.rewardId);
        if (!slot || !reward) return null;
        return <DecorationProp key={placement.slotId} reward={reward} position={slot.position} />;
      })}

      {/* Animated Train Festival Engine */}
      {festivalUnlocked ? (
        <group ref={trainRef} position={[0, 0.5, -10.2]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[1.6, 0.75, 0.9]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
          <mesh position={[0.45, 0.9, 0]}>
            <boxGeometry args={[0.6, 0.6, 0.78]} />
            <meshStandardMaterial color="#FACC15" />
          </mesh>
          <mesh position={[-0.45, 0.95, 0]}>
            <boxGeometry args={[0.25, 0.45, 0.25]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        </group>
      ) : null}

      {/* Scenery trees on Bridge Bay (low-poly, cheap) */}
      {graphicsPreset !== 'low' ? (
        <>
          <BlockTree position={[-7.2, 0, 5.2]} />
          <BlockTree position={[7.4, 1.1, 3.5]} scale={0.78} />
          <BlockTree position={[-3.8, 0, -12.6]} scale={0.85} />
          <BlockTree position={[3.8, 0, -12.6]} scale={0.85} />
        </>
      ) : null}

      {/* Original block-built Explorer Avatar */}
      <group ref={avatarGroupRef} position={initialSpawn}>
        {/* Inexpensive ground contact shadow disc */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.46, 12]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.22} />
        </mesh>

        <group ref={avatarBodyRef}>
          {/* Legs */}
          <mesh position={[-0.16, 0.26, 0]}>
            <boxGeometry args={[0.24, 0.52, 0.24]} />
            <meshStandardMaterial color="#1E3A8A" />
          </mesh>
          <mesh position={[0.16, 0.26, 0]}>
            <boxGeometry args={[0.24, 0.52, 0.24]} />
            <meshStandardMaterial color="#1E3A8A" />
          </mesh>
          {/* Torso */}
          <mesh position={[0, 0.78, 0]}>
            <boxGeometry args={[0.62, 0.58, 0.36]} />
            <meshStandardMaterial color={bodyColor} roughness={0.65} />
          </mesh>
          {/* Scarf */}
          <mesh position={[0, 1.05, 0]}>
            <boxGeometry args={[0.68, 0.16, 0.44]} />
            <meshStandardMaterial color={scarfHex} roughness={0.55} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 1.38, 0]}>
            <boxGeometry args={[0.56, 0.52, 0.5]} />
            <meshStandardMaterial color="#FDE68A" roughness={0.65} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.12, 1.4, 0.26]}>
            <boxGeometry args={[0.09, 0.09, 0.04]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0.12, 1.4, 0.26]}>
            <boxGeometry args={[0.09, 0.09, 0.04]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
        </group>
      </group>
    </>
  );
}
