# Cosmo Hopper — Mobile Export Guide

This document provides step-by-step instructions for exporting Cosmo Hopper to Android (APK/AAB) and iOS (IPA) from this Expo + React Native project.

---

## Prerequisites

1. **Node.js** 18+ installed on your machine
2. **Expo account** — create free at [expo.dev](https://expo.dev)
3. **EAS CLI** installed globally:
   ```bash
   npm install -g eas-cli
   ```
4. For iOS: **Apple Developer account** ($99/year)
5. For Android: No paid account needed for APK builds

---

## Step 1: Clone and Install

```bash
# Copy the cosmo-hopper directory to your machine
cd cosmo-hopper
npm install
```

---

## Step 2: Configure EAS

```bash
# Login to your Expo account
eas login

# Initialize EAS for this project
eas init
```

This will create a project on Expo servers and update `app.json` with your project ID.

---

## Step 3: Add App Assets

Before building, add these required image assets to the `assets/` directory:

| File | Size | Purpose |
|------|------|---------|
| `icon.png` | 1024x1024 | App icon |
| `adaptive-icon.png` | 1024x1024 | Android adaptive icon foreground |
| `splash.png` | 1284x2778 | Splash/loading screen |
| `favicon.png` | 48x48 | Web favicon (optional) |

You can generate placeholder icons at [easyappicon.com](https://easyappicon.com) or use any image editor.

---

## Step 4: Build Android APK

```bash
# Build a standalone APK for testing
eas build --platform android --profile preview
```

This will:
1. Upload your project to EAS Build servers
2. Compile a signed APK
3. Provide a download link when complete (~5-10 minutes)

The APK can be sideloaded onto any Android device.

---

## Step 5: Build Android App Bundle (Play Store)

```bash
# Build production AAB for Google Play
eas build --platform android --profile production
```

Then submit to Google Play:
```bash
eas submit --platform android
```

---

## Step 6: Build iOS

```bash
# Build for iOS (requires Apple Developer account)
eas build --platform ios --profile production
```

EAS will guide you through Apple credential setup on first build.

Then submit to App Store:
```bash
eas submit --platform ios
```

---

## Step 7: Test Locally (Optional)

```bash
# Run in Expo Go on your phone
npx expo start

# Run on Android emulator
npx expo start --android

# Run on iOS simulator (macOS only)
npx expo start --ios
```

---

## Before Publishing Checklist

- [ ] Replace placeholder app icon and splash screen
- [ ] Add real sound effects (tap, score, death, button)
- [ ] Add background music track
- [ ] Integrate real ad SDK (AdMob recommended)
- [ ] Replace ship rectangles with sprite art
- [ ] Load custom font (Baloo 2 or Fredoka)
- [ ] Test on multiple screen sizes
- [ ] Update `version` in `app.json` and `package.json`
- [ ] Update `versionCode` (Android) and `buildNumber` (iOS)
- [ ] Remove `console.log` statements for production
- [ ] Set up App Store / Play Store listings
- [ ] Configure app privacy policy URL
- [ ] Test ad cadence with real SDK
- [ ] Verify save/load persistence across app restarts

---

## Troubleshooting

### Build fails with "Unknown file extension .ts"
This is a Node.js 22 compatibility issue with Expo CLI locally. EAS Build servers use compatible Node versions. Build via `eas build` (cloud) instead of local bundling.

### Expo Go shows blank screen
Run `npx expo start --clear` to clear the Metro bundler cache.

### AsyncStorage not working in Expo Go
AsyncStorage works in Expo Go and standalone builds. If testing in web, it falls back to localStorage.

### Ads not showing
The ad system uses placeholder functions. Install and configure a real ad SDK (see README.md Ad Integration Guide).

---

## Estimated Timeline to Production

| Task | Time |
|------|------|
| Add real art assets (icon, sprites, splash) | 2-4 hours |
| Add sound effects and music | 1-2 hours |
| Integrate AdMob SDK | 2-3 hours |
| Load custom font | 30 minutes |
| Testing and tuning | 2-4 hours |
| Store listing and submission | 1-2 hours |
| **Total to production-ready** | **~8-16 hours** |
