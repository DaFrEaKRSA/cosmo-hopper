/**
 * AdManager - Real Google Mobile Ads integration
 *
 * Uses react-native-google-mobile-ads for interstitial and rewarded ads.
 * Includes cadence control, cooldowns, auto-reload, and test ID fallback.
 *
 * SETUP REQUIRED:
 *   1. npm install react-native-google-mobile-ads
 *   2. Add config to app.json (see below)
 *   3. AD_UNIT_IDS are already configured with real AdMob unit IDs
 *   4. Build with EAS (ads do NOT work in Expo Go)
 *
 * app.json config (at root level, NOT inside "expo"):
 *   "react-native-google-mobile-ads": {
 *     "android_app_id": "ca-app-pub-8774562554972407~6585097010",
 *     "ios_app_id": "ca-app-pub-8774562554972407~3075827922"
 *   }
 */

import { Platform } from 'react-native';
import {
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

// ─── Ad Unit IDs ────────────────────────────────────────────────────────────
// In __DEV__ mode, test IDs are used automatically.
// For production, replace these with your real AdMob unit IDs from:
//   https://admob.google.com → Apps → Ad units

const AD_UNIT_IDS = {
  interstitial: __DEV__
    ? TestIds.INTERSTITIAL
    : Platform.OS === 'ios'
      ? 'ca-app-pub-8774562554972407/4137628152'
      : 'ca-app-pub-8774562554972407/1332770339',
  rewarded: __DEV__
    ? TestIds.REWARDED
    : Platform.OS === 'ios'
      ? 'ca-app-pub-8774562554972407/9525686205'
      : 'ca-app-pub-8774562554972407/5080443651',
};

// ─── Types ──────────────────────────────────────────────────────────────────

export interface AdManagerState {
  adsEnabled: boolean;
  interstitialReady: boolean;
  rewardedReady: boolean;
  deathsSinceLastInterstitial: number;
  runsSinceLastInterstitial: number;
  interstitialEveryXDeaths: number;
  interstitialCooldownActive: boolean;
  lastInterstitialTime: number;
  interstitialCooldownMs: number;
  debugForceAds: boolean;
  totalAdsShown: number;
  totalRewardedWatched: number;
}

export interface AdCallbacks {
  onInterstitialShow?: () => void;
  onInterstitialClose?: () => void;
  onRewardedShow?: () => void;
  onRewardedComplete?: (rewarded: boolean) => void;
  onAdError?: (error: string) => void;
}

// ─── Default State ──────────────────────────────────────────────────────────

export function createAdManagerState(): AdManagerState {
  return {
    adsEnabled: true,
    interstitialReady: false,           // Will become true when ad loads
    rewardedReady: false,               // Will become true when ad loads
    deathsSinceLastInterstitial: 0,
    runsSinceLastInterstitial: 0,
    interstitialEveryXDeaths: 4,        // Show every 4 deaths
    interstitialCooldownActive: false,
    lastInterstitialTime: 0,
    interstitialCooldownMs: 30000,      // 30 second minimum between interstitials
    debugForceAds: false,
    totalAdsShown: 0,
    totalRewardedWatched: 0,
  };
}

// ─── Ad Instances ───────────────────────────────────────────────────────────
// Created once, reused across the app lifetime.

let interstitialAd: InterstitialAd | null = null;
let rewardedAd: RewardedAd | null = null;

// Track load state outside React (for the singleton pattern)
let _interstitialLoaded = false;
let _rewardedLoaded = false;

// ─── Preload Ads ────────────────────────────────────────────────────────────

/**
 * Initialize and preload both ad types.
 * Call once at app startup (e.g. in App.tsx useEffect).
 *
 * @param onInterstitialReady - callback when interstitial is loaded
 * @param onRewardedReady - callback when rewarded ad is loaded
 */
export function preloadAds(
  onInterstitialReady?: () => void,
  onRewardedReady?: () => void,
): void {
  // ── Interstitial ──
  interstitialAd = InterstitialAd.createForAdRequest(AD_UNIT_IDS.interstitial, {
    keywords: ['game', 'arcade', 'space'],
  });

  interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
    _interstitialLoaded = true;
    onInterstitialReady?.();
  });

  interstitialAd.addAdEventListener(AdEventType.ERROR, () => {
    _interstitialLoaded = false;
    // Retry after 30 seconds
    setTimeout(() => {
      interstitialAd?.load();
    }, 30000);
  });

  interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
    _interstitialLoaded = false;
    // Auto-reload next interstitial after close
    interstitialAd?.load();
  });

  interstitialAd.load();

  // ── Rewarded ──
  rewardedAd = RewardedAd.createForAdRequest(AD_UNIT_IDS.rewarded, {
    keywords: ['game', 'arcade', 'space'],
  });

  rewardedAd.addAdEventListener(AdEventType.LOADED, () => {
    _rewardedLoaded = true;
    onRewardedReady?.();
  });

  rewardedAd.addAdEventListener(AdEventType.ERROR, () => {
    _rewardedLoaded = false;
    // Retry after 30 seconds
    setTimeout(() => {
      rewardedAd?.load();
    }, 30000);
  });

  rewardedAd.addAdEventListener(AdEventType.CLOSED, () => {
    _rewardedLoaded = false;
    // Auto-reload next rewarded ad after close
    rewardedAd?.load();
  });

  rewardedAd.load();
}

// ─── Core Cadence Logic ─────────────────────────────────────────────────────

/**
 * Called on every death. Increments counters and determines
 * if an interstitial should be shown.
 */
export function onPlayerDeath(state: AdManagerState): {
  newState: AdManagerState;
  shouldShowInterstitial: boolean;
} {
  const newState = {
    ...state,
    deathsSinceLastInterstitial: state.deathsSinceLastInterstitial + 1,
    runsSinceLastInterstitial: state.runsSinceLastInterstitial + 1,
    interstitialReady: _interstitialLoaded,
    rewardedReady: _rewardedLoaded,
  };

  if (!newState.adsEnabled) {
    return { newState, shouldShowInterstitial: false };
  }

  // Debug mode: always show
  if (newState.debugForceAds) {
    return { newState, shouldShowInterstitial: true };
  }

  // Check if interstitial is loaded
  if (!_interstitialLoaded) {
    return { newState, shouldShowInterstitial: false };
  }

  // Check cooldown
  const now = Date.now();
  if (
    newState.lastInterstitialTime > 0 &&
    now - newState.lastInterstitialTime < newState.interstitialCooldownMs
  ) {
    return { newState, shouldShowInterstitial: false };
  }

  // Check death cadence
  if (newState.deathsSinceLastInterstitial >= newState.interstitialEveryXDeaths) {
    return { newState, shouldShowInterstitial: true };
  }

  return { newState, shouldShowInterstitial: false };
}

/**
 * Called when an interstitial is actually displayed.
 * Resets counters and sets cooldown.
 */
export function onInterstitialShown(state: AdManagerState): AdManagerState {
  return {
    ...state,
    deathsSinceLastInterstitial: 0,
    runsSinceLastInterstitial: 0,
    lastInterstitialTime: Date.now(),
    interstitialCooldownActive: true,
    totalAdsShown: state.totalAdsShown + 1,
    interstitialReady: false,
  };
}

/**
 * Called when a rewarded ad completes.
 */
export function onRewardedComplete(state: AdManagerState): AdManagerState {
  return {
    ...state,
    totalRewardedWatched: state.totalRewardedWatched + 1,
    rewardedReady: false,
  };
}

/**
 * Check if rewarded ad is available for revive.
 */
export function isReviveAvailable(state: AdManagerState): boolean {
  return state.adsEnabled && _rewardedLoaded;
}

/**
 * Toggle ads on/off (e.g., for premium/ad-free users).
 */
export function toggleAds(state: AdManagerState, enabled: boolean): AdManagerState {
  return { ...state, adsEnabled: enabled };
}

/**
 * Toggle debug mode (shows ads on every death).
 */
export function toggleDebugAds(state: AdManagerState, debug: boolean): AdManagerState {
  return { ...state, debugForceAds: debug };
}

/**
 * Update cadence setting (clamped 2-10).
 */
export function setCadence(state: AdManagerState, everyXDeaths: number): AdManagerState {
  return { ...state, interstitialEveryXDeaths: Math.max(2, Math.min(10, everyXDeaths)) };
}

// ─── Show Ad Functions ──────────────────────────────────────────────────────

/**
 * Show an interstitial ad.
 * Returns true if the ad was shown, false if not available.
 */
export async function showInterstitialAd(callbacks?: AdCallbacks): Promise<boolean> {
  if (!interstitialAd || !_interstitialLoaded) {
    callbacks?.onAdError?.('Interstitial not loaded');
    return false;
  }

  return new Promise<boolean>((resolve) => {
    // Listen for close event
    const unsubClose = interstitialAd!.addAdEventListener(AdEventType.CLOSED, () => {
      unsubClose();
      callbacks?.onInterstitialClose?.();
      resolve(true);
    });

    const unsubError = interstitialAd!.addAdEventListener(AdEventType.ERROR, (error) => {
      unsubError();
      callbacks?.onAdError?.(error.message || 'Interstitial error');
      resolve(false);
    });

    callbacks?.onInterstitialShow?.();
    _interstitialLoaded = false;
    interstitialAd!.show().catch(() => {
      unsubClose();
      unsubError();
      callbacks?.onAdError?.('Failed to show interstitial');
      resolve(false);
    });
  });
}

/**
 * Show a rewarded ad.
 * Returns true if the user earned the reward, false otherwise.
 */
export async function showRewardedAd(callbacks?: AdCallbacks): Promise<boolean> {
  if (!rewardedAd || !_rewardedLoaded) {
    callbacks?.onAdError?.('Rewarded ad not loaded');
    return false;
  }

  return new Promise<boolean>((resolve) => {
    let earned = false;

    // Listen for reward earned
    const unsubReward = rewardedAd!.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      () => {
        earned = true;
      },
    );

    // Listen for close (user finished or dismissed)
    const unsubClose = rewardedAd!.addAdEventListener(AdEventType.CLOSED, () => {
      unsubReward();
      unsubClose();
      callbacks?.onRewardedComplete?.(earned);
      resolve(earned);
    });

    const unsubError = rewardedAd!.addAdEventListener(AdEventType.ERROR, (error) => {
      unsubReward();
      unsubClose();
      unsubError();
      callbacks?.onAdError?.(error.message || 'Rewarded ad error');
      resolve(false);
    });

    callbacks?.onRewardedShow?.();
    _rewardedLoaded = false;
    rewardedAd!.show().catch(() => {
      unsubReward();
      unsubClose();
      unsubError();
      callbacks?.onAdError?.('Failed to show rewarded ad');
      resolve(false);
    });
  });
}
