import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type SfxId = 'tap' | 'snap' | 'jump' | 'boop' | 'chime' | 'fanfare';

type PlayerLike = {
  volume: number;
  seekTo: (s: number) => Promise<void> | void;
  play: () => void;
  remove: () => void;
};

const SFX_SOURCES: Record<SfxId, number> = {
  tap: require('../../../../assets/sfx/tap.wav'),
  snap: require('../../../../assets/sfx/snap.wav'),
  jump: require('../../../../assets/sfx/jump.wav'),
  boop: require('../../../../assets/sfx/boop.wav'),
  chime: require('../../../../assets/sfx/chime.wav'),
  fanfare: require('../../../../assets/sfx/fanfare.wav'),
};

const playerCache = new Map<SfxId, PlayerLike>();
let sessionGeneration = 0;

function getOrCreatePlayer(id: SfxId): PlayerLike | null {
  try {
    let player = playerCache.get(id);
    if (!player) {
      const audioMod = require('expo-audio') as {
        createAudioPlayer?: (source: number) => PlayerLike;
      };
      if (typeof audioMod.createAudioPlayer !== 'function') return null;
      player = audioMod.createAudioPlayer(SFX_SOURCES[id]);
      player.volume = id === 'tap' ? 0.55 : id === 'fanfare' ? 0.85 : 0.75;
      playerCache.set(id, player);
    }
    return player;
  } catch {
    return null;
  }
}

export function playSfx(id: SfxId, soundEnabled: boolean): void {
  if (Platform.OS !== 'web') {
    if (id === 'snap' || id === 'tap') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } else if (id === 'chime' || id === 'fanfare') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }

  if (!soundEnabled) return;

  const activeGen = sessionGeneration;
  try {
    const player = getOrCreatePlayer(id);
    if (!player) return;
    const seekResult = player.seekTo(0);
    if (seekResult && typeof (seekResult as Promise<void>).then === 'function') {
      void (seekResult as Promise<void>)
        .then(() => {
          // Guard against stale async playback after release or mute.
          if (activeGen === sessionGeneration && playerCache.get(id) === player) {
            player.play();
          }
        })
        .catch(() => {
          // Ignore seek failures on restricted audio drivers.
        });
    } else {
      player.play();
    }
  } catch {
    // Keep gameplay silent and uninterrupted if audio playback fails.
  }
}

export function releaseSfx(): void {
  sessionGeneration += 1;
  for (const player of playerCache.values()) {
    try {
      player.remove();
    } catch {
      // Ignore cleanup failures.
    }
  }
  playerCache.clear();
}
