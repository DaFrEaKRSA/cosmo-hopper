/**
 * SoundManager - Real audio playback via expo-av + haptics via expo-haptics
 *
 * Preloads all WAV sound effects at init, then plays them instantly on demand.
 * Supports looping background music with crossfade-ready stop/start.
 * Haptic feedback uses expo-haptics with configurable intensity.
 */

import { Audio, AVPlaybackSource } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// ─── Types ───────────────────────────────────────────────────────────────────

export type SoundEffect =
  | 'tap'
  | 'score'
  | 'death'
  | 'button'
  | 'select'
  | 'unlock'
  | 'nearMiss'
  | 'newBest';

export type MusicTrack = 'menu' | 'gameplay';

interface SoundManagerConfig {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  hapticsEnabled: boolean;
}

// ─── Asset maps ──────────────────────────────────────────────────────────────

const SOUND_ASSETS: Record<SoundEffect, AVPlaybackSource> = {
  tap: require('../assets/sounds/tap.wav'),
  score: require('../assets/sounds/score.wav'),
  death: require('../assets/sounds/death.wav'),
  button: require('../assets/sounds/button.wav'),
  select: require('../assets/sounds/select.wav'),
  unlock: require('../assets/sounds/unlock.wav'),
  nearMiss: require('../assets/sounds/near_miss.wav'),
  newBest: require('../assets/sounds/new_best.wav'),
};

const MUSIC_ASSETS: Record<MusicTrack, AVPlaybackSource> = {
  menu: require('../assets/sounds/music_menu.wav'),
  gameplay: require('../assets/sounds/music_gameplay.wav'),
};

// ─── Manager ─────────────────────────────────────────────────────────────────

class SoundManagerClass {
  private config: SoundManagerConfig = {
    soundEnabled: true,
    musicEnabled: true,
    vibrationEnabled: true,
    hapticsEnabled: true,
  };

  private sounds: Partial<Record<SoundEffect, Audio.Sound>> = {};
  private currentMusic: Audio.Sound | null = null;
  private currentMusicTrack: MusicTrack | null = null;
  private loaded = false;

  /**
   * Preload all sound effects into memory for instant playback.
   * Call once at app startup (e.g. in App.tsx useEffect).
   */
  async preload(): Promise<void> {
    if (this.loaded) return;

    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      const entries = Object.entries(SOUND_ASSETS) as [SoundEffect, AVPlaybackSource][];
      await Promise.all(
        entries.map(async ([key, asset]) => {
          try {
            const { sound } = await Audio.Sound.createAsync(asset, {
              shouldPlay: false,
              volume: 1.0,
            });
            this.sounds[key] = sound;
          } catch {
            // Silently skip if a sound fails to load
          }
        })
      );

      this.loaded = true;
    } catch {
      // Audio init failed — sounds will be silent
    }
  }

  /**
   * Update config from settings screen.
   */
  configure(config: Partial<SoundManagerConfig>) {
    const prevMusicEnabled = this.config.musicEnabled;
    this.config = { ...this.config, ...config };

    // If music was just disabled, stop it
    if (prevMusicEnabled && !this.config.musicEnabled) {
      this.stopMusic();
    }
    // If music was just enabled and we have a track reference, restart it
    if (!prevMusicEnabled && this.config.musicEnabled && this.currentMusicTrack) {
      this.playMusic(this.currentMusicTrack);
    }
  }

  /**
   * Play a sound effect instantly.
   */
  async play(effect: SoundEffect): Promise<void> {
    if (!this.config.soundEnabled) return;

    const sound = this.sounds[effect];
    if (!sound) return;

    try {
      await sound.setPositionAsync(0);
      await sound.playAsync();
    } catch {
      // Playback error — ignore
    }
  }

  /**
   * Start background music. Loops continuously until stopped.
   * If a different track is already playing, it stops and switches.
   */
  async playMusic(track: MusicTrack): Promise<void> {
    // Remember which track was requested (for re-enable)
    this.currentMusicTrack = track;

    if (!this.config.musicEnabled) return;

    // If same track is already playing, do nothing
    if (this.currentMusic && this.currentMusicTrack === track) {
      try {
        const status = await this.currentMusic.getStatusAsync();
        if (status.isLoaded && status.isPlaying) return;
      } catch {
        // Fall through to reload
      }
    }

    // Stop any current music
    await this.stopMusicInternal();

    try {
      const { sound } = await Audio.Sound.createAsync(MUSIC_ASSETS[track], {
        shouldPlay: true,
        isLooping: true,
        volume: 0.35,
      });
      this.currentMusic = sound;
    } catch {
      // Music load failed — continue silently
    }
  }

  /**
   * Stop background music and release the resource.
   */
  async stopMusic(): Promise<void> {
    await this.stopMusicInternal();
  }

  private async stopMusicInternal(): Promise<void> {
    if (this.currentMusic) {
      try {
        await this.currentMusic.stopAsync();
        await this.currentMusic.unloadAsync();
      } catch {
        // ignore
      }
      this.currentMusic = null;
    }
  }

  /**
   * Trigger haptic feedback (iOS and Android).
   */
  async haptic(style: 'light' | 'medium' | 'heavy' = 'light'): Promise<void> {
    if (!this.config.hapticsEnabled && !this.config.vibrationEnabled) return;
    if (Platform.OS === 'web') return;

    try {
      const map: Record<string, Haptics.ImpactFeedbackStyle> = {
        light: Haptics.ImpactFeedbackStyle.Light,
        medium: Haptics.ImpactFeedbackStyle.Medium,
        heavy: Haptics.ImpactFeedbackStyle.Heavy,
      };
      await Haptics.impactAsync(map[style]);
    } catch {
      // Haptics not available on this device
    }
  }

  /**
   * Trigger notification-style haptic (success, warning, error).
   */
  async notificationHaptic(
    type: 'success' | 'warning' | 'error' = 'success'
  ): Promise<void> {
    if (!this.config.hapticsEnabled) return;
    if (Platform.OS === 'web') return;

    try {
      const map: Record<string, Haptics.NotificationFeedbackType> = {
        success: Haptics.NotificationFeedbackType.Success,
        warning: Haptics.NotificationFeedbackType.Warning,
        error: Haptics.NotificationFeedbackType.Error,
      };
      await Haptics.notificationAsync(map[type]);
    } catch {
      // Haptics not available
    }
  }

  /**
   * Clean up all loaded sounds and music (call on app unmount if needed).
   */
  async unloadAll(): Promise<void> {
    await this.stopMusicInternal();

    const entries = Object.values(this.sounds);
    await Promise.all(
      entries.map(async (sound) => {
        try {
          await sound?.unloadAsync();
        } catch {
          // ignore
        }
      })
    );
    this.sounds = {};
    this.loaded = false;
  }
}

export const SoundManager = new SoundManagerClass();
