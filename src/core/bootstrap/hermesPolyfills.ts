/**
 * Earliest runtime compatibility guards for Hermes on Android.
 * Must be imported before App or any Three.js / Fiber dependency.
 */
const globalWithProcess = globalThis as {
  process?: { emitWarning?: (...args: unknown[]) => void };
};

if (globalWithProcess.process && typeof globalWithProcess.process.emitWarning !== 'function') {
  globalWithProcess.process.emitWarning = () => {};
}

export {};
