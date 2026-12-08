(function (global) {
  'use strict';
  const NS = (global.OneShotGolf = global.OneShotGolf || {});

  function nowMs() {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }

  function makeTestLevel(partial) {
    return NS.Obstacles.normalizeLevel(Object.assign({
      id: 999,
      ball: { x: 180, y: 450 },
      hole: { x: 310, y: 60 }
    }, partial));
  }

  /**
   * Comprehensive automated self-test suite runnable from browser console:
   *   OneShotGolf.SelfTest.run(150)
   */
  function run(proceduralCount) {
    const count = Math.max(150, Number(proceduralCount) || 150);
    const tTotalStart = nowMs();
    const checks = [];

    function addCheck(name, passed, details) {
      checks.push({ name: name, passed: Boolean(passed), details: details || '' });
    }

    // Preserve sandbox/save state so SelfTest itself does not pollute player progress
    const prevSandbox = NS.Storage.isSandboxMode();
    const saveBeforeTest = JSON.stringify(NS.Storage.getData());

    // 1. Initialization without errors
    addCheck(
      'initialization',
      Boolean(NS.CONFIG && NS.Physics && NS.Obstacles && NS.Levels && NS.Generator && NS.Solver && NS.Game && NS.Game.isInitialized()),
      'Core modules loaded and Game initialized'
    );

    // 2. RNG correctness & bounds (verifies the rngRange bug is eliminated)
    {
      const rngA = NS.Generator.createRng(12345);
      const rngB = NS.Generator.createRng(12345);
      let rngOk = true;
      for (let i = 0; i < 50; i++) {
        const v1 = NS.Generator.rngRange(rngA, 10, 50);
        const v2 = NS.Generator.rngRange(rngB, 10, 50);
        if (!Number.isFinite(v1) || v1 < 10 || v1 > 50 || Math.abs(v1 - v2) > 1e-12) {
          rngOk = false;
          break;
        }
      }
      let threwOnBadRng = false;
      try {
        NS.Generator.rngRange(10, 50);
      } catch (e) {
        threwOnBadRng = true;
      }
      addCheck('rng_correctness', rngOk && threwOnBadRng, `deterministicInBounds=${rngOk}, badRngGuarded=${threwOnBadRng}`);
    }

    // 3. Physics core checks (wall, corner, turf, sand, ice, portal, bumper, boost, moving, spinner, buttons, hole)
    {
      const lvlW = makeTestLevel({ ball: { x: 180, y: 400 }, walls: [{ x: 180, y: 310, w: 180, h: 16, angle: 0 }] });
      const resW = NS.Physics.simulateShot(lvlW, 0, -450, 0, { maxTime: 1.5 });
      addCheck('wall_collision', resW.bounces >= 1 && resW.finalY > 318, `bounces=${resW.bounces}`);

      const lvlC = makeTestLevel({ ball: { x: 112, y: 400 }, walls: [{ x: 180, y: 320, w: 120, h: 16, angle: 0 }] });
      const resC = NS.Physics.simulateShot(lvlC, 0, -420, 0, { maxTime: 2.0 });
      addCheck('corner_bounce', resC.bounces >= 1 && Math.abs(resC.finalX - 112) > 10, `finalX=${resC.finalX.toFixed(1)}`);

      const lvlTurf = makeTestLevel({ ball: { x: 180, y: 500 }, hole: { x: 60, y: 60 } });
      const lvlSand = makeTestLevel({ ball: { x: 180, y: 500 }, hole: { x: 60, y: 60 }, sand: [{ shape: 'rect', x: 180, y: 340, w: 220, h: 300, rx: 10 }] });
      const lvlIce = makeTestLevel({ ball: { x: 180, y: 520 }, hole: { x: 60, y: 60 }, ice: [{ shape: 'rect', x: 180, y: 320, w: 180, h: 380, rx: 10 }] });
      const rT = NS.Physics.simulateShot(lvlTurf, 0, -300, 0);
      const rS = NS.Physics.simulateShot(lvlSand, 0, -340, 0);
      const rT340 = NS.Physics.simulateShot(lvlTurf, 0, -340, 0);
      const rT240 = NS.Physics.simulateShot(makeTestLevel({ ball: { x: 180, y: 520 }, hole: { x: 60, y: 60 } }), 0, -240, 0);
      const rI = NS.Physics.simulateShot(lvlIce, 0, -240, 0);
      addCheck('friction_turf_sand_ice', rT.outcome === 'miss' && (500 - rS.finalY) < (500 - rT340.finalY) * 0.65 && (520 - rI.finalY) > (520 - rT240.finalY) * 1.6,
        `sandRatio=${((500 - rS.finalY) / (500 - rT340.finalY)).toFixed(2)}, iceRatio=${((520 - rI.finalY) / (520 - rT240.finalY)).toFixed(2)}`);

      const lvlP = makeTestLevel({
        ball: { x: 120, y: 480 }, hole: { x: 260, y: 120 },
        portals: [{ id: 'tp', colorIndex: 0, a: { x: 120, y: 380, r: 18 }, b: { x: 260, y: 240, r: 18 }, exitAngleOffset: 0 }]
      });
      const rP = NS.Physics.simulateShot(lvlP, 0, -380, 0);
      addCheck('portals', rP.portalUses === 1 && rP.outcome === 'sink', `uses=${rP.portalUses}, out=${rP.outcome}`);

      const lvlBm = makeTestLevel({ ball: { x: 180, y: 450 }, hole: { x: 60, y: 60 }, bumpers: [{ id: 'b1', x: 180, y: 350, r: 18, boost: 1.25, minSpeed: 420, maxSpeed: 680 }] });
      const rBm = NS.Physics.simulateShot(lvlBm, 0, -260, 0, { maxTime: 0.9 });
      addCheck('bumpers', rBm.bumperHits === 1 && rBm.finalY > 380, `hits=${rBm.bumperHits}`);

      const lvlBs = makeTestLevel({ ball: { x: 180, y: 520 }, hole: { x: 60, y: 60 }, boostZones: [{ x: 180, y: 420, w: 120, h: 48, angle: -Math.PI / 2, accel: 850, maxSpeed: 600 }] });
      const rNoBs = NS.Physics.simulateShot(makeTestLevel({ ball: { x: 180, y: 520 }, hole: { x: 60, y: 60 } }), 0, -200, 0);
      const rBs = NS.Physics.simulateShot(lvlBs, 0, -200, 0);
      addCheck('boost_zones', rBs.finalY < rNoBs.finalY - 80, `deltaY=${(rNoBs.finalY - rBs.finalY).toFixed(1)}`);

      const lvlMg = makeTestLevel({ ball: { x: 180, y: 460 }, hole: { x: 180, y: 120 }, movingGates: [{ x: 180, y: 300, w: 96, h: 16, angle: 0, moveAngle: 0, amplitude: 90, speed: 1.5, phase: 0 }] });
      addCheck('moving_obstacles', NS.Physics.simulateShot(lvlMg, 0, -520, 0).bounces >= 1 && NS.Physics.simulateShot(lvlMg, 0, -520, 1.1).outcome === 'sink', 't=0 blocks, t=1.1 sinks');

      const lvlSp = makeTestLevel({ ball: { x: 180, y: 460 }, hole: { x: 60, y: 60 }, spinners: [{ x: 180, y: 340, length: 120, thickness: 14, angularSpeed: 2.0, phase: 0 }] });
      addCheck('rotating_obstacles', NS.Physics.simulateShot(lvlSp, 0, -450, 0).bounces >= 1, 'spinner deflects');

      const lvlBt = makeTestLevel({
        ball: { x: 180, y: 500 }, hole: { x: 180, y: 120 },
        buttons: [{ id: 'bt', gateId: 'gt', colorIndex: 0, x: 180, y: 390, r: 18 }],
        gates: [{ id: 'gt', colorIndex: 0, x: 180, y: 240, w: 200, h: 16, angle: 0 }]
      });
      const rBt = NS.Physics.simulateShot(lvlBt, 0, -560, 0);
      addCheck('buttons_and_gates', rBt.buttonHits === 1 && rBt.outcome === 'sink', `btnHits=${rBt.buttonHits}`);
    }

    // 4. All 12 handcrafted intro levels + Level 10 water direct-shot & bank-shot check
    {
      const hc = NS.Levels.getAllHandcrafted();
      const failedIds = [];
      const unlockViolations = [];
      for (let i = 0; i < hc.length; i++) {
        if (!NS.Solver.verifySolution(hc[i], hc[i].solution)) failedIds.push(hc[i].id);
        if (!NS.Obstacles.areAllMechanicsUnlocked(hc[i], hc[i].id)) unlockViolations.push(hc[i].id);
      }
      addCheck('handcrafted_12_intro_levels', hc.length === 12 && failedIds.length === 0 && unlockViolations.length === 0,
        `count=${hc.length}, failed=[${failedIds.join(',')}], unlockViol=[${unlockViolations.join(',')}]`);

      // Level 10 water check: direct shot hits water, stored bank shot sinks
      const lvl10 = NS.Levels.getHandcraftedLevel(10);
      const dirAng = Math.atan2(lvl10.hole.y - lvl10.ball.y, lvl10.hole.x - lvl10.ball.x);
      const vDir = NS.Physics.velocityFromAnglePower(dirAng, 0.7);
      const rDirect = NS.Physics.simulateShot(lvl10, vDir.vx, vDir.vy, 0);
      const rBank = NS.Physics.simulateShot(lvl10, lvl10.solution.vx, lvl10.solution.vy, 0);
      addCheck('level10_water_bank_behavior', rDirect.outcome === 'water' && rBank.outcome === 'sink' && rBank.bounces >= 1,
        `direct=${rDirect.outcome}, bank=${rBank.outcome}(bounces=${rBank.bounces})`);
    }

    // 5. Handcrafted -> Procedural transitions (2->3, 5->6, 10->11, 100->101)
    {
      const transitions = [[2, 3], [5, 6], [10, 11], [100, 101]];
      let transOk = true;
      for (let i = 0; i < transitions.length; i++) {
        const a = NS.Generator.getLevel(transitions[i][0]);
        const b = NS.Generator.getLevel(transitions[i][1]);
        if (!a || !b || !a.meta.isHandcrafted || b.meta.isHandcrafted || !NS.Solver.verifySolution(b, b.solution)) {
          transOk = false;
        }
      }
      addCheck('handcrafted_to_procedural_transitions', transOk, 'Verified 2->3, 5->6, 10->11, 100->101');
    }

    // 6. Generator determinism
    {
      NS.Generator.clearCache();
      const g1 = NS.Generator.getLevel(11, { bypassCache: true, ignoreFingerprint: true });
      const g2 = NS.Generator.getLevel(11, { bypassCache: true, ignoreFingerprint: true });
      const detOk = g1.family === g2.family && Math.abs(g1.ball.x - g2.ball.x) < 1e-6 && Math.abs(g1.hole.x - g2.hole.x) < 1e-6;
      addCheck('generator_determinism', detOk, `hole11 family=${g1.family}`);
    }

    // 7. Procedural generation stress test: at least 150 procedural levels spanning 3..180+ (including >100)
    NS.Generator.clearCache();
    const tGenStart = nowMs();
    const familiesUsed = new Set();
    const fingerprints = new Set();
    let checkedBoards = 0;
    let generatedBoards = 0;
    let rejectedConfigs = 0;
    let fallbacksUsed = 0;
    let duplicatesDetected = 0;
    let resimPassed = 0;
    let resimFailed = 0;
    const lockedViolations = [];
    let checkedAbove100 = 0;

    let holeCursor = 3;
    while (checkedBoards < count) {
      if (NS.Levels.isIntroLevel(holeCursor)) {
        holeCursor++;
        continue;
      }
      const lvl = NS.Generator.getLevel(holeCursor, { timeBudgetMs: 40, maxAttempts: 16 });
      checkedBoards++;
      if (holeCursor > 100) checkedAbove100++;
      if (lvl.meta && lvl.meta.rejectedBeforeAccept) {
        rejectedConfigs += lvl.meta.rejectedBeforeAccept;
      }
      if (lvl.meta && lvl.meta.isFallback) fallbacksUsed++;
      else generatedBoards++;

      familiesUsed.add(lvl.family);

      if (!NS.Obstacles.areAllMechanicsUnlocked(lvl, holeCursor)) {
        lockedViolations.push(`${holeCursor}:${NS.Obstacles.getUsedMechanics(lvl).join('+')}`);
      }

      const fp = NS.Generator.fingerprintLevel(lvl);
      if (fingerprints.has(fp)) duplicatesDetected++;
      else fingerprints.add(fp);

      if (NS.Solver.verifySolution(lvl, lvl.solution)) resimPassed++;
      else resimFailed++;

      holeCursor++;
    }
    const generationTimeMs = Math.round(nowMs() - tGenStart);

    addCheck('procedural_150_solvable', resimPassed === count && resimFailed === 0 && checkedAbove100 >= 40,
      `passed=${resimPassed}/${count}, above100=${checkedAbove100}`);
    addCheck('mechanic_unlock_enforcement', lockedViolations.length === 0,
      `violations=${lockedViolations.length} [${lockedViolations.slice(0, 5).join(', ')}]`);
    addCheck('procedural_diversity', familiesUsed.size >= 12,
      `familiesUsed=${familiesUsed.size}/16, duplicates=${duplicatesDetected}`);

    // 8. Aim assist tiers (full on intro levels, limited on procedural levels)
    {
      const prevDbg = NS.Game.getState().debugMode;
      NS.Game.setDebugMode(false);
      NS.Storage.setSandboxMode(true);
      NS.Storage.setSetting('aimGuide', true);
      const m1 = NS.Game.getAimAssistMode(1);
      const m10 = NS.Game.getAimAssistMode(10);
      const m100 = NS.Game.getAimAssistMode(100);
      const m3 = NS.Game.getAimAssistMode(3);
      const m12 = NS.Game.getAimAssistMode(12);
      const m105 = NS.Game.getAimAssistMode(105);
      addCheck('aim_assist_tiers',
        m1 === 'full' && m10 === 'full' && m100 === 'full' && m3 === 'limited' && m12 === 'limited' && m105 === 'limited',
        `intro=(${m1},${m10},${m100}), proc=(${m3},${m12},${m105})`);
      NS.Game.setDebugMode(prevDbg);
    }

    // 9. Lives system: 3 lives, single decrement, exact board repeat on miss, +1 recovery at hole 10 (once), game over at 0
    {
      NS.Storage.setSandboxMode(true);
      NS.Game.setDebugMode(false);
      NS.Game.startNewRun();
      const s0 = NS.Game.getState();
      const lvlBeforeFail = s0.level;
      const startLives = s0.lives;

      // Miss once -> 2 lives, calling fail twice on same shot still leaves 2 lives
      NS.Game._testSimulateFail('miss');
      NS.Game._testSimulateFail('miss'); // guarded double-call
      const livesAfter1Fail = NS.Game.getState().lives;
      NS.Game._testResetSameHole();
      const sameBoardOk = NS.Game.getState().level === lvlBeforeFail && NS.Game.getState().holeNumber === 1;

      // Test recovery at hole 10 when below 3 lives (and no double recovery)
      NS.Game._testLoadHole(10);
      NS.Game._testSimulateSink(false); // should recover 2 -> 3
      const livesAfterHole10 = NS.Game.getState().lives;

      // Lose all 3 lives -> gameover
      NS.Game._testLoadHole(3);
      NS.Game._testSimulateFail('miss'); NS.Game._testResetSameHole();
      NS.Game._testSimulateFail('miss'); NS.Game._testResetSameHole();
      NS.Game._testSimulateFail('miss');
      const endState = NS.Game.getState();

      addCheck('lives_system_loss_repeat_recovery_gameover',
        startLives === 3 && livesAfter1Fail === 2 && sameBoardOk && livesAfterHole10 === 3 && endState.lives === 0 && endState.gameState === 'gameover',
        `start=${startLives}, after1Fail=${livesAfter1Fail}, sameBoard=${sameBoardOk}, afterH10=${livesAfterHole10}, end=${endState.gameState}(${endState.lives})`);

      // Return cleanly to menu
      NS.Game.returnToMenu();
    }

    // 10. DEBUG mode save isolation check
    {
      NS.Storage.setSandboxMode(true);
      const before = JSON.stringify(NS.Storage.getData());
      NS.Storage.recordGameStart();
      NS.Storage.recordHoleReached(999);
      NS.Storage.recordSink('__dbg_test__', 9999, 999, true, 500);
      const after = JSON.stringify(NS.Storage.getData());
      addCheck('debug_save_isolation', before === after && saveBeforeTest === after, 'Zero persistent mutation in sandbox/debug mode');
    }

    // 11. i18n completeness PL/EN
    {
      const plKeys = Object.keys(NS.I18n.DICT.pl);
      const enKeys = Object.keys(NS.I18n.DICT.en);
      const missEn = plKeys.filter((k) => !Object.prototype.hasOwnProperty.call(NS.I18n.DICT.en, k));
      const missPl = enKeys.filter((k) => !Object.prototype.hasOwnProperty.call(NS.I18n.DICT.pl, k));
      addCheck('i18n_completeness', missEn.length === 0 && missPl.length === 0,
        `pl=${plKeys.length}, en=${enKeys.length}, missEn=${missEn.length}, missPl=${missPl.length}`);
    }

    // Restore sandbox state
    NS.Storage.setSandboxMode(prevSandbox);

    const passedCount = checks.filter((c) => c.passed).length;
    const failedChecks = checks.filter((c) => !c.passed);

    const report = {
      summary: {
        totalChecks: checks.length,
        passedChecks: passedCount,
        failedChecks: failedChecks.length,
        totalTimeMs: Math.round(nowMs() - tTotalStart)
      },
      generatorReport: {
        checkedBoards: checkedBoards,
        checkedAbove100: checkedAbove100,
        generatedBoards: generatedBoards,
        rejectedConfigs: rejectedConfigs,
        fallbacksUsed: fallbacksUsed,
        familiesUsedCount: familiesUsed.size,
        familiesUsed: Array.from(familiesUsed),
        duplicatesDetected: duplicatesDetected,
        lockedMechanicViolations: lockedViolations.length,
        generationTimeMs: generationTimeMs,
        resimulationPassed: resimPassed,
        resimulationFailed: resimFailed
      },
      checks: checks
    };

    if (typeof console !== 'undefined' && console.groupCollapsed) {
      console.groupCollapsed(`[OneShotGolf SelfTest] ${passedCount}/${checks.length} checks passed | ${resimPassed}/${count} procedural levels verified in ${generationTimeMs}ms`);
      console.table(checks);
      console.log('Generator Report:', report.generatorReport);
      console.groupEnd();
    }

    return report;
  }

  NS.SelfTest = {
    run
  };
})(window);
