# Tower Defense — ProjectM Studio (V1 playable baseline)

Fantasy tower defense for the browser. No backend, account, CDN, or build step. Working title is defined by DATA.title in data.js.

## Start

Serve the repository with any static HTTP server. From the repository root:

```bash
python -m http.server 8000
```

Open http://localhost:8000/tower-defense/ (ES modules require HTTP(S), rather than opening index.html through file://).

## Content

- Campaign: 3 chapters, 30 authored route layouts and explicit wave compositions.
- Endless: 3 distinct maps, progressive scaling and chapter-specific bosses every 10 waves.
- 10 tower types, five levels, two specialization branches, 70 variants.
- 15 regular enemies, 3 minibosses, 3 bosses, 8 active powers.
- 20 talents with three ranks each, 90 campaign stars, 50 achievements.
- Local save and active battle snapshots, import/export, Polish/English UI.
- Canvas artwork generated locally; no external assets required.

## Modules

| File | Responsibility |
|---|---|
| data.js | Configured tower/enemy/power parameters, routes, explicit waves, chapter names and unlocks |
| engine.js | Fixed-step simulation, combat, construction, status effects, route handling, snapshots |
| render.js | Canvas artwork, cached backgrounds, camera, optional local PNG override manifest |
| progression.js | Stars, talents, statistics, achievements, migration/validation |
| app.js | Menu, campaign, HUD, input, settings, Web Audio, localStorage |
| locales.js | UI string pairs and encyclopedia descriptions |
| tests.js | Real engine-based checks and automated strategy simulations |
| test-report.json | Results from the final JavaScript verification |

## Controls

Choose a tower or power, click/tap the map, then confirm. Select an existing tower to upgrade, sell or change its target priority. Click a crystal and focus it to direct towers in range to attack it. Space starts a wave or pauses; 1–3 choose equipped powers; Escape cancels. Zoom with +/−, mouse wheel or pinch; drag to pan. Settings control language, sound, effect quality and other preferences. 

## Tests (developer console)

```js
TowerDefense.SelfTest.run()
TowerDefense.SelfTest.levels()
TowerDefense.SelfTest.maps()
TowerDefense.SelfTest.towers()
TowerDefense.SelfTest.enemies()
TowerDefense.SelfTest.bosses()
TowerDefense.SelfTest.powers()
TowerDefense.SelfTest.mechanics()
TowerDefense.SelfTest.talents()
TowerDefense.SelfTest.achievements()
TowerDefense.SelfTest.storage()
TowerDefense.SelfTest.localization()
TowerDefense.SelfTest.performance()
TowerDefense.SelfTest.endless(100)
TowerDefense.SelfTest.balance(3)
TowerDefense.SelfTest.simulate(1,100)
```

The latter simulates 100 runs of level 1, cycling three deterministic strategies. Results are not a statistical guarantee or a substitute for human playtesting. The same Game class is used for play and simulation.

## Adding content

Use stable IDs in data.js. Add routes, names, mechanics and wave groups to the relevant level config. To add towers or enemies, extend their data and their dispatch logic in engine.js, rendering in render.js, and encyclopedia text in locales.js. For new chapters, extend chapter metadata, unlocks, progression and campaign UI. Optional PNG files can be registered in DATA.assets.towers (keys such as archer-4A) and DATA.assets.enemies (keys such as goblin). Paths are relative to the project. 

## Actual verification

- 202/202 engine/config/progression checks passed.
- 84/90 campaign simulations won without talents, with at least one successful strategy on 30/30 levels.
- 100 generated waves per endless map, 10 bosses each, plus one actual simulation trial per map.
- 200 simulation steps with 30 towers and 160 initial enemies in the performance scenario.
- JS source syntax checked; mock DOM/Canvas smoke tests exercised 16 UI actions, 30 maps and 70 tower variants. No real-browser or device test is claimed.
- See test-report.json for exact results and limitations.

## Remaining work / limitations

This is a playable V1 baseline rather than final production quality. In particular:
- All first-chapter bot strategies win with full health; later maps 23, 24, 27 and 30 are comparatively difficult. Rebalance after actual play.
- Individual routes and wave group compositions are defined, but site placement/decorations and several modifiers are deterministic templates, map dimensions are fixed.
- Procedural Canvas artwork has distinct silhouettes and terrain, but no fully hand-painted sprites. Some attack animations, boss telegraphs, map animations, sound effects and onboarding still need polish.
- Damage is resolved directly in the simulation with animated visual effects, not by physical projectile travel.
- Some complex mechanics (e.g. bridge terrain, free placement, guard behavior, hidden passages) are simplified. Full device/visual QA and exhaustive save-fuzz testing are outstanding.
- Bilingual content is present; full linguistic and browser-rendered localization QA remain outstanding.
- No advertising, Android packaging, online ranking or automatic merge to main.

All development is isolated to the tower-defense branch.

## Stage 2 — visual rebuild

New artwork is isolated under `art/`: terrain.js contains 30 campaign and 3 endless scene profiles and decorative landmarks; towers.js caches seven variants each of archer and cannon; kingdom.svg and world-*.svg contain original illustrated menu/campaign art; icons.svg contains shared icons. art-ui.css overrides the base UI. Gameplay files, level routes, placements, parameters, progression, existing enemy rendering and action handler are unchanged. Existing localStorage saves remain compatible (same origin/port and storage key).

Verification: 202/202 existing tests, 33/33 mock map renders, 14/14 mock starter sprite checks, 27/27 mock UI actions. See visual-report.json. No actual browser visual/FPS/viewport QA was performed. For real-browser pixel and drawing checks use the developer console:

```js
import('./art/visual-checks.js').then(m => m.runVisualChecks())
```

This optional check does not alter progress. Results depend on the browser and hardware; it is not a substitute for human visual inspection.
