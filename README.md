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

## Build a Mobile App with Capacitor (Android)

1. Install dependencies and build the web bundle:
   ```bash
   npm install
   npm run build
   ```

2. Install the Capacitor Android platform and initialize the native project:
   ```bash
   npm install @capacitor/android
   npm run cap:add:android
   ```

3. Sync your latest web build into the Android project:
   ```bash
   npm run cap:sync
   ```

4. Open in Android Studio (or build via Gradle / VS Code Ionic extension):
   ```bash
   npm run cap:open:android
   ```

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
