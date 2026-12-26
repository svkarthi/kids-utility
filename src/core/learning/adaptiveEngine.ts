import type {
  DailyActivityBucket,
  LearningAttemptRecord,
  ProfileData,
} from '@core/profiles/profileSlice';

export type AdaptiveBandState = {
  skillId: string;
  band: 1 | 2 | 3;
  useVisualCues: boolean;
  consecutiveSupported: number;
};

/**
 * Shared offline adaptive learning engine (parity with Math Islands progression):
 * - Advance band after 4 of last 5 distinct puzzles at current band are solved
 *   independently across >= 2 distinct visits.
 * - After 2 consecutive supported completions, restore visual cues or reduce band by 1.
 * - Retries of the same puzzleId never count twice.
 * - Story access is never gated by practice band.
 */
export function evaluateAdaptiveBand(
  current: AdaptiveBandState,
  history: readonly LearningAttemptRecord[],
  newAttempt: LearningAttemptRecord,
): AdaptiveBandState {
  const distinctByPuzzle = new Map<string, LearningAttemptRecord>();
  for (const item of history) {
    if (item.skillId === current.skillId && item.band === current.band) {
      if (!distinctByPuzzle.has(item.puzzleId)) {
        distinctByPuzzle.set(item.puzzleId, item);
      }
    }
  }
  if (
    newAttempt.skillId === current.skillId &&
    newAttempt.band === current.band &&
    !distinctByPuzzle.has(newAttempt.puzzleId)
  ) {
    distinctByPuzzle.set(newAttempt.puzzleId, newAttempt);
  }

  if (!newAttempt.independent) {
    const nextSupported = current.consecutiveSupported + 1;
    if (nextSupported >= 2) {
      return {
        ...current,
        band: Math.max(1, current.band - 1) as 1 | 2 | 3,
        useVisualCues: true,
        consecutiveSupported: 0,
      };
    }
    return {
      ...current,
      consecutiveSupported: nextSupported,
    };
  }

  const ordered = Array.from(distinctByPuzzle.values()).sort((a, b) =>
    a.completedAt.localeCompare(b.completedAt),
  );
  const lastFive = ordered.slice(-5);
  const independentCount = lastFive.filter((r) => r.independent).length;
  const distinctVisits = new Set(lastFive.map((r) => r.visitId)).size;

  if (lastFive.length === 5 && independentCount >= 4 && distinctVisits >= 2 && current.band < 3) {
    return {
      ...current,
      band: (current.band + 1) as 1 | 2 | 3,
      useVisualCues: false,
      consecutiveSupported: 0,
    };
  }

  return {
    ...current,
    consecutiveSupported: 0,
  };
}

export type HomeSuggestion = {
  kind: 'resume' | 'practice' | 'fresh';
  adventureId: string;
  missionId?: string;
  reason: string;
};

/**
 * Produces up to 3 deterministic Home suggestions for an explorer:
 * 1. An unfinished checkpoint (resumable),
 * 2. A skill needing gentle practice,
 * 3. A fresh unseen adventure.
 */
export function buildHomeSuggestions(
  profile: ProfileData,
  allAdventureIds: readonly string[],
): HomeSuggestion[] {
  const out: HomeSuggestion[] = [];

  // 1. Resumable active checkpoint
  for (const advId of allAdventureIds) {
    const rec = profile.adventures[advId];
    if (rec?.activeMissionId) {
      out.push({
        kind: 'resume',
        adventureId: advId,
        missionId: rec.activeMissionId,
        reason: 'Pick up right where you paused',
      });
      break;
    }
  }

  // 2. Skill needing support (most recent supported attempt)
  const supported = [...profile.attempts]
    .reverse()
    .find((a) => !a.independent && allAdventureIds.includes(a.adventureId));
  if (supported && !out.some((s) => s.adventureId === supported.adventureId)) {
    out.push({
      kind: 'practice',
      adventureId: supported.adventureId,
      reason: 'A warm-up to build confidence',
    });
  }

  // 3. Fresh unseen adventure
  for (const advId of allAdventureIds) {
    if (out.length >= 3) break;
    const rec = profile.adventures[advId];
    const unseen = !rec || rec.completedMissions.length === 0;
    if (unseen && !out.some((s) => s.adventureId === advId)) {
      out.push({
        kind: 'fresh',
        adventureId: advId,
        reason: 'Try a brand-new adventure',
      });
    }
  }

  // Fill up to 3 if explorer has played many adventures
  for (const advId of allAdventureIds) {
    if (out.length >= 3) break;
    if (!out.some((s) => s.adventureId === advId)) {
      out.push({
        kind: 'fresh',
        adventureId: advId,
        reason: 'Explore more missions',
      });
    }
  }

  return out.slice(0, 3);
}

export type WeeklyParentSummary = {
  totalMinutes: number;
  completedMissions: number;
  independentCount: number;
  supportedCount: number;
  /** Null when fewer than 5 distinct scored completions ("Still learning about this"). */
  independentPercent: number | null;
  sampleSize: number;
  buckets: DailyActivityBucket[];
};

export function computeWeeklySummary(
  profile: ProfileData,
  today = new Date(),
): WeeklyParentSummary {
  const keys: string[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    keys.push(`${y}-${m}-${day}`);
  }

  let totalSeconds = 0;
  let completedMissions = 0;
  let independentCount = 0;
  let supportedCount = 0;
  const buckets: DailyActivityBucket[] = [];

  for (const k of keys) {
    const b = profile.dailyBuckets[k] ?? {
      dateKey: k,
      activeSeconds: 0,
      completedMissions: 0,
      independentCount: 0,
      supportedCount: 0,
    };
    buckets.push(b);
    totalSeconds += b.activeSeconds;
    completedMissions += b.completedMissions;
    independentCount += b.independentCount;
    supportedCount += b.supportedCount;
  }

  const sampleSize = independentCount + supportedCount;
  const independentPercent =
    sampleSize >= 5 ? Math.round((independentCount / sampleSize) * 100) : null;

  return {
    totalMinutes: Math.round(totalSeconds / 60),
    completedMissions,
    independentCount,
    supportedCount,
    independentPercent,
    sampleSize,
    buckets,
  };
}

export function isPlayLimitReached(
  profile: ProfileData,
  sessionElapsedSeconds: number,
  todayDateKey: string,
): { limited: boolean; reason: 'session' | 'daily' | null } {
  if (
    profile.sessionLimitMinutes > 0 &&
    sessionElapsedSeconds >= profile.sessionLimitMinutes * 60
  ) {
    return { limited: true, reason: 'session' };
  }
  const todaySeconds = profile.dailyBuckets[todayDateKey]?.activeSeconds ?? 0;
  if (profile.dailyLimitMinutes > 0 && todaySeconds >= profile.dailyLimitMinutes * 60) {
    return { limited: true, reason: 'daily' };
  }
  return { limited: false, reason: null };
}
