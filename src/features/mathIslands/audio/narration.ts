/**
 * Local spoken prompt player (lazy-loaded so startup never depends on speech native modules).
 */
type SpeechModule = {
  stop: () => void;
  speak: (text: string, options?: { language?: string; rate?: number; pitch?: number }) => void;
};

function getSpeech(): SpeechModule | null {
  try {
    const mod = require('expo-speech') as Partial<SpeechModule>;
    if (typeof mod.speak === 'function' && typeof mod.stop === 'function') {
      return mod as SpeechModule;
    }
    return null;
  } catch {
    return null;
  }
}

export function speakPrompt(text: string, soundEnabled: boolean): void {
  if (!soundEnabled || !text.trim()) return;
  try {
    const speech = getSpeech();
    if (!speech) return;
    speech.stop();
    speech.speak(text, {
      language: 'en-US',
      rate: 0.9,
      pitch: 1.05,
    });
  } catch {
    // Keep visual prompts fully playable if speech synthesis is unavailable.
  }
}

export function stopSpeech(): void {
  try {
    getSpeech()?.stop();
  } catch {
    // Ignore
  }
}
