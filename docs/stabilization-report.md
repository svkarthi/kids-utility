# Kids Utility · Android Stabilization Report

> Maintained throughout stabilization per [STABILIZATION.md](../STABILIZATION.md).
> **Release Decision: HOLD** (physical Android release verification on Samsung Galaxy Tab S10 FE and failing phone is pending; `adb` / `emulator` are not installed on this workstation).

## 1. Baseline Identity (P0.1)

| Field | Value |
| --- | --- |
| Baseline Git SHA | `8f9a5cf` (`v0.4.6`, `versionCode: 7`) |
| `package-lock.json` SHA-256 | `46c4a8be7fb2ef81dcc6fcd07992a1c45323290cea76dfa6f56988801a10b175` |
| Node / npm / Java (local) | `v24.14.1` / `11.11.0` / `17.0.14` (CI baseline: Node 22, Java 21) |
| Key versions (single deduped copies verified) | `expo@58.0.26`, `react@19.3.0`, `react-dom@19.3.0`, `react-native@0.88.1`, `three@0.188.0`, `@react-three/fiber@9.8.2`, `expo-gl@58.0.4`, `expo-sqlite@58.0.20`, `expo-audio@58.0.12`, `@react-navigation/native@7.5.5`, `@react-navigation/native-stack@7.22.0`, `@reduxjs/toolkit@2.17.0` |
| Duplicate `react` / `three` copies | None (verified via `npm ls`) |
| Android tooling (`adb` / `emulator`) | Not available on `PATH` in this workstation |
| Physical devices | Pending owner testing (Samsung Galaxy Tab S10 FE & original Android phone) |
| Historical v0.4.5 R8 mapping | Not present in local workspace (historical `wh1` attribution remains unverified against original map; `GLView` source confirms it extends `TextureView`, not `ExpoView`) |

## 2. Incident Register

| ID | Root Cause / Investigation | Fix Applied | Verification Status |
| --- | --- | --- | --- |
| A01 | `v0.4.0` APK (113 MB) failed install with invalid package error. Exact installer error code unknown. | `arm64-v8a` trim, `zipalign`, `apksigner` V1+V2+V3 signing & verify, `expo-audio` unused perms disabled. | **Fixed awaiting verification** (v0.4.1/v0.4.3 installed on user phone at 39.65 MB; final v0.4.6+ signed candidate + upgrade path pending) |
| A02 | `v0.4.3` threw `JavascriptException: TypeError: undefined is not a function` in `lazyInitializer` → `metroRequire`. Unminified Android bundle confirmed `three@0.188.0/build/three.cjs` called `process.emitWarning(...)` (absent in Hermes). | `metro.config.js` resolves `three` to `three/build/three.module.js`. `index.ts` guards `process.emitWarning` in an earliest bootstrap module (`src/core/bootstrap/hermesPolyfills.ts`). Retryable lazy loader with capped retries added in `RootNavigator.tsx`. | **Fixed awaiting verification** (Android bundle verified clean of `THREE_CJS_DEPRECATED`; device launch of v0.4.5 moved past A02 to A03) |
| A03 | `v0.4.5` threw `IllegalStateException: Didn't find a correct constructor for class wh1` inside `SimpleViewManagerWrapper.createViewInstance`. `GLView.kt` extends `TextureView`, NOT `ExpoView`. | `plugins/withProguardRules.js` keeps `expo.modules.gl.GLView` exact `(Context, AppContext)` constructor (plus idempotency check) and keeps `expo.modules.**` temporarily with documented follow-up. | **Fixed awaiting verification** (config plugin verified idempotent; actual v0.4.6+ APK run on device pending) |
| A04 | `StackRouter` produced `Home → MathIslands → Home → Science → Home → SocialScience → Home` (7 entries). | Centralized `returnToHome()` / `popToVillage()` helpers in `src/core/navigation/navigationHelpers.ts`; replaced raw `navigation.navigate('Home')` calls; validated route params and mission IDs. | **Passed (Jest/router state)**; 20-round device memory soak **Pending** |
| A05 | Previous Android tests only grepped strings/config; CI never verified Android JS bundle or ran installed smoke tests. | Added behavioral tests (router state, recovery state machine, persistence races, roof finalization, full Discovery catalogues, RNTL integration tests), Maestro flows under `.maestro/`, and CI gates. | **In progress** |
| A06 | Native canvas used blind 120 ms timeout, infinite "Rebuilding 3D world…" screen, no generation ID, no first-frame confirmation or bounded retry. | Built explicit renderer lifecycle state machine (`src/features/mathIslands/world/rendererLifecycle.ts`) with generation IDs, readiness checks, first-frame confirmation, 10 s timeout, single low-quality retry, and safe `Retry` / `Home` recovery. | **Passed (unit)**; physical rotation/surface-loss/resume **Pending** |
| A07 | Logger only warned in dev; fire-and-forget saves could race or use stale render `miState`; failed load overwrote unreadable storage with fresh defaults; roof reward could freeze earlier color via `INSERT OR IGNORE`. | Bounded redacted local diagnostics ring buffer (`src/core/monitoring/logger.ts`), explicit storage hydration/error states (never silently wipes unreadable data), post-reducer persistence helper, upsert roof color on finalization, safe async audio/speech sequencing. | **In progress** |

## 3. Regression Matrix (T01–T16)

| ID | Description | Automated Status | Physical Device Status | Evidence / Blocker |
| --- | --- | --- | --- | --- |
| T01 | Fresh install, offline cold start, 10 force-stop cycles | Maestro flow authored | Pending | Requires Android device/emulator |
| T02 | In-place signed upgrade with synthetic progress | Pending | Pending | Requires prior signed APK + device |
| T03 | Tile, quick action, search, recent, valid deep links | Passed (unit/router) | Pending | `navigationHelpers` + RNTL tests |
| T04 | Island Builders avatar, controls, Build, Back | Passed (physics/unit) | Pending | Multitouch requires physical tablet |
| T05 | First bridge, restart after planks, hints, 3 gaps, roof | Passed (engine/store/repo) | Pending | Requires Android cold-start verification |
| T06 | All 12 Island Builders missions, festival, replay | Passed (exhaustive generator/evaluator/store) | Pending | Requires device UI run |
| T07 | Wild Wonders & Town Trails clue/shuffle/resume/star | Passed (unit) | Pending | Requires device UI run |
| T08 | Full Discovery catalogue enumeration & completion | Passed (unit) | Pending | — |
| T09 | Settings, parent gate, direct link, profiles, photos, reset | Passed (unit/gate) | Pending | Photo picker requires device |
| T10 | 20 full 3-game entry/exit rounds | Passed (router state) | Pending | Memory/GL context counts need device |
| T11 | Rotate, background/resume 10x, lock/unlock, resize | Passed (lifecycle unit) | Pending | Surface recreation needs device |
| T12 | Fault injection (lazy import, render throw, GL timeout/loss, storage fail) | Passed (unit) | Pending | — |
| T13 | Invalid/outdated route, checkpoint, catalogue entry | Passed (unit) | Pending | — |
| T14 | Offline airplane mode, no TTS, sound off, reduced motion, large text | Partial (logic) | Pending | Requires device |
| T15 | Galaxy Tab S10 FE benchmark (30 FPS, 2304×1440 vs 1728×1080) & 30-min soak | Not run | **Pending (Blocked: no tablet)** | Physical Tab S10 FE required |
| T16 | Web production export & smoke; iOS smoke | Web export passed | iOS **Pending (no Xcode device)** | — |

## 4. Work Log

- **P0.1**: Baseline recorded, duplicate deps checked (none), `GLView.kt` verified to extend `TextureView`, report created.
