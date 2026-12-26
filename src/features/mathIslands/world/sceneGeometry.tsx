import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import {
  getBrickTexture,
  getCementTexture,
  getTileTexture,
  getWoodTexture,
} from '@core/graphics/proceduralTextures';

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
  celebrateKey?: number;
  puzzleFocus?: {
    position: [number, number, number];
    lookAt: [number, number, number];
  } | null;
  onNearbyChange?: (target: NearbyInteractable | null) => void;
  onPlayerMovePersist?: (pos: [number, number, number], heading: number) => void;
  onRespawn?: () => void;
  onFrameStats?: (stats: FrameTimingStats) => void;
  onFirstFrame?: () => void;
  cementHouse?: {
    stage: number;
    tileColor: string;
    roofColor: string;
  };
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

const CONFETTI_COLORS = ['#FDE047', '#F97316', '#38BDF8', '#4ADE80', '#EC4899', '#A855F7'];

const CLOUD_DEFS: { x: number; y: number; z: number; s: number }[] = [
  { x: -16, y: 8.5, z: -14, s: 1.4 },
  { x: 14, y: 10.2, z: -18, s: 1.7 },
  { x: 26, y: 7.5, z: 6, s: 1.3 },
  { x: -14, y: 9.0, z: 16, s: 1.5 },
  { x: 4, y: 11.4, z: 26, s: 1.8 },
];

function CloudPuff({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[3.2, 0.9, 1.8]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
      </mesh>
      <mesh position={[-0.6, 0.55, 0]}>
        <boxGeometry args={[1.6, 0.7, 1.3]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.95} />
      </mesh>
      <mesh position={[0.7, 0.4, 0.1]}>
        <boxGeometry args={[1.3, 0.55, 1.2]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.95} />
      </mesh>
    </group>
  );
}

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
      {/* Lush grass top slab */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <boxGeometry args={[width, 0.4, depth]} />
        <meshStandardMaterial color={grassColor} roughness={0.85} />
      </mesh>
      {/* Subtle grass bevel edge */}
      <mesh position={[0, -0.48, 0]}>
        <boxGeometry args={[width * 0.96, 0.2, depth * 0.96]} />
        <meshStandardMaterial color="#16A34A" roughness={0.9} />
      </mesh>
      {/* Dirt body */}
      <mesh position={[0, -1.35, 0]}>
        <boxGeometry args={[width * 0.9, 1.7, depth * 0.9]} />
        <meshStandardMaterial color={dirtColor} roughness={0.95} />
      </mesh>
      {/* Underside rock taper block */}
      <mesh position={[0, -2.55, 0]}>
        <boxGeometry args={[width * 0.65, 0.85, depth * 0.65]} />
        <meshStandardMaterial color="#7C5333" roughness={0.98} />
      </mesh>
    </group>
  );
}

function FlowerPatch({
  position,
  color = '#F472B6',
}: {
  position: [number, number, number];
  color?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[0.12, 0.28, 0.12]} />
        <meshStandardMaterial color="#15803D" />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[0.28, 0.18, 0.28]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[0.12, 0.14, 0.12]} />
        <meshStandardMaterial color="#FDE047" />
      </mesh>
    </group>
  );
}

function BlockTree({
  position,
  foliageColor = '#22C55E',
  scale = 1,
  withApples = false,
}: {
  position: [number, number, number];
  foliageColor?: string;
  scale?: number;
  withApples?: boolean;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.4, 1.1, 0.4]} />
        <meshStandardMaterial color="#854D0E" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[1.3, 0.98, 1.3]} />
        <meshStandardMaterial color={foliageColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.08, 0]}>
        <boxGeometry args={[0.85, 0.48, 0.85]} />
        <meshStandardMaterial color={foliageColor} roughness={0.75} />
      </mesh>
      {withApples ? (
        <>
          <mesh position={[0.52, 1.35, 0.62]}>
            <boxGeometry args={[0.22, 0.22, 0.22]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
          <mesh position={[-0.45, 1.55, 0.64]}>
            <boxGeometry args={[0.22, 0.22, 0.22]} />
            <meshStandardMaterial color="#DC2626" />
          </mesh>
          <mesh position={[0.2, 1.25, -0.66]}>
            <boxGeometry args={[0.22, 0.22, 0.22]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
        </>
      ) : null}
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
      return (
        <BlockTree
          position={position}
          foliageColor={reward.rewardId.includes('blossom') ? '#F472B6' : '#16A34A'}
          scale={0.76}
          withApples={reward.rewardId.includes('apple')}
        />
      );
    case 'lamp':
      return (
        <group position={position}>
          <mesh position={[0, 0.6, 0]}>
            <boxGeometry args={[0.16, 1.2, 0.16]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 1.35, 0]}>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.65} />
          </mesh>
          <mesh position={[0, 1.62, 0]}>
            <boxGeometry args={[0.5, 0.12, 0.5]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        </group>
      );
    case 'bench':
      return (
        <group position={position}>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[1.15, 0.14, 0.5]} />
            <meshStandardMaterial color="#B45309" />
          </mesh>
          <mesh position={[0, 0.62, -0.2]}>
            <boxGeometry args={[1.15, 0.28, 0.1]} />
            <meshStandardMaterial color="#D97706" />
          </mesh>
          <mesh position={[-0.4, 0.18, 0]}>
            <boxGeometry args={[0.14, 0.36, 0.4]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
          <mesh position={[0.4, 0.18, 0]}>
            <boxGeometry args={[0.14, 0.36, 0.4]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
        </group>
      );
    default:
      return (
        <group position={position}>
          <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[0.12, 1.7, 0.12]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0.34, 1.35, 0]}>
            <boxGeometry args={[0.64, 0.44, 0.08]} />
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
  celebrateKey = 0,
  puzzleFocus,
  onNearbyChange,
  onPlayerMovePersist,
  onRespawn,
  onFrameStats,
  onFirstFrame,
  cementHouse,
}: MathIslandsSceneProps) {
  const { camera, scene } = useThree();
  const avatarGroupRef = useRef<THREE.Group>(null);
  const avatarBodyRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const birdRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const trainRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const beaconsRef = useRef<THREE.Group>(null);
  const confettiRef = useRef<THREE.Group>(null);
  const houseRoofRef = useRef<THREE.Group>(null);
  const celebrateTimerRef = useRef(0);
  const lastCelebrateKeyRef = useRef(celebrateKey);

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
  const firstFrameFiredRef = useRef(false);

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

  const [faceTexture, setFaceTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const uri = avatar.photoUri;
    if (!uri) {
      return;
    }
    let disposed = false;
    const loader = new THREE.TextureLoader();
    loader.load(
      uri,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setFaceTexture((prev) => {
          prev?.dispose();
          return tex;
        });
      },
      undefined,
      () => {
        if (!disposed) setFaceTexture(null);
      },
    );
    return () => {
      disposed = true;
    };
  }, [avatar.photoUri]);

  useEffect(() => {
    return () => {
      faceTexture?.dispose();
    };
  }, [faceTexture]);

  const activeFaceTexture = avatar.photoUri ? faceTexture : null;

  const scarfHex = SCARF_COLOR_HEX[avatar.scarfColor]?.hex ?? '#F97316';
  const roofHex = ROOF_COLOR_HEX[chosenRoofColor]?.hex ?? '#F97316';
  const bodyColor =
    avatar.style === 'sprout' ? '#10B981' : avatar.style === 'star' ? '#6366F1' : '#3B82F6';

  useFrame((_, rawDelta) => {
    if (!firstFrameFiredRef.current) {
      firstFrameFiredRef.current = true;
      onFirstFrame?.();
    }
    const dt = Math.min(0.05, rawDelta);
    clockElapsedRef.current += dt;
    const t = clockElapsedRef.current;

    // Trigger confetti burst when celebrateKey increments
    if (celebrateKey !== lastCelebrateKeyRef.current) {
      lastCelebrateKeyRef.current = celebrateKey;
      if (!reducedMotion) {
        celebrateTimerRef.current = 1.6;
      }
    }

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
      if (Math.hypot(input.moveX, input.moveY) >= 0.14 && input.autoWalkTarget) {
        input.autoWalkTarget = null;
      }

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

      persistTimerRef.current += dt;
      if (persistTimerRef.current > 2.5 && onPlayerMovePersist) {
        persistTimerRef.current = 0;
        const safe = playerStateRef.current.lastSafePosition;
        onPlayerMovePersist([safe.x, safe.y, safe.z], camStateRef.current.yaw);
      }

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
      const lerpFactor = reducedMotion ? 1 : Math.min(1, dt * 4);
      camera.position.x += (puzzleFocus.position[0] - camera.position.x) * lerpFactor;
      camera.position.y += (puzzleFocus.position[1] - camera.position.y) * lerpFactor;
      camera.position.z += (puzzleFocus.position[2] - camera.position.z) * lerpFactor;
      camera.lookAt(puzzleFocus.lookAt[0], puzzleFocus.lookAt[1], puzzleFocus.lookAt[2]);
    }

    // Articulated explorer avatar animation (arms, legs, bob, jump raise)
    const p = playerStateRef.current;
    if (avatarGroupRef.current) {
      avatarGroupRef.current.position.set(p.position.x, p.position.y, p.position.z);
      avatarGroupRef.current.rotation.y = p.facingYaw;
    }
    const swing = reducedMotion || !p.isMoving || !p.grounded ? 0 : Math.sin(p.walkPhase) * 0.65;
    if (avatarBodyRef.current) {
      avatarBodyRef.current.position.y =
        reducedMotion || !p.isMoving || !p.grounded ? 0 : Math.abs(Math.sin(p.walkPhase)) * 0.1;
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = p.grounded ? swing : 0.35;
      rightLegRef.current.rotation.x = p.grounded ? -swing : -0.35;
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = p.grounded ? -swing : -2.2;
      rightArmRef.current.rotation.x = p.grounded ? swing : -2.2;
    }

    // Companion bird bob + wing flap
    if (birdRef.current && !reducedMotion) {
      birdRef.current.position.y = 0.62 + Math.sin(t * 3.8) * 0.1;
      birdRef.current.rotation.y = Math.sin(t * 1.4) * 0.25;
    }
    if (leftWingRef.current && rightWingRef.current && !reducedMotion) {
      const flap = Math.sin(t * 10) * 0.35;
      leftWingRef.current.rotation.z = flap;
      rightWingRef.current.rotation.z = -flap;
    }

    // Drifting sky clouds
    if (cloudsRef.current && !reducedMotion) {
      cloudsRef.current.position.x = Math.sin(t * 0.08) * 4.5;
    }

    // Spinning glowing bridge beacons
    if (beaconsRef.current && !reducedMotion) {
      beaconsRef.current.rotation.y = t * 1.8;
      beaconsRef.current.position.y = Math.sin(t * 3.2) * 0.14;
    }

    // Confetti burst animation
    if (confettiRef.current) {
      if (celebrateTimerRef.current > 0) {
        celebrateTimerRef.current = Math.max(0, celebrateTimerRef.current - dt);
        confettiRef.current.visible = true;
        const progress = 1 - celebrateTimerRef.current / 1.6;
        confettiRef.current.position.y = 0.8 + progress * 3.4;
        confettiRef.current.rotation.y = progress * Math.PI * 2.5;
      } else {
        confettiRef.current.visible = false;
      }
    }

    // Animated festival train
    if (trainRef.current && festivalUnlocked && !reducedMotion) {
      const tr = t * 0.55;
      trainRef.current.position.x = Math.sin(tr) * 2.4;
      trainRef.current.rotation.y = Math.cos(tr) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    }

    // Automatic cutaway roof when player walks inside their Cement House at [3.2, 0, 4.8]
    if (houseRoofRef.current) {
      const px = playerStateRef.current.position.x;
      const pz = playerStateRef.current.position.z;
      const isInside = Math.abs(px - 3.2) < 2.25 && Math.abs(pz - 4.8) < 2.05;
      houseRoofRef.current.visible = !isInside;
    }
  });

  const brickTex = useMemo(() => getBrickTexture(4, 2), []);
  const cementTex = useMemo(() => getCementTexture(3, 3), []);
  const woodTex = useMemo(() => getWoodTexture(2, 2), []);
  const tileTex = useMemo(
    () => getTileTexture(cementHouse?.tileColor ?? '#38BDF8', 5, 5),
    [cementHouse?.tileColor],
  );

  const rewardMap = useMemo(() => {
    const map = new Map<string, RewardUnlock>();
    rewards.forEach((r) => map.set(r.rewardId, r));
    return map;
  }, [rewards]);

  const gapZCenters = [-4.5, -6.6, -8.7];

  return (
    <>
      <color attach="background" args={['#7DD3FC']} />
      <fog attach="fog" args={['#7DD3FC', 30, 82]} />

      {/* Warm crisp tablet-friendly lighting */}
      <hemisphereLight args={['#F0F9FF', '#14532D', 1.0]} />
      <directionalLight position={[14, 22, 12]} intensity={1.2} color="#FFFBEB" />

      {/* Shimmering ocean plane below the floating islands */}
      <mesh position={[6, -7.5, 4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#0EA5E9" roughness={0.35} metalness={0.08} />
      </mesh>

      {/* Drifting low-poly clouds */}
      {graphicsPreset !== 'low' ? (
        <group ref={cloudsRef}>
          {CLOUD_DEFS.map((c, idx) => (
            <CloudPuff key={idx} position={[c.x, c.y, c.z]} scale={c.s} />
          ))}
        </group>
      ) : null}

      {/* Floating Island 1: Bridge Bay */}
      <FloatingIslandBlock position={[0, 0, 2]} width={18} depth={11} grassColor="#4ADE80" />

      {/* Walkable 3D Cement House Build Site on Bridge Bay ([3.2, 0, 4.8]) */}
      {cementHouse ? (
        <group position={[3.2, 0, 4.8]}>
          {/* Stage 0: Plot dirt patch & 4 orange stakes */}
          {cementHouse.stage === 0 ? (
            <>
              <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[4.4, 0.05, 4.0]} />
                <meshStandardMaterial color="#B45309" roughness={0.95} />
              </mesh>
              {[
                [-2.0, 0.35, -1.8],
                [2.0, 0.35, -1.8],
                [-2.0, 0.35, 1.8],
                [2.0, 0.35, 1.8],
              ].map(([sx, sy, sz], i) => (
                <mesh key={`stake-${i}`} position={[sx, sy, sz]}>
                  <boxGeometry args={[0.14, 0.7, 0.14]} />
                  <meshStandardMaterial color="#F97316" />
                </mesh>
              ))}
            </>
          ) : null}

          {/* Stage 1: Dug Foundation Pit */}
          {cementHouse.stage === 1 ? (
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[4.4, 0.08, 4.0]} />
              <meshStandardMaterial color="#451A03" roughness={0.95} />
            </mesh>
          ) : null}

          {/* Stage 2+: Poured Grey Cement Foundation Slab with real concrete texture */}
          {cementHouse.stage >= 2 ? (
            <mesh position={[0, 0.06, 0]}>
              <boxGeometry args={[4.7, 0.14, 4.3]} />
              <meshStandardMaterial map={cementTex} roughness={0.9} />
            </mesh>
          ) : null}

          {/* Cement bags & bucket beside house while under construction (Stages 1..6) */}
          {cementHouse.stage >= 1 && cementHouse.stage < 7 ? (
            <group position={[-2.9, 0.18, -1.2]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.7, 0.22, 0.45]} />
                <meshStandardMaterial color="#D6D3D1" roughness={0.95} />
              </mesh>
              <mesh position={[0.04, 0.22, 0.02]} rotation={[0, 0.15, 0]}>
                <boxGeometry args={[0.68, 0.22, 0.44]} />
                <meshStandardMaterial color="#E7E5E4" roughness={0.95} />
              </mesh>
              <mesh position={[0.75, 0.12, 0.1]}>
                <cylinderGeometry args={[0.2, 0.16, 0.36, 12]} />
                <meshStandardMaterial color="#EA580C" roughness={0.5} />
              </mesh>
            </group>
          ) : null}

          {/* Stage 5+: Glossy Ceramic Tiled Floor with grout lines */}
          {cementHouse.stage >= 5 ? (
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[4.15, 0.04, 3.75]} />
              <meshStandardMaterial map={tileTex} roughness={0.28} metalness={0.08} />
            </mesh>
          ) : null}

          {/* Stage 4: Cylindrical Blue Water Pipes & Yellow Electric Conduits before tiling */}
          {cementHouse.stage === 4 ? (
            <>
              <mesh position={[0.85, 0.18, 0.8]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.09, 0.09, 1.8, 12]} />
                <meshStandardMaterial color="#0284C7" metalness={0.3} roughness={0.3} />
              </mesh>
              <mesh position={[-0.85, 0.18, 0.8]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.07, 0.07, 1.8, 12]} />
                <meshStandardMaterial color="#EAB308" metalness={0.2} roughness={0.4} />
              </mesh>
            </>
          ) : null}

          {/* Stage 3+: Real Brick & Cement Walls -> Plastered Stucco with Framed Glass Windows */}
          {cementHouse.stage >= 3 ? (
            <>
              {/* Back wall (south) */}
              <mesh position={[0, 1.18, 1.9]}>
                <boxGeometry args={[4.4, 2.24, 0.24]} />
                {cementHouse.stage >= 5 ? (
                  <meshStandardMaterial color="#FFFBEB" roughness={0.78} />
                ) : (
                  <meshStandardMaterial map={brickTex} roughness={0.92} />
                )}
              </mesh>
              {/* Left wall (west) */}
              <mesh position={[-2.1, 1.18, 0]}>
                <boxGeometry args={[0.24, 2.24, 4.0]} />
                {cementHouse.stage >= 5 ? (
                  <meshStandardMaterial color="#FFFBEB" roughness={0.78} />
                ) : (
                  <meshStandardMaterial map={brickTex} roughness={0.92} />
                )}
              </mesh>
              {/* Right wall (east) */}
              <mesh position={[2.1, 1.18, 0]}>
                <boxGeometry args={[0.24, 2.24, 4.0]} />
                {cementHouse.stage >= 5 ? (
                  <meshStandardMaterial color="#FFFBEB" roughness={0.78} />
                ) : (
                  <meshStandardMaterial map={brickTex} roughness={0.92} />
                )}
              </mesh>
              {/* Front wall left pillar (leaving wide 1.8m walk-in doorway in center!) */}
              <mesh position={[-1.45, 1.18, -1.9]}>
                <boxGeometry args={[1.3, 2.24, 0.24]} />
                {cementHouse.stage >= 5 ? (
                  <meshStandardMaterial color="#FFFBEB" roughness={0.78} />
                ) : (
                  <meshStandardMaterial map={brickTex} roughness={0.92} />
                )}
              </mesh>
              {/* Front wall right pillar */}
              <mesh position={[1.45, 1.18, -1.9]}>
                <boxGeometry args={[1.3, 2.24, 0.24]} />
                {cementHouse.stage >= 5 ? (
                  <meshStandardMaterial color="#FFFBEB" roughness={0.78} />
                ) : (
                  <meshStandardMaterial map={brickTex} roughness={0.92} />
                )}
              </mesh>
              {/* Wooden Front Door Frame & Lintel */}
              <mesh position={[0, 2.08, -1.9]}>
                <boxGeometry args={[1.9, 0.36, 0.3]} />
                <meshStandardMaterial map={woodTex} roughness={0.7} />
              </mesh>
              {/* Framed Reflective Glass Windows on West & East Walls (Stage 5+) */}
              {cementHouse.stage >= 5 ? (
                <>
                  {[-2.23, 2.23].map((wx, i) => (
                    <group key={`win-${i}`} position={[wx, 1.28, -0.1]}>
                      <mesh>
                        <boxGeometry args={[0.08, 0.88, 1.15]} />
                        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
                      </mesh>
                      <mesh position={[wx > 0 ? 0.02 : -0.02, 0, 0]}>
                        <boxGeometry args={[0.06, 0.72, 0.98]} />
                        <meshStandardMaterial color="#38BDF8" metalness={0.55} roughness={0.12} />
                      </mesh>
                    </group>
                  ))}
                </>
              ) : null}
            </>
          ) : null}

          {/* Stage 7: Walkable Furnished 3D Interior (Wooden Bed, Porcelain Bathtub, Dining Table, Lamp, Puppy!) + Pitched Cutaway Roof */}
          {cementHouse.stage >= 7 ? (
            <>
              {/* Warm indoor ceiling/lamp glow */}
              <pointLight position={[0, 2.0, 0]} intensity={0.85} distance={6} color="#FEF3C7" />
              {/* Wooden Bed with Headboard, Blanket & 2 Pillows (back-left) */}
              <group position={[-1.25, 0.32, 1.0]}>
                <mesh>
                  <boxGeometry args={[1.3, 0.32, 1.45]} />
                  <meshStandardMaterial map={woodTex} roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.34, 0.68]}>
                  <boxGeometry args={[1.3, 0.56, 0.12]} />
                  <meshStandardMaterial map={woodTex} roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.2, -0.05]}>
                  <boxGeometry args={[1.18, 0.18, 1.25]} />
                  <meshStandardMaterial color="#2563EB" roughness={0.8} />
                </mesh>
                <mesh position={[-0.28, 0.32, 0.42]}>
                  <boxGeometry args={[0.42, 0.14, 0.32]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
                </mesh>
                <mesh position={[0.28, 0.32, 0.42]}>
                  <boxGeometry args={[0.42, 0.14, 0.32]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
                </mesh>
              </group>
              {/* Porcelain Bathtub with Shimmering Water & Chrome Shower Pipe (back-right) */}
              <group position={[1.15, 0.34, 1.05]}>
                <mesh>
                  <boxGeometry args={[1.36, 0.5, 0.9]} />
                  <meshStandardMaterial color="#F8FAFC" roughness={0.18} metalness={0.1} />
                </mesh>
                <mesh position={[0, 0.2, 0]}>
                  <boxGeometry args={[1.16, 0.16, 0.7]} />
                  <meshStandardMaterial
                    color="#38BDF8"
                    emissive="#0284C7"
                    emissiveIntensity={0.35}
                    roughness={0.12}
                    metalness={0.2}
                  />
                </mesh>
                <mesh position={[0.56, 0.65, 0]}>
                  <cylinderGeometry args={[0.04, 0.04, 1.0, 10]} />
                  <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
                </mesh>
                <mesh position={[0.4, 1.12, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.04, 0.04, 0.32, 10]} />
                  <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
                </mesh>
              </group>
              {/* Wooden 4-Leg Dining Table with Food Plate & Juice Glass (front-right) */}
              <group position={[1.15, 0.52, -0.75]}>
                <mesh>
                  <boxGeometry args={[1.12, 0.1, 0.88]} />
                  <meshStandardMaterial map={woodTex} roughness={0.55} />
                </mesh>
                {[
                  [-0.45, -0.22, -0.34],
                  [0.45, -0.22, -0.34],
                  [-0.45, -0.22, 0.34],
                  [0.45, -0.22, 0.34],
                ].map(([lx, ly, lz], i) => (
                  <mesh key={`leg-${i}`} position={[lx, ly, lz]}>
                    <cylinderGeometry args={[0.04, 0.04, 0.44, 8]} />
                    <meshStandardMaterial map={woodTex} />
                  </mesh>
                ))}
                {/* Ceramic Plate + Meal + Juice Glass */}
                <mesh position={[-0.18, 0.08, 0]}>
                  <cylinderGeometry args={[0.22, 0.2, 0.04, 14]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
                </mesh>
                <mesh position={[-0.18, 0.12, 0]}>
                  <cylinderGeometry args={[0.14, 0.14, 0.06, 12]} />
                  <meshStandardMaterial color="#F97316" roughness={0.6} />
                </mesh>
                <mesh position={[0.26, 0.14, 0.12]}>
                  <cylinderGeometry args={[0.07, 0.06, 0.18, 10]} />
                  <meshStandardMaterial color="#22C55E" roughness={0.2} />
                </mesh>
              </group>
              {/* Center Woven Rug */}
              <mesh position={[0, 0.16, 0]}>
                <boxGeometry args={[1.45, 0.03, 1.15]} />
                <meshStandardMaterial color="#E11D48" roughness={0.95} />
              </mesh>
              {/* Glowing Floor Lamp */}
              <group position={[-1.65, 0.15, -1.25]}>
                <mesh position={[0, 0.65, 0]}>
                  <cylinderGeometry args={[0.05, 0.07, 1.3, 10]} />
                  <meshStandardMaterial color="#78350F" metalness={0.3} />
                </mesh>
                <mesh position={[0, 1.35, 0]}>
                  <cylinderGeometry args={[0.18, 0.28, 0.34, 12]} />
                  <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={1.2} />
                </mesh>
              </group>
              {/* Friendly Puppy Pet waiting inside! */}
              <group position={[-1.05, 0.36, -0.65]}>
                <mesh>
                  <boxGeometry args={[0.45, 0.32, 0.62]} />
                  <meshStandardMaterial color="#D97706" roughness={0.85} />
                </mesh>
                <mesh position={[0, 0.24, 0.26]}>
                  <boxGeometry args={[0.36, 0.32, 0.34]} />
                  <meshStandardMaterial color="#F59E0B" roughness={0.85} />
                </mesh>
              </group>
              {/* Wall Electric Switchboard with glowing green power LED (inside west wall) */}
              <group position={[-1.94, 1.05, 0]}>
                <mesh>
                  <boxGeometry args={[0.08, 0.42, 0.34]} />
                  <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
                </mesh>
                <mesh position={[0.05, 0.08, 0]}>
                  <boxGeometry args={[0.04, 0.1, 0.1]} />
                  <meshStandardMaterial color="#22C55E" emissive="#22C55E" emissiveIntensity={1.2} />
                </mesh>
              </group>
              {/* Cylindrical Blue PVC Plumbing Riser + Brass Valve (inside east wall feeding bathtub) */}
              <group position={[1.92, 0.72, 1.05]}>
                <mesh>
                  <cylinderGeometry args={[0.06, 0.06, 1.35, 10]} />
                  <meshStandardMaterial color="#0284C7" metalness={0.35} roughness={0.3} />
                </mesh>
                <mesh position={[-0.1, 0.2, 0]}>
                  <cylinderGeometry args={[0.09, 0.09, 0.08, 10]} />
                  <meshStandardMaterial color="#F59E0B" metalness={0.65} roughness={0.25} />
                </mesh>
              </group>
              {/* Automatic Cutaway Pitched Gabled Roof + Overhead Sintex-style Water Tank */}
              <group ref={houseRoofRef} position={[0, 2.48, 0]}>
                <mesh position={[-1.25, 0.42, 0]} rotation={[0, 0, 0.34]}>
                  <boxGeometry args={[2.85, 0.18, 4.6]} />
                  <meshStandardMaterial color={cementHouse.roofColor} roughness={0.55} />
                </mesh>
                <mesh position={[1.25, 0.42, 0]} rotation={[0, 0, -0.34]}>
                  <boxGeometry args={[2.85, 0.18, 4.6]} />
                  <meshStandardMaterial color={cementHouse.roofColor} roughness={0.55} />
                </mesh>
                <mesh position={[0, 0.9, 0]}>
                  <boxGeometry args={[0.28, 0.24, 4.65]} />
                  <meshStandardMaterial map={woodTex} roughness={0.7} />
                </mesh>
                {/* Rooftop Black Water Tank */}
                <mesh position={[1.45, 0.95, 1.2]}>
                  <cylinderGeometry args={[0.48, 0.48, 0.85, 16]} />
                  <meshStandardMaterial color="#0F172A" roughness={0.35} metalness={0.2} />
                </mesh>
              </group>
            </>
          ) : cementHouse.stage >= 6 ? (
            <group ref={houseRoofRef} position={[0, 2.48, 0]}>
              <mesh position={[-1.25, 0.42, 0]} rotation={[0, 0, 0.34]}>
                <boxGeometry args={[2.85, 0.18, 4.6]} />
                <meshStandardMaterial color={cementHouse.roofColor} roughness={0.55} />
              </mesh>
              <mesh position={[1.25, 0.42, 0]} rotation={[0, 0, -0.34]}>
                <boxGeometry args={[2.85, 0.18, 4.6]} />
                <meshStandardMaterial color={cementHouse.roofColor} roughness={0.55} />
              </mesh>
            </group>
          ) : null}
        </group>
      ) : null}

      {/* Cobble stepping-stone path leading to the bridge */}
      {[1.8, 0.5, -0.8, -2.1].map((zPos, i) => (
        <mesh key={i} position={[0, 0.02, zPos]}>
          <boxGeometry args={[2.1, 0.06, 0.78]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#E2E8F0' : '#CBD5E1'} roughness={0.95} />
        </mesh>
      ))}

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

      {/* Bridge Bay north landing + Upgraded Village Station House */}
      <FloatingIslandBlock position={[0, 0, -12]} width={10} depth={5} grassColor="#4ADE80" />
      <group position={[0, 0, -12]}>
        {/* Station walls */}
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[4.4, 2.2, 2.5]} />
          <meshStandardMaterial color="#FEF3C7" roughness={0.8} />
        </mesh>
        {/* Warm door & awning */}
        <mesh position={[0, 0.68, 1.28]}>
          <boxGeometry args={[0.92, 1.36, 0.08]} />
          <meshStandardMaterial color="#92400E" />
        </mesh>
        <mesh position={[0, 1.52, 1.48]}>
          <boxGeometry args={[1.6, 0.16, 0.58]} />
          <meshStandardMaterial color={roofHex} />
        </mesh>
        {/* Glowing warm windows */}
        <mesh position={[-1.35, 1.15, 1.28]}>
          <boxGeometry args={[0.72, 0.64, 0.08]} />
          <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[1.35, 1.15, 1.28]}>
          <boxGeometry args={[0.72, 0.64, 0.08]} />
          <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.4} />
        </mesh>
        {/* Chimney */}
        <mesh position={[1.4, 3.15, -0.4]}>
          <boxGeometry args={[0.52, 0.85, 0.52]} />
          <meshStandardMaterial color="#94A3B8" />
        </mesh>
        {/* Dynamic chosen roof color */}
        <mesh position={[0, 2.55, 0]}>
          <boxGeometry args={[5.0, 0.78, 3.15]} />
          <meshStandardMaterial color={roofHex} roughness={0.62} />
        </mesh>
        <mesh position={[0, 3.08, 0]}>
          <boxGeometry args={[3.4, 0.4, 2.0]} />
          <meshStandardMaterial color={roofHex} roughness={0.58} />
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
            {/* Side rails & posts */}
            <mesh position={[-1.45, 0.25, 0]}>
              <boxGeometry args={[0.18, 0.45, 2.1]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
            <mesh position={[1.45, 0.25, 0]}>
              <boxGeometry args={[0.18, 0.45, 2.1]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
            <mesh position={[-1.45, 0.55, 0.9]}>
              <boxGeometry args={[0.24, 0.75, 0.24]} />
              <meshStandardMaterial color="#92400E" />
            </mesh>
            <mesh position={[1.45, 0.55, 0.9]}>
              <boxGeometry args={[0.24, 0.75, 0.24]} />
              <meshStandardMaterial color="#92400E" />
            </mesh>
            {/* Dynamic planks based on saved placement state */}
            {Array.from({ length: Math.min(gap.totalNeeded, Math.max(1, plankCount)) }).map(
              (_, pIdx) => {
                const offset = -0.78 + (pIdx / Math.max(1, gap.totalNeeded - 1)) * 1.56;
                const isPlaced = pIdx < plankCount;
                if (!isPlaced) return null;
                return (
                  <mesh key={pIdx} position={[0, 0.04, offset]}>
                    <boxGeometry args={[2.78, 0.14, 0.34]} />
                    <meshStandardMaterial
                      color={gap.repaired ? '#F59E0B' : '#FDE047'}
                      roughness={0.68}
                    />
                  </mesh>
                );
              },
            )}
            {/* Spinning glowing diamond marker when unrepaired */}
            {!gap.repaired ? (
              <group ref={gapIdx === 0 ? beaconsRef : undefined} position={[0, 0.95, 0]}>
                <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
                  <boxGeometry args={[0.42, 0.42, 0.42]} />
                  <meshStandardMaterial
                    color="#FDE047"
                    emissive="#F59E0B"
                    emissiveIntensity={0.8}
                  />
                </mesh>
              </group>
            ) : null}
          </group>
        );
      })}

      {/* Celebration 3D confetti burst */}
      <group ref={confettiRef} position={[0, 1.2, -5.5]} visible={false}>
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const r = 1.2 + (i % 3) * 0.65;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * r, (i % 4) * 0.35, Math.sin(angle) * r]}
              rotation={[i * 0.6, i * 0.9, 0]}
            >
              <boxGeometry args={[0.24, 0.24, 0.24]} />
              <meshStandardMaterial
                color={CONFETTI_COLORS[i % CONFETTI_COLORS.length]}
                emissive={CONFETTI_COLORS[i % CONFETTI_COLORS.length]}
                emissiveIntensity={0.3}
              />
            </mesh>
          );
        })}
      </group>

      {/* Expressive flapping companion square bird */}
      <group ref={birdRef} position={[1.9, 0.62, -2.6]}>
        <mesh>
          <boxGeometry args={[0.5, 0.44, 0.5]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.02, -0.3]}>
          <boxGeometry args={[0.18, 0.14, 0.16]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        <mesh position={[-0.12, 0.1, -0.25]}>
          <boxGeometry args={[0.08, 0.08, 0.04]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <mesh position={[0.12, 0.1, -0.25]}>
          <boxGeometry args={[0.08, 0.08, 0.04]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <mesh ref={leftWingRef} position={[-0.3, 0.02, 0]}>
          <boxGeometry args={[0.12, 0.24, 0.32]} />
          <meshStandardMaterial color="#0284C7" />
        </mesh>
        <mesh ref={rightWingRef} position={[0.3, 0.02, 0]}>
          <boxGeometry args={[0.12, 0.24, 0.32]} />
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
      <BlockTree position={[15.5, 0.8, -3.5]} foliageColor="#22C55E" scale={0.95} withApples />
      <BlockTree position={[17.8, 0.8, -2.5]} foliageColor="#16A34A" scale={0.85} withApples />

      {/* Floating Island 3: Garden Grove */}
      <FloatingIslandBlock position={[17, 0.5, 16.5]} width={13} depth={12} grassColor="#4ADE80" />
      <mesh position={[17, 0.5, 5.8]}>
        <boxGeometry args={[3, 0.22, 10]} />
        <meshStandardMaterial color="#FDE68A" />
      </mesh>
      <BlockTree position={[20.5, 0.5, 14]} foliageColor="#F472B6" scale={1.0} />
      <BlockTree position={[13.2, 0.5, 19]} foliageColor="#A855F7" scale={0.85} />
      {/* Sun Gate Arch */}
      <group position={[17, 0.5, 12.2]}>
        <mesh position={[-1.4, 1.2, 0]}>
          <boxGeometry args={[0.35, 2.4, 0.35]} />
          <meshStandardMaterial color={repairedLandmarks.includes('garden-grove') ? '#FACC15' : '#94A3B8'} />
        </mesh>
        <mesh position={[1.4, 1.2, 0]}>
          <boxGeometry args={[0.35, 2.4, 0.35]} />
          <meshStandardMaterial color={repairedLandmarks.includes('garden-grove') ? '#FACC15' : '#94A3B8'} />
        </mesh>
        <mesh position={[0, 2.45, 0]}>
          <boxGeometry args={[3.4, 0.45, 0.48]} />
          <meshStandardMaterial color={repairedLandmarks.includes('garden-grove') ? '#F59E0B' : '#CBD5E1'} />
        </mesh>
      </group>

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
      {/* Picnic blanket */}
      <mesh position={[-1.5, 0.24, 17.5]}>
        <boxGeometry args={[2.8, 0.06, 2.2]} />
        <meshStandardMaterial color="#FB7185" />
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

      {/* Animated Train Festival Engine + 2 colorful carriages */}
      {festivalUnlocked ? (
        <group ref={trainRef} position={[0, 0.5, -10.2]}>
          {/* Locomotive */}
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[1.6, 0.78, 0.9]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
          <mesh position={[0.45, 0.95, 0]}>
            <boxGeometry args={[0.62, 0.62, 0.8]} />
            <meshStandardMaterial color="#FACC15" />
          </mesh>
          <mesh position={[-0.48, 0.98, 0]}>
            <boxGeometry args={[0.26, 0.48, 0.26]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          {/* Trailing Carriage 1 */}
          <mesh position={[-1.7, 0.36, 0]}>
            <boxGeometry args={[1.2, 0.64, 0.82]} />
            <meshStandardMaterial color="#38BDF8" />
          </mesh>
          {/* Trailing Carriage 2 */}
          <mesh position={[-3.1, 0.36, 0]}>
            <boxGeometry args={[1.2, 0.64, 0.82]} />
            <meshStandardMaterial color="#4ADE80" />
          </mesh>
        </group>
      ) : null}

      {/* Scenery trees & cheerful flower patches */}
      {graphicsPreset !== 'low' ? (
        <>
          <BlockTree position={[-7.2, 0, 5.2]} />
          <BlockTree position={[7.4, 1.1, 3.5]} scale={0.78} />
          <BlockTree position={[-3.8, 0, -12.6]} scale={0.85} />
          <BlockTree position={[3.8, 0, -12.6]} scale={0.85} />
          <FlowerPatch position={[-2.2, 0, 0.6]} color="#F472B6" />
          <FlowerPatch position={[2.6, 0, 1.4]} color="#A855F7" />
          <FlowerPatch position={[3.2, 0, -2.8]} color="#FACC15" />
          <FlowerPatch position={[-3.0, 0, -2.6]} color="#38BDF8" />
        </>
      ) : null}

      {/* Articulated Original Block-Built Explorer Avatar */}
      <group ref={avatarGroupRef} position={initialSpawn}>
        {/* Ground contact shadow disc */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.48, 12]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.22} />
        </mesh>

        <group ref={avatarBodyRef}>
          {/* Animated Legs */}
          <mesh ref={leftLegRef} position={[-0.16, 0.28, 0]}>
            <boxGeometry args={[0.24, 0.56, 0.24]} />
            <meshStandardMaterial color="#1E3A8A" />
          </mesh>
          <mesh ref={rightLegRef} position={[0.16, 0.28, 0]}>
            <boxGeometry args={[0.24, 0.56, 0.24]} />
            <meshStandardMaterial color="#1E3A8A" />
          </mesh>
          {/* Torso */}
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[0.64, 0.58, 0.38]} />
            <meshStandardMaterial color={bodyColor} roughness={0.62} />
          </mesh>
          {/* Animated Arms */}
          <mesh ref={leftArmRef} position={[-0.44, 0.82, 0]}>
            <boxGeometry args={[0.2, 0.5, 0.2]} />
            <meshStandardMaterial color={bodyColor} />
          </mesh>
          <mesh ref={rightArmRef} position={[0.44, 0.82, 0]}>
            <boxGeometry args={[0.2, 0.5, 0.2]} />
            <meshStandardMaterial color={bodyColor} />
          </mesh>
          {/* Explorer Backpack (iconic silhouette from behind!) */}
          <mesh position={[0, 0.82, -0.26]}>
            <boxGeometry args={[0.44, 0.42, 0.18]} />
            <meshStandardMaterial color="#B45309" roughness={0.75} />
          </mesh>
          {/* Scarf */}
          <mesh position={[0, 1.07, 0]}>
            <boxGeometry args={[0.7, 0.16, 0.46]} />
            <meshStandardMaterial color={scarfHex} roughness={0.55} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 1.4, 0]}>
            <boxGeometry args={[0.56, 0.52, 0.5]} />
            <meshStandardMaterial color="#FDE68A" roughness={0.62} />
          </mesh>
          {/* Style-specific headgear */}
          {avatar.style === 'sprout' ? (
            <mesh position={[0, 1.76, 0]}>
              <boxGeometry args={[0.18, 0.26, 0.18]} />
              <meshStandardMaterial color="#22C55E" />
            </mesh>
          ) : avatar.style === 'star' ? (
            <mesh position={[0, 1.74, 0]} rotation={[0, Math.PI / 4, 0]}>
              <boxGeometry args={[0.28, 0.22, 0.28]} />
              <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.35} />
            </mesh>
          ) : (
            <mesh position={[0, 1.68, 0.04]}>
              <boxGeometry args={[0.6, 0.14, 0.58]} />
              <meshStandardMaterial color="#1D4ED8" />
            </mesh>
          )}
          {/* Face: optional local family photo texture, or default cute eyes */}
          {activeFaceTexture ? (
            <mesh position={[0, 1.4, 0.256]}>
              <planeGeometry args={[0.48, 0.44]} />
              <meshBasicMaterial map={activeFaceTexture} />
            </mesh>
          ) : (
            <>
              <mesh position={[-0.12, 1.42, 0.26]}>
                <boxGeometry args={[0.09, 0.09, 0.04]} />
                <meshStandardMaterial color="#0F172A" />
              </mesh>
              <mesh position={[0.12, 1.42, 0.26]}>
                <boxGeometry args={[0.09, 0.09, 0.04]} />
                <meshStandardMaterial color="#0F172A" />
              </mesh>
            </>
          )}
        </group>
      </group>
    </>
  );
}
