import { getDatabase } from '@core/storage/database.native';

import { createInitialSnapshot, SCHEMA_VERSION } from '../engine/progression';
import type {
  MathIslandsSnapshot,
  PlotPlacement,
  PuzzleResultRecord,
  RewardUnlock,
} from '../types';
import type { CommitCompletionInput, MathIslandsRepository } from './repository.types';

const META_SNAPSHOT_KEY = 'math_islands_meta_v1';

let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite(task: () => Promise<void>): Promise<void> {
  writeQueue = writeQueue.then(task, task);
  return writeQueue;
}

export const mathIslandsRepository: MathIslandsRepository = {
  engine: 'sqlite',

  async loadSnapshot(): Promise<MathIslandsSnapshot> {
    const db = await getDatabase();
    const metaRow = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM kv_meta WHERE key = ?',
      META_SNAPSHOT_KEY,
    );
    const checkpointRow = await db.getFirstAsync<{ payload_json: string }>(
      'SELECT payload_json FROM mi_checkpoint WHERE id = 1',
    );
    const rewardRows = await db.getAllAsync<{
      reward_id: string;
      kind: string;
      color: string | null;
      unlocked_at: string;
    }>('SELECT reward_id, kind, color, unlocked_at FROM mi_rewards');
    const placementRows = await db.getAllAsync<{
      slot_id: string;
      reward_id: string;
      updated_at: string;
    }>('SELECT slot_id, reward_id, updated_at FROM mi_plot_placements');
    const resultRows = await db.getAllAsync<{
      puzzle_id: string;
      mission_id: string;
      skill: string;
      max_range: number;
      visit_id: string;
      first_try_correct: number;
      assistance: string;
      completed_at: string;
    }>('SELECT * FROM mi_puzzle_results ORDER BY completed_at ASC');

    const base = createInitialSnapshot();
    const meta = metaRow ? (JSON.parse(metaRow.value) as Partial<MathIslandsSnapshot>) : {};
    const rewards: RewardUnlock[] = rewardRows.map((r) => ({
      rewardId: r.reward_id,
      kind: r.kind as RewardUnlock['kind'],
      color: r.color ?? undefined,
      unlockedAt: r.unlocked_at,
    }));
    const plotPlacements: PlotPlacement[] = placementRows.map((p) => ({
      slotId: p.slot_id,
      rewardId: p.reward_id,
      updatedAt: p.updated_at,
    }));
    const results: PuzzleResultRecord[] = resultRows.map((r) => ({
      puzzleId: r.puzzle_id,
      missionId: r.mission_id as PuzzleResultRecord['missionId'],
      skill: r.skill as PuzzleResultRecord['skill'],
      maxRange: r.max_range,
      visitId: r.visit_id,
      firstTryCorrect: r.first_try_correct === 1,
      assistance: r.assistance as PuzzleResultRecord['assistance'],
      completedAt: r.completed_at,
    }));

    return {
      ...base,
      ...meta,
      schemaVersion: SCHEMA_VERSION,
      rewards,
      plotPlacements,
      results,
      checkpoint: checkpointRow ? JSON.parse(checkpointRow.payload_json) : null,
    };
  },

  async saveSnapshot(snapshot: MathIslandsSnapshot): Promise<void> {
    await enqueueWrite(async () => {
      const db = await getDatabase();
      const now = new Date().toISOString();
      const { checkpoint, rewards, plotPlacements, results, ...meta } = snapshot;

      await db.withTransactionAsync(async () => {
        await db.runAsync(
          'INSERT OR REPLACE INTO kv_meta (key, value, updated_at) VALUES (?, ?, ?)',
          META_SNAPSHOT_KEY,
          JSON.stringify(meta),
          now,
        );

        if (checkpoint) {
          await db.runAsync(
            'INSERT OR REPLACE INTO mi_checkpoint (id, schema_version, payload_json, updated_at) VALUES (1, ?, ?, ?)',
            SCHEMA_VERSION,
            JSON.stringify(checkpoint),
            now,
          );
        } else {
          await db.runAsync('DELETE FROM mi_checkpoint WHERE id = 1');
        }

        for (const reward of rewards) {
          await db.runAsync(
            `INSERT INTO mi_rewards (reward_id, kind, color, unlocked_at) VALUES (?, ?, ?, ?)
             ON CONFLICT(reward_id) DO UPDATE SET color = excluded.color`,
            reward.rewardId,
            reward.kind,
            reward.color ?? null,
            reward.unlockedAt,
          );
        }

        await db.runAsync('DELETE FROM mi_plot_placements');
        for (const placement of plotPlacements) {
          await db.runAsync(
            'INSERT OR REPLACE INTO mi_plot_placements (slot_id, reward_id, updated_at) VALUES (?, ?, ?)',
            placement.slotId,
            placement.rewardId,
            placement.updatedAt,
          );
        }

        for (const result of results) {
          await db.runAsync(
            `INSERT OR IGNORE INTO mi_puzzle_results (
              puzzle_id, mission_id, skill, max_range, visit_id,
              first_try_correct, assistance, completed_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            result.puzzleId,
            result.missionId,
            result.skill,
            result.maxRange,
            result.visitId,
            result.firstTryCorrect ? 1 : 0,
            result.assistance,
            result.completedAt,
          );
        }
      });
    });
  },

  async commitCompletion(input: CommitCompletionInput): Promise<void> {
    await enqueueWrite(async () => {
      const db = await getDatabase();
      const now = new Date().toISOString();
      const { snapshot, result, reward, nextCheckpoint } = input;
      const { checkpoint: _ignored, rewards: _r, plotPlacements: _p, results: _res, ...meta } =
        snapshot;

      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT OR IGNORE INTO mi_puzzle_results (
            puzzle_id, mission_id, skill, max_range, visit_id,
            first_try_correct, assistance, completed_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          result.puzzleId,
          result.missionId,
          result.skill,
          result.maxRange,
          result.visitId,
          result.firstTryCorrect ? 1 : 0,
          result.assistance,
          result.completedAt,
        );

        if (reward) {
          await db.runAsync(
            `INSERT INTO mi_rewards (reward_id, kind, color, unlocked_at) VALUES (?, ?, ?, ?)
             ON CONFLICT(reward_id) DO UPDATE SET color = excluded.color`,
            reward.rewardId,
            reward.kind,
            reward.color ?? null,
            reward.unlockedAt,
          );
        }

        if (nextCheckpoint) {
          await db.runAsync(
            'INSERT OR REPLACE INTO mi_checkpoint (id, schema_version, payload_json, updated_at) VALUES (1, ?, ?, ?)',
            SCHEMA_VERSION,
            JSON.stringify(nextCheckpoint),
            now,
          );
        } else {
          await db.runAsync('DELETE FROM mi_checkpoint WHERE id = 1');
        }

        await db.runAsync(
          'INSERT OR REPLACE INTO kv_meta (key, value, updated_at) VALUES (?, ?, ?)',
          META_SNAPSHOT_KEY,
          JSON.stringify(meta),
          now,
        );
      });
    });
  },

  async savePlotPlacements(
    placements: PlotPlacement[],
    snapshot: MathIslandsSnapshot,
  ): Promise<void> {
    await enqueueWrite(async () => {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM mi_plot_placements');
        for (const p of placements) {
          await db.runAsync(
            'INSERT OR REPLACE INTO mi_plot_placements (slot_id, reward_id, updated_at) VALUES (?, ?, ?)',
            p.slotId,
            p.rewardId,
            p.updatedAt,
          );
        }
        const { checkpoint: _c, rewards: _r, plotPlacements: _p, results: _res, ...meta } =
          snapshot;
        await db.runAsync(
          'INSERT OR REPLACE INTO kv_meta (key, value, updated_at) VALUES (?, ?, ?)',
          META_SNAPSHOT_KEY,
          JSON.stringify(meta),
          new Date().toISOString(),
        );
      });
    });
  },

  async resetAll(): Promise<MathIslandsSnapshot> {
    const fresh = createInitialSnapshot(`visit-${Date.now()}`);
    await enqueueWrite(async () => {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM mi_checkpoint');
        await db.runAsync('DELETE FROM mi_rewards');
        await db.runAsync('DELETE FROM mi_plot_placements');
        await db.runAsync('DELETE FROM mi_puzzle_results');
        await db.runAsync('DELETE FROM kv_meta WHERE key = ?', META_SNAPSHOT_KEY);
      });
    });
    return fresh;
  },
};
