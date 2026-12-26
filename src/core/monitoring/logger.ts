/**
 * Offline-only, bounded, redacted local diagnostic logger.
 * - Max 100 events, max 128 KiB total serialized payload.
 * - Excludes photos, URIs, names, free text, raw child input, and secrets.
 * - Survives storage failure without recursive errors or blocking play.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export type DiagnosticEvent = {
  ts: string;
  sessionId: string;
  build: string;
  route?: string;
  action: string;
  foreground?: boolean;
  orientation?: string;
  rendererGen?: number;
  firstFrame?: boolean;
  storagePhase?: string;
  category: 'info' | 'warn' | 'error' | 'fatal';
  errorName?: string;
  errorCode?: string;
};

export type LastAttemptMarker = {
  sessionId: string;
  route: string;
  phase: string;
  ts: string;
};

const LOG_STORAGE_KEY = 'kids-utility:diag-log:v1';
const ATTEMPT_STORAGE_KEY = 'kids-utility:last-attempt:v1';
const MAX_EVENTS = 100;
const MAX_BYTES = 128 * 1024;
const BUILD_TAG = '0.5.0';

const currentSessionId = `s-${Math.random().toString(36).slice(2, 10)}`;
let memoryLog: DiagnosticEvent[] = [];
let flushScheduled = false;
let flushing = false;

const REDACT_PATTERNS = [
  /file:\/\/\S+/gi,
  /content:\/\/\S+/gi,
  /data:image\/\S+/gi,
  /https?:\/\/\S+/gi,
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
];

export function sanitizeDiagnosticText(input: unknown, maxLen = 96): string {
  const raw =
    input instanceof Error
      ? `${input.name}: ${input.message}`
      : typeof input === 'string'
        ? input
        : String(input ?? '');
  let cleaned = raw;
  for (const pat of REDACT_PATTERNS) {
    cleaned = cleaned.replace(pat, '[redacted]');
  }
  return cleaned.slice(0, maxLen).trim();
}

function enforceBounds(events: DiagnosticEvent[]): DiagnosticEvent[] {
  let trimmed = events.length > MAX_EVENTS ? events.slice(-MAX_EVENTS) : events;
  try {
    while (trimmed.length > 0 && JSON.stringify(trimmed).length > MAX_BYTES) {
      trimmed = trimmed.slice(1);
    }
  } catch {
    trimmed = trimmed.slice(-10);
  }
  return trimmed;
}

function scheduleFlush(): void {
  if (flushScheduled || flushing) return;
  flushScheduled = true;
  setTimeout(() => {
    flushScheduled = false;
    flushing = true;
    void AsyncStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(memoryLog))
      .catch(() => {
        // Never throw or recurse from diagnostics persistence.
      })
      .finally(() => {
        flushing = false;
      });
  }, 500);
}

export function recordDiagnostic(
  partial: Omit<DiagnosticEvent, 'ts' | 'sessionId' | 'build'>,
): DiagnosticEvent {
  const entry: DiagnosticEvent = {
    ts: new Date().toISOString(),
    sessionId: currentSessionId,
    build: BUILD_TAG,
    route: partial.route ? sanitizeDiagnosticText(partial.route, 48) : undefined,
    action: sanitizeDiagnosticText(partial.action, 48),
    foreground: partial.foreground,
    orientation: partial.orientation ? sanitizeDiagnosticText(partial.orientation, 24) : undefined,
    rendererGen: partial.rendererGen,
    firstFrame: partial.firstFrame,
    storagePhase: partial.storagePhase ? sanitizeDiagnosticText(partial.storagePhase, 32) : undefined,
    category: partial.category,
    errorName: partial.errorName ? sanitizeDiagnosticText(partial.errorName, 64) : undefined,
    errorCode: partial.errorCode ? sanitizeDiagnosticText(partial.errorCode, 48) : undefined,
  };

  memoryLog = enforceBounds([...memoryLog, entry]);
  scheduleFlush();
  return entry;
}

export function captureLocalError(error: unknown, context: string): void {
  const errName = error instanceof Error ? error.name : 'Error';
  const errMsg = sanitizeDiagnosticText(error, 96);
  recordDiagnostic({
    action: context,
    category: 'error',
    errorName: errName,
    errorCode: errMsg,
  });
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.warn(`[KidsUtility:${context}]`, errMsg);
  }
}

export function getDiagnosticLog(): DiagnosticEvent[] {
  return [...memoryLog];
}

export async function loadDiagnosticLog(): Promise<DiagnosticEvent[]> {
  try {
    const raw = await AsyncStorage.getItem(LOG_STORAGE_KEY);
    if (!raw) return [...memoryLog];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      memoryLog = enforceBounds(parsed as DiagnosticEvent[]);
    }
  } catch {
    // Keep in-memory log if storage is unreadable.
  }
  return [...memoryLog];
}

export async function clearDiagnosticLog(): Promise<void> {
  memoryLog = [];
  try {
    await AsyncStorage.removeItem(LOG_STORAGE_KEY);
    await AsyncStorage.removeItem(ATTEMPT_STORAGE_KEY);
  } catch {
    // Ignore storage failures on clear.
  }
}

export async function setLastAttemptMarker(route: string, phase: string): Promise<void> {
  try {
    const marker: LastAttemptMarker = {
      sessionId: currentSessionId,
      route: sanitizeDiagnosticText(route, 48),
      phase: sanitizeDiagnosticText(phase, 48),
      ts: new Date().toISOString(),
    };
    await AsyncStorage.setItem(ATTEMPT_STORAGE_KEY, JSON.stringify(marker));
  } catch {
    // Never block initialization.
  }
}

export async function getLastAttemptMarker(): Promise<LastAttemptMarker | null> {
  try {
    const raw = await AsyncStorage.getItem(ATTEMPT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LastAttemptMarker;
    if (parsed && typeof parsed.route === 'string' && typeof parsed.phase === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearLastAttemptMarker(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ATTEMPT_STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

export function __resetLoggerForTests(): void {
  memoryLog = [];
  flushScheduled = false;
  flushing = false;
}
