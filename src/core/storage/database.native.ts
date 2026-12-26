import * as SQLite from 'expo-sqlite';

const DB_NAME = 'kids_utility.db';
const SCHEMA_VERSION = 1;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = initDatabase();
  }
  return dbPromise;
}

async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = versionRow?.user_version ?? 0;

  await ensureSchema(db);

  if (currentVersion < SCHEMA_VERSION) {
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  }

  return db;
}

async function ensureSchema(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS kv_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mi_checkpoint (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      schema_version INTEGER NOT NULL,
      payload_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mi_puzzle_results (
      puzzle_id TEXT PRIMARY KEY NOT NULL,
      mission_id TEXT NOT NULL,
      skill TEXT NOT NULL,
      max_range INTEGER NOT NULL,
      visit_id TEXT NOT NULL,
      first_try_correct INTEGER NOT NULL,
      assistance TEXT NOT NULL,
      completed_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_mi_results_skill ON mi_puzzle_results(skill, completed_at DESC);

    CREATE TABLE IF NOT EXISTS mi_rewards (
      reward_id TEXT PRIMARY KEY NOT NULL,
      kind TEXT NOT NULL,
      color TEXT,
      unlocked_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mi_plot_placements (
      slot_id TEXT PRIMARY KEY NOT NULL,
      reward_id TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}
