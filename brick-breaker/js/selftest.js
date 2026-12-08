/* ==========================================================================
   PRISM BREAKER — Built-In Diagnostic & Automated Self-Test Suite
   Run in browser DevTools Console via: BB.SelfTest.run(150)
   ========================================================================== */
(function (global) {
  "use strict";

  const BB = (global.BB = global.BB || {});

  function assert(cond, msg) {
    if (!cond) throw new Error("Assertion failed: " + msg);
  }

  function approxEqual(a, b, eps) {
    return Math.abs(a - b) <= (eps || 1e-5);
  }

  function run(proceduralCount) {
    const count = proceduralCount || 150;
    const results = {
      passed: 0,
      failed: 0,
      errors: [],
      generatorReport: null
    };

    function test(name, fn) {
      try {
        fn();
        results.passed += 1;
      } catch (err) {
        results.failed += 1;
        results.errors.push(name + " -> " + err.message);
      }
    }

    // 1. Validate all handcrafted milestone levels & unlock compliance
    test("Handcrafted milestone levels & unlock schedule", function () {
      const milestoneIds = Object.keys(BB.Levels.HANDCRAFTED_MAP).map(Number);
      assert(milestoneIds.length >= 13, "Missing milestone handcrafted levels");
      milestoneIds.forEach(function (lvlNum) {
        const lvl = BB.Levels.getHandcraftedLevel(lvlNum);
        assert(lvl && lvl.blocks.length >= 10, "Level " + lvlNum + " missing blocks");
        const allowed = new Set(BB.Levels.getAvailableBlockTypes("campaign", lvlNum));
        lvl.blocks.forEach(function (b) {
          assert(allowed.has(b.type), "Level " + lvlNum + " uses locked block: " + b.type);
        });
      });
    });

    // 2. Physics angle clamping against infinite horizontal & vertical loops
    test("Physics angle clamping against infinite loops", function () {
      const ball = { vx: 500, vy: 0.01 };
      BB.Physics.enforceAngleBounds(ball, 500);
      assert(Math.abs(ball.vy) >= 500 * 0.24, "vy not clamped on near-horizontal vector");
      assert(approxEqual(Math.hypot(ball.vx, ball.vy), 500, 1e-4), "speed altered after horizontal clamp");

      const ballNeg = { vx: -500, vy: -0.01 };
      BB.Physics.enforceAngleBounds(ballNeg, 500);
      assert(ballNeg.vy <= -500 * 0.24, "negative vy not clamped on near-horizontal vector");
      assert(ballNeg.vx < 0, "vx sign flipped during clamp");

      const ball2 = { vx: 0.01, vy: -500 };
      BB.Physics.enforceAngleBounds(ball2, 500);
      assert(Math.abs(ball2.vx) >= 500 * 0.24, "vx not clamped on near-vertical vector");
      assert(approxEqual(Math.hypot(ball2.vx, ball2.vy), 500, 1e-4), "speed altered after vertical clamp");
    });

    // 3. High-speed anti-tunneling collision test
    test("Physics anti-tunneling at max speed (780 px/s)", function () {
      const blk = BB.Levels.createBlockFromChar("N", 4, 5, 1);
      const rect = BB.Physics.getBlockRect(blk);
      let hitCount = 0;

      const simState = {
        blocks: [blk],
        paddle: { x: 270, y: 856, w: 104, h: 16 },
        balls: [
          {
            x: rect.x + rect.w * 0.5,
            y: rect.y + rect.h + 15,
            vx: 0,
            vy: -780,
            r: 9,
            baseSpeed: 780,
            latched: false,
            caughtByMagnet: false,
            latchOffset: 0,
            latchTimer: 0,
            trail: [],
            piercedIds: new Set()
          }
        ],
        slowTimer: 0,
        fireTimer: 0,
        magnetTimer: 0,
        shieldActive: false
      };

      BB.Physics.step(simState, 0.05, {
        onBlockHit: function () { hitCount += 1; }
      });
      assert(hitCount >= 1, "Fast ball tunneled through block");
    });

    // 4. Automatic aimer sweep, left/right direction parity & Magnet consistency
    test("Auto-aimer sweep, launch direction consistency & Magnet", function () {
      const gState = BB.Game.state;
      const prevStatus = gState.status;
      const prevAim = gState.aimAngle;
      const prevPhase = gState.aimPhase;
      const prevBalls = gState.balls.slice();
      const prevPaddleX = gState.paddle.x;

      gState.status = "playing";
      BB.Game.resetAimSweeper();
      const startAng = gState.aimAngle;
      BB.Game.updateAimSweeper(0.25);
      assert(gState.aimAngle !== startAng, "Auto-aimer did not sweep over time");

      // Verify left & right launch angles match preview vector identically
      [-0.5, 0.5, -0.02, 0.02].forEach(function (testAng) {
        gState.aimAngle = testAng;
        gState.paddle.x = 320;
        const b = {
          x: 320,
          y: 838,
          vx: 123,
          vy: 456, // old pre-catch velocity must be ignored
          r: 9,
          baseSpeed: 500,
          latched: true,
          caughtByMagnet: true,
          latchOffset: 0,
          latchTimer: 3.0,
          trail: [],
          piercedIds: new Set()
        };
        gState.balls = [b];
        const preview = BB.Game.getCurrentLaunchVelocity(b);
        BB.Game.launchLatchedBalls(true);

        assert(approxEqual(b.vx, preview.vx, 1e-6), "Launched vx != aim vx at angle " + testAng);
        assert(approxEqual(b.vy, preview.vy, 1e-6), "Launched vy != aim vy at angle " + testAng);
        if (testAng < 0) assert(b.vx < 0, "Aim left must launch left");
        if (testAng > 0) assert(b.vx > 0, "Aim right must launch right");
      });

      gState.status = prevStatus;
      gState.aimAngle = prevAim;
      gState.aimPhase = prevPhase;
      gState.balls = prevBalls;
      gState.paddle.x = prevPaddleX;
    });

    // 5. New block types: Moving, Splitting, Phasing, Linked
    test("New block mechanics (Moving, Splitting, Phasing, Linked)", function () {
      // Moving block movement & collision rect
      const mov = BB.Levels.createBlockFromChar("M", 3, 2, 10);
      mov.trackMinCol = 2;
      mov.trackMaxCol = 4;
      const r0 = BB.Physics.getBlockRect(mov);
      BB.Physics.step({ blocks: [mov], balls: [], paddle: { x: 270, y: 856, w: 104, h: 16 } }, 0.25, {});
      const r1 = BB.Physics.getBlockRect(mov);
      assert(r1.x !== r0.x, "Moving block did not translate horizontally");

      // Phasing block active vs inactive state
      const ph = BB.Levels.createBlockFromChar("P", 4, 2, 20);
      ph.phaseActive = false;
      ph.phaseTimer = 0;
      let phaseHits = 0;
      const rectP = BB.Physics.getBlockRect(ph);
      BB.Physics.step({
        blocks: [ph],
        paddle: { x: 270, y: 856, w: 104, h: 16 },
        balls: [{
          x: rectP.x + rectP.w * 0.5,
          y: rectP.y + rectP.h * 0.5,
          vx: 0,
          vy: -400,
          r: 9,
          baseSpeed: 400,
          latched: false,
          trail: [],
          piercedIds: new Set()
        }],
        slowTimer: 0,
        fireTimer: 0,
        magnetTimer: 0,
        shieldActive: false
      }, 0.01, {
        onBlockHit: function () { phaseHits++; }
      });
      assert(phaseHits === 0, "Inactive phasing block must not collide");

      // Linked blocks shared damage without infinite recursion
      const gState = BB.Game.state;
      const prevBlocks = gState.blocks.slice();
      const l1 = BB.Levels.createBlockFromChar("L", 1, 1, 301);
      const l2 = BB.Levels.createBlockFromChar("L", 7, 1, 302);
      BB.Levels.finalizeSpecialBlocks([l1, l2]);
      gState.blocks = [l1, l2];
      BB.Game.damageBlock(l1, BB.Physics.getBlockRect(l1), 1, false, false);
      assert(l1.hp === 1 && l2.hp === 1, "Linked pair did not share 1 HP damage cleanly");

      // Splitting block splits into 2 required fragments
      const sp = BB.Levels.createBlockFromChar("S", 4, 3, 401);
      gState.blocks = [sp];
      BB.Game.damageBlock(sp, BB.Physics.getBlockRect(sp), 1, false, false);
      const activeFrags = gState.blocks.filter(function (b) { return !b.destroyed && b.isSplitChild; });
      assert(activeFrags.length === 2, "Splitting block must spawn 2 active fragments");
      assert(!BB.Game.checkStageCleared(), "Stage must not clear while split fragments remain");

      gState.blocks = prevBlocks;
    });

    // 6. Generator diagnostics across 150+ levels + unlock boundaries + Endless progression
    test("Generator diagnostics (" + count + " levels) + unlock boundaries + Endless", function () {
      const report = BB.Generator.runDiagnostics(count);
      results.generatorReport = report;

      assert(report.checkedLevels === count, "Did not check " + count + " levels");
      assert(report.validLevels === count, "Invalid procedural levels: " + (count - report.validLevels));
      assert(report.illegalMechanicsDetected === 0, "Illegal mechanics detected");
      assert(report.geometricIssuesDetected === 0, "Geometric issues detected");
      assert(report.deterministic === true, "Generator failed determinism check");
      assert(report.familiesUsedCount >= 10, "Too few pattern families used");

      // Boundary checks right before and after unlock milestones
      const boundaries = [
        { before: 29, after: 31, type: "moving" },
        { before: 39, after: 41, type: "splitting" },
        { before: 54, after: 56, type: "phasing" },
        { before: 69, after: 71, type: "linked" }
      ];
      boundaries.forEach(function (bnd) {
        const beforeAvail = new Set(BB.Levels.getAvailableBlockTypes("campaign", bnd.before));
        const afterAvail = new Set(BB.Levels.getAvailableBlockTypes("campaign", bnd.after));
        assert(!beforeAvail.has(bnd.type), bnd.type + " unlocked too early at " + bnd.before);
        assert(afterAvail.has(bnd.type), bnd.type + " not unlocked at " + bnd.after);
      });

      // Endless independent progression check
      assert(!new Set(BB.Levels.getAvailableBlockTypes("endless", 1)).has("linked"), "Linked unlocked too early in Endless");
      assert(new Set(BB.Levels.getAvailableBlockTypes("endless", 20)).has("linked"), "Linked not unlocked at Endless wave 20");
    });

    // 7. Translation completeness check (PL & EN)
    test("I18n PL & EN dictionary parity", function () {
      const plKeys = Object.keys(BB.I18n.DICT.pl);
      const enKeys = Object.keys(BB.I18n.DICT.en);
      assert(plKeys.length === enKeys.length, "PL/EN key count mismatch");
      plKeys.forEach(function (k) {
        assert(typeof BB.I18n.DICT.en[k] === "string", "Missing EN key: " + k);
      });
    });

    console.log("[PrismBreaker SelfTest]", results);
    return results;
  }

  BB.SelfTest = { run };
})(window);
