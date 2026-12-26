import { CommonActions, type NavigationAction } from '@react-navigation/native';

import { MISSION_BY_ID } from '@features/mathIslands/content/missions';
import type { MissionId } from '@features/mathIslands/types';

type NavLike = {
  canGoBack?: () => boolean;
  goBack?: () => void;
  getState?: () => { routes?: { name: string }[]; index?: number } | undefined;
  dispatch: (action: NavigationAction) => void;
  getParent?: <T = NavLike>() => T | undefined;
};

/**
 * Returns cleanly to the single root `Home` screen without pushing duplicate
 * `Home` entries onto the StackRouter (fixes incident A04).
 */
export function returnToHome(navigation: NavLike | null | undefined): void {
  if (!navigation) return;

  // Walk up to the root navigator if called from inside a nested stack.
  let root: NavLike = navigation;
  for (let i = 0; i < 4; i += 1) {
    const parent = root.getParent?.<NavLike>();
    if (!parent) break;
    root = parent;
  }

  const state = root.getState?.();
  const routes = state?.routes ?? [];
  const homeIndex = routes.findIndex((r) => r.name === 'Home');

  if (homeIndex === 0 && routes.length > 1) {
    root.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Home' }] }));
    return;
  }

  if (homeIndex >= 0 && routes.length === 1) {
    return;
  }

  // Deep link or direct entry with no Home below: reset cleanly to a single Home.
  root.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Home' }] }));
}

/**
 * Returns cleanly to the existing `Village` screen in the MathIslands stack.
 */
export function returnToVillage(navigation: NavLike | null | undefined): void {
  if (!navigation) return;
  const state = navigation.getState?.();
  const routes = state?.routes ?? [];
  const villageIndex = routes.findIndex((r) => r.name === 'Village');

  if (villageIndex >= 0 && routes.length > villageIndex + 1 && navigation.canGoBack?.()) {
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Village' }] }));
    return;
  }

  if (villageIndex >= 0) {
    return;
  }

  navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Village' }] }));
}

/**
 * Validates a route missionId against the real Island Builders catalogue.
 */
export function validateMissionId(raw: unknown): MissionId | null {
  if (typeof raw !== 'string') return null;
  if (Object.prototype.hasOwnProperty.call(MISSION_BY_ID, raw)) {
    return raw as MissionId;
  }
  return null;
}

/**
 * Prevents duplicate rapid-tap navigation triggers within a short window.
 */
export function createNavigationGuard(cooldownMs = 350) {
  let lastTriggerAt = 0;
  return {
    tryAcquire(now = Date.now()): boolean {
      if (now - lastTriggerAt < cooldownMs) return false;
      lastTriggerAt = now;
      return true;
    },
    release(): void {
      lastTriggerAt = 0;
    },
  };
}
