# Tower Defense — ProjectM Studio

Standalone HTML5 / Canvas 2D game. No backend, account, CDN or build step.
## Start
From the repository root run `python -m http.server 8000`, then open http://localhost:8000/tower-defense/ . Serve over HTTP(S) because ES modules are used. Static hosting and relative paths are supported.
## Files
- data.js: tower/enemy/power parameters, campaign route definitions, unlocks and wave configurations
- engine.js: fixed-step simulation, combat, building, effects, waves and snapshots
- render.js: Canvas renderer, cached map backgrounds
- progression.js: stars, talent spending, achievements, save validation
- app.js: menu, campaign, gameplay HUD, localStorage and controls
- tests.js: engine checks and automated strategy simulations
## Controls
Choose a tower or power, click/tap the map, then confirm. Select a tower to upgrade, sell or change its target priority. Space starts a wave or pauses, 1–3 select equipped powers, Escape cancels. Set language in Settings.
## Self tests
Open browser developer console:
```js
TowerDefense.SelfTest.checks()
TowerDefense.SelfTest.simulate(1, 0)
TowerDefense.SelfTest.run(3)
```
The simulation uses the same Game class as the playable interface. It is a heuristic player, not proof of balance. A failed strategy does not establish that a map is impossible.
## Development
Adjust data.js parameters; define additional explicit routes, names, mechanics and wave groups. Keep existing identifiers stable. Save schema version is 1, with snapshot support for current battle. Import validates basic structure, not every nested field.
## Current limitations
Initial playable implementation; visual quality, combat and campaign balance require iteration. Waves and building sites currently use deterministic templates on explicitly authored paths, not fully individually authored layouts/waves. Endless mode reuses chapter finale maps. Several environment effects are simplified; crystal targeting/destruction, true bridge terrain, music, advanced effects, camera zoom/pan, complete tutorials and exhaustive save migration/validation are not complete. Some graphics reuse silhouettes, effects and settings are partial. No claim of browser E2E or mobile testing. No merge to main.
