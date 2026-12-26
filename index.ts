import 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';

import App from './App';

// Hermes on Android does not implement Node's `process.emitWarning`.
// Guard against any dependency calling it at module evaluation time.
const globalWithProcess = globalThis as { process?: { emitWarning?: (...args: unknown[]) => void } };
if (globalWithProcess.process && typeof globalWithProcess.process.emitWarning !== 'function') {
  globalWithProcess.process.emitWarning = () => {};
}

registerRootComponent(App);
