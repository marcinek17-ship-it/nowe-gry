    /* ==========================================================================
       TARGETING LOGIC: DYNAMIC RANGE-BOUND AUTO-AIM & TOMBSTONE FALLBACK
       ========================================================================== */
    function getSpellAimTarget() {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      if (gameSettings.aimMode === 'manual') {
        const worldX = player.x + (mousePos.x - cx);
        const worldY = player.y + (mousePos.y - cy);
        const angle = Math.atan2(mousePos.y - cy, mousePos.x - cx);
        return { x: worldX, y: worldY, angle: angle, isManual: true, hasTarget: true };
      }

      let bestTarget = null;
      let minEnemyDist = AUTO_ENGAGE_RANGE;
      [...enemies,...(boss?[boss]:[])].forEach(en => {
        const d = Math.hypot(en.x - player.x, en.y - player.y);
        if (d < minEnemyDist) {
          minEnemyDist = d;
          bestTarget = en;
        }
      });

      if (bestTarget) {
        const angle = Math.atan2(bestTarget.y - player.y, bestTarget.x - player.x);
        return { x: bestTarget.x, y: bestTarget.y, angle: angle, isManual: false, hasTarget: true };
      }

      let bestTomb = null;
      let minTombDist = AUTO_ENGAGE_RANGE;
      tombstones.forEach(tb => {
        const d = Math.hypot(tb.x - player.x, tb.y - player.y);
        if (d < minTombDist) {
          minTombDist = d;
          bestTomb = tb;
        }
      });

      if (bestTomb) {
        const angle = Math.atan2(bestTomb.y - player.y, bestTomb.x - player.x);
        return { x: bestTomb.x, y: bestTomb.y, angle: angle, isManual: false, hasTarget: true };
      }

      return { x: player.x, y: player.y, angle: player.facing === 1 ? 0 : Math.PI, isManual: false, hasTarget: false };
    }

