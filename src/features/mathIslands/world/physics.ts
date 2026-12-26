import type { BridgeGapVisualState } from '../types';

export type Vec3 = { x: number; y: number; z: number };

export type GroundBox = {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
  /** If true, this surface slopes linearly from `slopeStartY` at `minX` to `topY` at `maxX`. */
  slopeAxis?: 'x' | 'z';
  slopeStartY?: number;
};

export type SolidObstacle = {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
};

export type PlayerPhysicsState = {
  position: Vec3;
  velocity: Vec3;
  facingYaw: number;
  grounded: boolean;
  lastSafePosition: Vec3;
  jumpLatch: boolean;
  walkPhase: number;
  isMoving: boolean;
  respawnedThisStep: boolean;
};

export type PhysicsInput = {
  moveX: number; // -1..1 (right)
  moveY: number; // -1..1 (forward, positive pushes forward relative to camera)
  cameraYaw: number;
  jumpHeld: boolean;
  autoWalkTarget: { x: number; z: number } | null;
};

export type CameraState = {
  yaw: number;
  pitch: number;
  distance: number;
  targetDistance: number;
  position: Vec3;
  lookAt: Vec3;
};

export const FIXED_DT = 1 / 60;
export const MAX_DT = 0.05;
export const GRAVITY = -22;
export const JUMP_SPEED = 8.4;
export const MAX_RUN_SPEED = 5.4;
export const JOYSTICK_DEAD_ZONE = 0.14;
export const AUTO_STEP_HEIGHT = 0.48;
export const PLAYER_RADIUS = 0.42;
export const PLAYER_HEIGHT = 1.45;
export const RESPAWN_Y_THRESHOLD = -3.8;

export const MIN_CAMERA_PITCH = 0.25;
export const MAX_CAMERA_PITCH = 1.05;
export const DEFAULT_CAMERA_DISTANCE = 9.5;
export const MIN_CAMERA_DISTANCE = 3.2;

export const STATIC_GROUND_SURFACES: GroundBox[] = [
  // Bridge Bay main island
  { id: 'island-bridge-bay', minX: -9, maxX: 9, minZ: -3.5, maxZ: 7.5, topY: 0 },
  // Walkable slope ramp (prototype & exploration)
  {
    id: 'bay-slope',
    minX: 5.5,
    maxX: 8.5,
    minZ: -1.5,
    maxZ: 1.5,
    topY: 1.1,
    slopeAxis: 'x',
    slopeStartY: 0,
  },
  // Raised overlook platform on Bridge Bay
  { id: 'bay-platform', minX: 6.5, maxX: 9, minZ: 1.5, maxZ: 4.5, topY: 1.1 },
  // North station landing beyond the 3-gap bridge
  { id: 'station-north', minX: -5, maxX: 5, minZ: -14.5, maxZ: -9.5, topY: 0 },
  // Orchard Hill island (east)
  { id: 'island-orchard', minX: 12, maxX: 25, minZ: -12, maxZ: 1, topY: 0.8 },
  // Connector walkway from Bridge Bay to Orchard Hill
  { id: 'conn-bay-orchard', minX: 8.5, maxX: 12.5, minZ: -2.2, maxZ: 0.8, topY: 0.4, slopeAxis: 'x', slopeStartY: 0 },
  // Garden Grove island (southeast)
  { id: 'island-garden', minX: 10.5, maxX: 23.5, minZ: 10.5, maxZ: 22.5, topY: 0.5 },
  // Connector from Orchard to Garden
  { id: 'conn-orchard-garden', minX: 15.5, maxX: 18.5, minZ: 0.8, maxZ: 10.8, topY: 0.5 },
  // Picnic Port island (south)
  { id: 'island-picnic', minX: -8, maxX: 5, minZ: 12.5, maxZ: 23.5, topY: 0.2 },
  // Connector from Bridge Bay to Picnic Port
  { id: 'conn-bay-picnic', minX: -2.5, maxX: 0.5, minZ: 7.2, maxZ: 12.8, topY: 0.2 },
  // Connector from Garden to Picnic
  { id: 'conn-garden-picnic', minX: 4.8, maxX: 10.8, minZ: 16.0, maxZ: 19.0, topY: 0.35 },
];

export const STATIC_OBSTACLES: SolidObstacle[] = [
  // Village station house (player can walk all the way around it to see the roof!)
  { id: 'station-house', minX: -2.1, maxX: 2.1, minZ: -13.2, maxZ: -10.8, minY: 0, maxY: 3.1 },
  // Prototype solid obstacle block on Bridge Bay
  { id: 'bay-stone', minX: -6.8, maxX: -5.4, minZ: -1.8, maxZ: -0.4, minY: 0, maxY: 1.4 },
  // Orchard barn
  { id: 'orchard-barn', minX: 19.5, maxX: 23, minZ: -11, maxZ: -8.2, minY: 0.8, maxY: 3.6 },
];

/**
 * Generates bridge deck colliders strictly from saved plank placements.
 * An unrepaired gap has no solid collider so a shortcut cannot bypass the puzzle.
 */
export function buildBridgeColliders(gaps: BridgeGapVisualState[]): GroundBox[] {
  const boxes: GroundBox[] = [];
  const gapBounds = [
    { minZ: -5.6, maxZ: -3.4 },
    { minZ: -7.7, maxZ: -5.5 },
    { minZ: -9.8, maxZ: -7.6 },
  ];

  gaps.forEach((gap, idx) => {
    const bounds = gapBounds[idx];
    if (!bounds) return;
    if (gap.repaired || gap.laidCount >= gap.totalNeeded) {
      boxes.push({
        id: `bridge-gap-${idx}`,
        minX: -1.5,
        maxX: 1.5,
        minZ: bounds.minZ,
        maxZ: bounds.maxZ,
        topY: 0,
      });
    }
  });

  return boxes;
}

export function createInitialPlayerState(spawn: Vec3 = { x: 0, y: 0.05, z: 2.2 }): PlayerPhysicsState {
  return {
    position: { ...spawn },
    velocity: { x: 0, y: 0, z: 0 },
    facingYaw: Math.PI, // Facing north toward the bridge & station
    grounded: true,
    lastSafePosition: { ...spawn },
    jumpLatch: false,
    walkPhase: 0,
    isMoving: false,
    respawnedThisStep: false,
  };
}

export function createInitialCameraState(yaw = 0): CameraState {
  return {
    yaw,
    pitch: 0.52,
    distance: DEFAULT_CAMERA_DISTANCE,
    targetDistance: DEFAULT_CAMERA_DISTANCE,
    position: { x: 0, y: 5.5, z: 11 },
    lookAt: { x: 0, y: 1.0, z: 0 },
  };
}

export function sampleGroundHeight(
  x: number,
  z: number,
  surfaces: GroundBox[],
  currentY: number,
): number | null {
  let bestY: number | null = null;

  for (const s of surfaces) {
    if (x < s.minX - PLAYER_RADIUS * 0.4 || x > s.maxX + PLAYER_RADIUS * 0.4) continue;
    if (z < s.minZ - PLAYER_RADIUS * 0.4 || z > s.maxZ + PLAYER_RADIUS * 0.4) continue;

    let surfaceY = s.topY;
    if (s.slopeAxis === 'x' && typeof s.slopeStartY === 'number') {
      const t = Math.max(0, Math.min(1, (x - s.minX) / Math.max(0.001, s.maxX - s.minX)));
      surfaceY = s.slopeStartY + (s.topY - s.slopeStartY) * t;
    } else if (s.slopeAxis === 'z' && typeof s.slopeStartY === 'number') {
      const t = Math.max(0, Math.min(1, (z - s.minZ) / Math.max(0.001, s.maxZ - s.minZ)));
      surfaceY = s.slopeStartY + (s.topY - s.slopeStartY) * t;
    }

    // Only snap onto surfaces within auto-step height or below the player's feet.
    if (surfaceY <= currentY + AUTO_STEP_HEIGHT) {
      if (bestY === null || surfaceY > bestY) {
        bestY = surfaceY;
      }
    }
  }

  return bestY;
}

function resolveHorizontalObstacles(
  x: number,
  y: number,
  z: number,
  obstacles: SolidObstacle[],
): { x: number; z: number } {
  let nx = x;
  let nz = z;

  for (const obs of obstacles) {
    if (y + PLAYER_HEIGHT <= obs.minY + 0.05 || y >= obs.maxY - 0.05) continue;

    const closestX = Math.max(obs.minX, Math.min(nx, obs.maxX));
    const closestZ = Math.max(obs.minZ, Math.min(nz, obs.maxZ));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
      if (distSq > 0.00001) {
        const dist = Math.sqrt(distSq);
        const push = PLAYER_RADIUS - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      } else {
        // Inside box center — push out along shallowest axis
        const left = Math.abs(nx - obs.minX);
        const right = Math.abs(obs.maxX - nx);
        const front = Math.abs(nz - obs.minZ);
        const back = Math.abs(obs.maxZ - nz);
        const minPen = Math.min(left, right, front, back);
        if (minPen === left) nx = obs.minX - PLAYER_RADIUS;
        else if (minPen === right) nx = obs.maxX + PLAYER_RADIUS;
        else if (minPen === front) nz = obs.minZ - PLAYER_RADIUS;
        else nz = obs.maxZ + PLAYER_RADIUS;
      }
    }
  }

  return { x: nx, z: nz };
}

function shortestAngleDelta(from: number, to: number): number {
  let diff = (to - from + Math.PI) % (Math.PI * 2);
  if (diff < 0) diff += Math.PI * 2;
  return diff - Math.PI;
}

/**
 * Advances the explorer physics by a bounded fixed timestep.
 */
export function stepPlayerPhysics(
  player: PlayerPhysicsState,
  input: PhysicsInput,
  surfaces: GroundBox[],
  obstacles: SolidObstacle[],
  dt = FIXED_DT,
): { player: PlayerPhysicsState; reachedAutoWalkTarget: boolean } {
  const stepDt = Math.max(0, Math.min(MAX_DT, dt));
  const next: PlayerPhysicsState = {
    ...player,
    position: { ...player.position },
    velocity: { ...player.velocity },
    lastSafePosition: { ...player.lastSafePosition },
    respawnedThisStep: false,
  };

  const joyMag = Math.hypot(input.moveX, input.moveY);
  let wishX = 0;
  let wishZ = 0;
  let speedScale = 0;
  let reachedAutoWalkTarget = false;

  if (joyMag >= JOYSTICK_DEAD_ZONE) {
    // Camera-relative movement
    const normX = input.moveX / joyMag;
    const normY = input.moveY / joyMag;
    const clampedMag = Math.min(1, (joyMag - JOYSTICK_DEAD_ZONE) / (1 - JOYSTICK_DEAD_ZONE));
    speedScale = clampedMag;

    const sinY = Math.sin(input.cameraYaw);
    const cosY = Math.cos(input.cameraYaw);
    // Forward is (-sinY, -cosY), right is (cosY, -sinY)
    wishX = normX * cosY - normY * sinY;
    wishZ = -normX * sinY - normY * cosY;
  } else if (input.autoWalkTarget) {
    const dx = input.autoWalkTarget.x - next.position.x;
    const dz = input.autoWalkTarget.z - next.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= 0.45) {
      reachedAutoWalkTarget = true;
    } else {
      wishX = dx / dist;
      wishZ = dz / dist;
      speedScale = Math.min(1, Math.max(0.45, dist / 2));
    }
  }

  const moveSpeed = MAX_RUN_SPEED * speedScale;
  next.velocity.x = wishX * moveSpeed;
  next.velocity.z = wishZ * moveSpeed;
  next.isMoving = speedScale > 0.05;

  // Single-press jumping: holding jump must not trigger repeated jumps.
  if (input.jumpHeld && !next.jumpLatch && next.grounded) {
    next.velocity.y = JUMP_SPEED;
    next.grounded = false;
    next.jumpLatch = true;
  } else if (!input.jumpHeld) {
    next.jumpLatch = false;
  }

  // Gravity
  next.velocity.y += GRAVITY * stepDt;

  // Integrate horizontal position & resolve solid obstacles
  const rawX = next.position.x + next.velocity.x * stepDt;
  const rawZ = next.position.z + next.velocity.z * stepDt;
  const resolved = resolveHorizontalObstacles(rawX, next.position.y, rawZ, obstacles);
  next.position.x = resolved.x;
  next.position.z = resolved.z;

  // Integrate vertical position & ground contact
  const nextY = next.position.y + next.velocity.y * stepDt;
  const groundY = sampleGroundHeight(next.position.x, next.position.z, surfaces, next.position.y);

  if (groundY !== null && nextY <= groundY && next.velocity.y <= 0) {
    next.position.y = groundY;
    next.velocity.y = 0;
    next.grounded = true;
    next.lastSafePosition = { x: next.position.x, y: groundY + 0.04, z: next.position.z };
  } else {
    next.position.y = nextY;
    next.grounded = false;
  }

  // Smooth avatar facing turn
  if (next.isMoving) {
    const targetYaw = Math.atan2(wishX, wishZ);
    const delta = shortestAngleDelta(next.facingYaw, targetYaw);
    next.facingYaw += delta * Math.min(1, stepDt * 12);
    next.walkPhase += stepDt * (6 + speedScale * 6);
  } else {
    next.walkPhase = 0;
  }

  // Safe respawn if the explorer falls off a floating island
  if (next.position.y < RESPAWN_Y_THRESHOLD) {
    next.position = { ...next.lastSafePosition };
    next.velocity = { x: 0, y: 0, z: 0 };
    next.grounded = true;
    next.jumpLatch = false;
    next.respawnedThisStep = true;
  }

  return { player: next, reachedAutoWalkTarget };
}

/**
 * Updates third-person camera orbit, arm shortening near walls, and gentle recenter.
 */
export function stepThirdPersonCamera(
  camera: CameraState,
  player: PlayerPhysicsState,
  obstacles: SolidObstacle[],
  options: {
    orbitDeltaYaw: number;
    orbitDeltaPitch: number;
    recenter: boolean;
    reducedMotion: boolean;
    dt: number;
  },
): CameraState {
  const stepDt = Math.max(0, Math.min(MAX_DT, options.dt));
  let yaw = camera.yaw + options.orbitDeltaYaw;
  const pitch = Math.max(
    MIN_CAMERA_PITCH,
    Math.min(MAX_CAMERA_PITCH, camera.pitch + options.orbitDeltaPitch),
  );

  if (options.recenter) {
    const targetYaw = player.facingYaw + Math.PI;
    yaw += shortestAngleDelta(yaw, targetYaw) * (options.reducedMotion ? 1 : Math.min(1, stepDt * 6));
  }

  const lookAt: Vec3 = {
    x: player.position.x,
    y: player.position.y + 1.15,
    z: player.position.z,
  };

  // Compute ideal arm position
  const horizontal = Math.cos(pitch) * camera.targetDistance;
  const vertical = Math.sin(pitch) * camera.targetDistance;
  let desiredDist = camera.targetDistance;

  // Shorten camera arm if an obstacle sits between lookAt and camera
  for (let sample = 0.35; sample <= 1; sample += 0.15) {
    const tx = lookAt.x + Math.sin(yaw) * horizontal * sample;
    const ty = lookAt.y + vertical * sample;
    const tz = lookAt.z + Math.cos(yaw) * horizontal * sample;
    const blocked = obstacles.some(
      (obs) =>
        tx >= obs.minX - 0.3 &&
        tx <= obs.maxX + 0.3 &&
        tz >= obs.minZ - 0.3 &&
        tz <= obs.maxZ + 0.3 &&
        ty >= obs.minY &&
        ty <= obs.maxY + 0.3,
    );
    if (blocked) {
      desiredDist = Math.max(MIN_CAMERA_DISTANCE, camera.targetDistance * Math.max(0.35, sample - 0.12));
      break;
    }
  }

  const lerpSpeed = options.reducedMotion ? 1 : Math.min(1, stepDt * 8);
  const distance = camera.distance + (desiredDist - camera.distance) * lerpSpeed;

  const finalH = Math.cos(pitch) * distance;
  const finalV = Math.sin(pitch) * distance;
  const targetPos: Vec3 = {
    x: lookAt.x + Math.sin(yaw) * finalH,
    y: lookAt.y + finalV,
    z: lookAt.z + Math.cos(yaw) * finalH,
  };

  return {
    yaw,
    pitch,
    distance,
    targetDistance: camera.targetDistance,
    lookAt,
    position: {
      x: camera.position.x + (targetPos.x - camera.position.x) * lerpSpeed,
      y: camera.position.y + (targetPos.y - camera.position.y) * lerpSpeed,
      z: camera.position.z + (targetPos.z - camera.position.z) * lerpSpeed,
    },
  };
}
