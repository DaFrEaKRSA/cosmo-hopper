/**
 * useSaveData - React hook for persistent game data management
 */

import { useState, useEffect, useCallback } from 'react';
import {
  SaveData,
  loadSaveData,
  saveBestScore,
  saveSelectedSkin,
  saveUnlockedSkins,
  saveSetting,
  saveCurrency,
  resetAllData,
  getDefaultSaveData,
} from '../managers/StorageManager';
import { SKINS } from '../constants/skins';
import { SettingsData } from '../screens/SettingsScreen';

export interface SaveDataHook {
  data: SaveData;
  isLoaded: boolean;
  updateBestScore: (score: number) => Promise<void>;
  selectSkin: (skinId: string) => Promise<void>;
  unlockSkin: (skinId: string) => Promise<boolean>;
  toggleSetting: (key: keyof SettingsData) => Promise<void>;
  addCurrency: (amount: number) => Promise<void>;
  resetProgress: () => Promise<void>;
  settings: SettingsData;
}

export function useSaveData(): SaveDataHook {
  const [data, setData] = useState<SaveData>(getDefaultSaveData());
  const [isLoaded, setIsLoaded] = useState(false);

  // Load on mount
  useEffect(() => {
    loadSaveData().then(saved => {
      setData(saved);
      setIsLoaded(true);
    });
  }, []);

  const updateBestScore = useCallback(async (score: number) => {
    if (score > data.bestScore) {
      setData(prev => ({ ...prev, bestScore: score }));
      await saveBestScore(score);
    }
  }, [data.bestScore]);

  const selectSkin = useCallback(async (skinId: string) => {
    setData(prev => ({ ...prev, selectedSkinId: skinId }));
    await saveSelectedSkin(skinId);
  }, []);

  const unlockSkin = useCallback(async (skinId: string): Promise<boolean> => {
    const skin = SKINS.find(s => s.id === skinId);
    if (!skin) return false;
    if (data.unlockedSkinIds.includes(skinId)) return false;
    if (data.currency < skin.price) return false;

    const newUnlocked = [...data.unlockedSkinIds, skinId];
    const newCurrency = data.currency - skin.price;

    setData(prev => ({
      ...prev,
      unlockedSkinIds: newUnlocked,
      currency: newCurrency,
      selectedSkinId: skinId, // Auto-select on unlock
    }));

    await saveUnlockedSkins(newUnlocked);
    await saveCurrency(newCurrency);
    await saveSelectedSkin(skinId);

    return true;
  }, [data.unlockedSkinIds, data.currency]);

  const toggleSetting = useCallback(async (key: keyof SettingsData) => {
    const newValue = !data[key];
    setData(prev => ({ ...prev, [key]: newValue }));
    await saveSetting(key, newValue);
  }, [data]);

  const addCurrency = useCallback(async (amount: number) => {
    const newCurrency = data.currency + amount;
    setData(prev => ({ ...prev, currency: newCurrency }));
    await saveCurrency(newCurrency);
  }, [data.currency]);

  const resetProgress = useCallback(async () => {
    const defaults = await resetAllData();
    setData(defaults);
  }, []);

  const settings: SettingsData = {
    soundEnabled: data.soundEnabled,
    musicEnabled: data.musicEnabled,
    vibrationEnabled: data.vibrationEnabled,
    hapticsEnabled: data.hapticsEnabled,
  };

  return {
    data,
    isLoaded,
    updateBestScore,
    selectSkin,
    unlockSkin,
    toggleSetting,
    addCurrency,
    resetProgress,
    settings,
  };
}
