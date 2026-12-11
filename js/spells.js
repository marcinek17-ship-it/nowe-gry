    /* ==========================================================================
       ACTIVE SPELLS (RANGE-CHECKED BEFORE SHOOTING)
       ========================================================================== */
    function updateSpells(dt) {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      Object.keys(player.spells).forEach(key => {
        spellTimers[key] = (spellTimers[key] || 0) + dt;
        const lvl = player.spells[key];

        if (key === 'soul_bolt' && spellTimers[key] >= 0.75) {
          const aim = getSpellAimTarget();
          if (aim.hasTarget || aim.isManual) {
            spellTimers[key] = 0;
            projectiles.push({
              x: player.x, y: player.y,
              vx: Math.cos(aim.angle) * 420, vy: Math.sin(aim.angle) * 420,
              dmg: 28 * (1 + lvl * 0.2), radius: 8, life: 1.4, color: '#c084fc', type: 'soul_bolt'
            });
          }
        }

        if (key === 'glacial' && spellTimers[key] >= 1.5) {
          const aim = getSpellAimTarget();
          if (aim.hasTarget || aim.isManual) {
            spellTimers[key] = 0;
            const count = 3 + lvl;
            for (let i = 0; i < count; i++) {
              const spread = (i - (count - 1) / 2) * 0.18;
              projectiles.push({
                x: player.x, y: player.y,
                vx: Math.cos(aim.angle + spread) * 400,
                vy: Math.sin(aim.angle + spread) * 400,
                dmg: 18 * (1 + lvl * 0.15), radius: 7, life: 1.2, color: '#38bdf8', pierce: 2, type: 'ice'
              });
            }
          }
        }

        if (key === 'hellfire' && spellTimers[key] >= 2.8) {
          let target = null;
          if (gameSettings.aimMode === 'manual') {
            target = { x: player.x + (mousePos.x - cx), y: player.y + (mousePos.y - cy) };
          } else {
            const nearEn = findNearestEnemyInRange(AUTO_ENGAGE_RANGE);
            if (nearEn) target = nearEn;
            else {
              const nearTb = findNearestTombstoneInRange(AUTO_ENGAGE_RANGE);
              if (nearTb) target = nearTb;
            }
          }

          if (target) {
            spellTimers[key] = 0;
            sound.playBomb();
            screenShakeTime = 0.25;
            const blastRadius = 70 + lvl * 15;
            
            [...enemies,...(boss?[boss]:[])].forEach(en => {
              if (Math.hypot(en.x - target.x, en.y - target.y) < blastRadius) {
                en.hp -= (45 * (1 + lvl * 0.25)) * (gy.power>0?1.25:1);
                en.hitFlash = 0.15;
                spawnDamageNumber(en.x, en.y, 45 * (1 + lvl * 0.25), '#f97316');
              }
            });
            tombstones.forEach(tb => {
              if (Math.hypot(tb.x - target.x, tb.y - target.y) < blastRadius) {
                tb.hp -= 45;
              }
            });
            spawnParticles(target.x, target.y, '#f97316', 16);
            spawnParticles(target.x, target.y, '#fbbf24', 8);
          }
        }

        if (key === 'plague' && spellTimers[key] >= 2.5) {
          let target = null;
          if (gameSettings.aimMode === 'manual') {
            target = { x: player.x + (mousePos.x - cx), y: player.y + (mousePos.y - cy) };
          } else {
            target = findNearestEnemyInRange(AUTO_ENGAGE_RANGE) || findNearestTombstoneInRange(AUTO_ENGAGE_RANGE);
          }

          if (target) {
            spellTimers[key] = 0;
            const blastRadius = 60 + lvl * 10;
            sound.playTone(400, 'triangle', 0.2, 0.2);
            
            [...enemies,...(boss?[boss]:[])].forEach(en => {
              if (Math.hypot(en.x - target.x, en.y - target.y) < blastRadius) {
                en.hp -= (26 * (1 + lvl * 0.2)) * (gy.power>0?1.25:1);
                en.hitFlash = 0.12;
                if(en!==boss)en.speed *= 0.85;
                spawnDamageNumber(en.x, en.y, 26 * (1 + lvl * 0.2), '#4ade80');
              }
            });
            tombstones.forEach(tb => {
              if (Math.hypot(tb.x - target.x, tb.y - target.y) < blastRadius) {
                tb.hp -= 26;
              }
            });
            spawnParticles(target.x, target.y, '#22c55e', 14);
          }
        }

        if (key === 'lightning' && spellTimers[key] >= 2.0) {
          let targetOrigin = player;
          if (gameSettings.aimMode === 'manual') {
            const worldMx = player.x + (mousePos.x - cx);
            const worldMy = player.y + (mousePos.y - cy);
            let closestToCursor = null;
            let minCDist = 280;
            [...enemies,...(boss?[boss]:[])].forEach(en => {
              const d = Math.hypot(en.x - worldMx, en.y - worldMy);
              if (d < minCDist) {
                minCDist = d;
                closestToCursor = en;
              }
            });
            if (closestToCursor) targetOrigin = closestToCursor;
          }

          let chain = findEnemyChain(targetOrigin, 2 + lvl, 220);
          if (chain.length > 0) {
            spellTimers[key] = 0;
            sound.playTone(850, 'sawtooth', 0.1, 0.25);
            chain.forEach((en) => {
              en.hp -= (32 * (1 + lvl * 0.2)) * (gy.power>0?1.25:1);
              en.hitFlash = 0.15;
              spawnDamageNumber(en.x, en.y, 32 * (1 + lvl * 0.2), '#38bdf8');
              spawnParticles(en.x, en.y, '#67e8f9', 5);
            });
          }
        }

        if (key === 'blades') {
          const bladeCount = 1 + lvl;
          const orbitDist = 65;
          for (let b = 0; b < bladeCount; b++) {
            const curBladeAng = bladeAngle + (b * (Math.PI * 2 / bladeCount));
            const bx = player.x + Math.cos(curBladeAng) * orbitDist;
            const by = player.y + Math.sin(curBladeAng) * orbitDist;

            [...enemies,...(boss?[boss]:[])].forEach(en => {
              if (Math.hypot(en.x - bx, en.y - by) < en.radius + 15) {
                en.hp -= ((24 * (1 + lvl * 0.15)) * dt * 3.5) * (gy.power>0?1.25:1);
                en.hitFlash = 0.08;
                if (Math.random() < 0.2) {
                  spawnDamageNumber(en.x, en.y, 16, '#c084fc');
                  spawnParticles(bx, by, '#a855f7', 2);
                }
              }
            });

            tombstones.forEach(tb => {
              if (Math.hypot(tb.x - bx, tb.y - by) < tb.radius + 16) {
                tb.hp -= (32 * (1 + lvl * 0.15)) * dt * 4;
                if (Math.random() < 0.25) {
                  sound.playRockSmash();
                  spawnParticles(bx, by, '#94a3b8', 2);
                }
              }
            });
          }
        }
      });
    }

    function findNearestEnemyInRange(maxR) {
      let nearest = null;
      let minDist = maxR;
      [...enemies,...(boss?[boss]:[])].forEach(en => {
        const d = Math.hypot(en.x - player.x, en.y - player.y);
        if (d < minDist) {
          minDist = d;
          nearest = en;
        }
      });
      return nearest;
    }

    function findNearestTombstoneInRange(maxR) {
      let nearest = null;
      let minDist = maxR;
      tombstones.forEach(tb => {
        const d = Math.hypot(tb.x - player.x, tb.y - player.y);
        if (d < minDist) {
          minDist = d;
          nearest = tb;
        }
      });
      return nearest;
    }

    function findEnemyChain(startOrigin, maxJumps, maxDist) {
      let visited = [];
      let currentOrigin = startOrigin;
      for (let i = 0; i < maxJumps; i++) {
        let best = null;
        let bestDist = maxDist;
        [...enemies,...(boss?[boss]:[])].forEach(en => {
          if (!visited.includes(en)) {
            const d = Math.hypot(en.x - currentOrigin.x, en.y - currentOrigin.y);
            if (d < bestDist) {
              bestDist = d;
              best = en;
            }
          }
        });
        if (best) {
          visited.push(best);
          currentOrigin = best;
        } else {
          break;
        }
      }
      return visited;
    }

