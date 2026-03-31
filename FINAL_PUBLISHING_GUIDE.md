# Cosmo Hopper - Final Publishing Guide

Congratulations! The game is fully built, all assets are generated, and the code is production-ready. I have integrated the real Google Mobile Ads SDK, added royalty-free background music, and generated your App Store screenshots.

Because you are new to development, I have written this step-by-step guide to help you cross the finish line. You only need to follow these exact steps to get your game onto your phone and into the app stores.

---

## Step 1: Set Up Expo Application Services (EAS)

EAS is the cloud service that will build your app into an APK (Android) or IPA (iOS) file without you needing to install Android Studio or Xcode.

1. Open your terminal/command prompt and navigate to the project folder:
   ```bash
   cd path/to/cosmo-hopper
   ```
2. Install the EAS CLI globally:
   ```bash
   npm install -g eas-cli
   ```
3. Log in to your Expo account (create one at expo.dev if you haven't):
   ```bash
   eas login
   ```
4. Initialize the project with EAS:
   ```bash
   eas init
   ```
   *This will ask you to select your Expo account and will automatically update the `projectId` in your `app.json` file.*

---

## Step 2: Configure Google AdMob

I have already installed the `react-native-google-mobile-ads` package and written all the code. You just need to plug in your own account IDs.

1. Go to [admob.google.com](https://admob.google.com) and sign in.
2. Click **Apps > Add App**. Add "Cosmo Hopper" for both Android and iOS.
3. **Get your App IDs:**
   - Go to App Settings. Find the "App ID" (looks like `ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY`).
   - Open `app.json` in the project folder.
   - Scroll to the very bottom and replace the placeholder `android_app_id` and `ios_app_id` with your real ones.
   - Also replace them inside the `plugins` array under `react-native-google-mobile-ads`.
4. **Create Ad Units:**
   - In AdMob, go to **Ad units > Add ad unit**.
   - Create one **Interstitial** ad and one **Rewarded** ad.
   - Copy their Ad Unit IDs (looks like `ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ`).
   - Open `src/managers/AdManager.ts`.
   - Replace the placeholder strings in the `AD_UNIT_IDS` object at the top of the file.

*(Note: While developing, the app automatically uses Google's Test IDs so you don't get banned for clicking your own ads. Your real ads will show up when you build the production version).*

---

## Step 3: Host Your Privacy Policy

App stores require a privacy policy URL. I have generated a complete HTML privacy policy for you in the `docs/` folder.

**The easiest way to host it for free:**
1. Create a free account on [GitHub](https://github.com).
2. Create a new repository named `cosmo-hopper-docs`.
3. Upload the `docs/index.html` and `docs/privacy-policy.html` files I generated for you.
4. Go to the repository **Settings > Pages**.
5. Under "Source", select the `main` branch and click Save.
6. In a few minutes, your site will be live at `https://yourusername.github.io/cosmo-hopper-docs/privacy-policy.html`.
7. Open `app.json` and update the `privacyPolicyUrl` with your new link.

---

## Step 4: Test on Your Physical Device

Because we are using the real Google Mobile Ads SDK, **the standard Expo Go app will not work**. You must create a "Development Build" to test on your phone.

**For Android:**
1. Run this command to build a test APK:
   ```bash
   eas build --profile preview --platform android
   ```
2. Wait for the build to finish (it takes about 5-10 minutes on Expo's servers).
3. When it's done, it will give you a QR code or a link to download the `.apk` file.
4. Download it on your Android phone, install it, and play!

**For iOS:**
Testing on iOS requires an Apple Developer account ($99/year).
1. Run:
   ```bash
   eas device:create
   ```
   *(Follow the prompts to register your iPhone).*
2. Run:
   ```bash
   eas build --profile development --platform ios
   ```
3. Scan the resulting QR code with your iPhone camera to install the app.

---

## Step 5: Build for the App Stores

When you are happy with the game and ready to publish:

**For Android (Google Play):**
```bash
eas build --platform android
```
This creates an `.aab` (Android App Bundle) file. You upload this file to the Google Play Console.

**For iOS (App Store):**
```bash
eas build --platform ios
```
This creates an `.ipa` file. You can submit it directly to Apple using:
```bash
eas submit -p ios
```

---

## Assets Provided

In the `docs/` folder, I have provided:
- `APP_STORE_LISTING.md`: The exact title, description, and keywords to copy-paste into the app stores.
- `screenshot_1_gameplay.png`: High-res gameplay screenshot.
- `screenshot_2_skins.png`: High-res skins menu screenshot.
- `screenshot_3_gameover.png`: High-res game over screenshot.
- `privacy-policy.html`: Your ready-to-host privacy policy.

Good luck with your launch!
