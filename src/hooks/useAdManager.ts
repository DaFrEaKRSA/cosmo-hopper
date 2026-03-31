/**
 * useAdManager - React hook wrapping AdManager for component integration
 *
 * Manages ad state, cadence, and provides show/revive callbacks.
 * Works with the real react-native-google-mobile-ads SDK via AdManager.
 */

import { useState, useCallback } from 'react';
import {
  AdManagerState,
  createAdManagerState,
  onPlayerDeath,
  onInterstitialShown,
  onRewardedComplete,
  isReviveAvailable,
  showInterstitialAd,
  showRewardedAd,
  toggleDebugAds,
} from '../managers/AdManager';

export interface AdManagerHook {
  adState: AdManagerState;
  handleDeath: () => Promise<void>;
  handleRevive: (onRevived: () => void) => Promise<void>;
  reviveAvailable: boolean;
  setDebugMode: (debug: boolean) => void;
  isShowingAd: boolean;
}

export function useAdManager(): AdManagerHook {
  const [adState, setAdState] = useState<AdManagerState>(createAdManagerState);
  const [isShowingAd, setIsShowingAd] = useState(false);

  // Note: preloadAds() is now called from App.tsx after mobileAds().initialize()

  const handleDeath = useCallback(async () => {
    setAdState((prev) => {
      const { newState, shouldShowInterstitial } = onPlayerDeath(prev);

      if (shouldShowInterstitial) {
        // Show interstitial asynchronously
        setIsShowingAd(true);
        showInterstitialAd({
          onInterstitialClose: () => {
            setIsShowingAd(false);
            setAdState((s) => onInterstitialShown(s));
          },
          onAdError: () => {
            setIsShowingAd(false);
          },
        }).catch(() => {
          setIsShowingAd(false);
        });
      }

      return newState;
    });
  }, []);

  const handleRevive = useCallback(async (onRevived: () => void) => {
    setIsShowingAd(true);
    try {
      const rewarded = await showRewardedAd({
        onRewardedComplete: (success) => {
          if (success) {
            setAdState((prev) => onRewardedComplete(prev));
            onRevived();
          }
        },
        onAdError: () => {
          // Rewarded ad error — silent
        },
      });
      if (!rewarded) {
        // Rewarded ad not completed or not available
      }
    } catch {
      // Rewarded ad error — silent
    } finally {
      setIsShowingAd(false);
    }
  }, []);

  const reviveAvailable = isReviveAvailable(adState);

  const setDebugMode = useCallback((debug: boolean) => {
    setAdState((prev) => toggleDebugAds(prev, debug));
  }, []);

  return {
    adState,
    handleDeath,
    handleRevive,
    reviveAvailable,
    setDebugMode,
    isShowingAd,
  };
}
