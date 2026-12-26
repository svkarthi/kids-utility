# Kids Utility · Development Progress

> Autonomous implementation of **Kids Utility** with **Math Islands** (real-time 3D, React Three Fiber Native + Expo GL, Three.js) following `ANTIGRAVITY.md` and `docs/math-islands.md`.

## Environment & Reference Snapshot

- Reference project (read-only, untouched): `../daily-utility`
- Stack: Expo SDK 58 (`~58.0.26`), React Native `0.88.1`, React `19.3.0`, TypeScript `~6.0.3`, Three.js `0.188.0`, `@react-three/fiber` `^9.8.2`, `expo-gl` `~58.0.4`, `expo-sqlite` `~58.0.19`, `expo-screen-orientation` `~58.0.4`, `expo-speech` `~58.0.4`, `expo-audio` `~58.0.12`
- Provisional IDs: `com.svkarthi.kidsutility` (Android & iOS), `kids_utility.db`, `kids-utility-settings`, `kids-utility:math-islands:v1`
- Host tooling: Node `v24.14.1`, npm `11.11.0`, Java `17.0.14`; `adb` / Android `emulator` not on PATH

## Phase Checklist

### Phase 1 · Host Scaffold (`done`)
- [x] `package.json`, `package-lock.json`, `tsconfig.json`, `metro.config.js`, `eslint.config.js`, `app.json`, `index.ts`, `App.tsx`
- [x] Original generated Kids Utility PNG icons & splash in `assets/`
- [x] `src/core` theme (Plus Jakarta Sans, light/dark), ErrorBoundary, offline logger, SafeAreaProvider
- [x] `SubAppPlugin` contract & `SUB_APPS` registry (verified with empty registry `[]`)
- [x] `HomeScreen` (tile, Continue quick action, search, earned landmarks only — no mistakes shown)
- [x] `SettingsScreen` + Parent-gated `ParentAreaScreen` (3-second deliberate hold + adult confirm + isolated Math Islands reset)
- [x] Platform-split storage (`database.native.ts` SQLite, `database.web.ts` stub — verified no `expo-sqlite` in web bundle)

### Phase 2a · 3D Prototype (`done` — hardware profiling pending)
- [x] `mathIslands/world/` split into shared `physics.ts`, `inputState.ts`, `sceneGeometry.tsx`, and platform canvases `MathIslandsCanvas.{native,web}.tsx`
- [x] Real-time 3D scene: block-built explorer avatar, companion square bird, floating islands, walkable slope ramp, raised platform, solid obstacle stone, station house, 3-gap bridge
- [x] Fixed-step physics (gravity, single-press jump latch, auto-step, wall collision, safe respawn)
- [x] Multi-touch virtual joystick (camera-relative), right-side camera orbit pad, jump button, action button, recenter button, Home/pause button
- [x] Assisted movement (`Go to Bridge` auto-walk, cancelled by joystick)
- [x] Landscape orientation lock on native while active; restored on exit
- [x] Reduced motion support, context-loss fallback, GPU resource disposal on exit
- [x] Dev-only frame timing stats overlay (`avgFps`, `p95FrameMs`, `preset`)

### Phase 2b · Playable Bridge (`done`)
- [x] Pure TS engine: deterministic Mulberry32 PRNG, stable puzzle IDs, evaluator, progression
- [x] First visit deterministic: `3 + 2` (`[4, 5, 6]`), `2 + 2`, predict `3 + 1` with "Show me"
- [x] Tap-only play (`ObjectTray`), dot patterns (`DotPattern`), hints (`HintButton`), roof choice (`coral`/`sky`/`sun`/`berry`), Explore & Finish
- [x] Versioned checkpoint persistence (serialized write queue, SQLite transactions on native, single snapshot on web)

### Phase 3 · Core Arithmetic (`done`)
- [x] Bridge Bay (`bb-1`, `bb-2`, `bb-3` with `TenFrame`)
- [x] Orchard Hill (`oh-1`, `oh-2`, `oh-3`)
- [x] Adaptive practice difficulty (4/5 independent across ≥ 2 visits advances; 2 consecutive supported reduces range; retries ignored)
- [x] Story progress strictly separated from practice difficulty

### Phase 4 · Groups, Sharing & Train Festival (`done`)
- [x] Garden Grove (`gg-1`, `gg-2`, `gg-3` layout choice)
- [x] Picnic Port (`pp-1`, `pp-2`, `pp-3` sharing & bag packing)
- [x] Arrangement validation (rejects `2 groups of 3` vs `3 groups of 2`, unequal share prompt `"Can we make both plates the same?"` with move hint)
- [x] 4-stage Train Festival generator & player (tickets ≤ 20, snacks ≤ 12, consistent across stages)
- [x] Free-build plot (`BuildScreen`) with 6 snap slots & unlimited rearrangement

### Phase 5 · Polish, Verification & Docs (`done`)
- [x] Local spoken prompt fallback (`expo-speech`) with mute control + `MISSING_RECORDING_CLIP_IDS` documented
- [x] `README.md` with prerequisites, commands, structure, plugin guide, mission guide
- [x] `npm run typecheck` — **PASS** (0 errors)
- [x] `npm run lint` — **PASS** (0 errors, 0 warnings)
- [x] `npm test -- --runInBand` — **PASS** (5/5 suites, 21/21 tests)
- [x] `npm run build:web` — **PASS** (1173 modules, `dist/` exported, `expo-sqlite` absent from web bundle)

## Pending External Verification
- Android native build / emulator / physical Samsung Galaxy Tab 10-minute profiling session: **Pending** (`adb`/emulator unavailable in this environment)
- iOS simulator / device smoke test: **Pending**
- Real 6-year-old child playtesting (2 sessions): **Pending** (never invented)
- Recorded English & Tamil voice clips: **Pending** (using offline `expo-speech` fallback + visual prompts)
