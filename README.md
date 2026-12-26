# Kids Utility

Kids Utility is an offline-first, 3D exploration and learning app designed for two siblings (**Younger Explorer** and **Elder Explorer**), featuring **13 independent adventures**, **111 story missions**, a real-time 3D **Construction Yard** with an articulated JCB-style Backhoe and 8 free construction machines, **14 customizable vehicles**, **4 free companions**, a **Dream House**, a **Garage**, **English & Tamil** support, and a parent-gated **Parent Dashboard**.

## Adventures (13 Sub-Apps)

1. **Island Builders** (12 story missions + 5 bonus + Train Festival) — 3D bridges, village building, and hands-on number adventures.
2. **Wild Wonders** (12 story missions + 5 bonus) — 3D nature island with picture clues and hands-on discovery.
3. **Town Trails** (12 story missions + 5 bonus) — 3D neighbourhood trails, maps, and community journeys.
4. **Mega Builders** (Unlimited 3D Construction Yard + 6-stage Guided Playground Project + 6 Building Missions) — Drive & operate an articulated JCB-style Backhoe (front shovel, rear digger, auto-stabilizers, third-person & cabin camera) and 7 more free construction machines.
5. **Pirate's Treasure** (6 missions) — Word-tile clues & phonics treasure hunts in a 3D Pirate Cove.
6. **Chola Kingdom** (6 missions) — Tamil Uyir/Mei/Uyirmei tile crafting at a 3D Chola Gopuram.
7. **Robot Factory** (6 missions) — Safe visual command sequences in a 3D Robot Factory.
8. **Secret Agents** (6 missions) — Pattern & logic clues at 3D Spy HQ.
9. **Galaxy Explorers** (6 missions) — Planets, solar system ordering & space missions at a 3D Space Pad.
10. **Happy Farm** (6 missions) — Water-channel irrigation & seasonal growing at a 3D Farm Barn.
11. **Mini Tycoon** (6 missions) — Rupee coin till & change-making at a 3D Market Stall.
12. **Magic Studio** (6 open creative missions) — Zero wrong-answer creative studio with framed art for the Dream House.
13. **Turbo Racers** (6 missions) — Clocks, measurement & speed challenges at a 3D Race Arch.

## Technology Stack

Preserves the architecture of `../daily-utility` (read-only reference):
- **Expo SDK 58** · **React Native 0.88.1** · **React 19.3.0** · **TypeScript ~6.0.3**
- **Three.js 0.188.0** · **React Three Fiber 9.8.2** · **Expo GL 58**
- **React Navigation 7** (native stack) · **Redux Toolkit 2** · **Redux Persist**
- **Platform-split persistence**: `expo-sqlite` on Android/iOS, browser storage on web (zero SQLite in web bundles)
- **Offline-first**: zero ads, zero purchases, zero telemetry, zero required network calls

## Commands

```sh
npm install
npm run start                  # Start Expo dev server
npm run android                # Run Android native build (requires Android SDK / device)
npm run ios                    # Run iOS native build (requires Xcode)
npm run web                    # Start web dev server
npm run build:web              # Export production web bundle to dist/
npm run typecheck              # TypeScript strict check
npm run lint                   # ESLint (Expo + React 19 rules)
npm test -- --runInBand        # Run all 8 Jest suites (51 tests)
```

### Android Smoke Test (Maestro)

With a signed release APK installed on a connected Android device or emulator:

```sh
maestro test .maestro/smoke-android.yaml
```

## Parent Area

Tap the **Settings** gear on Home → **Parent Area** (protected by a 3-second hold + adult gate) to:
- View 7-day summaries (active time, independent solves, coin balance) per explorer
- Switch instruction language (**English** / **தமிழ்**) and practice band (**Auto / 1 / 2 / 3**) per explorer
- Configure optional session or daily play limits
- Assign local on-device explorer photos (stored strictly on-device, never uploaded)
- Migrate earlier v0.5.x Island Builders progress to either explorer

## Pending Physical Device Items

- Physical **Samsung Galaxy Tab S10 FE** and Android phone release APK verification (no `adb`/`emulator` attached on this workstation)
- Bundled English/Tamil voice recordings (currently using offline `expo-speech` fallback + visual prompts)
- 2 child playtesting sessions (tracked in `docs/expansion-progress.md`)
