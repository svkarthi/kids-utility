import * as Speech from 'expo-speech';

/**
 * Local spoken prompt player.
 * Uses offline on-device `expo-speech` as the fallback while bundled WAV/MP3
 * recordings are pending (see `MISSING_RECORDING_CLIP_IDS` in `content/prompts.ts`).
 */
export function speakPrompt(text: string, soundEnabled: boolean): void {
  if (!soundEnabled || !text.trim()) return;
  try {
    Speech.stop();
    Speech.speak(text, {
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
    Speech.stop();
  } catch {
    // Ignore
  }
}
