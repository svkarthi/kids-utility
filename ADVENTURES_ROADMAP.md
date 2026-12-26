# Kids Utility v0.7.0 • Complete expansion brief for Antigravity Helium

**Assignment** — Implement the complete programme in this file, from the current three adventures through 13 independently playable adventures. Deliver code, original offline assets, content, migrations, tests, measured results and documentation. Use this as a single assignment with independently testable milestones. The owner should not have to restate the next phase.

Baseline inspected at v0.5.0, commit `d0331b2`. Check HEAD, local instructions and work in progress first. Read [ANTIGRAVITY.md](ANTIGRAVITY.md), [STABILIZATION.md](STABILIZATION.md) and [the latest evidence](docs/stabilization-report.md). Retain existing teaching rules and Android release gates. Preserve unrelated edits. Keep sibling projects read-only. No publishing, pushing, tagging, external uploads, new accounts or purchases.

## 1. What a child should experience

A six-year-old picks an explorer, chooses a companion and sees a large **Continue** button, three suggestions and **All adventures**. After repairing a bridge, the explorer earns a roof and 20 coins, places a lamp at home and follows a puppy to a new trail. A sibling can start a separate journey on the same tablet. On returning tomorrow, both see their own progress.

Keep each visit around 5–8 minutes, with a natural stopping point after any challenge. Offer a familiar warm-up, a new idea, a variation and an optional creative choice. Never require reading to start, a perfect score to continue, or a daily return. Every adventure has an immediately playable first mission. The child may explore freely and decline suggestions.

**Non-negotiable product constraints**

- Keep Expo and React Native, typed React Navigation, Redux Toolkit, SQLite, the web adapter, Three.js, React Three Fiber and Expo GL. Full 3D exploration, original block-style characters, third-person camera, joystick, Jump and tap-only assistance. Use focused panels for activities such as spelling and arranging commands. Return their outcomes to the 3D scene.
- Prioritize the Galaxy Tab S10 FE in both landscape orientations. Preserve Android phone, web and existing iOS compatibility. One live gameplay renderer at most, no network dependency, no remote assets, cloud service, ads, real-money spending, loot boxes, chat, public profiles or compulsory streaks.
- Use adventure titles in child-facing navigation, search, speech and accessibility labels. Keep curriculum terms, scores and diagnostics in the parent area. Real in-world words such as “plant”, “clock” and “map” are fine. No grade labels or public sibling comparisons.
- The release scope is fixed. Coin values, prices and tuning thresholds are planning defaults. Retain stable identifiers and saved ownership when tuning them. Do not bump versions or publish automatically.

## 2. One v0.7.0 release • ten internal milestones

Deliver all features together in one v0.7.0 candidate. Internal test builds are expected. Do not create intermediate releases or defer any adventure to a later version. The scope includes 13 adventures, 111 story missions (36 existing + 15 expansions + 60 new), the festival, free play, the playground project, 14 vehicles including eight construction machines, four companions and all shared systems.

| Milestone | Implementation | Evidence required to close |
|---|---|---|
| M1 | Stabilization, crash prevention and baseline | Installed minified APK passes existing smoke and device gates |
| M2 | Independent saves, transaction pipeline, inventory, coins, achievements and launcher contracts | Each existing adventure earns once, survives restart and isolates explorers |
| M3 | Mega Builders first, free backhoe, Construction Yard, playground and all 14 vehicles | Dig → load → dump → save → resume works offline. Verify six story missions and every machine |
| M4 | Four companions, Dream House and garage | Buy, place, customize, travel, switch profiles and restore the correct state |
| M5 | Expand Island Builders, Wild Wonders and Town Trails | Complete all 15 new missions and regress the original 36 and festival |
| M6 | Complete the other nine new plugins in pairs or small groups | Pirate's Treasure, Chola Kingdom, Robot Factory, Secret Agents, Galaxy Explorers, Happy Farm, Mini Tycoon, Magic Studio and Turbo Racers each pass their six missions. Verify all ten new plugins including Mega Builders |
| M7 | Shared adaptive learning and practice | Verify original arithmetic parity, support rules, two-visit progression and story isolation |
| M8 | English and Tamil presentation and narration | Verify both language packs, offline fallbacks and target-script handling across all 13 adventures |
| M9 | Parent dashboard, recommendations, gated settings and play limits | Verify weekly summaries, accurate timers and controls for both explorers |
| M10 | Integrated testing, performance optimization and release verification | All features enabled together, full matrix passed, direct upgrade from the existing install verified and evidence recorded for one signed v0.7.0 APK hash |

Introduce translation keys, learning events and profile boundaries in M2 so content can use them from the outset. Complete the lamp placement journey in M4. Run cross-feature checks again in M10. Never use disabled features to satisfy final acceptance.

Implement the first playable mission of each new mechanic before scaling its catalogue. After each milestone run targeted tests plus the original bridge and two discovery smoke routes. If hardware is unavailable, continue isolated implementation, content and automated checks. Keep unverified additions behind local flags, preserve the working launcher and hold release. Never call a milestone verified based solely on compilation.

## 3. Foundation and first vertical slice

1. **Close known release gaps.** Inspect `.maestro/smoke-android.yaml` and `.github/workflows/{ci,android-build}.yml`. Validate the flow syntax by running it. Wire an installed minified emulator build into CI. Extend beyond the ready marker to movement, a plank placement, a card match in each course and a successful resume. Fail on crash, unexpected restart, black surface, timeout or skipped suite. Preserve signed ARM64 verification on the identical candidate hash. Keep the reporting and rollback rules in STABILIZATION.md.
2. **Extend the current host.** Keep `src/features/registry.ts` as the catalogue, `src/core/plugins/types.ts` as the contract and the typed route list in `src/core/navigation/types.ts`. Add a separate typed lazy route per adventure, a small metadata entry and a stable link slug. Preserve `math-islands`, `Science`, `SocialScience` plugin IDs and existing links. Exclude utility screens such as House, Garage and Collection from PluginRootRoute. Every plugin supplies localized title, icon, summary, search, quick action, recents, resume target and test IDs.
3. **Separate data from UI.** Put reusable contracts in `src/core/{profiles,progress,rewards,learning,i18n}`. Extract the renderer lifecycle, controls and reusable world primitives incrementally from mathIslands after parity tests. Keep each new adventure in `src/features/<id>/` with plugin metadata, catalogue, pure evaluator, scene, activity UI, state adapter and tests. Load only the active scene and language assets. Registration must never initialize GL, audio or storage.
4. **Define the mission contract.** Each definition has immutable adventureId, missionId, contentVersion, skillIds, prerequisites, localized title and cue IDs, interaction type, scene anchor, difficulty bands, seed constraints, example, valid solution predicates, error categories, hint sequence, checkpoint codec, completion effect and reward key. Each runtime instance stores profileId, visitId, mode, puzzleId, seed, step, current arrangement, attempts and help used. Reject missing references, cyclic prerequisites, duplicate IDs, impossible puzzles or missing fallback cues at build time.
5. **Share a completion pipeline.** UI dispatches an intent. A pure evaluator returns invalid input, try again, guided step or solved. Only solved can advance. Persist the resulting attempt, checkpoint, unlock, mastery evidence and reward in one transaction. Update visible totals from the committed result. On failure preserve the playable arrangement and offer retry. Keep physics frames, camera and touch state outside Redux.
6. **Prove the full journey early.** Use the existing first bridge to verify a child can place planks, answer, choose a roof, earn exactly 20 coins, obtain a 10-coin lamp, place it, exit, restart and see 10 coins and one lamp. Replay and rapid double-tap must not pay again. Switch explorer and verify an independent balance. Repeat with one discovery mission. Build the full shop only after this slice works.

## 4. Two independent explorers and migration

The current settings already contain younger and elder IDs and photo URIs. The reviewed store persists discovery journals through Redux Persist and keeps Island Builders in a separate repository. Do not assume legacy progress belongs to the last selected child.

| Proposed durable record | Key and essential fields |
|---|---|
| Profile preferences | profileId, language, voice, difficulty bounds, play limit, chosen avatar, companion and active vehicle |
| Adventure progress | profileId + adventureId + missionId + mode, content version, status, checkpoint, timestamps |
| Attempts | profileId + puzzleId + attempt number, skill, visit, band, assistance, outcome, error code, active seconds |
| Reward ledger | profileId + immutable event key, signed integer delta, reason, source and time |
| Inventory and achievements | profileId + itemId, quantity, acquisition source, equipped state and unlock date |
| House and creations | profileId + creationId, schema, room, snap placements or validated drawing commands, revision |
| Visits and summaries | profileId + visitId, adventure, active intervals, local date, rollups by skill and day |
| Migration state | migration ID, legacy source digest, destination, phase and validated counts |

- Use additive versioned SQLite migrations on native. Mirror behavior through a transactional web adapter, using IndexedDB if the current adapter cannot commit atomically. Keep device-wide theme and accessibility preferences separate. Redux holds hydrated views. Avoid two writable copies of the same journal.
- Inventory the old SQLite tables, Redux Persist data, keys, photos and web data. Create a recovery copy before importing. For a populated shared legacy save, ask a gated parent to assign it to one explorer. Until assigned, retain an accessible legacy journey without overwriting either child's data. Fresh installs skip this step. Never silently merge into an occupied profile.
- Import once from a consistent snapshot, preserve mission IDs, stars, roof, rewards, placements, progress, assistance history and checkpoints. Mark existing completed missions as already settled without inventing historical coins. Give both profiles the same free starter kit. Validate counts and representative reads before switching the active storage version. Handle failures between legacy read, database commit and settings cutover with a durable migration marker and safe retry.
- Before a profile switch, save pending activity, end timing, dispose old scene and audio, clear cached selectors, then hydrate the selected explorer. Scope every async callback and query to a captured profile and session generation. Reject stale callbacks. Keep profile photos private and local. Parent reset must state exactly what is removed. Preserve other profiles and avoid reward duplication after a single-adventure reset.
- Test empty, populated, interrupted, repeated, corrupt and full-disk migrations, concurrent taps, rapid profile switches and app termination after each boundary. Never recover by wiping family data.

## 5. Rewards, companions, home and transportation

### Coins and collection

| Event | Award | Settlement rule |
|---|---:|---|
| First story completion | 20 | Once per profile and mission, including guided completion |
| Hidden discovery | 10 | Once per landmark |
| Challenge mission | 30 | Replaces the normal 20 for that mission |
| Complete an island or defined chapter | 100 | Once per chapter, in addition to its final mission |
| Special adventure finale | Unique collectible | Fixed previewable reward, never random |

Retain stars, roofs and landmarks independently. Practice, previews and replays can give praise and creative choices without paying repeatedly. Achievements include First Fix, Kind Helper, Map Reader, Creative Builder and Friendly Explorer. Display unlock conditions visually. Never award more for speed or penalize help.

Use immutable source keys such as story/adventureId/missionId, independent of content revision. Use a unique purchase intent for each confirmed transaction. Validate the catalogue price, ownership, available balance and inventory capacity inside the transaction. Prevent negative balances and duplicate grants. Show a large preview, current coins, cost, resulting coins, Confirm and Cancel. No cash or exchange. Recompute balance from the ledger in tests. Keep Mini Tycoon play money separate.

### Companion

Choose a puppy, dinosaur, dragon or robot for free. Allow switching at the house without losing progress. Use three visual growth stages at 0, 5 and 15 unique missions. Unlock accessories, playful feeding, a celebration and a hint gesture. All companions offer equivalent help. Replaying a prompt is neutral. A worked hint counts as supported. No hunger, illness, loss or guilt when absent. Follow using a lightweight trailing target, avoid blocking the avatar or camera, catch up after respawn and hide during precision activities. Test low graphics quality and reduced motion.

### Dream House

Start with one furnished room, garden, trophy shelf and garage. Keep the existing Island Builders plot usable. Allow earned decorations to appear in a shared catalogue without duplicating ownership. Supply at least 12 pieces across lights, beds, chairs, tables, shelves, plants, wall art and rugs, plus two room expansions. Sample costs are 10 for a lamp, 20 for a rug, 40 for a bed and 100 per room. Show trophies earned in every adventure and framed Magic Studio art.

Use snap slots, rotate, preview valid locations, confirm, undo, remove to inventory and save layout. Validate room bounds, occupied slots, ownership and paths to exits. Avoid free-form physics. Test restart during placement, stale layouts after an asset update, repeated removal and full inventory.

### Garage and vehicles

Deliver 14 distinct vehicles across the two tables in M3. The tractor appears in both and shares one ID, ownership record and model. Make the backhoe the first featured free vehicle for both explorers, including upgraded profiles. The bicycle stays free. Provide a working test area for each vehicle before its destination adventure ships. Never link to an unavailable destination.

| Construction fleet | Playable tools | Availability |
|---|---|---|
| Backhoe loader | Front shovel and rear digging arm on one drivable machine | Free and selected on first yard visit |
| Tracked excavator | Rotate the upper cabin, dig and lift rocks with the bucket | Free in yard |
| Bulldozer | Lower blade and push banks of soil | Free in yard |
| Dump truck | Accept loads, drive, tip bed and unload | Free in yard |
| Mobile crane | Turn boom, raise hook and snap beams into place | Free in yard |
| Road roller | Compact loose soil into a flat road | Free in yard |
| Concrete mixer | Spin drum, align chute and pour into prepared forms | Free in yard |
| Tractor | Plough rows and tow a crop trailer | Free in yard, shared with the garage |

Give the garage a construction section with live previews, paint colours, compatible wheel or track styles and accessories. Save cosmetic choices per explorer and vehicle. Keep every tool usable without coins. Changes must preserve collision shapes and capacity.

**Other garage entries and shared tractor**

| Vehicle | First use | Proposed cost |
|---|---|---:|
| Bicycle | Village trails and deliveries | Free |
| Tractor | Cultivate Happy Farm plots | 40 |
| Car | Town routes and garage display | 60 |
| Motorcycle | Closed practice track | 80 |
| Boat | Pirate coves and island crossings | 100 |
| Helicopter | Guided aerial landmark tour | 140 |
| Spaceship | Planet routes in Galaxy Explorers | 160 |

Offer a free loaner wherever transport is necessary. Ownership unlocks personal parking, colours and free exploration. Implement mount, steer, brake, assisted route, safe dismount and reset. Use authored paths, speed caps and bounded altitude or water lanes. Do not simulate traffic impacts. Never allow a vehicle to bypass a puzzle. Restore a safe spawn after interrupted travel. Check vehicle and companion resources are released on exit.

## 6. Adaptive practice, languages and parent controls

### One offline learning engine

Reuse the existing rules in `src/features/mathIslands/engine/progression.ts` with parity tests before extracting them. Track each skill and band separately. Keep story, optional practice, free creation and parent preview distinct. One visit spans launcher entry through explicit exit and survives an interrupted session. A sibling, another skill or another difficulty band must not influence a child's evidence.

1. Start with concrete objects, then pictures, then optional symbols. Use seeded challenges with repeatable solutions. Classify a cancelled drag or invalid target as neutral. A first-try correct response without help is independent. Retries, demonstrations and hints count as supported. Replaying audio or using accessibility support is neutral.
2. First error prompts a recount or observation. Second error demonstrates one step. Then offer guided completion. For 8 + 7, let the child move two apples to fill the first ten-frame and count five remaining apples. Follow with a different set of objects. Never change the earned story reward.
3. Advance future practice after four independent successes among the last five distinct puzzles at the current band over at least two visits. After two consecutive supported puzzles restore visual cues or reduce one band. Never count retries twice. Revisit a learned skill in a later session. Keep original arithmetic bounds. Creative play has no correctness score.
4. Suggest one resumable mission, one useful practice and one fresh adventure on Home. Prefer unfinished checkpoints, then a skill needing support, then unseen content. Rotate ties deterministically. Let the child ignore suggestions. No remote AI or model is required.

### English and Tamil

Extend SupportedLocale and use stable translation keys, plural rules and locale-specific voice IDs. Localize Home, parent area, help, objectives, shop, recovery, achievements and all mission instructions. Allow instruction language to differ from a language adventure's target script. Bundle original common cue recordings and local visual demonstrations. For dynamic speech use an available offline voice with visible replay and a silent visual fallback. List any missing recordings. Do not download a voice during play.

Use a Tamil-capable font and reviewed grapheme segmentation with offline fallback. Never split vowel marks by indexing code units. Test words such as பூ, மீன் and மரம், mixed numerals, large text, combining marks, missing voices and language switches during a checkpoint. Arrange fluent review of Tamil wording and pronunciation before marking the pack approved. Minimum 56 logical pixel controls, icons plus text, no colour-only or sound-only answers.

### Parent area

- Protect all entry paths, including deep links. Provide explorer selector, Today, Last 7 days, By adventure, By skill, recommendations, settings and local diagnostics. Keep existing guided mission entry independent of story checkpoints and coins.
- Report minutes of active play, completed missions, independent and supported counts, frequent mistake categories and one practical activity for home. Show recent independent percentage as independent distinct completions divided by distinct scored completions at that band, with sample size and date window. Show “Still learning about this” for fewer than five samples. Never present the percentage as a formal assessment.
- Weekly summaries are computed locally from day buckets. Record active foreground interaction time using a monotonic clock, pause for loading, inactivity, background and parent screens. Persist checkpoints periodically and on transitions. Split at local midnight without double-counting. Bound detailed history and retain aggregates. Test clock changes, switching profiles and missing days.
- Settings per explorer include automatic or parent-selected practice band, language, narration, sound, optional session and daily limits. Default limits off. Give a gentle warning, save at a safe step and show a rest screen with gated extension. Keep parent access available. Enforce the same policy across all adventures, free play, deep links and relaunch. Test reset scope, interrupted saves and timer expiry during a puzzle.

## 7. Expand the three existing adventures

Preserve the existing 12 story missions per adventure and Island Builders festival. Add a separate optional five-mission chapter per adventure. Do not change existing unlock requirements or invalidate completed saves. Each row below is a playable interaction with at least three seeded variations and a visible world change. Reuse underlying mechanics where sensible. Avoid turning the additions into card-only quizzes.

| Adventure | New mission | Child action and completion check |
|---|---|---|
| Island Builders | Market Basket | Collect the requested fruit quantities within a budget. Validate counts and total before the stall opens |
| Island Builders | Coin Counter | Make an exact whole-rupee amount with ₹1, ₹2, ₹5 and ₹10 tokens. Accept every equivalent combination |
| Island Builders | Clock Tower | Turn hands to whole hours, then half-hours. Couple the hour hand to minutes and ring the tower on a match |
| Island Builders | Picnic Pieces | Divide a roti into equal halves or quarters. Reject unequal pieces even if the count is correct |
| Island Builders | Measure the Bridge | Lay equal units end to end without overlap or gaps. Select the beam matching the span |
| Wild Wonders | Fossil Valley | Fit fossil shapes and sort dinosaurs by supplied clues. Rebuild a museum display without implying humans lived alongside them |
| Wild Wonders | Inside Explorer | Trace food or air through a simple illustrated body model. Validate the ordered path and animate its function |
| Wild Wonders | Moon Camp | Place a light source, Earth and Moon, then turn Earth to move camp into daylight. Label scale simplifications in parent notes |
| Wild Wonders | Little Lab | Predict, simulate and sort floating and sinking objects. Reward observing and revising a prediction |
| Wild Wonders | Forest Feast | Link a plant, herbivore and predator in a valid food chain. Accept alternative valid paths and show energy direction |
| Town Trails | India Express | Begin in Tamil Nadu and place destinations on a reviewed map of Indian states. Offer spoken place names and progressively widen the route |
| Town Trails | Safe Crossing | In a simulated town, wait with an adult guide, observe signals and choose a designated safe crossing. No speed reward |
| Town Trails | Neighbourhood Helpers | Match a community task, suitable tools and destination. Include varied roles without gender stereotypes |
| Town Trails | Monument Journey | Reassemble landmark features and match each site to its place. Include a Tamil Nadu stop such as Thanjavur |
| Town Trails | World Post | Deliver letters by continent, country and landmark using a globe, map cues and multiple valid routes |

Build these as separate typed activity definitions. Extend the existing Discovery model beyond three fixed clue/card matches. Keep a legacy adapter for current cards, saved step and star history. Use stable stop IDs instead of shared array positions. Connect each new activity to its own map marker, resume route, completion effect and parent skill tag.

## 8. Ten new standalone adventure plugins

Give each adventure its own environment, progress, map, quick action, checkpoint and finale. The proposed launch catalogue is six named missions per new adventure, grouped into two chapters of three. Each mission includes introduction, independent attempt, visual hint, guided path, success animation and replay. Provide at least three meaningful variations or creative briefs per mission. The following names are working child-facing copy. Localize them.

### 8.1 Pirate's Treasure • PirateTreasure • pirate-treasure

- **Missions** — Sound Cove, Picture Pier, First Letter, Build a Word, Lost Sentence, Treasure Map.
- Sail between coves. Hear a word, choose a picture, place sound or letter tiles, then arrange a short sentence to reveal a buried chest. Start with familiar concrete words and progress to short phrases. Use reviewed pronunciation and picture cues. Offer a replay button and tap-to-place tiles.
- **Proof** — Build “cat” from shuffled letters, handle the two “o” tiles in “book”, reject missing tiles, and restore partially assembled words. A solved clue reveals a map fragment. Finale awards a ship model.

### 8.2 Chola Kingdom • CholaKingdom • chola-kingdom

- **Missions** — Palace Sounds, Letter Garden, Matching Scrolls, Village Words, Temple Messages, Royal Library.
- Explore an original Tamil heritage setting. Listen to uyir letters, match sounds and symbols, combine reviewed uyirmei forms and build familiar words or short phrases. Trace only as an optional aid. Keep fictional treasure stories distinct from historical material.
- **Proof** — Assemble மரம் from reviewed tiles, preserve பூ as one grapheme, replay audio without changing help status and recover from a wrong vowel sign. Restore a scroll and earn a bronze-style elephant.

### 8.3 Robot Factory • RobotFactory • robot-factory

- **Missions** — Wake the Robot, Turn the Corner, Parcel Route, Repeat Tunnel, Sensor Gate, Rescue Workshop.
- Arrange visual commands for move, turn, pick up, repeat and a simple condition. Show a ghost path, step through execution and edit the failing command. Use an allowlisted instruction interpreter with bounded nesting and step budget. Never evaluate user code.
- **Proof** — Accept any valid obstacle-free route reaching the goal with the parcel. Test loop limits, blocked moves, stop, rewind and unsolved saves. Finale reopens the assembly line and awards a robot lamp.

### 8.4 Secret Agents • SecretAgents • secret-agents

- **Missions** — Missing Object, Colour Trail, Sound Sequence, Odd One Out, Clue Board, Museum Mystery.
- Investigate a friendly fictional mystery. Recall two to five objects, reproduce a sequence, spot differences and eliminate candidates using visible clues. Offer shape equivalents for colour and visual equivalents for sound. No countdown.
- **Proof** — Generate a uniquely solvable final mystery or accept every logically valid solution. Preserve shuffled positions after interruption. Reunite the missing exhibit with its owner and award a magnifier.

### 8.5 Galaxy Explorers • GalaxyExplorers • galaxy-explorers

- **Missions** — Launch Pad, Planet Line, Orbit Ride, Gravity Playground, Moon Delivery, Star Station.
- Pilot assisted flight and dock at planets. Arrange planet order from the Sun, compare simplified falling paths and deliver supplies with directional cues. Use a model with explicit educational simplifications. Keep the longer flight and docking challenges distinct from Moon Camp.
- **Proof** — Validate orbital order, prevent invalid docking, restore fuel-free travel to a safe waypoint and offer assisted flight. Complete a station and earn a glowing planet mobile.

### 8.6 Happy Farm • HappyFarm • happy-farm

- **Missions** — Seed Beds, Water Channels, Sunshine Plot, Animal Care, Compost Corner, Harvest Festival.
- Plant seeds, connect irrigation channels, share water, match care tasks and sort compost. Use discrete play steps for growth. Crops never die and animals never suffer because a child is away. Drive the tractor along assisted lanes.
- **Proof** — Only connected beds receive water. Enforce the water budget, allow undo and prevent duplicate harvests after restart. Fill the festival basket and earn a garden planter.

### 8.7 Mini Tycoon • MiniTycoon • mini-tycoon

- **Missions** — Stock the Shelf, Price Tags, Fill the Order, Exact Payment, Give Change, Market Day.
- Run a small shop. Start with whole rupees within 10, then 20. Practice stocking, prices, totals and change using token trays. Generate payments at least as large as the bill and a till with a solution. Never mix the simulated till with reward coins.
- **Proof** — A ₹7 basket paid with ₹10 accepts ₹2 + ₹1 or three ₹1 tokens. Inventory and till update once per order. Reopen mid-sale without double selling. Finale awards a miniature storefront.

### 8.8 Mega Builders • MegaBuilders • mega-builders

**Build in M3 before the other new plugins.** Lead with a large illustrated **Dig & Drive** button on the adventure tile and a Home quick action. Enter the Construction Yard directly in the backhoe, ready to move. Also offer **Build a Playground**, **Building Missions** and **My Designs**. Preserve the six planned story missions below.

- **Missions** — Shape Yard, Mirror Walls, Strong Towers, Bridge Test, Wheel Workshop, Build a Town.
- Snap blocks, rotate shapes, mirror patterns, build supported structures and assemble a rolling vehicle. Use a deterministic support grid and a friendly toy load simulation. Provide free building and a bounded number of saved designs.
- **Proof** — Accept different stable solutions, reject floating unsupported blocks, undo without losing pieces and restore saved builds. Display a miniature of a finished structure at home.

#### Construction Yard • free play

This is a permanent mode inside Mega Builders. It needs no new launcher plugin. Offer open-ended play without questions, countdowns, mandatory tutorials, fuel, coin costs or mission locks. Respect parent-configured rest limits. Provide optional animated demonstrations and a one-tap return to digging. Use an original toy backhoe inspired by the JCB-style machine the child requested, with a front shovel and a separate rear excavator arm. Use **Backhoe** on screen and in narration. Avoid branded artwork or logos.

- Start beside a sand pile, parked dump truck and marked digging area. Include rocks, a road bed, building blocks, a hill and a tunnel site. Let the child scoop, pile, flatten, dig trenches, build hills, create tunnels, pour a foundation and make roads. Show shovel contents, a visibly filling truck and a growing pile where soil lands.
- Switch freely among all eight construction machines. Park the current vehicle without losing its load or resetting the terrain. Offer assisted alignment with the truck, auto-levelling of the bucket, a visible drop guide and a recovery button for stuck vehicles. No characters in the work area. Keep the companion at a visible viewing point.
- Provide undo for the last terrain or placement action, safe vehicle reset, save and resume, plus a separately confirmed fresh yard. Replenish the sand pile on request for unlimited play. Resetting a vehicle must not erase the site. Never overwrite story progress, the playground project or a sibling's yard.

#### Backhoe controls and implementation

| Mode | Primary controls | What the child sees |
|---|---|---|
| Drive | Left thumb steers and drives forward or backward. Release to brake. Tap the horn or headlights | Turning front wheels, rolling tyres, lights and optional local horn sound |
| Front shovel | Up/down raises and lowers the loader arms. Curl/tip changes bucket angle. Allow slow forward scooping | Bucket cuts into sand, retains its load when tilted back and pours it into a truck or onto the ground |
| Rear digger | Park automatically. Swing left/right, lift/lower, extend/retract the arm and curl/open the rear bucket | Camera faces the rear tool. Stabilizers deploy and the bucket digs a trench or transfers a load |
| Camera | Toggle third-person and cabin views, drag to look and tap to recenter | Tool stays visible in each mode. Clip nearby obstacles gracefully and offer reduced camera motion |

Show only the controls needed for the selected mode. Use large illustrated buttons, press-and-hold or single-tap increments, independent touch IDs, and short English and Tamil voice cues. Provide a one-tap Scoop and Dump assist alongside manual operation. Release held controls on touch cancellation, menu, blur or background. Disable driving with stabilizers down. Stow the arm before resuming travel without silently discarding its contents.

1. Implement a reusable machine controller with separate input, simulation, attachment and presentation layers. Use articulated 3D pivots for the loader arms, shovel, boom, dipper, rear bucket, cabin and wheels. Constrain joint angles, cap movement and use a bounded fixed simulation step. Read the actual tool tip position to decide where material moves.
2. Represent diggable ground with a bounded editable height grid and per-cell material types. Update only changed mesh sections, collision heights and normals. Use modular excavatable tunnel sections for overhangs a height grid cannot represent. Keep loose particles cosmetic and pooled. Avoid one physics body per grain of sand.
3. Transfer discrete soil units between ground, bucket, truck and destination. Enforce capacities and valid reach. Excess stays in its source. A full load, empty scoop, repeated press or missed truck never duplicates or loses material. Record refill and undo explicitly. Rebuild visual piles from saved quantities. Keep a simple deterministic rule for compaction and road completion.
4. Persist a versioned yard snapshot per explorer with terrain changes, tunnel sections, placed objects, machine poses, tool angles, bucket and truck contents, active vehicle and camera preference. Save after completed actions and on exit, never every frame. Restore interrupted operations at the last consistent transfer. Keep the renderer and camera under the existing single-surface lifecycle.

#### Guided project • Build a Playground

Offer this optional project separately from the six story missions. Save each completed stage. Use picture prompts and allow the child to return to free play at any point.

1. Drive to the marked site and move five distinct rocks into the collection area.
2. Dig a rectangular pit following a glowing outline. Show missing sections and offer assisted digging.
3. Fill two waiting trucks with three full scoops each. Show three shovel icons on each truck and check each load separately.
4. Ask “How many scoops altogether?” Let the child tap and count all six. Demonstrate two groups of three if requested. Guided completion earns the same result.
5. Tip the trucks into the marked area, spread the sand with the bulldozer and level the path with the road roller.
6. Install the swings and slide using snap points and the crane. Open the finished playground for future visits. Grant one playground trophy per explorer, with no repeat coin payout.

#### Construction activities across adventures

These are optional ways to interact with existing or planned content. Keep the 13-plugin and 75-additional-story-mission counts unchanged. Give each activity a manual and assisted route. Reuse the same machine and controls, with independent terrain state per site. Load only the current site.

| Destination | Construction activity | Schedule and outcome |
|---|---|---|
| Mega Builders | Dig & Drive, road building and playground | M3. Save the yard and revisit the finished playground |
| Dream House | Level a garden plot and excavate a swimming pool | M4. Preview and confirm the change without removing house decorations |
| Island Builders | Clear rocks and transport bridge materials | M5. Count loads and preserve the existing bridge puzzle and unlock rules |
| Wild Wonders | Carefully uncover fossils | M5. Use shallow scoops near marked fossils and switch to a brush for the final reveal |
| Town Trails | Build a road and improve a neighbourhood playground | M5. Prepare, pour and compact the road. The original crossing activity stays accessible |
| Happy Farm | Dig irrigation channels and move soil | M6. Connect water to crop beds and verify flow using the farm simulation |

#### Construction acceptance checks

- [ ] On a fresh offline launch, select Dig & Drive without earning anything. Drive, reverse, scoop sand, lift, tip into a waiting truck, switch to the truck, drive away and unload. Verify the ground, bucket, truck and destination quantities at every step.
- [ ] Operate every rear joint and dig a visible trench. Switch camera and machines with partially loaded buckets. Verify horn mute, headlights, cosmetics, touch cancellation, assisted controls and safe vehicle reset.
- [ ] Try all eight machines and prove each changes the world. Build a hill, tunnel and driveable road. Undo and refill, then restart and verify the exact saved site. Switching explorers must never share a yard.
- [ ] Stop midway through the second truck, resume, finish the playground and revisit it. Six scoops in one truck cannot satisfy the two-truck task. Replaying never duplicates the trophy.
- [ ] Exercise all six destinations as they become available. Run at least 100 scoop, transfer and dump cycles in simulation with conservation assertions. Include repeated digging and camera changes in the 30-minute tablet soak. Record frame time, memory and save size before and after.

### 8.9 Magic Studio • MagicStudio • magic-studio

- **Missions** — Colour Garden, Shape Stamps, Mirror Paint, Pattern Parade, Clay Friends, My Gallery.
- Paint with brush and shape tools, build patterns, mirror marks and combine simple 3D primitives. Supply undo, redo, erase, save, rename via icons and a private gallery. Use bounded vector commands and compact thumbnails. Free creation never receives a wrong-answer message.
- **Proof** — A gesture produces one undoable stroke, cancelled gestures leave no stray marks, large drawings stay within a tested memory budget and a saved picture can be framed in the house. Deletion safely removes or replaces linked art. No public sharing.

### 8.10 Turbo Racers • TurboRacers • turbo-racers

- **Missions** — Practice Loop, Short Route, Speed Signs, Estimate the Distance, Pit Stop, Team Relay.
- Use closed toy tracks and assisted steering. Compare long and short paths, observe speed and time over equal distances, estimate track units and choose enough supplies. Progress depends on decisions and checkpoints. Allow slow completion with no penalty.
- **Proof** — Test equivalent paths, missed checkpoints, respawn, motion reduction and assisted steering. A faster lap never bypasses a reasoning task. Finish a cooperative relay with computer-controlled racers and earn a trophy.

## 9. Content and artwork production

- Maintain a manifest per adventure with stable asset IDs, creator or licence, attribution where required, dimensions, compressed size, language, fallback and scene ownership. Use original art, generic mechanics and original or appropriately licensed effects. No recognizable franchise characters or copied maps. Keep the child experience offline.
- Create a distinct landmark, palette, guide, mission props, icon and trophy for each adventure. Share low-poly meshes and materials where useful. Use texture atlases, instancing for repeated props, compressed local audio and bounded caches. Release resources on scene exit. Never load all 13 worlds on Home.
- Record sources and review dates for language, maps, science, history, currency and road-safety material. Use authoritative educational sources when preparing content. Obtain appropriate rights for map data. Review answers, alternate solutions, cultural representation, translation and voice quality. Label provisional material in the report. Do not claim specialist or child review without evidence.
- Validate catalogue and language parity automatically. A missing sprite, voice or corrupt save must leave an understandable visual instruction and an exit path. No placeholder missions, dead markers or static mockups count as delivered.

## 10. Acceptance, regression and release

### Test strategy

| Layer | Required checks |
|---|---|
| Pure logic | Use Jest to exercise each evaluator, all alternate valid answers, help sequence, deterministic restore, invalid input, bounds and prerequisites. Run at least 100 seeds per procedural generator per band. For authored content test every variant |
| Data | Test ledger balance, insufficient funds, duplicated intent, stale profile, power loss, failed commit, retry, migration and reset. Exercise real Android SQLite and the web adapter with the same fixtures |
| UI | Render the real navigation and Redux host with native boundaries mocked. Iterate the registry. Verify localized launcher, quick actions, recents, resume, empty state, parent gate, invalid links and Back behavior |
| Installed Android | Run Maestro or instrumentation on a minified build. For each adventure assert a visible first frame, actual interaction, changed state, durable checkpoint, restart, completion, return Home and no hidden renderer. Verify normal play never shows recovery |
| Physical tablet and phone | Test simultaneous joystick, Jump and camera, control reach, both landscape directions, low graphics, audio fallback, photos, Android Back, interruption and recovery. Record hardware and build hash |
| Other platforms | Web export and browser play-through with storage reload, keyboard or pointer alternatives and lost context. Smoke iOS where available. List gaps explicitly |

### Cross-feature journeys

- [ ] Fresh offline install → choose explorer → free puppy → first bridge → lamp purchase → place lamp → force-stop → resume. Verify exact balance, one roof and one lamp.
- [ ] Older explorer starts Town Trails while younger has an unfinished puzzle. Switch rapidly, restart and verify both exact states, independent pets, reports and timer budgets.
- [ ] Select Tamil instructions, play Pirate's Treasure with English targets, switch to Chola Kingdom and complete a Tamil word with sound disabled. Check glyphs, tap targets and spoken labels.
- [ ] Play five distinct challenges over two visits. Verify the practice advance rule, two supported completions reducing difficulty, unchanged story access and corresponding parent report.
- [ ] Reach a session limit while buying an item, drawing, driving and completing a mission. Resume each safely without duplicate payment or lost work.
- [ ] Finish each adventure with a free companion, no paid vehicle and assistance enabled. Every mandatory objective remains reachable. Verify trophies, chapter awards and replay protections.
- [ ] Disable a new plugin locally after it has saved progress. The launcher, existing inventory and unrelated games must still work. Re-enable the plugin and restore its checkpoint.
- [ ] Upgrade a populated v0.5.x fixture through every migration, repeat the upgrade and inject failure mid-import. Compare before/after counts and verify no duplicate credits.
- [ ] Complete all 75 additional missions and regress the 36 existing story missions plus the festival. Catalogue tests must include all steps. Report device-executed journeys separately from evaluator coverage.
- [ ] Conduct a supervised, optional playtest with guardian permission. Observe whether a child can start, understand the cue, recover from an error and exit independently. Record observations without identifying data. Mark pending if unavailable.

### Performance and stability budget

Use STABILIZATION.md sections 9–12 in full. Keep its original three-game baseline comparable. Add a circuit through all 13 adventures, the house and garage, then repeat the heaviest transitions. Check that Home has one root route, no gameplay canvas, no active speech and no stale listeners. Inspect memory after warm-up and investigate monotonic growth or a rise over 15%. Test at least 30 uninterrupted minutes on the target tablet and profile the busiest worlds for 10 minutes each. Aim for sustained 30 FPS or better. Record p95 frame time and stalls, input response and startup percentiles. Test actual graphics buffer dimensions.

Record release APK size, installed footprint, artwork and voice-pack sizes, startup time and peak memory before and after each milestone. Explain significant growth. Prefer shared geometry and on-demand local decoding before adding dependencies. A smaller build must still support all advertised offline features. No automatic distribution when tests fail or hardware evidence is missing.

## 11. Handoff checklist

Create and maintain `docs/expansion-progress.md` from the first implementation step. Include milestone, owner-visible outcome, changed files, test commands, executed counts, unresolved blockers and next action. Mark each item planned, implemented, verified or blocked. Do not conflate automated checks with device play.

Deliver the following alongside the working code.

- [ ] Construction Yard evidence for the two-tool backhoe, eight construction machines, both camera views, six destinations, playground project and per-explorer restart tests.

- [ ] A 13-row adventure matrix covering title, route, flag, catalogue count, languages, first interaction, checkpoint, finale, trophy and physical test result.
- [ ] Versioned content definitions, local assets and attribution manifest, validation script, migration fixtures, accessibility review, automated flows and a parent guide for switching profiles and using settings.
- [ ] A reproducible clean build and local test guide. Run npm ci, npm run typecheck, npm run lint, npm test -- --runInBand and npm run build:web in an appropriate clean workspace plus the new catalogue validation, migration and Android checks. Record actual outputs and missing prerequisites.
- [ ] One consolidated v0.7.0 release note with milestone results, storage compatibility notes, rollback rehearsal and candidate evidence tied to the signed APK hash. Disable an affected feature without deleting its data. Avoid downgrade paths that cannot read new saves.
- [ ] A second review of correctness, privacy, performance, child usability and recovery. Fix issues and rerun affected suites. Summarize what was proven, what remains pending and whether the owner should hold or review the candidate.

### Start instruction

Read this file completely, inspect the current repository and execute all milestones in sequence. Begin with the release verification gaps and the first end-to-end slice. Continue through all ten new adventures and every shared system without stopping after the first working demo. Keep changes independently reviewable and reversible. If a dependency is unavailable, document it, preserve the gate and continue independent work. Do not publish.
