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
        x: player.x, y: gyClamp(player.y - 380),
        hp: 4600, maxHp: 4600,
        speed: 88, phase: 1, radius: 46,
        attackTimer: 0, dashTimer: 0, isDashing: false, dashVx: 0, dashVy: 0,
        animTime: 0, summonsDone: false, dashWarn:0
      };
      const spawn=gyFreePoint(boss.x,boss.y,gyActorRadius(boss));boss.x=spawn.x;boss.y=spawn.y;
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

      if (!boss && player.survivalTimer >= GRAVEYARD.duration) triggerMalakorAwakening('timeout');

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
        player.facing = gyScreenToWorld(mousePos.x,mousePos.y).x>=player.x?1:-1;
      } else if (dx !== 0) {
        player.facing = dx > 0 ? 1 : -1;
      }

      if(!gy.teleport.active){const ox=player.x,oy=player.y;gyMoveActor(player,player.vx*dt,player.vy*dt);if(dt>0){player.vx=(player.x-ox)/dt;player.vy=(player.y-oy)/dt;}}else{player.vx=player.vy=0;}
      if (player.invulnTimer > 0) player.invulnTimer -= dt;

      gyUpdate(dt);
      if(currentState!==STATE.PLAYING)return;
      if(gy.teleport.active)return;

      spawnTimer += dt;
      const targetMaxMobs = boss ? 8 : Math.min(60, Math.floor(26 + (player.survivalTimer / 300) * 34));
      const spawnInterval = boss ? 2.8 : Math.max(0.45, 0.95 - (player.survivalTimer / 300) * 0.45);

      if (spawnTimer >= spawnInterval && freezeTimer <= 0 && enemies.length < targetMaxMobs) {
        spawnTimer = 0;
        const clusterSize = Math.random() < 0.5 ? 2 : 1;
        for (let c = 0; c < clusterSize; c++) {
          spawnMixedEnemyOffscreen();
        }
      }

      if (!boss && player.survivalTimer >= 120) {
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
          gySpecial(en,dt,edist);
          en.chargeTime=Math.max(0,(en.chargeTime||0)-dt);

          if (en.type === 'archer') {
            en.shootCooldown = (en.shootCooldown ?? 2.2) - dt;
            const preferredDist = 240;

            if (edist > 0 && edist < 160) {
              gyMoveActor(en,-edx/edist*en.speed*.9*dt,-edy/edist*en.speed*.9*dt);
            } else if (edist > preferredDist + 60) {
              gyChase(en,edx,edy,en.speed*(en.chargeTime>0?2.5:1)*dt);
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
              gyChase(en,edx,edy,en.speed*(en.chargeTime>0?2.5:1)*dt);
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
              if(en.type!=='wraith'&&en.type!=='elite-wraith')gyMoveActor(en,sepDx/sepDist*push,sepDy/sepDist*push);
              if(en2.type!=='wraith'&&en2.type!=='elite-wraith')gyMoveActor(en2,-sepDx/sepDist*push,-sepDy/sepDist*push);
            }
          }

          en.x=gyClamp(en.x);en.y=gyClamp(en.y);
          if (Math.hypot(en.x-player.x,en.y-player.y)<en.radius+15)gyDamage(en.dmg);
          if(currentState!==STATE.PLAYING)return;
        }

        if (boss) gyBoss(dt);
      }
      if(currentState!==STATE.PLAYING)return;

      for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = enemyProjectiles[i];
        ep.life -= dt;
        ep.x += ep.vx * dt;
        ep.y += ep.vy * dt;

        if (Math.hypot(ep.x - player.x, ep.y - player.y) < ep.radius + 14 && player.invulnTimer <= 0) {
          gyDamage(ep.dmg);
          spawnParticles(ep.x,ep.y,'#f43f5e',6);
          enemyProjectiles.splice(i,1);
          if(currentState!==STATE.PLAYING)return;
          continue;
        }

        if (ep.life <= 0) enemyProjectiles.splice(i, 1);
      }

      updateSpells(dt);
      if(boss&&boss.hp<=0){handleGameOver(true);return;}

      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        enemies.forEach(en => {
          if (Math.hypot(p.x - en.x, p.y - en.y) < en.radius + p.radius) {
            en.hp -= p.dmg * (gy.power>0?1.25:1);
            en.hitFlash = 0.12;

            const kAngle = Math.atan2(en.y - player.y, en.x - player.x);
            gyMoveActor(en,Math.cos(kAngle)*(en.isElite?4:14),Math.sin(kAngle)*(en.isElite?4:14));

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
          boss.hp -= p.dmg * (gy.power>0?1.25:1);
          spawnDamageNumber(boss.x, boss.y, p.dmg);
          p.life = 0;
          if (boss.hp <= 0){handleGameOver(true);return;}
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
          gyRemoveFoot(tb);
          tombstones.splice(i, 1);
        }
      }

      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        if (en.hp <= 0) {
          player.kills++;
          gyDefeated(en);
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
          if (dist>0 && (isAttractedByVacuum || dist < normalAttractRadius)) {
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

