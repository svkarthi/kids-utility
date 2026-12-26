# Kids Utility Android stabilization plan for Antigravity Helium

**Assignment** — Implement and verify the fixes below in kids-utility. This is an execution brief. Deliver working code, regression tests, a repeatable Android test process and an evidence report. The first milestone is opening all three adventures and reaching a playable interaction on a minified Android release build.

Baseline reviewed on 26 December 2026 at v0.4.6, commit `8f9a5cf`. Recheck HEAD and local changes before editing. Reuse any later fixes that pass the gates below. Read `ANTIGRAVITY.md` for product requirements and `docs/math-islands.md` for game details. Prioritize stabilization over feature expansion. Preserve unrelated work. Keep `../daily-utility` read-only.

## 1. Scope and success

- Keep Expo, React Native, TypeScript, Hermes, React Navigation, Redux, SQLite, React Three Fiber, Three.js and Expo GL unless a reproducible incompatibility requires a separate decision. Avoid a broad upgrade, renderer rewrite or permanent 2D replacement. Keep the full 3D world, third-person camera, joystick, jump, assisted travel and tap-only puzzles.
- Preserve all three independent plugins, progress, existing identifiers, offline use, photos, parental controls and accessibility. Use **Island Builders**, **Wild Wonders** and **Town Trails** in child-facing text, speech, search and accessibility labels. Keep internal route names internal.
- Target Android first, especially the Samsung Galaxy Tab S10 FE in both landscape orientations and the original failing Android phone if available. Keep web working. Smoke-test iOS when available.
- Work locally. Do not push, tag, publish, deploy, change signing identity, reset a family's data or upload screenshots, photos or device logs. The repository already automates releases on tags and web deployment on main.
- Track each work item as Pending, Reproduced, Fixed awaiting verification, Passed, Failed or Blocked. Keep implementing independent tasks if hardware is unavailable. Record the exact missing evidence. A test that never ran cannot pass.
- All numeric thresholds below beyond the existing tablet performance target are proposed acceptance criteria. Record actuals and explain deviations. Do not silently loosen a gate to make a build pass.

## 2. Incident register

| ID | Evidence | What remains to establish |
|---|---|---|
| A01 | The v0.4.0 download showed an invalid package during installation. | Exact installer error is unknown. Verify integrity, signing, ABI and upgrade path separately from runtime failures. |
| A02 | Earlier screenshots show force closures and a React Native JavaScriptException with TypeError undefined is not a function, module loaders, lazyInitializer and offset 1:499883. | Obtain the matching Hermes map. Three.js CommonJS calls process.emitWarning locally. The stack alone does not prove that function failed. |
| A03 | v0.4.5 at 19:21:21 reported java.lang.IllegalStateException, Didn't find a correct constructor for class wh1, through Expo SimpleViewManagerWrapper.createViewInstance and Fabric mounting. | Identify wh1 with the exact build mapping. GLView is a strong suspect. No v0.4.6 device result was available at review. |
| A04 | The installed StackRouter produced Home → MathIslands → Home → Science → Home → SocialScience → Home, seven entries. | Verify actual screen disposal, orientation and GPU memory on device. This is a separate defect from A03. |
| A05 | All 31 tests passed. Android checks mostly inspect strings or configuration. The APK workflow verifies signatures and never launches the app. | Add behavior tests and an installed release test before distribution. |
| A06 | Native canvas waits 120 ms. Its context-lost branch displays a rebuilding message indefinitely. Pausing the frame loop still mounts the canvas. | Exercise rotation, surface loss, backgrounding, startup cancellation and recovery. |
| A07 | The logger only warns in development. Several async saves and audio operations ignore completion. | Inject failures and establish whether any cause data loss, unhandled errors or stale UI. |

The errors are distinct. Do not attribute every tap failure to the graphics driver. Do not attach private screenshots to the repository.

## 3. Work order

| Priority | Work | Exit condition |
|---|---|---|
| P0.1 | Capture baseline, add diagnostics and reproduce A01–A03 | Build identity and evidence recorded for each attempted run |
| P0.2 | Verify native constructors and JS initialization | Release build reaches Home, all worlds and the first interaction |
| P0.3 | Fix navigation, rendering lifecycle and recovery | Repeated entry, exit, resume and failure tests pass |
| P0.4 | Protect bootstrap, checkpoints and completion | Delayed load, restart, upgrade and duplicate-action tests pass |
| P1.1 | Harden controls, media, profiles, settings and parent routes | Full interaction matrix passes |
| P1.2 | Automate release verification and profile performance | CI blocks broken APKs and tablet evidence meets targets |
| Final | Document results, unresolved risks and rollback | Release decision supported by evidence for the same candidate |

Start the first failing device flow and regression tests during P0.1. Extend them with each fix. Keep each change independently reviewable. Capture a before and after result for every reproduced crash.

## 4. P0.1 — Establish a reproducible baseline

1. Record Git SHA, lockfile hash, Node, npm, Java, Expo, React Native, Hermes, Three, Fiber, Expo GL, Gradle, Android plugin, SDK, NDK, build variant, ABI, minification, package version, versionCode and certificate fingerprint. Use the workflow's Node 22 and Java 21 as the CI baseline. Check the resolved dependency graph for incompatible peers or duplicate React and Three copies. Preserve the lockfile unless a targeted change is demonstrated.
2. Use an isolated clean checkout or disposable copy for prebuild. Never run a clean prebuild over uncommitted native changes. Keep generated native configuration reproducible through Expo config plugins. Run the existing checks and capture exit codes.

```sh
npm ci
npm run typecheck
npm run lint
npm test -- --runInBand
npm run build:web
npx expo export --platform android --no-minify --no-bytecode --output-dir "$ARTIFACTS/android-js"
npx expo prebuild --platform android --clean --no-install
(cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a --no-daemon)
```

Set ARTIFACTS to a fresh private directory outside the repository first. Use a separate x86_64 build for an x86_64 emulator. Match the existing signing workflow for the final candidate. A debug-signed release still runs release optimizations. Record which artifact was tested.

3. Verify the final APK with zipalign check mode and apksigner verify --verbose --print-certs. Inspect package, supported SDKs, version and ABIs using aapt2 or apkanalyzer. Compare the SHA-256 of the tested file with the distribution file. Test a fresh install on an empty test device and an in-place signed upgrade using seeded synthetic progress. If signatures differ, report the mismatch. Never uninstall the user's app as a workaround.
4. Select an authorized test device explicitly. Record model, Android version, ABI, screen dimensions, GPU if available, and installed version before every run. Example commands use a private artifact directory and the exact APK path.

```sh
adb devices -l
PKG=com.svkarthi.kidsutility
adb -s "$SERIAL" shell getprop ro.product.model
adb -s "$SERIAL" shell getprop ro.build.version.release
adb -s "$SERIAL" shell getprop ro.product.cpu.abilist
adb -s "$SERIAL" install -r "$APK"
adb -s "$SERIAL" shell dumpsys package "$PKG" | grep -E 'versionCode|versionName'
adb -s "$SERIAL" shell am force-stop "$PKG"
adb -s "$SERIAL" shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1
adb -s "$SERIAL" shell pidof "$PKG"
adb -s "$SERIAL" shell dumpsys meminfo "$PKG"
```

5. Start time-bounded logcat collection before launching on a dedicated test device. Include crash buffer, AndroidRuntime, ReactNativeJS, ExpoModulesCore, libc, EGL and ActivityManager. Restrict retained excerpts to this app and run. A PID-only filter can lose the fatal event after process death. Save the first exception, full cause chain, thread, preceding actions, process exit reason and timestamps. Detect an unexpected restart even if Home appears again. Keep tombstones or ANR traces only where accessible and relevant. Avoid clearing shared logs.
6. Reproduce with an unchanged v0.4.6 build first. Use historical artifacts if available, isolated from family data. Match the original v0.4.5 R8 mapping ID against the actual trace and artifact metadata before retracing. If the old map is missing, document that the class remains unidentified and collect a new matching APK/map pair. Never decode an old trace with a different build's map.
7. For each build preserve the R8 mapping, composed Hermes source map, JS bundle identity, native symbols when available, dependency manifest, relevant build flags, SHA and SHA-256 together in restricted storage. Verify symbolication on a controlled test failure. Keep maps and logs out of public release assets.

### Add useful local diagnostics

Replace the dev-only behavior in `src/core/monitoring/logger.ts`. Keep a bounded local history, for example 100 events and 128 KiB maximum, with rotation and redaction. Record session ID, build, time, route, action code, foreground state, orientation, renderer generation, first-frame status, storage phase and sanitized error category. Keep event recording cheap. Avoid per-frame writes. Persist a small last-attempt marker before risky native initialization and clear it after success or intentional exit. Treat an incomplete session as a clue, since process eviction can also cause it.

In `ErrorBoundary.tsx` provide child-friendly Retry and Home actions, with technical details behind the parent gate. Capture render, handler and async errors at their respective boundaries. Preserve default fatal error reporting. React boundaries cannot intercept Android process death. The logger must survive a failed database, avoid recursive errors and never block play. Exclude photos, URIs, names, free text, raw child input and secrets. Allow parent review and clearing. No remote telemetry or automatic sharing.

## 5. P0.2 — Resolve release failures

### A03 — Expo native view creation

- Inspect `plugins/withProguardRules.js`, `app.json`, generated Gradle settings, merged R8 configuration, mapping and packaged DEX. The reviewed local prebuild turned on release minification and included the custom keep rules. That confirms configuration generation only.
- Trace the exception to Expo's `ViewDefinitionBuilder.createViewFactory`. It looks for a public constructor accepting Context plus AppContext, then Context alone. The installed Expo GL `GLView.kt` extends TextureView. The ExpoView-specific consumer rule alone does not cover this class. The current broad rule covers all Expo modules.
- Retrace wh1 first when possible. Inspect the actual class and constructor signatures in the minified APK. If another view fails, fix that view's contract. Use a minimal internal scene with just GLView, then Fiber Canvas and a cube, then the production scene, then overlays, audio and photos. Keep test-only entry points out of the shipped app.
- Compare the same source with minification on and off as a diagnostic. Keep minification on for acceptance. Verify the existing broad rule before narrowing it. Test a targeted rule for the confirmed class and exact public constructor. Retain the broader rule temporarily only with evidence, size impact and a follow-up. Verify two clean prebuilds produce exactly one rule block.
- If the constructor exists but instantiation fails, capture the nested exception. Check module registration, arguments and native dependency versions. Do not mask a native failure with a delay or JS catch.
- **Pass** when the actual optimized APK creates the required view and renders an interactive frame for every adventure on repeated cold and warm entries. A successful Gradle build alone is insufficient.

### A02 — Hermes and module loading

- Inspect `index.ts`, `metro.config.js`, `RootNavigator.tsx` and transitive imports. Symbolicate the earliest JS frame with the matching release map. Distinguish module evaluation from scene rendering and event handlers.
- Verify Metro resolves Three to a single compatible ESM instance in Android and web. Inspect the actual release dependency graph and bundle in addition to the unminified export. Fail the existing grep check if no JS file was produced. Verify the CommonJS warning path is absent.
- The current process shim runs after static imports. If a compatibility patch is still essential, load it in an explicit earliest bootstrap module before the affected dependencies and test import order. Prefer removing the need for a global no-op when proven safe.
- Test every lazy screen on Hermes. Inject a rejected import and a render exception separately. A rejected React.lazy promise can remain cached. Make retry create a fresh loader when recoverable, cap retries and offer Home without reloading the failed feature.
- **Pass** when each tile, shortcut, search hit, recent item and parent route works offline in the installed build. Deliberate errors must leave the launcher usable.

## 6. P0.3 — Navigation, renderer ownership and recovery

### Fix navigation before tuning memory

Review `src/core/navigation/RootNavigator.tsx`, `src/core/screens/HomeScreen.tsx`, `src/features/discovery/DiscoveryScreen.tsx` and `src/features/mathIslands/{navigation,screens}`.

1. Write a failing test with the installed StackRouter and the seven-entry sequence in A04. Add a rendered navigation test with real router state. Cover both the root and nested stacks.
2. Centralize typed return-to-Home behavior. Pop to the existing root Home when present. For direct links without Home, replace/reset to exactly one Home. For normal nested returns pop to the existing Village. Avoid blindly navigating to an earlier route with a new stack entry. Keep Settings → Parent Area → guided play returns intentional.
3. Specify destinations for every close button. The roof completion Home branch currently calls goBack and Explore navigates to Village. Verify the rendered labels, route and back history agree. Android Back dismisses the top modal first, returns from Mission or Build to Village, then returns from Village to Home. Discovery should close the active sheet before exiting the world. Back from Home must never reveal an old game.
4. Validate route parameters and mission IDs against the catalogue. Cover `kidsutility://island-builders`, the legacy `math-islands` alias, direct mission and build routes, `wild-wonders`, `town-trails`, invalid links and repeated links. Handle missing navigation parents safely. Enforce the parent gate on direct `parent` links as well as Settings. Prevent duplicate navigation from rapid taps and release any lock on cancellation or failure.
5. Count mounted routes, active visits, Back handlers, orientation locks, canvases, frame loops, input listeners and audio sessions in test builds. Verify the on-screen destination and counts after 20 rounds of opening all three adventures in sequence and returning Home after each. At rest on Home expect one root entry, zero adventure canvases, zero active game loops and no game input or narration.

### Give the 3D surface one owner

Work in `MathIslandsCanvas.native.tsx`, `MathIslandsCanvas.web.tsx`, `sceneGeometry.tsx`, `MathIslandsNavigator.tsx`, Village, Mission and Discovery. Keep rendering separate from mission logic.

- Replace the 120 ms timeout with actual readiness signals. Require active app, focused route, valid nonzero layout and settled navigation. Handle initial screens with no transition event. Coordinate orientation requests once per active adventure, including rejection, rapid exit and restoration of the previous policy. Avoid waiting forever for a lock that a tablet ignores.
- Allow at most one live gameplay renderer. Choose either one stable shared surface per adventure or explicit release before mounting the next. Never leave a hidden Village animating under Mission. A paused canvas can retain native resources. Defer mounting behind a first-launch avatar picker or direct card activity when the world is unnecessary.
- Implement an explicit lifecycle with idle, waiting, mounting, first frame, running, paused, recovering, failed and disposed states. Give attempts a generation ID. Ignore late callbacks from an older route. Cancel timers, subscriptions, frame work and input on blur or disposal. Reset physics delta after resume. Handle background, lock, unlock, notification shade, rotation, resized windows and surface recreation.
- Confirm readiness only after scene content has rendered. Canvas onCreated alone is insufficient. Expose a stable readiness marker to automation after a real frame and require a visible response to input. Cap loading time, for example 10 seconds on target hardware, with a bounded retry and an exit. Measure the actual distribution.
- Validate which events the native Fiber adapter emits. A browser webglcontextlost listener alone is insufficient for Android. Add surface recreation and first-frame timeout handling. Test web context loss and restoration separately. Remove listeners, dispose app-owned textures, geometry and materials once, and leave framework-owned objects to the framework. Avoid disposing shared cached objects still in use.
- Replace the indefinite rebuilding screen. Freeze input, preserve puzzle state, retry once at low graphics quality, then offer Retry and Home. If initialization killed the process, start safely at Home and offer a deliberate retry. Never auto-reopen a repeatedly failing world. Keep the map, card activities, settings and parent area usable where they can run independently of GL.
- Verify overlays, avatar picker and help pause interaction without losing the current puzzle. On recovery restore safe player position, camera and progress without granting an extra reward. Add injected failure tests for a never-ready surface, lost context, late completion after exit and consecutive failures.

## 7. P0.4 — Protect saves, restart and upgrades

Review `App.tsx`, `src/core/store/index.ts`, `src/core/storage/database.native.ts`, the math repository variants, slice, selectors, Village, Mission, Build and `src/features/discovery/model.ts`.

| Risk to verify | Implementation and proof |
|---|---|
| SQLite hydration runs asynchronously after the shell mounts | Introduce explicit loading, ready and recoverable error states. Keep unrelated routes usable. Queue or disable dependent actions until hydration finishes. Simulate a delayed load and immediate tile, quick action and deep link. A late read must never replace newer play. |
| Failed load falls back to a fresh snapshot | Distinguish first run, malformed data, incompatible schema and transient I/O. Preserve the original data, validate and migrate known versions. Never overwrite unreadable progress with defaults. Provide retry and parent-controlled recovery. |
| A render's miState can be stale after dispatch | In MissionScreen inspect persistCheckpoint, advanceAfterCorrect and handleFinishRoof. Compute the next state once or read the post-reducer state in a thunk/listener. Save the same result, checkpoint, mission flags, roof, unlocks and landmarks shown on screen. Kill the process immediately after acknowledged completion and compare the restored state. |
| Roof reward may be written before final selection | Verify INSERT OR IGNORE does not freeze an earlier color. Choose a single finalization point or explicitly update the chosen color. Test each roof option, restart at roof selection and restart after confirmation. |
| Fire-and-forget writes can reject or race | Preserve the existing write queue. Handle each rejected promise, serialize reset with writes, bound retries and prevent stale snapshots after reset. Use one atomic transaction per logical completion. Coalesce unnecessary full-history rewrites and measure queue depth. |
| Double taps or interrupted commits duplicate progress | Make completion idempotent by stable puzzle/mission IDs. Test two quick answers, repeated Next, interrupted transaction, replay, concurrent Back and force-stop before and after commit. Restored state must be either the previous valid checkpoint or the complete new one. |
| Separate storage paths can diverge | Check SQLite for Island Builders and Redux Persist/AsyncStorage for both Discovery books and settings. Validate active mission, step bounds, cards and completion timestamps. Verify persistence after immediate backgrounding. Keep existing keys and schema compatibility. |
| Profile and reset scope unclear | Document which state is shared and which belongs to a profile. Verify switching younger/elder, restarting and changing photos. Never silently split or merge existing progress. Confirm reset wording matches affected data and cancellation changes nothing. Use synthetic test profiles only. |

Test empty, populated, legacy, malformed and unavailable storage. Include missing checkpoint fields, invalid mission IDs, write failure, database busy, storage full and migration failure via test doubles or isolated fixtures. Run real SQLite on Android as well as mocked failure tests. Verify the web repository implements the same logical contract. Do not claim a save succeeded until durable. No destructive reset as an automatic fallback.

## 8. P1.1 — Inputs, optional services and child experience

- **Touch** — In TouchControlsOverlay, inputState and physics verify independent pointer IDs for movement, camera and Jump. Hold joystick while jumping and rotating. Test pointer cancellation, interrupted drag, finger crossing over buttons, simultaneous presses, assisted travel, collision, falling and safe respawn. Clear held input on overlay, puzzle, blur, lock and resume. Jumping across a gap cannot solve a puzzle.
- **Audio** — In audio/sfx.ts handle seekTo rejection and sequencing before play. Prevent stale playback after mute, blur or release. Call releaseSfx when ownership ends and check disposal under rapid entry. In narration.ts handle the actual async stop contract, stop previous speech and avoid stale prompts. Test missing offline voice, unavailable audio, denied haptics and rapid mute. Visual prompts must always work.
- **Photos** — In ParentAreaScreen and avatar rendering test denied and limited permission, cancellation, missing file, unsupported image, large image, switching profiles, replacement and removal. Bound decoded texture size. Verify the current file API on device. Keep the default avatar on failure and clean up only app-owned files no longer referenced. Never depend on a temporary picker URI after restart.
- **Launcher** — Test first run, font failure, light/dark theme, search/no results, recents, quick actions, profile selection, empty plugin registry, repeated taps and interrupted transitions. Every visible action needs a result or an understandable disabled state.
- **Accessibility** — Test larger text, TalkBack labels, reduced motion, sound off, finger reach, safe areas and hardware Back on narrow phones and the tablet. Keep adult metrics, stack traces and internal subject names off children's screens. Verify every path offline after a fresh install.

## 9. Required regression matrix

Use real controls and explicit assertions. Use disposable fixtures for destructive tests. Record the route, expected result, actual result, build hash, device, run count and evidence for every row. Do not mark a route passed merely because the process exists.

| ID | Exercise | Required outcome |
|---|---|---|
| T01 | Fresh install, offline cold start and 10 force-stop/relaunch cycles | Home interactive each time, no stuck splash, default profile and settings valid |
| T02 | Upgrade from a compatible prior signed build with saves | Install succeeds without clearing data. Checkpoints, stars, avatar and settings survive |
| T03 | Each tile, quick action, search, recent item and valid deep link | Correct destination and selected mission. First interaction works. No duplicate screen |
| T04 | Island Builders first launch, avatar confirm, walk, camera, Jump, Action, map and Build | Visible movement and usable controls. Placement persists. Back returns correctly |
| T05 | First bridge, put down both loose planks, kill/restart before answering, wrong answer, hint, correct answer, crossing, all three gaps and roof | Exact puzzle restores. One reward and selected roof persist. Home and Explore go to intended destinations |
| T06 | All 12 Island Builders story missions, practice, festival, replay and decorations | All stages reachable. Correct evaluation, progression and no duplicate unlocks. Exercise every interaction type |
| T07 | Wild Wonders and Town Trails separately, map, clue, incorrect card, replay audio, correct card, restart mid-round, three matches and next mission | Card shuffle remains valid. Exact step resumes. One star per mission. Other adventure unchanged |
| T08 | Enumerate both Discovery catalogues and complete every mission using its real cards | Verify each ID maps to the correct stop, title, prompts, star and replay. Test the final completed catalogue |
| T09 | Settings, parent gate cancel/success, direct parent link, guided play, profile, photo, reset cancel and confirmed fixture reset | No gate bypass, cross-profile photo leak, stale progress or unexpected deletion |
| T10 | 20 full three-game entry/exit rounds, double taps, Back during loading and fast game switching | 60 exits to a single Home. No retained gameplay loop, crash, unexpected restart or stuck orientation |
| T11 | Rotate both ways, background/resume 10 times, lock/unlock, resize and interrupt while loading or saving | No black surface, frozen input, huge physics step, repeated speech or lost acknowledged save |
| T12 | Inject rejected import, render throw, GL timeout/loss, storage failure and missing assets individually | Expected recovery, bounded retries, usable Home and sanitized parent diagnostics |
| T13 | Invalid or outdated route, checkpoint or catalogue entry | Safe destination with no loop or silent progress reset |
| T14 | Cold start in airplane mode, no TTS, sound off, reduced motion, large text and long session | Fully playable offline. Controls reachable and no blocked activity |
| T15 | Release tablet benchmark and memory soak below | Measured frame, memory and stability gates pass |
| T16 | Web production export and browser smoke, iOS smoke where available | Launcher, three entries, Back, save and resume work. Record unavailable platforms explicitly |

## 10. P1.2 — Automation and release workflow

### Test layers

1. **Jest** — Keep generator, evaluator, physics, progression and plugin tests. Add router state, route validation, recovery state machine, stale events, migration, hydration race, duplicate commit, discovery shuffle, full catalogue and storage contract tests. Use deterministic seeds. Test failure branches explicitly.
2. **React Native Testing Library** — Render Home with real Redux and navigation. Press each tile, search result, shortcut and recent item. Exercise loading, denial, cancellation, retry, Home and Back. Mock only native boundaries where necessary. Assert state and visible results. Avoid tests that merely search source files for an error boundary or configuration string.
3. **Android installed build** — Add version-pinned Maestro flows under `.maestro/` or equivalent instrumentation. Provide runnable scripts, prerequisites and expected outputs. Retain existing IDs such as `plugin-tile-math-islands`, `plugin-tile-Science`, `plugin-tile-SocialScience`, `mi-avatar-confirm`, `mi-home-button`, `mi-map-button`, `mi-action-button`, `mi-jump-button`, `mi-next-stage` and `mi-roof-explore`. Add missing IDs for Home ready, world ready, discovery cards, correct feedback, resume, star and recovery. Confirm selectors in the installed app. Never expose internal IDs as spoken labels.
4. **Graphics and multitouch** — Verify on real hardware. A control overlay can be visible over an empty canvas. Use a rendered scene check plus an actual movement or puzzle state change. Pair frame counters with visual inspection. If automation cannot reliably perform simultaneous gestures, retain an explicit physical test. Do not fake a passing readiness flag.

### Minimum blocking smoke run

Perform this before expanding coverage. Each step fails on unexpected process death, restart, ANR, fatal log, recovery screen during normal play, timeout or empty surface.

- Install the minified build, launch offline and wait for usable Home. Open Settings and return.
- Open Island Builders, choose avatar if prompted, wait for an actual frame, move or jump, open the map and enter the first bridge. Place a plank and verify the count changes. Return Home and verify the game is gone.
- Open Wild Wonders, explore, start an activity, make a match and verify the clue advances. Return Home. Repeat for Town Trails. Confirm progress is independent.
- Reopen each game from a shortcut, background/resume once, verify interaction and return. Restart the process intentionally and verify saved progress.
- Use bounded condition waits instead of sleeps. Capture the first failure before retries. A rerun must not erase an intermittent failure.

### CI changes

| Trigger | Required jobs and artifacts |
|---|---|
| Pull request | Existing checks in `.github/workflows/ci.yml`, behavioral tests, validated Android export, clean prebuild, generated rule assertions, minified emulator-compatible APK and installed smoke suite. Cache by lockfile/toolchain. No signing secrets in untrusted jobs |
| Scheduled or manual extended run | Full regression matrix where automatable, repeated navigation, fault injection, rotation, persistence, upgrade and memory trend. Keep injected faults and fixture loaders out of distribution builds |
| Release candidate | In `.github/workflows/android-build.yml` verify alignment, signing, ABI, mapping, packaged constructor and bundle. Retain the candidate privately for ARM64 testing. Require evidence for the exact final signed APK hash before release. Separate build/test from publication and prevent tag-only bypass |

- Build a minified x86_64 variant for x86_64 CI emulators when needed. Confirm graphics support with an actual rendering probe. If the emulator lacks working GL, report the failure and use a capable runner. An emulator pass cannot establish ARM64 tablet readiness.
- For the signed ARM64 artifact use a connected compatible device or a controlled manual verification gate linked to that SHA-256. Re-signing, rebuilding or changing code invalidates prior candidate evidence. Reject a missing or mismatched signing identity for distribution. Clearly distinguish internal debug-signed artifacts.
- Keep test artifacts private and scrubbed. Preserve concise results, first-failure logs, screenshots with synthetic data, test timing, tool versions, source maps, mapping and checksums. Set retention sufficient to diagnose supported builds. Ensure the workflow fails on zero tests, absent APK, missing map, no emulator, timeout, failed assertion or crashed process. Prove blocking with one deliberately failing test on a disposable branch or local workflow simulation.
- Provide one documented local command per test layer and a way to run the smoke suite against an already-built APK. Avoid making every edit dependent on a full native build. Run the full candidate checks before sign-off.

## 11. Tablet performance and endurance

Use the Galaxy Tab S10 FE in landscape, release mode, offline, without a JS debugger. Record Android version, refresh rate, thermal conditions, preset and actual render buffer size. Include the original phone as a separate result if available.

1. **Startup** — Measure 10 cold launches and 10 warm entries per adventure. Record median, p95 and maximum to Home interactive and first usable frame. Proposed tablet budgets are p95 within 5 seconds to Home and within 5 seconds from tile to usable world after any required selection. Separate human input time. Report every timeout.
2. **Frame pacing** — Run the same 10-minute exploration, puzzle and festival route at full resolution and 75% linear resolution. At full panel size compare 2304 × 1440 and 1728 × 1080. Verify effective buffer size, UI resolution and tap accuracy. Measure actual GL frames, p95 frame time, worst stall and time below 30 FPS. Target sustained 30 FPS or better at the chosen default. Flag repeated stalls above 250 ms. Exclude deliberate pauses and record loading separately. Do not rely on UI-thread FPS alone.
3. **Memory** — Warm up with five complete rounds. At Home after identical settling intervals record total PSS, native heap, graphics memory where available, number of contexts, frame loops and listeners. Sample again every five rounds through 20 additional rounds. Compare early and late medians. Investigate a rise over 15% or continuing growth across repeated runs. Require no retained game owner on Home and no unexplained monotonic growth. Do not force garbage collection to hide leaks.
4. **Soak** — Spend at least 30 uninterrupted minutes alternating all games, map, avatar, puzzles, Build, parent area, lock/resume and rapid exits. Confirm zero crashes, ANRs, black screens, stuck input, stale narration or lost acknowledged progress. Reopen from a cold process and compare saved state.
5. **Optimize from evidence** — Profile before changing quality. Check per-frame allocations, geometry/material reuse, draw calls, texture sizes, lighting, transparent surfaces, unnecessary Redux updates and full-history writes. Recheck low, default and high presets. Keep the interface legible and full 3D playable. Repeat measurements after changes.

## 12. Delivery, release decision and rollback

Deliver the following in the repository without publishing.

- [ ] Small, reviewable fixes with exact affected files, verified cause or remaining hypothesis, before/after evidence and regression test for each incident.
- [ ] Unit, integration and Android flows, dependency pins, local scripts, CI gates and a troubleshooting guide for reproducing crashes and matching maps.
- [ ] Updated README and DEVELOPMENT_PROGRESS.md with accurate device status and instructions for install, upgrade, test, recovery and collecting sanitized diagnostics.
- [ ] A new `docs/stabilization-report.md` with the evidence table below. Record concrete exceptions and test IDs. Separate emulator results from physical results and synthetic failures from observed crashes.
- [ ] A private candidate artifact manifest with APK hash, application ID, versionCode, version, ABI, signing fingerprint, Git SHA, R8 map ID, Hermes map identity and test results. No private keys or device identifiers in version control.

| Test or incident | Build and device | Steps and runs | Expected vs observed | Status | Evidence or blocker |
|---|---|---|---|---|---|
| A03 / T03 | Fill in actual candidate | Each tile to first interaction | Record exact result per adventure | Pending | Matching map and device trace |
| T10 | Fill in actual candidate | 20 rounds | Record route and resource counts | Pending | Navigation and memory samples |
| T15 | Galaxy Tab S10 FE | Benchmarks and 30-minute soak | Record timing, memory and stability | Pending | Physical test required |

Expand the report to all A01–A07 and T01–T16. Include test commands, failures, fixes, reruns and any remaining unverified paths. Record the shortest reproducible route from a clean Home to a completed bridge and a saved star in each other adventure.

### Decision rules

**Hold** if any launch, install, navigation, renderer, save, parent-gate or core play failure remains, any normal flow requires recovery, the final APK differs from the tested artifact, or required Android evidence is missing. Do not average away intermittent failures. Mark a missing tablet run as pending hardware verification. If the historical map is unavailable, keep historical attribution explicitly unresolved and assess the current release on its independently verified evidence.

**Ready for owner review** only after all mandatory Android flows, supported upgrade, actual ARM64 smoke, tablet endurance, performance and regression checks pass on the candidate. Report web and iOS separately. Do not publish automatically.

**Rollback** — Preserve the last independently verified APK, source revision, signing identity, maps and migration fixtures. If no verified version exists, hold distribution. Revert the smallest offending change on a repair branch, retain backward-readable saves or provide a tested forward migration, rebuild with the same signing identity and a higher versionCode for an installed update, and rerun the affected matrix plus full smoke. Never require uninstalling or wiping progress to recover.

### Final response expected from Antigravity

Summarize what failed, what was changed, what was proven on the actual Android release, what remains uncertain and the release decision. Include the APK hash, tested devices, first-frame results, test counts, 20-round navigation outcome, 30-minute soak result, progress recovery and the report path. If blocked, state the exact missing prerequisite and which steps remain. Avoid claiming stability from compilation, screenshots of Home or Jest alone.
