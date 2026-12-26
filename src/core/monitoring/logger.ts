/**
 * Offline-only diagnostic logger. No analytics, cloud sync, or telemetry.
 */
export function captureLocalError(error: unknown, context: string): void {
  if (__DEV__) {
    console.warn(`[KidsUtility:${context}]`, error);
  }
}
