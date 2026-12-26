import type { GraphicsPreset } from '../types';

export type RendererPhase =
  | 'idle'
  | 'waiting'
  | 'mounting'
  | 'first-frame'
  | 'running'
  | 'paused'
  | 'recovering'
  | 'failed'
  | 'disposed';

export type ReadinessConditions = {
  appActive: boolean;
  routeFocused: boolean;
  width: number;
  height: number;
  navSettled: boolean;
};

export type RendererLifecycleState = {
  phase: RendererPhase;
  generation: number;
  retryCount: number;
  maxRetries: number;
  activePreset: GraphicsPreset;
  firstFrameRendered: boolean;
  failureReason: string | null;
};

export const FIRST_FRAME_TIMEOUT_MS = 10_000;
export const MAX_RENDERER_RETRIES = 1;

export function canMountCanvas(cond: ReadinessConditions): boolean {
  return (
    cond.appActive &&
    cond.routeFocused &&
    cond.width > 0 &&
    cond.height > 0 &&
    cond.navSettled
  );
}

export function createRendererLifecycle(
  initialPreset: GraphicsPreset = 'balanced',
): RendererLifecycleState {
  return {
    phase: 'waiting',
    generation: 1,
    retryCount: 0,
    maxRetries: MAX_RENDERER_RETRIES,
    activePreset: initialPreset,
    firstFrameRendered: false,
    failureReason: null,
  };
}

export type RendererEvent =
  | { type: 'READINESS_CHANGED'; ready: boolean }
  | { type: 'CANVAS_CREATED'; generation: number }
  | { type: 'FIRST_FRAME'; generation: number }
  | { type: 'PAUSE' }
  | { type: 'RESUME'; ready: boolean }
  | { type: 'CONTEXT_LOST'; generation: number; reason?: string }
  | { type: 'FIRST_FRAME_TIMEOUT'; generation: number }
  | { type: 'MANUAL_RETRY' }
  | { type: 'DISPOSE' };

/**
 * Pure finite state machine for the 3D renderer.
 * Ignores stale callbacks whose `generation` does not match the active attempt.
 */
export function transitionRenderer(
  state: RendererLifecycleState,
  event: RendererEvent,
): RendererLifecycleState {
  if (state.phase === 'disposed') {
    return state;
  }

  switch (event.type) {
    case 'DISPOSE':
      return {
        ...state,
        phase: 'disposed',
        generation: state.generation + 1,
      };

    case 'READINESS_CHANGED': {
      if (event.ready) {
        if (state.phase === 'waiting' || state.phase === 'idle') {
          return { ...state, phase: 'mounting' };
        }
        if (state.phase === 'paused') {
          return { ...state, phase: state.firstFrameRendered ? 'running' : 'mounting' };
        }
        return state;
      }
      if (state.phase === 'running' || state.phase === 'first-frame' || state.phase === 'mounting') {
        return { ...state, phase: 'paused' };
      }
      return state;
    }

    case 'CANVAS_CREATED': {
      if (event.generation !== state.generation) return state;
      if (state.phase === 'mounting' || state.phase === 'recovering') {
        return { ...state, phase: 'first-frame' };
      }
      return state;
    }

    case 'FIRST_FRAME': {
      if (event.generation !== state.generation) return state;
      return {
        ...state,
        phase: 'running',
        firstFrameRendered: true,
        failureReason: null,
      };
    }

    case 'PAUSE': {
      if (state.phase === 'running' || state.phase === 'first-frame' || state.phase === 'mounting') {
        return { ...state, phase: 'paused' };
      }
      return state;
    }

    case 'RESUME': {
      if (state.phase !== 'paused') return state;
      if (!event.ready) return { ...state, phase: 'waiting' };
      return { ...state, phase: state.firstFrameRendered ? 'running' : 'mounting' };
    }

    case 'CONTEXT_LOST':
    case 'FIRST_FRAME_TIMEOUT': {
      if (event.generation !== state.generation) return state;
      const reason =
        event.type === 'FIRST_FRAME_TIMEOUT'
          ? '3D scene took too long to render'
          : (event.reason ?? 'Graphics surface was interrupted');

      if (state.retryCount < state.maxRetries) {
        return {
          ...state,
          phase: 'recovering',
          generation: state.generation + 1,
          retryCount: state.retryCount + 1,
          activePreset: 'low',
          firstFrameRendered: false,
          failureReason: reason,
        };
      }

      return {
        ...state,
        phase: 'failed',
        generation: state.generation + 1,
        firstFrameRendered: false,
        failureReason: reason,
      };
    }

    case 'MANUAL_RETRY': {
      return {
        ...state,
        phase: 'mounting',
        generation: state.generation + 1,
        retryCount: 0,
        firstFrameRendered: false,
        failureReason: null,
      };
    }
  }
}

// Lightweight global owner counter for automated assertions (at rest on Home === 0).
let liveCanvasOwners = 0;

export function registerLiveCanvasOwner(): () => void {
  liveCanvasOwners += 1;
  let released = false;
  return () => {
    if (!released) {
      released = true;
      liveCanvasOwners = Math.max(0, liveCanvasOwners - 1);
    }
  };
}

export function getLiveCanvasOwnerCount(): number {
  return liveCanvasOwners;
}

export function __resetLiveCanvasOwnersForTests(): void {
  liveCanvasOwners = 0;
}
