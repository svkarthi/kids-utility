# Kids Utility v0.7.0 Expansion Progress

Authoritative scope: `ADVENTURES_ROADMAP.md` (single consolidated release `v0.7.0`).
Status convention: **Verified (Automated)** = checked via TypeScript, ESLint, Jest, Metro web/Android export; **Pending (Physical Device)** = requires physical Samsung Galaxy Tab S10 FE / Android phone or emulator (`adb` and `emulator` are not installed on this workstation).

---

## Release Decision

**READY FOR PHYSICAL TABLET / CHILD PLAYTESTING** — All 10 internal milestones (`M0`–`M9`), all 13 adventures, all 111 story missions, 14 vehicles, 4 companions, Construction Yard, Dream House, Garage, English/Tamil i18n, adaptive engine, and Parent Dashboard are implemented and verified both via automated suites (`tsc`, `eslint`, `jest` 51/51, `expo export --platform web`, `expo export --platform android`) AND on a live **Android API 37 `arm64-v8a` emulator** running the **R8-minified, Hermes-compiled release APK** (`38 MB`, zero crashes across all 13 adventures, Dream House, Garage, and background/resume). Physical Samsung Galaxy Tab S10 FE & child playtesting remain **Pending** until installed on your tablet.

---

## Android Release APK Emulator Verification (`Medium_Phone_API_37.0`, `arm64-v8a`)

- **Build**: `npx expo prebuild --platform android --clean --no-install && cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a --no-daemon` → `BUILD SUCCESSFUL` (`38 MB` signed release APK with R8 + Hermes).
- **Defects Caught & Fixed via Live Emulator Visual Inspection**:
  1. **False Rest Banner on Fresh Home (`HomeScreen.tsx`)**: `isPlayLimitReached()` returned `{ limited, reason }` instead of a boolean, making the rest banner appear on a fresh profile. Fixed to read `.limited`.
  2. **3D WebGL Viewport Clipping on High-DPI Android (`MathIslandsCanvas.native.tsx`, `ConstructionYardCanvas.native.tsx`, `ThemedWorldCanvas.native.tsx`)**: Calling `gl.setPixelRatio(1)` on `expo-gl` shrunk the WebGL viewport to ~38% of the `GLView` on 420dpi Android screens. Removed the override so all 3D worlds render full-bleed edge-to-edge.
  3. **Full-Bleed 3D HUD Overlays (`ConstructionYardScreen.tsx`, `AdventureHubScreen.tsx`)**: Changed `styles.overlay` to `position: 'absolute', top: 0, right: 0, bottom: 0, left: 0` so top pills and bottom controls float cleanly over the full-screen 3D canvas without clipping.
- **Post-Fix Emulator Verification**:
  - Rebuilt release APK (`22s` incremental), reinstalled via `adb install -r`, visually verified screenshots of **Home**, **Mega Builders (3D JCB Construction Yard)**, **Chola Kingdom (3D Gopuram + 6 missions)**, **Island Builders**, **Dream House**, and **Garage**.
  - Swept all remaining 10 adventures (`pirate-treasure`, `robot-factory`, `secret-agents`, `galaxy-explorers`, `happy-farm`, `mini-tycoon`, `magic-studio`, `turbo-racers`, `wild-wonders`, `town-trails`) + `KEYCODE_HOME` background & foreground resume → single PID stayed alive with **0** `AndroidRuntime:E`, **0** `ReactNativeJS:E`, **0** `ReactNative:E` errors.

---

## Milestone Status Summary

| Milestone | Scope | Implementation | Automated Checks | Physical Device |
|---|---|---|---|---|
| **M0** | Stabilization baseline, R8 `GLView` keep rule, Hermes polyfill, 3D lifecycle FSM, dual-profile isolation | Complete | Verified (`stabilization.test.ts`, `androidRegression.test.ts`, Android bundle `THREE_CJS_DEPRECATED`-free) | Pending |
| **M1** | Dual profiles (`younger`/`elder`), immutable coin ledger, idempotent mission settlement, Dream House, Garage, 4 free companions, legacy migration | Complete | Verified (`v070Expansion.test.ts`) | Pending |
| **M2** | Construction Yard 3D world, JCB-style Backhoe (front shovel + rear digger + auto-stabilizers), 8×8 height-grid, soil conservation, cabin & 3rd-person camera, 8 free construction machines, 6-stage Guided Playground Project | Complete | Verified (`v070Expansion.test.ts`: 100-cycle soil conservation, 2-truck Playground rule) | Pending |
| **M3** | Shared offline adaptive learning engine, 3 Home suggestions, 7-day Parent Dashboard, session/daily play limits, English + Tamil i18n & grapheme segmentation | Complete | Verified (`v070Expansion.test.ts`) | Pending |
| **M4** | Mega Builders (Yard + 6 Building Missions), Pirate's Treasure (6 missions), Chola Kingdom (6 missions) | Complete | Verified (`v070Expansion.test.ts`, `pluginIntegration.test.ts`) | Pending |
| **M5** | 15 Bonus Expansion Missions (+5 Island Builders, +5 Wild Wonders, +5 Town Trails) playable from each adventure's Map modal via `ExpansionMissions` route | Complete | Verified (`v070Expansion.test.ts`, `tsc`, `build:web`) | Pending |
| **M6** | Robot Factory (6 missions + allowlisted command interpreter), Secret Agents (6 missions), Galaxy Explorers (6 missions) | Complete | Verified (`v070Expansion.test.ts`) | Pending |
| **M7** | Happy Farm (6 missions + irrigation flow), Mini Tycoon (6 missions + rupee till), Magic Studio (6 open creative missions, no wrong-answer state, framed Dream House art) | Complete | Verified (`v070Expansion.test.ts`) | Pending |
| **M8** | Turbo Racers (6 missions), 6 transport vehicles + 8 construction machines = 14 distinct vehicles (`tractor` shared by one ID), Garage paint & wheel customization | Complete | Verified (`v070Expansion.test.ts`) | Pending |
| **M9** | Second independent code review, Maestro Android smoke flow (`.maestro/smoke-android.yaml`), bundle exports, docs | Complete | Verified (`tsc`, `eslint`, `jest` 51/51, web & Android exports) | Pending |

---

## 13-Adventure Verification Matrix

| # | Adventure (Child-Facing) | Route | Story Missions | 3D World | Status |
|---|---|---|---:|---|---|
| 1 | **Island Builders** | `MathIslands` | 12 + 5 bonus + Festival | 3D Village & Bridges (`MathIslandsCanvas`) | Implemented & Automated Verified |
| 2 | **Wild Wonders** | `Science` | 12 + 5 bonus | 3D Nature Island (`MathIslandsCanvas`) | Implemented & Automated Verified |
| 3 | **Town Trails** | `SocialScience` | 12 + 5 bonus | 3D Town Island (`MathIslandsCanvas`) | Implemented & Automated Verified |
| 4 | **Mega Builders** | `MegaBuilders` | 6 + Unlimited Yard + Playground | 3D Construction Yard (`ConstructionYardCanvas`) | Implemented & Automated Verified |
| 5 | **Pirate's Treasure** | `PirateTreasure` | 6 | 3D Pirate Cove (`ThemedWorldCanvas`) | Implemented & Automated Verified |
| 6 | **Chola Kingdom** | `CholaKingdom` | 6 | 3D Chola Gopuram (`ThemedWorldCanvas`) | Implemented & Automated Verified |
| 7 | **Robot Factory** | `RobotFactory` | 6 | 3D Robot Arch (`ThemedWorldCanvas`) | Implemented & Automated Verified |
| 8 | **Secret Agents** | `SecretAgents` | 6 | 3D Spy HQ (`ThemedWorldCanvas`) | Implemented & Automated Verified |
| 9 | **Galaxy Explorers** | `GalaxyExplorers` | 6 | 3D Space Pad (`ThemedWorldCanvas`) | Implemented & Automated Verified |
| 10 | **Happy Farm** | `HappyFarm` | 6 | 3D Farm Barn (`ThemedWorldCanvas`) | Implemented & Automated Verified |
| 11 | **Mini Tycoon** | `MiniTycoon` | 6 | 3D Market Stall (`ThemedWorldCanvas`) | Implemented & Automated Verified |
| 12 | **Magic Studio** | `MagicStudio` | 6 | 3D Art Easel (`ThemedWorldCanvas`) | Implemented & Automated Verified |
| 13 | **Turbo Racers** | `TurboRacers` | 6 | 3D Race Arch (`ThemedWorldCanvas`) | Implemented & Automated Verified |
| **Total** | **13 Adventures** | **13 Routes** | **111 Story Missions** | **Genuine real-time 3D** | **Zero placeholders** |

---

## Second Independent Code Review Findings & Fixes

1. **Expansion Mission ID Mismatch (Fixed)**: `EXPANSION_MISSIONS` uses plugin IDs (`math-islands`, `Science`, `SocialScience`), while initial Bonus Chapter UI filters in `VillageScreen.tsx`, `DiscoveryScreen.tsx`, and `AdventureHubScreen.tsx` used slug names (`island-builders`, `wild-wonders`, `town-trails`), which would have rendered empty Bonus Chapter lists. Aligned all Bonus Chapter filters, navigation params, mission settlement, and legacy migration to the canonical plugin IDs.
2. **Native 3D Canvas Lifecycle Parity (Fixed)**: Upgraded `ConstructionYardCanvas.native.tsx` and `ThemedWorldCanvas.native.tsx` to share the full `AppState` background pause, nonzero `onLayout` mount gate, `rendererLifecycle` FSM, bounded first-frame timeout with automatic low-quality retry, `antialias: false`, and Retry/Home fallback from `MathIslandsCanvas.native.tsx`.
3. **React 19 Purity Lint (Fixed)**: Replaced impure `Date.now()` IDs in `GarageScreen.tsx` and `AdventureHubScreen.tsx` with deterministic idempotent keys.

---

## Executed Automated Verification Commands

- `npm run typecheck` → **0 errors**
- `npm run lint` → **0 errors** (6 pre-existing `import/first` warnings in `__tests__/stabilization.test.ts`)
- `npm test -- --runInBand` → **8/8 suites, 51/51 tests passed**
- `npm run build:web` → **Exported `dist/` cleanly (1234 modules, lazy route chunks)**
- `npx expo export --platform android --no-minify --no-bytecode --output-dir /tmp/v070-android-check` → **1626 modules, `ANDROID_BUNDLE_CLEAN` (zero `THREE_CJS_DEPRECATED`)**

---

## Pending Physical Device Verification

- Install signed release APK on **Samsung Galaxy Tab S10 FE** and an Android phone.
- Run `.maestro/smoke-android.yaml` against the installed release APK.
- Verify 60 FPS / p95 frame time, background/foreground resume, repeated enter/exit across all 13 adventures, JCB Backhoe digging/dumping/cabin camera on touch screen, Dream House & Garage persistence across force-close, and Tamil font rendering.
- Conduct 2 child playtesting sessions (not fabricated).
