# Kids Utility

Kids Utility opens three independent adventures from Home.

- **Island Builders** repairs bridges and builds a village. Its internal MathIslands identifiers preserve existing saves.
- **Wild Wonders** uses picture clues about living things, materials, weather and motion.
- **Town Trails** explores neighbourhoods, maps, journeys and the past.

The two newer adventures each offer 12 missions with three clues per mission. Tap Map to choose one or explore the shared 3D village. Each journal stores one active mission and earned stars. Starting a different mission in the same adventure replaces its unfinished clue sequence. Stars persist across replays. Spoken clues depend on an available device voice.

Built on the same architecture and technology stack as `../daily-utility` (read-only reference):
- **Expo SDK 58** · **React Native 0.88.1** · **React 19.3.0** · **TypeScript ~6.0.3**
- **Three.js 0.188.0** · **React Three Fiber 9.8.2** · **Expo GL 58**
- **React Navigation 7** (native stack) · **Redux Toolkit 2** · **Redux Persist** (preferences and discovery journals)
- **Platform-split persistence**: `expo-sqlite` on Android/iOS, browser storage adapter on web (zero SQLite in web bundles)
- **Plus Jakarta Sans** theme, offline `expo-speech` narration fallback with mute control, and reduced motion support

## Prerequisites

- Node.js 20+ (verified on Node `v24.14.1`, npm `11.11.0`)
- For Android builds: Android SDK / `adb` / Java 17 (Java `17.0.14` detected; `adb`/`emulator` not on PATH in this environment)
- For iOS builds: Xcode on macOS

## Commands

```sh
npm install
npm run start         # Start Expo dev server
npm run android       # Run Android native build (requires Android SDK / device)
npm run ios           # Run iOS native build (requires Xcode)
npm run web           # Start web dev server
npm run build:web     # Export production web bundle to dist/
npm run typecheck     # TypeScript strict check
npm run lint          # ESLint (Expo + React 19 rules)
npm test -- --runInBand
```

## Project Structure

```text
kids-utility/
├── App.tsx                                 # Font load, ErrorBoundary, Redux, PersistGate, Theme, SafeArea
├── index.ts                                # Expo root entry
├── app.json / metro.config.js / tsconfig.json / eslint.config.js
├── assets/                                 # Original block-island icons & splash
├── __tests__/                              # Generator, evaluator, progression, 3D physics & plugin tests
└── src/
    ├── core/
    │   ├── components/                     # ui.tsx, ParentGateModal.tsx (3s hold + adult confirm)
    │   ├── monitoring/                     # ErrorBoundary.tsx, offline logger.ts
    │   ├── navigation/                     # RootNavigator.tsx, headerStyle.ts, types.ts
    │   ├── plugins/                        # SubAppPlugin contract
    │   ├── screens/                        # HomeScreen.tsx, SettingsScreen.tsx, ParentAreaScreen.tsx
    │   ├── storage/                        # database.native.ts (SQLite), database.web.ts (stub)
    │   ├── store/                          # Redux store (settings only in Redux Persist), hooks
    │   └── theme/                          # tokens.ts, ThemeProvider.tsx
    └── features/
        ├── registry.ts                     # SUB_APPS registry
        └── mathIslands/
            ├── plugin.ts                   # Home tile, Continue quick action, landmarks, search
            ├── types.ts                    # Shared domain types
            ├── audio/narration.ts          # Offline speech fallback + mute toggle
            ├── content/                    # 4 islands, 12 missions, Train Festival, prompts & clip IDs
            ├── data/                       # repository.native.ts (SQLite tx), repository.web.ts
            ├── engine/                     # Pure TS: seededRandom, generator, evaluator, progression
            ├── navigation/                 # MathIslandsNavigator (landscape lock on native)
            ├── screens/                    # VillageScreen, MissionScreen, BuildScreen
            ├── components/                 # TouchControlsOverlay, AvatarPickerModal, ObjectTray, TenFrame, DotPattern, HintButton
            ├── store/                      # mathIslandsSlice.ts, selectors.ts
            └── world/                      # physics.ts, inputState.ts, sceneGeometry.tsx, MathIslandsCanvas.{native,web}.tsx
```

## Provisional Identifiers

Independent from `daily-utility`:
- Android package: `com.svkarthi.kidsutility`
- iOS bundle ID: `com.svkarthi.kidsutility`
- SQLite DB: `kids_utility.db`
- Redux Persist key: `kids-utility-settings`
- Web storage key: `kids-utility:math-islands:v1`

## Shortest Route to Try the Bridge

1. Run `npm run web` (or `npm run android` on a Samsung Galaxy Tab).
2. On **Home**, tap **Math Islands** (or **Continue building**).
3. Choose your block-built explorer outfit and scarf colour, then tap **Let’s Go!**.
4. Walk north with the left virtual joystick (or tap **Go to Bridge** for assisted auto-walk) and tap **Fix Bridge**.
5. Tap both loose planks in the `3 + 2` gap, pick **5**, complete the `2 + 2` and predict `3 + 1` gaps, then pick a station roof colour and tap **Explore**.

## How to Register Another Sub-App Plugin

1. Create `src/features/<name>/plugin.ts` implementing `SubAppPlugin` from `@core/plugins/types`.
2. Add its root route to `RootStackParamList` in `src/core/navigation/types.ts` and register its navigator in `src/core/navigation/RootNavigator.tsx`.
3. Import and append the plugin to `SUB_APPS` in `src/features/registry.ts`. `HomeScreen` renders tiles, quick actions, recent earned items, and search automatically without editing `HomeScreen.tsx`.

## How to Add a Mission

1. Add a `MissionDefinition` entry to `MISSIONS` in `src/features/mathIslands/content/missions.ts` with a stable ID, skill, number bounds, scene, required action, prompt key, reward, and parent hands-on activity.
2. Add its prompt string and audio clip ID to `EN_PROMPTS` in `src/features/mathIslands/content/prompts.ts`.
3. Add a `case` branch in `generatePuzzle` in `src/features/mathIslands/engine/generator.ts` returning valid operands, choices, and (if applicable) arrangement expectation.
4. Run `npm test -- --runInBand` — `__tests__/generator.test.ts` will automatically validate bounds, uniqueness, and exactness across 25 seeds.

## Spoken Prompts & Pending Items

- **Spoken narration clips**: Bundled English/Tamil `.wav`/`.mp3` files are pending (listed in `MISSING_RECORDING_CLIP_IDS` inside `src/features/mathIslands/content/prompts.ts`). In this build, the app uses offline `expo-speech` fallback plus complete visual prompts and dot patterns, with a mute toggle.
- **Physical Samsung Galaxy Tab profiling**: Pending (no Android device or `adb` emulator attached in this environment). Use the dev-mode frame-timing HUD inside `VillageScreen` on a release/dev build to record FPS and p95 frame time over a 10-minute session.
- **Child playtesting (2 sessions)**: Pending — no observations invented.
