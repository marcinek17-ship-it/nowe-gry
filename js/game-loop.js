    /* ==========================================================================
       MAIN LOOP ANIMATION & UPDATE LOGIC
       ========================================================================== */
    let lastTime = performance.now();
    let spawnTimer = 0;
    let spellTimers = { soul_bolt: 0, blades: 0, lightning: 0, hellfire: 0, plague: 0, glacial: 0 };

    function gameLoop(now) {
      requestAnimationFrame(gameLoop);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (currentState === STATE.PLAYING) {
        updateGame(dt);
      }
      renderGame();
    }

    function triggerMalakorAwakening(reason) {
      if (boss) return;
      boss = {
        x: player.x, y: player.y - 380,
        hp: 4600, maxHp: 4600,
        speed: 88, phase: 1, radius: 46,
        attackTimer: 0, dashTimer: 0, isDashing: false, dashVx: 0, dashVy: 0,
        animTime: 0, summonsDone: false
      };
      document.getElementById('hudBossBar').classList.remove('hidden');
      sound.playBomb();
      screenShakeTime = 0.6;

      if (reason === '500_kills') {
        showToast(currentLang === 'pl' ? '👑 500 WROGÓW POKONANYCH! MALAKOR SCHODZI DO WALKI!' : '👑 500 FOES SLAIN! MALAKOR DESCENDS TO BATTLE!');
      } else {
        showToast(currentLang === 'pl' ? '⏳ 05:00 MINĘŁO! MALAKOR DOŁĄCZA DO HORDY!' : '⏳ 05:00 ELAPSED! MALAKOR JOINS THE HORDE!');
      }
    }

    function updateGame(dt) {
      player.survivalTimer += dt;
      player.animTime += dt * 7;
      bladeAngle += dt * 3.5;
      if (freezeTimer > 0) freezeTimer -= dt;
      if (screenShakeTime > 0) screenShakeTime -= dt;
      if (vacuumActiveTimer > 0) vacuumActiveTimer -= dt;

      if (!boss) {
        if (player.kills >= 500) {
          triggerMalakorAwakening('500_kills');
        } else if (player.survivalTimer >= 300) {
          triggerMalakorAwakening('timeout');
        }
      }

      let dx = 0;
      let dy = 0;
      if (keys['w'] || keys['arrowup']) dy -= 1;
      if (keys['s'] || keys['arrowdown']) dy += 1;
      if (keys['a'] || keys['arrowleft']) dx -= 1;
      if (keys['d'] || keys['arrowright']) dx += 1;

      if (touchControl.active) {
        const tdx = touchControl.curX - touchControl.startX;
        const tdy = touchControl.curY - touchControl.startY;
        const dist = Math.hypot(tdx, tdy);
        if (dist > 15) {
          dx = tdx / dist;
          dy = tdy / dist;
        }
      }

      const len = Math.hypot(dx, dy);
      if (len > 0) {
        player.vx = (dx / len) * player.speed;
        player.vy = (dy / len) * player.speed;
      } else {
        player.vx = 0;
        player.vy = 0;
      }

      if (gameSettings.aimMode === 'manual') {
        player.facing = (mousePos.x >= canvas.width / 2) ? 1 : -1;
      } else if (dx !== 0) {
        player.facing = dx > 0 ? 1 : -1;
      }

      player.x += player.vx * dt;
      player.y += player.vy * dt;
      if (player.invulnTimer > 0) player.invulnTimer -= dt;

      while (tombstones.length < 32) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 450 + Math.random() * 550;
        tombstones.push({
          x: player.x + Math.cos(ang) * dist,
          y: player.y + Math.sin(ang) * dist,
          hp: 35, maxHp: 35, radius: 20
        });
      }

      spawnTimer += dt;
      const targetMaxMobs = Math.min(54, Math.floor(32 + (player.survivalTimer / 300) * 22));
      const spawnInterval = Math.max(0.45, 0.95 - (player.survivalTimer / 300) * 0.45);

      if (spawnTimer >= spawnInterval && freezeTimer <= 0 && enemies.length < targetMaxMobs) {
        spawnTimer = 0;
        const clusterSize = Math.random() < 0.5 ? 2 : 1;
        for (let c = 0; c < clusterSize; c++) {
          spawnMixedEnemyOffscreen();
        }
      }

      if (player.survivalTimer >= 90) {
        eliteTimer += dt;
        const eliteInterval = 38;
        const currentElites = enemies.filter(e => e.isElite).length;
        if (eliteTimer >= eliteInterval && currentElites < 2) {
          eliteTimer = 0;
          spawnEliteMiniBossOffscreen();
        }
      }

      if (freezeTimer <= 0) {
        for (let i = 0; i < enemies.length; i++) {
          const en = enemies[i];
          en.animTime = (en.animTime || 0) + dt * 4;
          if (en.hitFlash > 0) en.hitFlash -= dt;

          const edx = player.x - en.x;
          const edy = player.y - en.y;
          const edist = Math.hypot(edx, edy);

          if (en.type === 'archer') {
            en.shootCooldown = (en.shootCooldown || 2.2) - dt;
            const preferredDist = 240;

            if (edist < 160) {
              en.x -= (edx / edist) * en.speed * 0.9 * dt;
              en.y -= (edy / edist) * en.speed * 0.9 * dt;
            } else if (edist > preferredDist + 60) {
              en.x += (edx / edist) * en.speed * dt;
              en.y += (edy / edist) * en.speed * dt;
            }

            if (en.shootCooldown <= 0 && edist < 420) {
              en.shootCooldown = 2.2 + Math.random() * 0.6;
              const arrowAngle = Math.atan2(edy, edx);
              enemyProjectiles.push({
                x: en.x, y: en.y,
                vx: Math.cos(arrowAngle) * 270,
                vy: Math.sin(arrowAngle) * 270,
                angle: arrowAngle,
                dmg: 12, radius: 5, life: 2.3,
                type: 'bone_arrow'
              });
              sound.playTone(420, 'sawtooth', 0.1, 0.18);
            }
          } else {
            if (edist > 0) {
              en.x += (edx / edist) * en.speed * dt;
              en.y += (edy / edist) * en.speed * dt;
            }
          }

          for (let j = i + 1; j < enemies.length; j++) {
            const en2 = enemies[j];
            const sepDx = en.x - en2.x;
            const sepDy = en.y - en2.y;
            const sepDist = Math.hypot(sepDx, sepDy);
            const minDist = en.radius + en2.radius;
            if (sepDist > 0 && sepDist < minDist) {
              const push = (minDist - sepDist) * 0.25;
              en.x += (sepDx / sepDist) * push;
              en.y += (sepDy / sepDist) * push;
              en2.x -= (sepDx / sepDist) * push;
              en2.y -= (sepDy / sepDist) * push;
            }
          }

          if (edist < en.radius + 15 && player.invulnTimer <= 0) {
            player.hp -= en.dmg;
            player.invulnTimer = 0.45;
            screenShakeTime = 0.2;
            sound.playHit();
            if (player.hp <= 0) {
              if (player.revivesLeft > 0) {
                player.revivesLeft--;
                player.hp = Math.round(player.maxHp * 0.5);
                player.invulnTimer = 2.0;
                showToast('✨ SOUL RESURRECTION!');
              } else {
                handleGameOver(false);
              }
            }
          }
        }

        if (boss) {
          boss.animTime += dt * 3;
          boss.attackTimer = (boss.attackTimer || 0) + dt;
          boss.dashTimer = (boss.dashTimer || 0) + dt;

          const bdx = player.x - boss.x;
          const bdy = player.y - boss.y;
          const bdist = Math.hypot(bdx, bdy);

          if (boss.hp < boss.maxHp * 0.5 && boss.phase === 1) {
            boss.phase = 2;
            boss.speed = 110;
            document.getElementById('bossPhaseText').innerText = 'Phase 2 (Enraged)';
            document.getElementById('bossPhaseText').className = 'text-[10px] text-red-400 font-black uppercase animate-pulse';
            screenShakeTime = 0.5;
            sound.playBomb();
            showToast(currentLang === 'pl' ? '👿 MALAKOR W ROZPACZY: SKRZYDŁA OTCHŁANI PŁONĄ!' : '👿 MALAKOR ENRAGES: NETHERFIRE WINGS AWAKEN!');
          }

          if (boss.hp < boss.maxHp * 0.66 && !boss.summonsDone) {
            boss.summonsDone = true;
            for (let k = 0; k < 6; k++) {
              const kAng = (k / 6) * Math.PI * 2;
              enemies.push({
                x: boss.x + Math.cos(kAng) * 70,
                y: boss.y + Math.sin(kAng) * 70,
                type: k % 2 === 0 ? 'skeleton' : 'archer',
                hp: 55, maxHp: 55, dmg: 14, speed: 95, radius: 18, xp: 6,
                isElite: false, hitFlash: 0, animTime: 0
              });
            }
          }

          const attackInterval = boss.phase === 2 ? 2.8 : 3.8;
          if (boss.attackTimer >= attackInterval) {
            boss.attackTimer = 0;
            const boltCount = boss.phase === 2 ? 10 : 7;
            for (let b = 0; b < boltCount; b++) {
              const baseAng = Math.atan2(bdy, bdx);
              const spread = (b - (boltCount - 1) / 2) * (boss.phase === 2 ? 0.35 : 0.25);
              const totalAng = baseAng + spread;
              enemyProjectiles.push({
                x: boss.x, y: boss.y,
                vx: Math.cos(totalAng) * 230,
                vy: Math.sin(totalAng) * 230,
                angle: totalAng,
                dmg: 18, radius: 8, life: 3.2,
                type: 'void_bolt'
              });
            }
            sound.playTone(320, 'sawtooth', 0.25, 0.3);
          }

          if (boss.isDashing) {
            boss.x += boss.dashVx * dt;
            boss.y += boss.dashVy * dt;
            if (boss.dashDuration > 0) {
              boss.dashDuration -= dt;
            } else {
              boss.isDashing = false;
            }
          } else {
            if (bdist > 0) {
              boss.x += (bdx / bdist) * boss.speed * dt;
              boss.y += (bdy / bdist) * boss.speed * dt;
            }
            if (boss.dashTimer >= 7.0 && bdist < 400) {
              boss.dashTimer = 0;
              boss.isDashing = true;
              boss.dashDuration = 0.9;
              const dashAng = Math.atan2(bdy, bdx);
              boss.dashVx = Math.cos(dashAng) * 290;
              boss.dashVy = Math.sin(dashAng) * 290;
              screenShakeTime = 0.3;
              sound.playTone(180, 'square', 0.3, 0.4);
            }
          }

          document.getElementById('bossHpFill').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;

          if (bdist < boss.radius + 16 && player.invulnTimer <= 0) {
            player.hp -= 32;
            player.invulnTimer = 0.5;
            screenShakeTime = 0.35;
            sound.playHit();
            if (player.hp <= 0) handleGameOver(false);
          }
        }
      }

      for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = enemyProjectiles[i];
        ep.life -= dt;
        ep.x += ep.vx * dt;
        ep.y += ep.vy * dt;

        if (Math.hypot(ep.x - player.x, ep.y - player.y) < ep.radius + 14 && player.invulnTimer <= 0) {
          player.hp -= ep.dmg;
          player.invulnTimer = 0.4;
          screenShakeTime = 0.2;
          sound.playHit();
          spawnParticles(ep.x, ep.y, '#f43f5e', 6);
          enemyProjectiles.splice(i, 1);
          if (player.hp <= 0) handleGameOver(false);
          continue;
        }

        if (ep.life <= 0) enemyProjectiles.splice(i, 1);
      }

      updateSpells(dt);

      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        enemies.forEach(en => {
          if (Math.hypot(p.x - en.x, p.y - en.y) < en.radius + p.radius) {
            en.hp -= p.dmg;
            en.hitFlash = 0.12;

            const kAngle = Math.atan2(en.y - player.y, en.x - player.x);
            en.x += Math.cos(kAngle) * (en.isElite ? 4 : 14);
            en.y += Math.sin(kAngle) * (en.isElite ? 4 : 14);

            spawnDamageNumber(en.x, en.y, p.dmg);
            sound.playHit();
            if (!p.pierce || p.pierce <= 1) {
              p.life = 0;
            } else {
              p.pierce--;
            }
          }
        });

        if (boss && Math.hypot(p.x - boss.x, p.y - boss.y) < boss.radius + p.radius) {
          boss.hp -= p.dmg;
          spawnDamageNumber(boss.x, boss.y, p.dmg);
          p.life = 0;
          if (boss.hp <= 0) handleGameOver(true);
        }

        tombstones.forEach(tb => {
          if (Math.hypot(p.x - tb.x, p.y - tb.y) < tb.radius + p.radius) {
            tb.hp -= p.dmg;
            sound.playRockSmash();
            spawnParticles(tb.x, tb.y, '#94a3b8', 4);
            p.life = 0;
          }
        });

        if (p.life <= 0) projectiles.splice(i, 1);
      }

      for (let i = tombstones.length - 1; i >= 0; i--) {
        const tb = tombstones[i];
        if (tb.hp <= 0) {
          sound.playRockSmash();
          spawnParticles(tb.x, tb.y, '#cbd5e1', 14);
          
          const roll = Math.random();
          if (roll < 0.26) {
            drops.push({ x: tb.x, y: tb.y, type: 'meat', val: 35 });
          } else if (roll < 0.46) {
            drops.push({ x: tb.x, y: tb.y, type: 'magnet', val: 1 });
          } else if (roll < 0.66) {
            drops.push({ x: tb.x, y: tb.y, type: 'bomb', val: 140 });
          } else if (roll < 0.82) {
            drops.push({ x: tb.x, y: tb.y, type: 'freeze', val: 4 });
          } else {
            drops.push({ x: tb.x, y: tb.y, type: 'gold', val: Math.floor(6 + Math.random() * 8) });
          }
          tombstones.splice(i, 1);
        }
      }

      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        if (en.hp <= 0) {
          player.kills++;
          sound.playKill();
          spawnParticles(en.x, en.y, en.isElite ? '#fbbf24' : '#9333ea', en.isElite ? 18 : 8);

          const instantXp = Math.ceil(en.xp * 0.5);
          const dropXp = en.xp - instantXp;
          player.xp += instantXp;
          spawnDamageNumber(player.x, player.y - 18, `+${instantXp} XP`, '#c084fc');
          checkLevelUp();

          if (dropXp > 0) {
            drops.push({ x: en.x, y: en.y, type: 'xp', val: dropXp });
          }

          const goldRoll = en.isElite ? 1.0 : 0.45;
          if (Math.random() < goldRoll) {
            drops.push({
              x: en.x, y: en.y,
              type: 'gold',
              val: en.isElite ? Math.floor(8 + Math.random() * 12) : Math.floor(1 + Math.random() * 3)
            });
          }
          enemies.splice(i, 1);
        }
      }

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        const dist = Math.hypot(player.x - d.x, player.y - d.y);
        const isConsumable = ['meat', 'magnet', 'bomb', 'freeze'].includes(d.type);

        if (!isConsumable) {
          const isAttractedByVacuum = vacuumActiveTimer > 0 && Math.hypot(vacuumOrigin.x - d.x, vacuumOrigin.y - d.y) < 650;
          const normalAttractRadius = 60;
          if (isAttractedByVacuum || dist < normalAttractRadius) {
            const homingSpeed = isAttractedByVacuum ? 620 : 260;
            d.x += ((player.x - d.x) / dist) * homingSpeed * dt;
            d.y += ((player.y - d.y) / dist) * homingSpeed * dt;
          }
        }

        if (dist < 26) {
          if (d.type === 'xp') {
            player.xp += d.val;
            checkLevelUp();
          } else if (d.type === 'gold') {
            player.goldRun += d.val;
            sound.playCoin();
          } else if (d.type === 'meat') {
            player.hp = Math.min(player.maxHp, player.hp + 35);
            sound.playHeal();
            spawnDamageNumber(player.x, player.y - 15, '+35 HP', '#22c55e');
            showToast(currentLang === 'pl' ? '🥩 +35 PŻ WYLECZONE!' : '🥩 +35 HP RESTORED!');
          } else if (d.type === 'magnet') {
            vacuumActiveTimer = 4.0;
            vacuumOrigin = { x: player.x, y: player.y };
            sound.playVacuum();
            showToast(currentLang === 'pl' ? '🧲 OBSZAROWE PRZYCIĄGNIĘCIE DUSZ!' : '🧲 SOUL VACUUM ACTIVATED!');
          } else if (d.type === 'bomb') {
            sound.playBomb();
            screenShakeTime = 0.5;
            const bombRadius = 480;
            enemies.forEach(otherEn => {
              const bDist = Math.hypot(otherEn.x - player.x, otherEn.y - player.y);
              if (bDist < bombRadius) {
                otherEn.hp -= 140;
                otherEn.hitFlash = 0.15;
                spawnDamageNumber(otherEn.x, otherEn.y, 140, '#f59e0b');
                spawnParticles(otherEn.x, otherEn.y, '#f59e0b', 6);
              }
            });
            showToast(currentLang === 'pl' ? '💣 FALA UDERZENIOWA (140 DMG)!' : '💣 BLAST WAVE (140 DMG)!');
          } else if (d.type === 'freeze') {
            freezeTimer = 4.0;
            sound.playFreeze();
            showToast(currentLang === 'pl' ? '⏱️ ZAMROŻENIE CZASU (4s)!' : '⏱️ FROST FREEZE (4s)!');
          }
          drops.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 25 * dt;
        ft.life -= dt;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
      }

      updateHUD();
    }

