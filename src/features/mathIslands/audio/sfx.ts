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

  try {
    const player = getOrCreatePlayer(id);
    if (!player) return;
    void player.seekTo(0);
    player.play();
  } catch {
    // Keep gameplay silent and uninterrupted if audio playback fails
  }
}

export function releaseSfx(): void {
  for (const player of playerCache.values()) {
    try {
      player.remove();
    } catch {
      // Ignore cleanup failures
    }
  }
  playerCache.clear();
}
