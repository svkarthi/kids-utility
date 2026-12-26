/**
 * Shared mutable input state read by the 3D scene loop every frame.
 * Kept outside Redux so high-frequency joystick/camera events never trigger re-renders.
 */
export type WorldInputState = {
  moveX: number;
  moveY: number;
  jumpHeld: boolean;
  orbitDeltaYaw: number;
  orbitDeltaPitch: number;
  recenterRequested: boolean;
  autoWalkTarget: { x: number; z: number } | null;
};

export function createWorldInputState(): WorldInputState {
  return {
    moveX: 0,
    moveY: 0,
    jumpHeld: false,
    orbitDeltaYaw: 0,
    orbitDeltaPitch: 0,
    recenterRequested: false,
    autoWalkTarget: null,
  };
}

export function clearWorldInputs(input: WorldInputState): void {
  input.moveX = 0;
  input.moveY = 0;
  input.jumpHeld = false;
  input.orbitDeltaYaw = 0;
  input.orbitDeltaPitch = 0;
  input.recenterRequested = false;
  input.autoWalkTarget = null;
}
