/**
 * Cosmo Hopper - Main App
 *
 * Root component that manages screen flow, game state, persistence,
 * ad hooks, skin selection, font loading, and audio preloading.
 */

import React, { useEffect, useCallback, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Text,
} from 'react-native';
import * as Font from 'expo-font';
import { COLORS } from './src/constants/theme';
import { SKINS, SkinData } from './src/constants/skins';

// Hooks
import { useGameLoop } from './src/hooks/useGameLoop';
import { useSaveData } from './src/hooks/useSaveData';
import { useAdManager } from './src/hooks/useAdManager';

// Managers
import { SoundManager } from './src/managers/SoundManager';
import { preloadAds } from './src/managers/AdManager';
import mobileAds from 'react-native-google-mobile-ads';

// Screens
import { MainMenuScreen } from './src/screens/MainMenuScreen';
import { GameplayScreen } from './src/screens/GameplayScreen';
import { GameOverScreen } from './src/screens/GameOverScreen';
import { PauseMenuScreen } from './src/screens/PauseMenuScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SkinsScreen } from './src/screens/SkinsScreen';

// ─── Custom Fonts ────────────────────────────────────────────────────────────

const CUSTOM_FONTS = {
  'Fredoka-Regular': require('./src/assets/fonts/Fredoka-Regular.ttf'),
  'Fredoka-SemiBold': require('./src/assets/fonts/Fredoka-SemiBold.ttf'),
  'Fredoka-Bold': require('./src/assets/fonts/Fredoka-Bold.ttf'),
};

// ─── Screen State ────────────────────────────────────────────────────────────

type AppScreen = 'menu' | 'gameplay' | 'settings' | 'skins';

export default function App() {
  const [appReady, setAppReady] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('menu');
  const [deathHandled, setDeathHandled] = useState(false);
  const prevDeadRef = useRef(false);

  // Persistence
  const saveData = useSaveData();

  // Game loop
  const game = useGameLoop(saveData.data.bestScore);

  // Ad manager
  const adManager = useAdManager();

  // Current skin
  const currentSkin: SkinData =
    SKINS.find((s) => s.id === saveData.data.selectedSkinId) || SKINS[0];

  // Ambient stars for menus
  const menuStars = game.state.stars;

  // ─── App Initialization ─────────────────────────────────────────────────

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        // Load fonts
        await Font.loadAsync(CUSTOM_FONTS);

        // Preload sound effects
        await SoundManager.preload();
      } catch {
        // Continue even if fonts/sounds fail
      }

      // Initialize Google Mobile Ads SDK
      try {
        await mobileAds().initialize();
      } catch {
        // Ads init failed — continue without ads
      }

      // Preload ad units
      preloadAds();

      if (!cancelled) {
        setAppReady(true);

        // Start menu music
        SoundManager.playMusic('menu');
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Sync settings to SoundManager ──────────────────────────────────────

  useEffect(() => {
    SoundManager.configure({
      soundEnabled: saveData.data.soundEnabled,
      musicEnabled: saveData.data.musicEnabled,
      vibrationEnabled: saveData.data.vibrationEnabled,
      hapticsEnabled: saveData.data.hapticsEnabled,
    });
  }, [
    saveData.data.soundEnabled,
    saveData.data.musicEnabled,
    saveData.data.vibrationEnabled,
    saveData.data.hapticsEnabled,
  ]);

  // ─── Sync best score from save data ─────────────────────────────────────

  useEffect(() => {
    if (saveData.isLoaded) {
      game.setBestScore(saveData.data.bestScore);
    }
  }, [saveData.isLoaded]);

  // ─── Handle death event ─────────────────────────────────────────────────

  useEffect(() => {
    if (game.state.isDead && !prevDeadRef.current) {
      setDeathHandled(false);

      // Play death sound + haptic
      SoundManager.play('death');
      SoundManager.haptic('heavy');

      // Check for new best
      if (game.state.score > 0 && game.state.score >= game.state.bestScore) {
        setTimeout(() => {
          SoundManager.play('newBest');
          SoundManager.notificationHaptic('success');
        }, 300);
      }

      // Save best score
      saveData.updateBestScore(game.state.bestScore);

      // Award currency (1 coin per point scored)
      if (game.state.score > 0) {
        saveData.addCurrency(game.state.score);
      }

      // Trigger ad cadence check
      adManager.handleDeath();
    }
    prevDeadRef.current = game.state.isDead;
  }, [game.state.isDead]);

  // ─── Screen Navigation ─────────────────────────────────────────────────

  const goToMenu = useCallback(() => {
    SoundManager.play('button');
    SoundManager.playMusic('menu');
    game.onReset(saveData.data.bestScore);
    setCurrentScreen('menu');
    setDeathHandled(false);
  }, [saveData.data.bestScore]);

  const goToGameplay = useCallback(() => {
    SoundManager.play('button');
    SoundManager.haptic('medium');
    SoundManager.playMusic('gameplay');
    game.onReset(saveData.data.bestScore);
    setCurrentScreen('gameplay');
    setDeathHandled(false);
  }, [saveData.data.bestScore]);

  const goToSettings = useCallback(() => {
    SoundManager.play('button');
    setCurrentScreen('settings');
  }, []);

  const goToSkins = useCallback(() => {
    SoundManager.play('button');
    setCurrentScreen('skins');
  }, []);

  // ─── Game Actions ───────────────────────────────────────────────────────

  const handleTap = useCallback(() => {
    SoundManager.play('tap');
    SoundManager.haptic('light');
    game.onTap();
  }, [game.onTap]);

  const handleRetry = useCallback(() => {
    SoundManager.play('button');
    SoundManager.haptic('medium');
    game.onRestart();
    setDeathHandled(false);
  }, []);

  const handleRevive = useCallback(() => {
    adManager.handleRevive(() => {
      SoundManager.play('select');
      game.onRestart();
      setDeathHandled(false);
    });
  }, []);

  const handlePause = useCallback(() => {
    SoundManager.play('button');
    game.onPause();
  }, []);

  const handleResume = useCallback(() => {
    SoundManager.play('button');
    game.onResume();
  }, []);

  const handlePauseRestart = useCallback(() => {
    SoundManager.play('button');
    SoundManager.haptic('medium');
    game.onRestart();
    setDeathHandled(false);
  }, []);

  // ─── Settings Actions ──────────────────────────────────────────────────

  const handleResetProgress = useCallback(async () => {
    SoundManager.notificationHaptic('warning');
    await saveData.resetProgress();
    game.onReset(0);
  }, []);

  // ─── Skins Actions ────────────────────────────────────────────────────

  const handleSelectSkin = useCallback((skinId: string) => {
    SoundManager.play('select');
    SoundManager.haptic('light');
    saveData.selectSkin(skinId);
  }, []);

  const handleUnlockSkin = useCallback((skinId: string) => {
    SoundManager.play('unlock');
    SoundManager.notificationHaptic('success');
    saveData.unlockSkin(skinId);
  }, []);

  // ─── Loading Screen ────────────────────────────────────────────────────

  if (!appReady) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar hidden />
        <ActivityIndicator size="large" color={COLORS.neonBlue} />
        <Text style={styles.loadingText}>LOADING...</Text>
      </View>
    );
  }

  // ─── Render ────────────────────────────────────────────────────────────

  const isNewBest =
    game.state.score > 0 && game.state.score >= game.state.bestScore;

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      {/* Main Menu */}
      {currentScreen === 'menu' && (
        <MainMenuScreen
          onPlay={goToGameplay}
          onSkins={goToSkins}
          onSettings={goToSettings}
          soundEnabled={saveData.data.soundEnabled}
          musicEnabled={saveData.data.musicEnabled}
          onToggleSound={() => saveData.toggleSetting('soundEnabled')}
          onToggleMusic={() => saveData.toggleSetting('musicEnabled')}
          stars={menuStars}
          bestScore={saveData.data.bestScore}
        />
      )}

      {/* Gameplay */}
      {currentScreen === 'gameplay' && (
        <>
          <GameplayScreen
            state={game.state}
            skin={currentSkin}
            onTap={handleTap}
            onPause={handlePause}
          />

          {/* Pause overlay */}
          {game.state.isPaused && !game.state.isDead && (
            <PauseMenuScreen
              onResume={handleResume}
              onRestart={handlePauseRestart}
              onMenu={goToMenu}
            />
          )}

          {/* Game Over overlay */}
          {game.state.isDead && (
            <GameOverScreen
              score={game.state.score}
              bestScore={game.state.bestScore}
              isNewBest={isNewBest}
              onRetry={handleRetry}
              onMenu={goToMenu}
              onRevive={handleRevive}
              reviveAvailable={adManager.reviveAvailable}
            />
          )}
        </>
      )}

      {/* Settings */}
      {currentScreen === 'settings' && (
        <SettingsScreen
          settings={saveData.settings}
          onToggle={saveData.toggleSetting}
          onResetProgress={handleResetProgress}
          onBack={goToMenu}
          stars={menuStars}
        />
      )}

      {/* Skins */}
      {currentScreen === 'skins' && (
        <SkinsScreen
          selectedSkinId={saveData.data.selectedSkinId}
          unlockedSkinIds={saveData.data.unlockedSkinIds}
          currency={saveData.data.currency}
          onSelectSkin={handleSelectSkin}
          onUnlockSkin={handleUnlockSkin}
          onBack={goToMenu}
          stars={menuStars}
        />
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDeep,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.bgDeep,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'Fredoka-Bold',
    fontSize: 18,
    color: COLORS.neonBlue,
    marginTop: 16,
    letterSpacing: 4,
  },
});
