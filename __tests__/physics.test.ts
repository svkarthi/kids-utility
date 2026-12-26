import {
  buildBridgeColliders,
  createInitialCameraState,
  createInitialPlayerState,
  FIXED_DT,
  STATIC_GROUND_SURFACES,
  STATIC_OBSTACLES,
  stepPlayerPhysics,
  stepThirdPersonCamera,
} from '@features/mathIslands/world/physics';

describe('3D world physics and camera', () => {
  test('holding jump does not trigger repeated jumps', () => {
    let player = createInitialPlayerState({ x: 0, y: 0, z: 2 });
    const first = stepPlayerPhysics(
      player,
      { moveX: 0, moveY: 0, cameraYaw: 0, jumpHeld: true, autoWalkTarget: null },
      STATIC_GROUND_SURFACES,
      STATIC_OBSTACLES,
      FIXED_DT,
    );
    player = first.player;
    expect(player.grounded).toBe(false);
    expect(player.velocity.y).toBeGreaterThan(0);

    // Let explorer land while jump is STILL held
    for (let i = 0; i < 80; i += 1) {
      player = stepPlayerPhysics(
        player,
        { moveX: 0, moveY: 0, cameraYaw: 0, jumpHeld: true, autoWalkTarget: null },
        STATIC_GROUND_SURFACES,
        STATIC_OBSTACLES,
        FIXED_DT,
      ).player;
    }
    expect(player.grounded).toBe(true);
    expect(player.velocity.y).toBe(0);
  });

  test('unrepaired bridge gap has no collider and falling respawns safely', () => {
    const unrepairedSurfaces = [
      ...STATIC_GROUND_SURFACES,
      ...buildBridgeColliders([
        { gapIndex: 0, laidCount: 3, totalNeeded: 5, repaired: false },
        { gapIndex: 1, laidCount: 0, totalNeeded: 5, repaired: false },
        { gapIndex: 2, laidCount: 0, totalNeeded: 5, repaired: false },
      ]),
    ];

    let player = createInitialPlayerState({ x: 0, y: 0, z: -4.5 });
    let respawned = false;
    player.lastSafePosition = { x: 0, y: 0.05, z: -2.8 };

    for (let i = 0; i < 120; i += 1) {
      player = stepPlayerPhysics(
        player,
        { moveX: 0, moveY: 0, cameraYaw: 0, jumpHeld: false, autoWalkTarget: null },
        unrepairedSurfaces,
        STATIC_OBSTACLES,
        FIXED_DT,
      ).player;
      if (player.respawnedThisStep) {
        respawned = true;
        break;
      }
    }

    expect(respawned).toBe(true);
    expect(player.position.z).toBeCloseTo(-2.8, 1);
    expect(player.grounded).toBe(true);

    // Repaired gap IS solid
    const repairedSurfaces = [
      ...STATIC_GROUND_SURFACES,
      ...buildBridgeColliders([
        { gapIndex: 0, laidCount: 5, totalNeeded: 5, repaired: true },
        { gapIndex: 1, laidCount: 5, totalNeeded: 5, repaired: true },
        { gapIndex: 2, laidCount: 5, totalNeeded: 5, repaired: true },
      ]),
    ];
    let p2 = createInitialPlayerState({ x: 0, y: 0.05, z: -4.5 });
    for (let i = 0; i < 30; i += 1) {
      p2 = stepPlayerPhysics(
        p2,
        { moveX: 0, moveY: 0, cameraYaw: 0, jumpHeld: false, autoWalkTarget: null },
        repairedSurfaces,
        STATIC_OBSTACLES,
        FIXED_DT,
      ).player;
    }
    expect(p2.grounded).toBe(true);
    expect(p2.position.y).toBeCloseTo(0, 1);
  });

  test('assisted auto-walk reaches destination marker and stops cleanly', () => {
    let player = createInitialPlayerState({ x: 0, y: 0, z: 2 });
    let reached = false;
    for (let i = 0; i < 180; i += 1) {
      const res = stepPlayerPhysics(
        player,
        { moveX: 0, moveY: 0, cameraYaw: 0, jumpHeld: false, autoWalkTarget: { x: 0, z: -2 } },
        STATIC_GROUND_SURFACES,
        STATIC_OBSTACLES,
        FIXED_DT,
      );
      player = res.player;
      if (res.reachedAutoWalkTarget) {
        reached = true;
        break;
      }
    }
    expect(reached).toBe(true);
    expect(Math.abs(player.position.z + 2)).toBeLessThan(0.5);
  });

  test('third-person camera orbits and clamps vertical pitch', () => {
    const player = createInitialPlayerState();
    const cam = createInitialCameraState(0);
    const next = stepThirdPersonCamera(cam, player, STATIC_OBSTACLES, {
      orbitDeltaYaw: 0.4,
      orbitDeltaPitch: 99,
      recenter: false,
      reducedMotion: true,
      dt: FIXED_DT,
    });
    expect(next.yaw).toBeCloseTo(0.4, 3);
    expect(next.pitch).toBeLessThanOrEqual(1.05);
  });
});
