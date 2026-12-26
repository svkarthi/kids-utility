import { createDefaultYard, type ConstructionYardSave } from '@core/profiles/profileSlice';
import { VEHICLE_BY_ID, type VehicleId } from '@core/rewards/catalogue';

export type BackhoeMode = 'drive' | 'front-shovel' | 'rear-digger';

export type MachinePose = {
  x: number;
  z: number;
  yaw: number;
  speed: number;
  headlightsOn: boolean;
  stabilizersDown: boolean;
  frontArmAngle: number; // -0.4 .. 0.9 rad
  frontBucketAngle: number; // -0.6 .. 0.7 rad
  rearSwingAngle: number; // -1.1 .. 1.1 rad
  rearBoomAngle: number; // -0.5 .. 0.9 rad
  rearDipperAngle: number; // -0.8 .. 0.8 rad
  rearBucketAngle: number; // -0.7 .. 0.7 rad
  craneHookHeight: number; // 0 .. 2.5
  drumSpinPhase: number;
};

export type YardRuntimeState = {
  save: ConstructionYardSave;
  mode: BackhoeMode;
  pose: MachinePose;
  undoStack: ConstructionYardSave[];
  lastMessage: string;
};

export const GRID_SIZE = 8;
export const CELL_WORLD_SIZE = 2; // 16x16 world yard (-8..+8)
export const MIN_CELL_HEIGHT = -3;
export const MAX_CELL_HEIGHT = 6;

export function createInitialMachinePose(): MachinePose {
  return {
    x: 0,
    z: 2.5,
    yaw: Math.PI,
    speed: 0,
    headlightsOn: false,
    stabilizersDown: false,
    frontArmAngle: 0.15,
    frontBucketAngle: 0.1,
    rearSwingAngle: 0,
    rearBoomAngle: 0.35,
    rearDipperAngle: -0.2,
    rearBucketAngle: 0,
    craneHookHeight: 1.0,
    drumSpinPhase: 0,
  };
}

export function createYardRuntime(
  existing?: ConstructionYardSave,
  siteId = 'mega-builders',
): YardRuntimeState {
  const save = existing
    ? {
        ...existing,
        heightGrid: [...existing.heightGrid],
        roadGrid: [...existing.roadGrid],
      }
    : createDefaultYard(siteId);
  return {
    save,
    mode: 'drive',
    pose: createInitialMachinePose(),
    undoStack: [],
    lastMessage: 'Ready to dig and drive!',
  };
}

export function worldToCellIndex(x: number, z: number): number {
  const gx = Math.max(0, Math.min(GRID_SIZE - 1, Math.floor((x + 8) / CELL_WORLD_SIZE)));
  const gz = Math.max(0, Math.min(GRID_SIZE - 1, Math.floor((z + 8) / CELL_WORLD_SIZE)));
  return gz * GRID_SIZE + gx;
}

export function totalConservedSoil(save: ConstructionYardSave): number {
  const gridSum = save.heightGrid.reduce((acc, h) => acc + h, 0);
  return gridSum + save.bucketSoil + save.truckSoil + save.dumpedSoil;
}

function pushUndo(state: YardRuntimeState): ConstructionYardSave[] {
  const snap: ConstructionYardSave = {
    ...state.save,
    heightGrid: [...state.save.heightGrid],
    roadGrid: [...state.save.roadGrid],
  };
  return [...state.undoStack.slice(-14), snap];
}

export function switchBackhoeMode(state: YardRuntimeState, nextMode: BackhoeMode): YardRuntimeState {
  const nextPose = { ...state.pose };
  if (nextMode === 'rear-digger') {
    // Park automatically and deploy stabilizers.
    nextPose.speed = 0;
    nextPose.stabilizersDown = true;
  } else {
    // Stow stabilizers before driving; preserve bucket contents.
    nextPose.stabilizersDown = false;
    nextPose.rearSwingAngle = 0;
  }
  return {
    ...state,
    mode: nextMode,
    pose: nextPose,
    lastMessage:
      nextMode === 'rear-digger'
        ? 'Stabilizers down — rear digger ready!'
        : nextMode === 'front-shovel'
          ? 'Front shovel active!'
          : 'Drive mode ready!',
  };
}

export function stepVehicleDrive(
  state: YardRuntimeState,
  throttle: number,
  steer: number,
  dt = 1 / 60,
): YardRuntimeState {
  // Driving is disabled while rear stabilizers are down.
  if (state.pose.stabilizersDown) {
    return { ...state, pose: { ...state.pose, speed: 0 } };
  }
  const veh = VEHICLE_BY_ID[state.save.activeVehicleId];
  const maxSpeed = veh?.maxSpeed ?? 5;
  const clampedDt = Math.max(0, Math.min(0.05, dt));
  const speed = Math.max(-maxSpeed * 0.6, Math.min(maxSpeed, throttle * maxSpeed));
  const yaw = state.pose.yaw - steer * 2.1 * clampedDt * (Math.abs(speed) > 0.1 ? Math.sign(speed) : 1);
  const nx = Math.max(-7.2, Math.min(7.2, state.pose.x + Math.sin(yaw) * speed * clampedDt));
  const nz = Math.max(-7.2, Math.min(7.2, state.pose.z + Math.cos(yaw) * speed * clampedDt));

  return {
    ...state,
    pose: {
      ...state.pose,
      x: nx,
      z: nz,
      yaw,
      speed,
      drumSpinPhase: state.pose.drumSpinPhase + clampedDt * 2.4,
    },
  };
}

export function adjustBackhoeJoint(
  state: YardRuntimeState,
  joint: keyof Pick<
    MachinePose,
    | 'frontArmAngle'
    | 'frontBucketAngle'
    | 'rearSwingAngle'
    | 'rearBoomAngle'
    | 'rearDipperAngle'
    | 'rearBucketAngle'
    | 'craneHookHeight'
  >,
  delta: number,
): YardRuntimeState {
  const limits: Record<typeof joint, [number, number]> = {
    frontArmAngle: [-0.4, 0.9],
    frontBucketAngle: [-0.6, 0.7],
    rearSwingAngle: [-1.1, 1.1],
    rearBoomAngle: [-0.5, 0.9],
    rearDipperAngle: [-0.8, 0.8],
    rearBucketAngle: [-0.7, 0.7],
    craneHookHeight: [0, 2.5],
  };
  const [min, max] = limits[joint];
  const nextVal = Math.max(min, Math.min(max, state.pose[joint] + delta));
  return {
    ...state,
    pose: { ...state.pose, [joint]: nextVal },
  };
}

/**
 * Transfers discrete soil from the cell under the active tool tip into the bucket.
 * Strictly conserves soil: if the bucket is full or ground is at min depth, nothing is lost.
 */
export function performScoop(state: YardRuntimeState, now = new Date().toISOString()): YardRuntimeState {
  const veh = VEHICLE_BY_ID[state.save.activeVehicleId];
  const cap = Math.max(1, veh?.bucketCapacity ?? 3);
  if (state.save.bucketSoil >= cap) {
    return { ...state, lastMessage: 'Bucket is full! Dump it into the truck or ground.' };
  }

  // Tool tip position: ahead for front shovel, behind for rear digger.
  const dir = state.mode === 'rear-digger' ? -1.8 : 1.8;
  const tipX = state.pose.x + Math.sin(state.pose.yaw) * dir;
  const tipZ = state.pose.z + Math.cos(state.pose.yaw) * dir;
  const idx = worldToCellIndex(tipX, tipZ);

  const cellHeight = state.save.heightGrid[idx] ?? 0;
  if (cellHeight <= MIN_CELL_HEIGHT) {
    return { ...state, lastMessage: 'Bedrock reached here — try another spot!' };
  }

  const take = Math.min(cap - state.save.bucketSoil, Math.max(1, cellHeight - MIN_CELL_HEIGHT));
  const actualTake = Math.min(1, take);
  const nextGrid = [...state.save.heightGrid];
  nextGrid[idx] = cellHeight - actualTake;

  return {
    ...state,
    undoStack: pushUndo(state),
    save: {
      ...state.save,
      heightGrid: nextGrid,
      bucketSoil: state.save.bucketSoil + actualTake,
      updatedAt: now,
    },
    lastMessage: `Scooped 1 unit! Bucket: ${state.save.bucketSoil + actualTake}/${cap}`,
  };
}

/**
 * Transfers soil from the bucket into the waiting dump truck OR onto the ground cell.
 * Strictly conserves soil!
 */
export function performDump(
  state: YardRuntimeState,
  target: 'truck' | 'ground',
  now = new Date().toISOString(),
): YardRuntimeState {
  if (state.save.activeVehicleId === 'dump-truck') {
    // Dump truck tips its bed onto the destination zone!
    if (state.save.truckSoil <= 0) {
      return { ...state, lastMessage: 'Truck bed is already empty!' };
    }
    const unload = state.save.truckSoil;
    return {
      ...state,
      undoStack: pushUndo(state),
      save: {
        ...state.save,
        truckSoil: 0,
        dumpedSoil: state.save.dumpedSoil + unload,
        updatedAt: now,
      },
      lastMessage: `Tipped ${unload} loads from the dump truck!`,
    };
  }

  if (state.save.bucketSoil <= 0) {
    return { ...state, lastMessage: 'Bucket is empty — scoop some sand first!' };
  }

  if (target === 'truck') {
    const truckCap = VEHICLE_BY_ID['dump-truck'].bucketCapacity;
    const space = truckCap - state.save.truckSoil;
    if (space <= 0) {
      return { ...state, lastMessage: 'Dump truck is full! Switch to Dump Truck to unload.' };
    }
    const moved = Math.min(state.save.bucketSoil, space);
    return {
      ...state,
      undoStack: pushUndo(state),
      save: {
        ...state.save,
        bucketSoil: state.save.bucketSoil - moved,
        truckSoil: state.save.truckSoil + moved,
        updatedAt: now,
      },
      lastMessage: `Loaded ${moved} into the Dump Truck! (${state.save.truckSoil + moved}/${truckCap})`,
    };
  }

  // Dump onto ground cell at tool tip
  const dir = state.mode === 'rear-digger' ? -1.8 : 1.8;
  const tipX = state.pose.x + Math.sin(state.pose.yaw) * dir;
  const tipZ = state.pose.z + Math.cos(state.pose.yaw) * dir;
  const idx = worldToCellIndex(tipX, tipZ);
  const currentH = state.save.heightGrid[idx] ?? 0;
  const headroom = MAX_CELL_HEIGHT - currentH;
  if (headroom <= 0) {
    return { ...state, lastMessage: 'Hill is at maximum height here!' };
  }

  const moved = Math.min(state.save.bucketSoil, headroom);
  const nextGrid = [...state.save.heightGrid];
  nextGrid[idx] = currentH + moved;

  return {
    ...state,
    undoStack: pushUndo(state),
    save: {
      ...state.save,
      heightGrid: nextGrid,
      bucketSoil: state.save.bucketSoil - moved,
      updatedAt: now,
    },
    lastMessage: `Piled ${moved} soil onto the ground!`,
  };
}

/**
 * Special machine tool action (Bulldozer flatten, Road Roller compact, Concrete Mixer pour,
 * Excavator tunnel section, Crane swing/slide lift, Tractor plough).
 */
export function performMachineSpecialTool(
  state: YardRuntimeState,
  now = new Date().toISOString(),
): YardRuntimeState {
  const v = state.save.activeVehicleId;
  const idx = worldToCellIndex(state.pose.x, state.pose.z);

  if (v === 'road-roller' || v === 'concrete-mixer') {
    const nextRoad = [...state.save.roadGrid];
    nextRoad[idx] = 1;
    return {
      ...state,
      undoStack: pushUndo(state),
      save: { ...state.save, roadGrid: nextRoad, updatedAt: now },
      lastMessage:
        v === 'road-roller' ? 'Compacted a smooth road tile!' : 'Poured concrete foundation!',
    };
  }

  if (v === 'bulldozer') {
    const nextGrid = [...state.save.heightGrid];
    const h = nextGrid[idx] ?? 0;
    const neighbor = Math.min(63, idx + 1);
    if (h > 0 && nextGrid[neighbor] < MAX_CELL_HEIGHT) {
      nextGrid[idx] = h - 1;
      nextGrid[neighbor] += 1;
      return {
        ...state,
        undoStack: pushUndo(state),
        save: { ...state.save, heightGrid: nextGrid, updatedAt: now },
        lastMessage: 'Pushed a bank of soil forward!',
      };
    }
    return { ...state, lastMessage: 'Bulldozer blade leveled the ground!' };
  }

  if (v === 'excavator') {
    const nextTunnel = Math.min(3, state.save.tunnelSections + 1);
    return {
      ...state,
      undoStack: pushUndo(state),
      save: { ...state.save, tunnelSections: nextTunnel, updatedAt: now },
      lastMessage: `Excavated tunnel section ${nextTunnel}/3!`,
    };
  }

  if (v === 'mobile-crane') {
    return {
      ...state,
      pose: {
        ...state.pose,
        craneHookHeight: state.pose.craneHookHeight > 1.5 ? 0.6 : 2.2,
      },
      lastMessage: 'Mobile crane lifted and snapped a beam!',
    };
  }

  return performScoop(state, now);
}

export function switchConstructionMachine(
  state: YardRuntimeState,
  nextVehicleId: VehicleId,
  now = new Date().toISOString(),
): YardRuntimeState {
  return {
    ...state,
    mode: 'drive',
    pose: { ...state.pose, stabilizersDown: false, speed: 0 },
    save: { ...state.save, activeVehicleId: nextVehicleId, updatedAt: now },
    lastMessage: `Switched to ${VEHICLE_BY_ID[nextVehicleId]?.name ?? nextVehicleId}!`,
  };
}

export function refillSandPile(state: YardRuntimeState, now = new Date().toISOString()): YardRuntimeState {
  const nextGrid = [...state.save.heightGrid];
  for (const idx of [18, 19, 20, 26, 27, 28]) {
    nextGrid[idx] = Math.max(nextGrid[idx], 3);
  }
  return {
    ...state,
    undoStack: pushUndo(state),
    save: { ...state.save, heightGrid: nextGrid, updatedAt: now },
    lastMessage: 'Sand pile refilled for unlimited digging!',
  };
}

export function undoLastYardAction(state: YardRuntimeState): YardRuntimeState {
  if (state.undoStack.length === 0) {
    return { ...state, lastMessage: 'Nothing to undo yet.' };
  }
  const prev = state.undoStack[state.undoStack.length - 1];
  return {
    ...state,
    save: { ...prev, heightGrid: [...prev.heightGrid], roadGrid: [...prev.roadGrid] },
    undoStack: state.undoStack.slice(0, -1),
    lastMessage: 'Undid last yard action!',
  };
}

export function resetVehicleOnly(state: YardRuntimeState): YardRuntimeState {
  // Never erases terrain, bucket contents, or truck contents!
  return {
    ...state,
    mode: 'drive',
    pose: createInitialMachinePose(),
    lastMessage: 'Machine reset to safe start — your site is untouched!',
  };
}

/**
 * Guided Playground Project progression (6 stages).
 * Stage 2 enforces 3 scoops in Truck 1 AND 3 scoops in Truck 2 separately
 * (6 scoops in one truck cannot satisfy the two-truck rule!).
 */
export function advancePlaygroundStep(
  save: ConstructionYardSave,
  action:
    | { type: 'clear-rock' }
    | { type: 'dig-pit' }
    | { type: 'load-truck'; truck: 1 | 2 }
    | { type: 'answer-total'; total: number }
    | { type: 'spread-and-roll' }
    | { type: 'install-equipment' },
  now = new Date().toISOString(),
): { save: ConstructionYardSave; message: string; stageCompleted: boolean } {
  const next = { ...save, updatedAt: now };

  if (action.type === 'clear-rock' && next.playgroundStage === 0) {
    next.playgroundRocksCleared = Math.min(5, next.playgroundRocksCleared + 1);
    const done = next.playgroundRocksCleared >= 5;
    if (done) next.playgroundStage = 1;
    return {
      save: next,
      stageCompleted: done,
      message: done ? 'All 5 rocks cleared! Now dig the pit.' : `Rocks cleared: ${next.playgroundRocksCleared}/5`,
    };
  }

  if (action.type === 'dig-pit' && next.playgroundStage === 1) {
    next.playgroundStage = 2;
    return { save: next, stageCompleted: true, message: 'Pit dug! Fill 2 trucks with 3 scoops each.' };
  }

  if (action.type === 'load-truck' && next.playgroundStage === 2) {
    if (action.truck === 1) {
      next.playgroundTruck1Scoops = Math.min(3, next.playgroundTruck1Scoops + 1);
    } else {
      next.playgroundTruck2Scoops = Math.min(3, next.playgroundTruck2Scoops + 1);
    }
    const done = next.playgroundTruck1Scoops === 3 && next.playgroundTruck2Scoops === 3;
    if (done) next.playgroundStage = 3;
    return {
      save: next,
      stageCompleted: done,
      message: done
        ? 'Both trucks have 3 scoops! How many scoops altogether?'
        : `Truck 1: ${next.playgroundTruck1Scoops}/3 · Truck 2: ${next.playgroundTruck2Scoops}/3`,
    };
  }

  if (action.type === 'answer-total' && next.playgroundStage === 3) {
    if (action.total === 6) {
      next.playgroundStage = 4;
      return { save: next, stageCompleted: true, message: 'Yes! 3 + 3 = 6 scoops! Spread and roll the path.' };
    }
    return { save: next, stageCompleted: false, message: 'Count 3 scoops in Truck 1 and 3 in Truck 2!' };
  }

  if (action.type === 'spread-and-roll' && next.playgroundStage === 4) {
    next.playgroundStage = 5;
    return { save: next, stageCompleted: true, message: 'Path smoothed! Use the crane to place swings & slide.' };
  }

  if (action.type === 'install-equipment' && next.playgroundStage === 5) {
    next.playgroundStage = 6;
    next.playgroundTrophyEarned = true;
    return {
      save: next,
      stageCompleted: true,
      message: 'Playground open! You earned the Playground Trophy!',
    };
  }

  return { save: next, stageCompleted: false, message: 'Keep building!' };
}
