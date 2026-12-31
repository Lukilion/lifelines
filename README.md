# Life Lines — Offline Routine Planner (React + Capacitor + Kotlin Android)

Offline-first 45/50-day 9-step routine tracker with a pearlescent clinical neomorphic mobile UI, browser preview studio, and full Capacitor configuration ready for Android/iOS packaging in VS Code.

## Automatic Capacitor Native Mode
- On **desktop web**, the app opens the **Life Lines** Studio (live 3-screen neomorphic preview, Today tracker, Plan & Steps editor, Day History, Room Inspector, and downloadable native Kotlin Android source).
- Inside **Capacitor (Android / iOS)**, the app automatically detects `Capacitor.isNativePlatform()` and launches directly into the full-screen **Life Lines** neomorphic mobile app shell (Splash, 9-Step Checklist, Cycle & Pain Check-In Accordions, Day History, and Settings) with safe-area insets.
- You can also preview the full-screen mobile app directly in your browser by appending `?app=mobile` to the dev URL (or clicking **Mobile App Mode** in the studio sidebar).

## Local Development in VS Code

```bash
npm install
npm run dev
```

## App Branding
- `public/lifelines-logo.png` is the full brand artwork used on the welcome screen.
- `public/lifelines-icon.png` and `public/lifelines-icon.ico` are used for browser and Windows app icons.
- Android launcher/adaptive icons and native splash images are in `android/app/src/main/res/mipmap-*` and `drawable-*`.
- After changing the logo, update the web/Windows icon files and Android density-specific icon and splash assets, then rebuild with `npm run apk:debug` and `npm run desktop:build`.

## Build a Mobile App with Capacitor (Android `.apk`)

### One-Command Local APK Build
1. Install dependencies (first time):
   ```bash
   npm install
   ```
2. Build a ready-to-install Debug APK (`release/LifeLines-debug.apk`):
   ```bash
   npm run apk:debug
   ```
3. Build a Release APK (`release/LifeLines-release.apk` or `release/LifeLines-release-unsigned.apk`):
   ```bash
   npm run apk:release
   ```
   To sign release APKs, copy `android/keystore.properties.example` to `android/keystore.properties` (gitignored) and fill in your keystore credentials, or set `KEYSTORE_FILE`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD`.

### Open in Android Studio
```bash
npm run android:sync
npm run cap:open:android
```

### Automatic GitHub Actions APK Builds
Every push to `main` (or manual **Run workflow** dispatch) runs `.github/workflows/android-apk.yml` on GitHub Actions and publishes `LifeLines-debug-apk` and `LifeLines-release-apk` as downloadable workflow artifacts.

### Optional: iOS (macOS + Xcode)
```bash
npm install @capacitor/ios
npm run cap:add:ios
npm run cap:sync
npm run cap:open:ios
```

### Optional: Native Local Notifications & Status Bar Plugins
```bash
npm install @capacitor/local-notifications @capacitor/status-bar
npm run cap:sync
```

## Project Structure
- `capacitor.config.ts` — Capacitor configuration (`appId: com.lifelines.app`, `appName: Life Lines`, `webDir: dist`)
- `src/components/MobileAppShell.tsx` — Full-screen neomorphic mobile shell used automatically on Capacitor devices
- `src/components/NeomorphicPreviewView.tsx` — Interactive 3-screen neomorphic showcase for desktop
- `src/data/` — Offline routine state (`localStorage`) + complete 12-stage Kotlin Android MVVM source archive
