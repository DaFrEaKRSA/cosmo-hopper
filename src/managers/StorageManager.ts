/**
 * StorageManager - Persistent data save/load via AsyncStorage
 * 
 * Saves: best score, selected skin, unlocked skins, all settings, currency
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_SKIN_ID } from '../constants/skins';

// ─── Keys ────────────────────────────────────────────────────────────────────

const KEYS = {
  BEST_SCORE: '@cosmo_hopper_best_score',
  SELECTED_SKIN: '@cosmo_hopper_selected_skin',
  UNLOCKED_SKINS: '@cosmo_hopper_unlocked_skins',
  SOUND_ENABLED: '@cosmo_hopper_sound',
  MUSIC_ENABLED: '@cosmo_hopper_music',
  VIBRATION_ENABLED: '@cosmo_hopper_vibration',
  HAPTICS_ENABLED: '@cosmo_hopper_haptics',
  CURRENCY: '@cosmo_hopper_currency',
};

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SaveData {
  bestScore: number;
  selectedSkinId: string;
  unlockedSkinIds: string[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  hapticsEnabled: boolean;
  currency: number;
}

// ─── Default Data ────────────────────────────────────────────────────────────

export function getDefaultSaveData(): SaveData {
  return {
    bestScore: 0,
    selectedSkinId: DEFAULT_SKIN_ID,
    unlockedSkinIds: [DEFAULT_SKIN_ID],
    soundEnabled: true,
    musicEnabled: true,
    vibrationEnabled: true,
    hapticsEnabled: true,
    currency: 0,
  };
}

// ─── Load ────────────────────────────────────────────────────────────────────

export async function loadSaveData(): Promise<SaveData> {
  try {
    const [
      bestScore,
      selectedSkin,
      unlockedSkins,
      sound,
      music,
      vibration,
      haptics,
      currency,
    ] = await AsyncStorage.multiGet([
      KEYS.BEST_SCORE,
      KEYS.SELECTED_SKIN,
      KEYS.UNLOCKED_SKINS,
      KEYS.SOUND_ENABLED,
      KEYS.MUSIC_ENABLED,
      KEYS.VIBRATION_ENABLED,
      KEYS.HAPTICS_ENABLED,
      KEYS.CURRENCY,
    ]);

    const defaults = getDefaultSaveData();

    return {
      bestScore: bestScore[1] ? parseInt(bestScore[1], 10) : defaults.bestScore,
      selectedSkinId: selectedSkin[1] || defaults.selectedSkinId,
      unlockedSkinIds: unlockedSkins[1] ? JSON.parse(unlockedSkins[1]) : defaults.unlockedSkinIds,
      soundEnabled: sound[1] !== null ? sound[1] === 'true' : defaults.soundEnabled,
      musicEnabled: music[1] !== null ? music[1] === 'true' : defaults.musicEnabled,
      vibrationEnabled: vibration[1] !== null ? vibration[1] === 'true' : defaults.vibrationEnabled,
      hapticsEnabled: haptics[1] !== null ? haptics[1] === 'true' : defaults.hapticsEnabled,
      currency: currency[1] ? parseInt(currency[1], 10) : defaults.currency,
    };
  } catch (error) {
    // Silent fail — return defaults
    return getDefaultSaveData();
  }
}

// ─── Save Individual Fields ──────────────────────────────────────────────────

export async function saveBestScore(score: number): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.BEST_SCORE, score.toString());
  } catch (error) {
    // Silent fail
  }
}

export async function saveSelectedSkin(skinId: string): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SELECTED_SKIN, skinId);
  } catch (error) {
    // Silent fail
  }
}

export async function saveUnlockedSkins(skinIds: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.UNLOCKED_SKINS, JSON.stringify(skinIds));
  } catch (error) {
    // Silent fail
  }
}

export async function saveSetting(key: keyof Pick<SaveData, 'soundEnabled' | 'musicEnabled' | 'vibrationEnabled' | 'hapticsEnabled'>, value: boolean): Promise<void> {
  const storageKey = {
    soundEnabled: KEYS.SOUND_ENABLED,
    musicEnabled: KEYS.MUSIC_ENABLED,
    vibrationEnabled: KEYS.VIBRATION_ENABLED,
    hapticsEnabled: KEYS.HAPTICS_ENABLED,
  }[key];

  try {
    await AsyncStorage.setItem(storageKey, value.toString());
  } catch (error) {
    // Silent fail
  }
}

export async function saveCurrency(amount: number): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.CURRENCY, amount.toString());
  } catch (error) {
    // Silent fail
  }
}

// ─── Save All ────────────────────────────────────────────────────────────────

export async function saveAllData(data: SaveData): Promise<void> {
  try {
    await AsyncStorage.multiSet([
      [KEYS.BEST_SCORE, data.bestScore.toString()],
      [KEYS.SELECTED_SKIN, data.selectedSkinId],
      [KEYS.UNLOCKED_SKINS, JSON.stringify(data.unlockedSkinIds)],
      [KEYS.SOUND_ENABLED, data.soundEnabled.toString()],
      [KEYS.MUSIC_ENABLED, data.musicEnabled.toString()],
      [KEYS.VIBRATION_ENABLED, data.vibrationEnabled.toString()],
      [KEYS.HAPTICS_ENABLED, data.hapticsEnabled.toString()],
      [KEYS.CURRENCY, data.currency.toString()],
    ]);
  } catch (error) {
    // Silent fail
  }
}

// ─── Reset ───────────────────────────────────────────────────────────────────

export async function resetAllData(): Promise<SaveData> {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  } catch (error) {
    // Silent fail
  }
  return getDefaultSaveData();
}
