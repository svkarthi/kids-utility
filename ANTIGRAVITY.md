# Kids Utility · Antigravity Helium development brief

Preserve three independent Home plugins. Treat subject names and Math Islands in the original specification as internal terminology. Use only the adventure names in visible labels, accessibility text, spoken prompts and search results.

| Adventure | Internal route | Activities |
| --- | --- | --- |
| Island Builders | MathIslands | Repair bridges, grow gardens and run the train. |
| Wild Wonders | Science | Discover plants, wildlife, weather and materials. |
| Town Trails | SocialScience | Explore neighbourhoods, local geography and journeys. |

Keep all three available from first launch. Reuse the village and tablet controls. Keep progress independent and preserve storage identifiers across renames. Each new adventure has its own plugin, mission catalogue, star collection and resume point. The original game design below applies to Island Builders. Work in the kids-utility project root. This is a development assignment. Deliver runnable code, tests and setup instructions. The complete game design follows the implementation checklist in this file.

## Working agreement

- Inspect the current workspace and any local instructions before editing. Preserve existing work. Use ../daily-utility as a read-only architecture reference. Never modify it or require it at runtime.
- Review its package.json, App.tsx, index.ts, tsconfig.json, Metro configuration, src/core/plugins/types.ts, src/features/registry.ts, one feature plugin, navigation, storage and store bootstrap. Match its conventions and compatible package versions. If the sibling is unavailable, use the stack and contracts below and document differences.
- Give Kids Utility independent package and application identifiers, icons, database and persistence keys. Document provisional IDs. Do not copy credentials, signing files, analytics, production service IDs, user data or unrelated native plugins. Do not publish or deploy.
- Build original block-style artwork. Build a fully 3D, free-roaming world inside the existing React Native host. The primary target is the Samsung Galaxy Tab S10 FE in landscape. Implement a third-person follow camera, virtual joystick and jump button. Keep the child experience offline. No external game service, remote assets or backend required.
- Follow the phases in order. Get the bridge playable end to end first. Continue through all phases unless explicitly assigned a smaller scope. Record playtesting as pending when no child is available. Never invent feedback.

## Implementation checklist

### 1. Create the host

- [ ] Bootstrap Expo with npm and a committed lockfile. Configure TypeScript, aliases, Jest and ESLint. Provide start, android, ios, web, build:web, test, typecheck and lint scripts.
- [ ] Implement providers, theme, Home, Settings, typed navigation, persistence bootstrap and error recovery. Register Math Islands through SUB_APPS. Home must render from plugin metadata and remain usable with an empty registry.
- [ ] Verify opening from the tile, quick action and search. Android Back returns to the launcher from the village. Show only earned landmarks on Home. Keep learning metrics in the parent area.

### 2. Validate 3D controls and deliver the first playable mission

- [ ] First build a small 3D test scene with an explorer, slope, obstacle, platform and bridge. Verify simultaneous steering, camera rotation and jumping. Test assisted travel and safe respawn before scaling up the world.
- [ ] Record the tested dependencies, device or emulator, graphics preset and frame timings. If physical hardware is unavailable, continue development and mark tablet verification pending.

- [ ] Implement the engine independently of rendering. Use stable puzzle IDs and a seeded generator. Separate a wrong mathematical answer from an invalid touch or cancelled drag.
- [ ] Implement the sequence Village → Bridge → Answer → Crossing (repeat for three gaps) → Roof choice → Village. Make the first example deterministic. Support tap-only play, hints, replay and reduced motion.
- [ ] Save the active puzzle and reward state. Verify a cold restart after placing both loose planks at the first gap, before answering and another after the roof choice. Show the restored scene on both occasions.

### 3. Expand and verify

- [ ] Implement all 12 missions, adaptive practice, festival, decorations and parent view described below. Use shared mission definitions and evaluators. Avoid duplicating game rules across screens.
- [ ] Include local spoken prompts and a mute control. If narration assets are unavailable, keep visual prompts fully playable and explicitly list missing recordings. Start with English and keep Tamil localization possible.
- [ ] Test generator bounds, every mission evaluator, hint handling, progression, resume, duplicate rewards and launcher integration. Use automated tests for logic and manual checks for interaction quality.

## Completion and reporting

Run these checks from the Kids Utility root after installing dependencies. Fix failures and rerun affected checks.

```sh
npm run typecheck
npm run lint
npm test -- --runInBand
npm run build:web
```

Run Android on an available emulator or device. Smoke-test web and iOS where available. Distinguish passing checks, failures and checks that could not run. Add a README with prerequisites, run commands, project structure, how to register another plugin and how to add a mission. Report files changed, playable features, test results, outstanding issues and the shortest route to try the bridge. Do not mark placeholders or untested device behavior complete.

---

# Math Islands · Kids Utility game plan

Proposed first sub-app for ages 6+, starting with one local player. The child builds a floating village by helping its inhabitants. Each action changes a quantity the child can see. The long-term goal is to connect four islands and put a working train on the completed track.

## First five minutes

1. Open Kids Utility and tap Math Islands. Choose a block-built explorer and a scarf colour. A little square bird lands beside a broken bridge. Show a pulsing joystick and a tappable bridge marker. Let the child walk over or tap to approach without any reading.
2. At the bridge, tap the glowing planks or the action button. Three planks are already laid. The bird rolls in two more. A hand demonstrates tapping one loose plank. The child taps the other. Each plank snaps into a gap and lights up as it is counted.
3. Ask “How many planks now?” Show 4, 5 and 6 as large buttons with dot patterns. Tap the speaker to repeat. On 4, gently highlight the uncounted plank and let the child count again. On 5, briefly show 3 + 2 = 5 while the explorer walks across.
4. At the next gap start with two planks and add two. Fade the hand prompt. At the third gap let the child predict the total before placing planks, with a visible “Show me” option.
5. The bird brings a roof piece. Choose a roof colour and place it on the village station. Offer “Finish” and “Explore”. Reopening shows the same roof and repaired bridge.

The first session tests whether the child understands joining quantities. If counting is hard, offer a short game matching one seed to each flowerpot within 5. Allow a parent to choose any island for guided play.

## World and controls

Build a real-time 3D village with original block-built characters, solid terrain, walkable bridges and visible construction. Use a perspective camera and allow free movement around buildings. The child can walk behind the station and see the roof they chose from any angle. Keep the avatar and world three-dimensional during puzzles.

### Samsung Galaxy Tab S10 FE controls

Use the [Samsung Galaxy Tab S10 FE](https://www.samsung.com/in/tablets/galaxy-tab-s/galaxy-tab-s10-fe-blue-128gb-sm-x520nlbains/) as the primary test device. Its 2304 × 1440 panel provides a 16:10 landscape reference. Size controls in logical units using the current window. Test both landscape orientations with fingers alone. Check that a child can reach Jump and Action without covering the puzzle or changing grip.

Prefer landscape while Math Islands is active. Restore the host orientation policy on exit. Adapt to available window dimensions, safe areas and split-screen resizing. Keep controls within thumb reach and clear of Android navigation gestures.

| Control | Behaviour |
| --- | --- |
| Left virtual joystick | Move relative to camera heading. Use a small dead zone and scale from walking to running with displacement. Turn the avatar toward travel. |
| Right-side swipe | Orbit the third-person camera horizontally and clamp vertical tilt. Follow smoothly from above and behind. Shorten the camera arm near walls and gently recenter after movement resumes. Provide a recenter button. |
| Jump button | Large bottom-right button. Jump from the ground with gravity and land on solid surfaces. Holding must not trigger repeated jumps. Allow small ledges to be crossed automatically. |
| Action button | Highlight the nearest reachable object and show its icon. Tap to collect, talk, place or start. Never activate through walls. |
| Assisted movement | Tap a marked destination to follow a safe route. Joystick input cancels auto-walk. Every learning objective must be reachable without precise jumps or manual camera control. |
| Home and pause | Pause movement, save and return to the launcher on Home. Resume from the last safe location. |

Track each touch independently so a child can keep walking while jumping or looking around. Ignore camera swipes starting on controls. Clear held inputs on touch cancellation, app backgrounding, navigation and puzzle entry. Restore a fallen character to the last safe ground without losing progress or awarding items again.

When a puzzle starts, stop walking, hide movement controls and frame all relevant objects in the scene. Provide large tap targets and optional drag-to-snap. Keep numerals and prompts readable in a screen overlay. Restore the follow camera after completion. Reduced motion disables camera bob, shake and sweeping transitions.

A typical 5–8 minute visit includes a familiar warm-up, two or three new puzzles, one variation and a building choice. End sooner at any checkpoint. Offer a small free-build plot with snap slots for earned trees, roofs, lamps and benches. Allow unlimited rearrangement. No lives, streak penalties, purchases, chat, ads or public profiles.

## Four islands and 12 launch missions

Each mission is a reusable scene with several number combinations. The examples below show the intended progression. Start with objects, then pictures, then symbols beside familiar objects. Keep counting tools available throughout.

| Island | Mission 1 | Mission 2 | Mission 3 |
| --- | --- | --- | --- |
| Bridge Bay (+) | Join planks within 5, e.g. 3 + 2 | Combine two train carriages of passengers within 10, e.g. 4 + 3 | Complete a ten-slot track, e.g. 6 + ? = 10 |
| Orchard Hill (−) | Pick 2 of 5 apples and count what remains | Unload 3 of 8 crates from a wagon | Compare rows of 7 and 5 trees by pairing them to find the difference |
| Garden Grove (×) | Plant 2 flowers in each of 3 beds | Build 4 equal rows of 2 fence blocks | Choose which layout shows 3 groups of 5, then count 5 + 5 + 5 |
| Picnic Port (÷) | Give 6 berries equally to 2 birds | Share 12 biscuits among 3 picnic tables | Pack 12 shells into bags of 3 and count bags |

After all four landmarks are repaired, run a train festival. Collect 4 red and 2 blue tickets, let 2 of the 6 riders get off, arrange 2 carriages of 2 riders, then share 8 snacks between the 4 riders. Replay with new quantities. Keep each stage solvable independently.

### Progression and rewards

- Start at Bridge Bay. Complete the missions left to right, then continue down the table. Each mission has three puzzles. The three bridge gaps together form the first mission. Save between puzzles so a child can finish later.
- A correct solution, including a guided one, completes the puzzle. Completing a mission grants one unique building piece and opens the next mission. Completing the third mission on an island repairs its landmark. The fourth landmark unlocks the festival. Replaying a mission keeps existing unlocks and decorations.
- Keep story progress separate from practice difficulty. The two-visit rule below adjusts future practice within a skill, never access to the next story mission. A parent may preview any locked mission in guided practice without changing story progress or replacing a story checkpoint.
- A visit begins when entering from the launcher and ends on explicit exit. Restore the visit ID after an interrupted session. In the parent report, count a first-try answer without help as independent. Count retries, worked demonstrations and requested hints as supported. Replaying spoken instructions or using accessible controls is neutral.
- For festival variants choose the carriage count and riders per carriage first. Their product is the remaining rider count. Add the departing riders to obtain the initial ticket total and split it across two colours. Multiply remaining riders by snacks per rider to obtain the snack pile. Keep tickets within 20 and snacks within 12. Show each stage’s starting quantities even after a restart.

### Teaching rules

- Addition and subtraction form the main path. Extend to 20 using two ten-frames only after practice within 10. Include zero. Never generate a negative result.
- Introduce multiplication as equal groups once the child can count the total. Say “3 groups of 2” before showing 3 × 2. Start with groups of 2, then 5, then 3. Cap totals at 20. No tables drill required.
- Build division questions from a positive divisor and a whole-number quotient, multiplying to get the starting pile. Begin with 2 or 3 recipients and totals up to 12. Distinguish “how many each?” from “how many bags?” by highlighting the relevant unit. No remainders in v1.
- Check the arrangement as well as the total. For 6 berries shared between 2 birds, 4 and 2 prompts “Can we make both plates the same?” Highlight one berry to move. Finish only with 3 on each plate and none left over.
- First mistake invites recounting. Second offers an animated demonstration of one step. Then guide the child through the rest and offer a similar problem later. Award the same building piece for supported completion. Track support separately.
- Suggested starting rule per skill and range: advance after 4 of the last 5 distinct puzzles are correct on the first try without help, across at least two visits. After two consecutive supported puzzles reduce the range or restore objects. Never count retries as new evidence. Revisit a learned skill next session with different objects. Tune thresholds after observing play.
- Use large touch targets (at least 56 logical pixels), short spoken instructions, numeral and dot cues, replay, sound toggle and reduced motion. Bundle original voice clips locally, starting with generic instructions such as “Count them all”. Keep strings and clip IDs separate for English and Tamil. Avoid relying on colour or sound alone.

## Kids Utility implementation

Scaffold the host only if it is missing. Preserve existing project files. Use the sibling daily-utility project as a reference. Keep separate app identifiers, storage keys, assets and release configuration. Leave Daily Utility untouched.

| Area | Implementation |
| --- | --- |
| Host | Match Expo SDK 58, React Native 0.88.1, React 19.3 and TypeScript 6. Use npm, the same import aliases, Expo entry point and provider order where applicable. |
| Shared UI | Adapt src/core theme, Plus Jakarta Sans, safe areas, error boundary, Home launcher and React Navigation 7 native stack. Keep settings and parent controls in the host. |
| Registration | Define SubAppPlugin in src/core/plugins/types.ts and register mathIslandsPlugin in SUB_APPS in src/features/registry.ts. Add the typed MathIslands root route. Keep mission logic out of Home. |
| Launcher | Tile “Math Islands”, short title “Math”, completed landmark count, “Continue building” quick action, recent landmark and search by island or skill. Resolve Continue from saved state when opening. Never expose mistakes on Home. |
| 3D rendering | Three.js with React Three Fiber Native and Expo GL on Android and iOS. Use the web Fiber entry point on web. Load local GLB models or create original low-poly meshes in code. Use AnimationMixer for embedded clips. |
| Controls and overlay | React Native Gesture Handler and Reanimated for touch controls and interface transitions. Use SVG for icons only. Bundle audio locally with an Expo-compatible audio package. |
| State | Redux Toolkit 2 and typed hooks for active play and summaries. Redux Persist with AsyncStorage for preferences. Keep animation coordinates outside Redux. |
| Storage | Mirror Daily Utility’s shared expo-sqlite bootstrap and migrations on native and browser storage adapter on web. Use one game repository interface. Keep gameplay offline and omit unrelated permissions, accounts, cloud sync and telemetry. |
| Quality | Jest, jest-expo, React Native Testing Library, TypeScript and Expo ESLint. Android first, then web and iOS smoke tests. |

### 3D implementation and performance

- Isolate native and web canvas setup in platform-specific files under src/features/mathIslands/world/. Share scene, character controller, camera, collision and mission adapters. Load the renderer only when opening the game. Verify dependency peer ranges against the host React and Expo versions before locking packages. Test an Android development build early.
- Use a bounded fixed physics step for ground contact, slopes, wall collisions and jumps. Keep per-frame transforms in the scene loop. Only send discrete actions to the learning engine. Create bridge colliders from saved plank placements. A jump or shortcut cannot count as a solved puzzle.
- Persist a safe spawn ID and camera heading with each checkpoint. Rebuild the world from saved state after a cold start or graphics context loss. Pause rendering when hidden and release scene-owned GPU resources on exit.
- The exact RAM variant is unknown. Use the 8 GB configuration as the planning baseline. Start with simple lighting, shared materials, instanced scenery, limited particles and inexpensive ground shadows. Reduce render resolution and scenery detail before sacrificing readable text or countable objects. Offer a higher quality preset only after profiling.
- Target sustained 30 FPS on the Galaxy Tab S10 FE, with 60 FPS optional. Compare full resolution against 75% linear resolution for the 3D scene (1728 × 1080 at full panel size). Keep the interface at native resolution. Check tap accuracy at both scales. In a release build, measure a ten-minute session covering exploration, puzzles and the train festival. Record model, Android version, preset, typical FPS, 95th-percentile frame time and any stalls. Repeat game entry and exit to check memory growth. Emulator results cannot confirm physical tablet performance.

### Integration checks

- Preserve the @core/* and @features/* aliases. Follow the sibling’s src/core/storage native and web driver convention. Keep SQLite imports out of web bundles. Use the shared database bootstrap before resolving Continue.
- Implement getCount, getSummaryBadge, getQuickActions, getRecentActivity and search on the plugin. The tile opens the village. Continue restores the last unfinished story step or opens the village if none exists. Search results for locked content show a preview and the next available mission. No entry point may bypass the parent gate.
- Exercise a fresh install, a supported three-puzzle bridge run and a replay. Expect one roof, zero completed landmarks and mission two available. After all 12 story missions expect four landmarks and festival access even if practice difficulty has never increased.

### Feature boundaries

Under src/features/mathIslands/ keep plugin.ts, navigation, screens (Village, Mission, Build), components (Avatar, ObjectTray, TenFrame, HintButton), engine (generator, evaluator, progression), content (mission definitions, prompts and assets), store (slice and selectors), and data (repository and migrations). Keep the engine pure TypeScript. Parent progress reads feature selectors through a parent-gated host screen.

A mission definition supplies a stable ID, skill, number bounds, scene, required action, prompt key and reward. A seeded generator returns quantities, expected arrangement and answer choices. For numerical choices show one correct answer and two distinct plausible nonnegative alternatives. Skill limits constrain the problem and correct result. A distractor may exceed the result limit by one, as in the first bridge example. For arrangement tasks accept equivalent placements regardless of tap order. When the task asks for 3 groups of 2, reject 2 groups of 3 even though both total 6. Persist the generated puzzle so a content update cannot silently change a resumed task.

### Save and resume

- Store a versioned checkpoint with mission ID, puzzle ID, operands, placements, attempts, help level and phase. Persist avatar, completed missions, reward selections and plot alongside the checkpoint. Use the platform storage driver as the sole durable source of game progress. Exclude the game slice from Redux Persist. Serialize writes to avoid an older checkpoint overwriting a newer one. Save on meaningful actions and backgrounding. Resume at the last stable placement.
- Store one result per puzzle ID with skill, range, visit, first-try success and assistance. Store unlocks by unique reward ID and plot placements by slot. Commit completion, reward and next checkpoint together in SQLite. Use a single versioned snapshot on web. Replaying a completion must never grant duplicate rewards.
- Parent view shows recent independent solves, supported solves and a suggested hands-on activity, e.g. “Share six spoons between two plates.” Offer skill selection and sound. Show a language selector only when a second complete translation ships. Require a parent gate before viewing reports or resetting progress. For v1 use a deliberate three-second hold followed by an adult-readable instruction, with a separate confirmation naming exactly what will be erased. Reset only Math Islands data and verify it stays cleared after relaunch. Keep child names and recordings out of storage.

## Delivery sequence

Estimate effort after the 3D prototype has been profiled. Run the bridge acceptance checks before expanding. Track any pending child observations separately.

| Phase | Exit test |
| --- | --- |
| 1. Host | Launch Kids Utility, open game via registry, return Home, verify theme and local persistence. |
| 2a. 3D prototype | Walk, jump, orbit, collide, respawn and auto-walk on the test island. Confirm touch input does not leak into puzzles. |
| 2b. Playable bridge | Complete the first visit with avatar, three puzzles, hint, roof choice and offline resume. Observe whether the child can play the second puzzle unaided. |
| 3. Core arithmetic | All six addition and subtraction missions work, with adaptive ranges, object-level feedback and saved progress. |
| 4. Groups and sharing | Complete six more missions and festival. Verify equal groups, both division questions and guided mode. |
| 5. Polish and release checks | Finish parent view, narration, accessibility, device tests and recovery checks. Re-estimate custom artwork and localization after the prototype. |

### Acceptance checks

1. Exhaustively enumerate allowed operands. Verify bounds, exact division, unique choices, and one valid numerical answer. Test unequal arrangements with correct totals.
2. Simulate repeated taps, hints, retries, difficulty changes and two visits. Verify guided answers cannot trigger independent advancement.
3. Interrupt during placement and reward animations, relaunch offline and verify no lost or duplicated pieces. Test Android Back, cold start and storage migration.
4. Try small phones and tablets with large text, sound off and reduced motion. Confirm every drag has a tap alternative.
5. Observe two short sessions with the child. Record where an adult had to explain a control. After play, try the same idea with real objects and different numbers. If the child can finish by guessing but cannot show the quantity, revise the interaction before adding more levels.
6. Hold the joystick, jump and rotate the camera together. Release outside the control area, interrupt with Home and return. Verify no stuck input, unexpected jump or camera clipping.
7. Complete the bridge using only assisted movement and taps. Repeat using free movement. Verify identical maths outcomes, saved construction and rewards. Confirm the launcher regains its original orientation on exit.
