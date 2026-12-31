# Life Lines (`d:\Antigravity\projects\lifelines`) — Project Context

Read this file first in a fresh conversation instead of scanning `node_modules` or `android/.gradle`.

## Stack & Commands
- **Frontend:** React 19 + Vite 8 + Tailwind CSS v4 (`src/App.tsx`, `src/components/`, `src/data/`, `src/types/`)
- **Desktop:** Electron (`electron/main.cjs`) → `npm run desktop:build` (outputs to `release-exe/`)
- **Android:** Capacitor 9 (`capacitor.config.ts`, `android/`) → `npm run cap:sync`, `npm run apk:debug`, `npm run apk:release`
- **Typecheck / Build:** `npm run lint` (`tsc --noEmit`), `npm run build`

## Rules for Agents
- Always skip `node_modules/`, `dist/`, `release/`, `release-exe/`, and `android/.gradle/` when searching.
- Use targeted `read_file` line ranges (`StartLine`/`EndLine`).
- Start a **fresh chat** for each build/APK/UI task instead of continuing long threads.
