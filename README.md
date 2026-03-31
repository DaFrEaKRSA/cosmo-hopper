# Cosmo Hopper

A neon-themed arcade space game built with **Expo + React Native + TypeScript**. Tap to fly your ship through cosmic obstacles, unlock skins, and chase your best score.

## Quick Start

```bash
# Install dependencies
cd cosmo-hopper
npm install

# Start Expo dev server
npx expo start

# Scan QR code with Expo Go (iOS/Android)
```

## Build for Mobile

```bash
# Preview APK (Android, no Play Store)
eas build --platform android --profile preview

# Production AAB (Android, Play Store)
eas build --platform android --profile production

# Production IPA (iOS, App Store)
eas build --platform ios --profile production
```

See `EXPORT_GUIDE.md` for detailed step-by-step instructions.

## Project Structure

```
cosmo-hopper/
  App.tsx                         # Root component, screen flow, font/sound init
  app.json                        # Expo config (icons, splash, permissions)
  eas.json                        # EAS Build profiles
  PRIVACY_POLICY.md               # App Store privacy policy template
  EXPORT_GUIDE.md                 # Step-by-step mobile build guide
  assets/
    icon.png                      # App icon (1024x1024)
    adaptive-icon.png             # Android adaptive icon
    splash.png                    # Splash screen
    favicon.png                   # Web favicon
  src/
    assets/
      fonts/
        Fredoka-Regular.ttf       # Body text font
        Fredoka-SemiBold.ttf      # Button/label font
        Fredoka-Bold.ttf          # Title/score font
      images/
        ship_default.png          # 9 ship sprites (one per skin)
        ship_phantom.png
        ship_blaze.png
        ship_frost.png
        ship_solar.png
        ship_nebula.png
        ship_void.png
        ship_emerald.png
        ship_crimson.png
      sounds/
        tap.wav                   # 8 sound effects
        score.wav
        death.wav
        button.wav
        select.wav
        unlock.wav
        near_miss.wav
        new_best.wav
    constants/
      theme.ts                    # Colors, fonts, physics, layout, animation
      skins.ts                    # 9 skin definitions with prices
    engine/
      GameEngine.ts               # Pure game logic: physics, collision, scoring
    hooks/
      useGameLoop.ts              # 60fps game loop via requestAnimationFrame
      useSaveData.ts              # AsyncStorage persistence hook
      useAdManager.ts             # Ad cadence/rewarded hook
    managers/
      SoundManager.ts             # expo-av audio + expo-haptics integration
      StorageManager.ts           # AsyncStorage read/write
      AdManager.ts                # Ad logic (placeholder SDK, real cadence)
    components/
      Ship.tsx                    # Ship renderer with sprite images
      Obstacles.tsx               # Obstacle pair renderer
      StarField.tsx               # Animated background stars
      NeonButton.tsx              # Reusable gradient button
      ToggleRow.tsx               # Settings toggle row
    screens/
      MainMenuScreen.tsx          # Title screen with Play, Skins, Settings
      GameplayScreen.tsx          # Game canvas with HUD and touch input
      GameOverScreen.tsx          # Death overlay with score, retry, revive
      PauseMenuScreen.tsx         # Pause overlay with resume, restart, menu
      SettingsScreen.tsx          # Sound, music, vibration, haptics, reset
      SkinsScreen.tsx             # Skin grid with lock/select/selected states
```

## Before Publishing Checklist

| Item | Status |
|------|--------|
| App icon (1024x1024) | Done |
| Adaptive icon (Android) | Done |
| Splash screen | Done |
| Favicon (web) | Done |
| Ship sprites (9 skins) | Done |
| Sound effects (8 SFX) | Done |
| Custom font (Fredoka) loaded | Done |
| Font applied to all text styles | Done |
| Haptics integration (expo-haptics) | Done |
| Audio integration (expo-av) | Done |
| console.log removed (0 remaining) | Done |
| Version numbers set (1.0.0) | Done |
| Privacy policy template | Done |
| app.json finalized | Done |
| eas.json configured | Done |
| TypeScript compiles clean (exit 0) | Done |

## Remaining Steps (Your Side)

1. **EAS Project ID** — Run `eas init` and replace `YOUR_EAS_PROJECT_ID` in `app.json`
2. **Ad SDK** — Install `react-native-google-mobile-ads` and replace placeholder functions in `AdManager.ts`
3. **Music Tracks** — Add looping background music files and uncomment `playMusic()` in `SoundManager.ts`
4. **Privacy Policy URL** — Host `PRIVACY_POLICY.md` and update the URL in `app.json` extras
5. **App Store Assets** — Screenshots, description, keywords for store listings
6. **Testing** — Run on physical devices via `npx expo start` or `eas build --profile preview`

## Implementation Status

### Fully Implemented

| Feature | Details |
|---------|---------|
| Main Menu | Logo, Play, Skins, Settings, sound/music toggles, version text, best score |
| Gameplay Scene | Touch input, ship physics, obstacle spawning, scoring, death |
| HUD | Score top-center, best score, pause button top-right |
| Game Over Screen | GAME OVER title, final score, best score, new best badge, retry, menu, revive |
| Pause Menu | Resume, Restart, Main Menu |
| Settings Menu | Sound, Music, Vibration, Haptics toggles + Reset Progress with confirmation |
| Skins Menu | 3-per-row grid, ship preview, name, lock/price/selected states, currency display |
| Score System | Increment on obstacle pass, pop animation, best score tracking |
| Data Persistence | AsyncStorage: best score, skins, settings, currency |
| Touch Input | Tap-to-fly with immediate response |
| Gravity Physics | Constant downward pull, terminal velocity |
| Ship Rotation | Tilt up on tap (+20 deg), tilt down on fall (-65 deg) |
| Obstacle System | Endless pairs, right-to-left movement, gap scoring |
| Collision Detection | AABB with forgiving hitbox padding |
| Difficulty Ramp | 3-tier: easy (0-5), medium (6-15), hard (16+) |
| Near Miss Detection | Flash effect when passing close to obstacle edges |
| Star Background | 50 animated stars with parallax movement |
| Screen Flow | Menu to Gameplay to Game Over to Retry/Menu cycle |
| Ad Manager System | Interstitial cadence (every 4 deaths), cooldown (30s), rewarded hooks |
| Skin System | 9 skins, currency-based unlock, cosmetic only, auto-select on purchase |
| Currency System | Earn coins per score point, spend on skins |
| Neon Space Theme | Dark cosmic bg, blue/purple/pink neon accents, glow effects |
| Animation System | Score pop, menu transitions, death burst, button press/release |
| Sound Effects | 8 WAV files loaded via expo-av, instant playback |
| Haptic Feedback | expo-haptics: light/medium/heavy impact, notification types |
| Custom Font | Fredoka (Regular, SemiBold, Bold) applied to all text |
| Ship Sprites | 9 PNG sprites with transparent backgrounds |
| Portrait Lock | Configured in app.json |
| Mobile-Safe Layout | Safe area aware, touch-first, no hover dependencies |

### Placeholder-Integrated (Ready for Real SDK)

| Feature | What to Replace |
|---------|-----------------|
| Interstitial Ads | Replace `showInterstitialAd()` in AdManager.ts with AdMob/Unity Ads SDK |
| Rewarded Ads | Replace `showRewardedAd()` with real SDK |
| Background Music | Add MP3 files and uncomment `playMusic()` in SoundManager.ts |

## Game Tuning

All physics and difficulty values are in `src/constants/theme.ts`:

```typescript
// Physics
gravity: 0.6          // Downward acceleration per frame
tapImpulse: -9.5      // Upward velocity on tap
terminalVelocity: 12  // Max fall speed

// Obstacles
baseSpeed: 3.0        // Initial obstacle scroll speed
gapSize: 160          // Starting gap between obstacles
gapSizeMin: 120       // Minimum gap at max difficulty

// Difficulty tiers
easyEnd: 5            // Score 0-5: easy
mediumEnd: 15         // Score 6-15: medium
                      // Score 16+: hard (slow ramp to cap)
```

## Skin System

9 skins defined in `src/constants/skins.ts`:

| Skin | Price | Color |
|------|-------|-------|
| Nova (default) | Free | Cyan |
| Phantom | 100 | Purple |
| Blaze | 150 | Orange |
| Frost | 150 | Teal |
| Solar | 200 | Gold |
| Nebula | 200 | Pink |
| Emerald | 250 | Green |
| Void | 300 | Dark |
| Crimson | 350 | Red |

Players earn **1 coin per score point**. Skins are cosmetic only.

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Framework | Expo SDK 52 |
| Language | TypeScript (strict) |
| UI | React Native |
| Audio | expo-av |
| Haptics | expo-haptics |
| Fonts | expo-font (Fredoka) |
| State | React hooks |
| Game Loop | requestAnimationFrame (60fps) |
| Animation | React Native Animated API |
| Persistence | AsyncStorage |
| Build | EAS Build (APK/AAB/IPA) |

## Stats

- **3,613 lines** of TypeScript across 25 source files
- **9 ship sprites**, **8 sound effects**, **3 font weights**
- **0 console.log** statements in production code
- **TypeScript exit 0** — clean compilation

## License

Private — all rights reserved.
