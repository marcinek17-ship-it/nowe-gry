/* =========================================================================
       10. STEROWANIE I BROŃ
       ========================================================================= */
    function setupInputListeners() {
      window.addEventListener('keydown', (e) => {
        keys[e.key.toLowerCase()] = true;
        if (e.key === 'Escape' || e.key.toLowerCase() === 'p') togglePause();
        if (e.key.toLowerCase() === 'r') reloadCurrentWeapon();
        if (e.key.toLowerCase() === 'f') performMeleeAttack();
        if (e.key === '1') switchWeapon('pistol');
        if (e.key === '2') switchWeapon('shotgun');
        if (e.code === 'Space') {
          e.preventDefault();
          handleSpacePress();
        }
      });

      window.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
      });

      window.addEventListener('mousedown', (e) => {
        if (!isGameRunning || isPaused) return;
        if (document.pointerLockElement !== renderer.domElement) {
          renderer.domElement.requestPointerLock();
        }
        if (e.button === 0) fireCurrentWeapon();
        if (e.button === 2) isAiming = true;
      });

      window.addEventListener('mouseup', (e) => {
        if (e.button === 2) isAiming = false;
      });

      window.addEventListener('contextmenu', (e) => e.preventDefault());

      window.addEventListener('mousemove', (e) => {
        if (!isGameRunning || isPaused) return;
        const sens = metaState.mouseSensitivity * (isAiming ? 0.55 : 1.0);
        player.yaw -= e.movementX * 0.0022 * sens;
        player.pitch -= e.movementY * 0.0022 * sens;
        player.pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, player.pitch));
      });
    }

    function handleSpacePress() {
      if (!isGameRunning || isPaused) return;
      const baseDiscount = upgradeDefs.costDiscount.apply(upgradeDefs.costDiscount.level);
      const armorJumpDisc = (player.activeArmorMods && player.activeArmorMods.armorJumpDiscount) || 0;
      const totalDiscount = Math.min(0.75, baseDiscount + armorJumpDisc);

      if (player.isGrounded && !player.isCrouching) {
        const jumpCost = 12 * (1 - totalDiscount);
        if (player.stamina >= jumpCost) {
          player.stamina -= jumpCost;
          player.vy = 8.8;
          player.isGrounded = false;
          sound.jump();
        }
      } else if (!player.isGrounded && player.airDashAvailable) {
        player.airDashAvailable = false;
        player.vy = 4.2;
        const forwardX = -Math.sin(player.yaw);
        const forwardZ = -Math.cos(player.yaw);
        player.x += forwardX * 2.4;
        player.z += forwardZ * 2.4;
        sound.dash();
      }
    }

    function switchWeapon(type) {
      if (type === 'shotgun' && !metaState.shotgunUnlocked) return;
      if (type === 'pistol' && !metaState.pistolUnlocked) return;
      player.currentWeapon = type;
      metaState.equipped.weapon = type;
      if (player.weapons.pistol.mesh) player.weapons.pistol.mesh.visible = (type === 'pistol');
      if (player.weapons.shotgun.mesh) player.weapons.shotgun.mesh.visible = (type === 'shotgun');
      saveGame();
      updateHUD();
    }

    function reloadCurrentWeapon() {
      if (!player.currentWeapon || !player.weapons[player.currentWeapon]) return;
      const w = player.weapons[player.currentWeapon];
      if (w.isReloading || w.ammo === w.maxAmmo) return;
      if (w.reserveAmmo <= 0) {
        showDamagePopup('⚠️ BRAK ZAPASU AMUNICJI! ZBIERAJ OGNIWA 🔋', true);
        return;
      }
      w.isReloading = true;
      const reloadSpeedUpg = upgradeDefs.fastReload.apply(upgradeDefs.fastReload.level);
      w.reloadTimer = w.reloadTime * (1 - reloadSpeedUpg);
      sound.reload();
    }

    function fireCurrentWeapon() {
      if (!player.currentWeapon || !player.weapons[player.currentWeapon]) {
        showDamagePopup('✋ WYBIERZ BROŃ W ZBROJOWNI!', true);
        return;
      }
      const w = player.weapons[player.currentWeapon];
      if (w.isReloading) return;
      if (w.ammo <= 0) {
        if (w.reserveAmmo > 0) {
          reloadCurrentWeapon();
        } else {
          performMeleeAttack();
        }
        return;
      }

      w.ammo--;
      const isShotgun = player.currentWeapon === 'shotgun';
      if (isShotgun) sound.shotShotgun();
      else sound.shotPistol();

      if (w.mesh) w.mesh.position.z += isShotgun ? 0.14 : 0.08;
      if (metaState.screenShakeEnabled) screenShakeTimer = isShotgun ? 0.14 : 0.06;

      const dmgBonus = upgradeDefs.kineticDamage.apply(upgradeDefs.kineticDamage.level);
      const numProjectiles = isShotgun ? 6 : 1;

      for (let i = 0; i < numProjectiles; i++) {
        const spreadX = isShotgun ? (Math.random() - 0.5) * 0.09 : 0;
        const spreadY = isShotgun ? (Math.random() - 0.5) * 0.09 : 0;

        const dir = new THREE.Vector3(
          -Math.sin(player.yaw) * Math.cos(player.pitch) + spreadX,
          Math.sin(player.pitch) + spreadY,
          -Math.cos(player.yaw) * Math.cos(player.pitch)
        ).normalize();

        // Pocisk leci dokładnie z linii celownika (ocznej kamery)
        const startPos = new THREE.Vector3(player.x, player.y, player.z);
        const tracerStart = new THREE.Vector3(player.x, player.y - 0.04, player.z);
        const tracerMesh = spawnTracerMesh(tracerStart, dir, isShotgun);

        projectiles.push({
          mesh: tracerMesh,
          x: startPos.x,
          y: startPos.y,
          z: startPos.z,
          vx: dir.x * 115,
          vy: dir.y * 115,
          vz: dir.z * 115,
          dmg: (isShotgun ? 14 : 20) + dmgBonus,
          isShotgun,
          life: 1.4
        });
      }
      updateHUD();
    }

    function performMeleeAttack() {
      if (!isGameRunning || isPaused || player.meleeCooldown > 0) return;
      player.meleeCooldown = 0.45;
      player.meleeTimer = 0.22;
      sound.melee();

      const forward = new THREE.Vector3(
        -Math.sin(player.yaw) * Math.cos(player.pitch),
        Math.sin(player.pitch),
        -Math.cos(player.yaw) * Math.cos(player.pitch)
      ).normalize();

      let bestEnemy = null;
      let bestDist = 2.9;

      for (const en of enemies) {
        if (!en.active) continue;
        const dx = en.x - player.x;
        const dy = (en.y + (en.isBoss ? 1.5 : 1.2)) - player.y;
        const dz = en.z - player.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist < bestDist) {
          const toEn = new THREE.Vector3(dx, dy, dz).normalize();
          if (forward.dot(toEn) > 0.52) {
            bestDist = dist;
            bestEnemy = en;
          }
        }
      }

      if (bestEnemy) {
        const horizDist = Math.hypot(bestEnemy.x - player.x, bestEnemy.z - player.z);
        const aimY = player.y + forward.y * Math.max(0.5, horizDist);
        let isHead = false;

        if (bestEnemy.isDrone) {
          isHead = Math.abs(aimY - (bestEnemy.y + 1.6)) < 0.28;
        } else {
          const headY = bestEnemy.isBoss ? bestEnemy.y + 2.55 : bestEnemy.y + 1.7;
          const headHalfH = bestEnemy.isBoss ? 0.34 : 0.30;
          isHead = Math.abs(aimY - headY) <= headHalfH;
        }

        const dmg = isHead ? 30 : 20;
        bestEnemy.hp -= dmg;
        bestEnemy.hitFlash = 0.11;
        bestEnemy.staggerTimer = 0.18;
        if (bestEnemy.flashMats) {
          bestEnemy.flashMats.forEach(fm => {
            fm.mat.color.setHex(0xffffff);
            if (fm.mat.emissive) fm.mat.emissive.setHex(isHead ? 0xfbbf24 : 0xef4444);
          });
        }
        updateEnemyHpBar(bestEnemy);

        if (metaState.screenShakeEnabled) screenShakeTimer = 0.08;
        if (isHead) {
          headshotsCount++;
          sound.headshot();
          showDamagePopup(`💥 CIOS W GŁOWĘ! -${dmg}`, true);
          player.stamina = Math.min(player.maxStamina, player.stamina + 8);
        } else {
          sound.damage();
          showDamagePopup(`🥊 UDERZENIE BRONIĄ -${dmg}`);
        }

        if (bestEnemy.hp <= 0) {
          bestEnemy.active = false;
          scene.remove(bestEnemy.group);
          spawnEnemyExplosion(bestEnemy.x, bestEnemy.y, bestEnemy.z, bestEnemy.isBoss, bestEnemy.isDrone);
          sound.enemyExplode(bestEnemy.isBoss);
          killsCount++;
          const reward = bestEnemy.isBoss ? 40 : 10;
          const partsReward = bestEnemy.isBoss ? 15 : 3;
          player.roundCoins += reward;
          metaState.coins += reward;
          player.roundParts += partsReward;
          metaState.parts += partsReward;
          player.stamina = Math.min(player.maxStamina, player.stamina + 15);
          saveGame();
        }
      }
    }

    /* =========================================================================
       11. PĘTLA FIZYKI I ROZGRYWKI
       ========================================================================= */
    function updateGame(dt) {
      if (!isGameRunning || isPaused) return;

      const elapsed = Math.floor((performance.now() - roundStartTime) / 1000);
      const mins = Math.floor(elapsed / 60);
      const secs = elapsed % 60;
      const formattedTime = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

      // Ruch Strefy Pościgu (tylko w Prologu)
      if (chaseZone.active) {
        chaseZone.zPos += chaseZone.speed * dt;
        if (chaseZone.mesh) chaseZone.mesh.position.z = chaseZone.zPos;

        const zoneGap = player.z - chaseZone.zPos;
        document.getElementById('dangerVignette').style.opacity = zoneGap < 14 ? `${Math.min(0.95, (14 - zoneGap) / 14)}` : '0';

        if (zoneGap <= 0.4) {
          killPlayer('Pochłonięty przez Czerwoną Strefę Pościgu!');
          return;
        }
      } else {
        document.getElementById('dangerVignette').style.opacity = '0';
      }

      // Poprzeczny pociąg na Z = 205 m (płynny wyjazd i wjazd w ciemne tunele)
      if (train.mesh) {
        train.xPos += train.speed * train.dir * dt;
        if (train.xPos > 38) train.xPos = -38;
        train.mesh.position.x = train.xPos;

        if (Math.abs(player.z - train.zPos) < 2.4 && Math.abs(player.x - train.xPos) < 12.2 && (player.y - 1.7) < 3.1) {
          killPlayer('Potrącony przez Pociąg Towarowy na torowisku!');
          return;
        }
      }

      // Wirujące ramiona w Hali Maszyn (335 m)
      machineCoreArms.forEach(arm => {
        arm.rotation.y += 1.45 * dt;
      });
      if (machineCoreArms.length > 0 && Math.abs(player.z - 335) < 5.3 && Math.abs(player.x) < 5.3 && (player.y - 1.7) < 1.8) {
        const angle = machineCoreArms[0] ? machineCoreArms[0].rotation.y : 0;
        const relX = player.x;
        const relZ = player.z - 335;
        const rotX = relX * Math.cos(-angle) - relZ * Math.sin(-angle);
        const rotZ = relX * Math.sin(-angle) + relZ * Math.cos(-angle);
        if (Math.abs(rotX) < 0.55 || Math.abs(rotZ) < 0.55) {
          player.hp -= 30;
          player.vy = 6.5;
          player.z -= 2.2;
          sound.damage();
          showDamagePopup('⚡ UDERZENIE WIRNIKA -30 HP!', true);
          if (player.hp <= 0) {
            killPlayer('Zmiażdżony przez wirnik Reaktora Maszyn!');
            return;
          }
        }
      }

      // Obrót pierścieni Bramy Mety
      if (portalRingOuter) portalRingOuter.rotation.z += 1.2 * dt;
      if (portalRingInner) portalRingInner.rotation.z -= 2.0 * dt;

      // Prędkości i kondycja
      const isMoving = keys['w'] || keys['s'] || keys['a'] || keys['d'];
      const isShift = keys['shift'] && isMoving;
      const isCrouch = keys['c'] || keys['v'] || keys['x'];
      player.isCrouching = isCrouch;

      const sprintDiscount = upgradeDefs.sprintDiscount.apply(upgradeDefs.sprintDiscount.level);
      const regenBonus = upgradeDefs.staminaRegen.apply(upgradeDefs.staminaRegen.level);
      const armorSpeedMult = 1 + ((player.activeArmorMods && player.activeArmorMods.armorSpeedBonus) || 0);

      let targetSpeed = 5.5 * armorSpeedMult;
      if (isShift && player.stamina > 0) {
        targetSpeed = 8.0 * armorSpeedMult;
        player.stamina = Math.max(0, player.stamina - (7.6 * (1 - sprintDiscount)) * dt);
        document.getElementById('speedVignette').style.opacity = '0.7';
      } else {
        document.getElementById('speedVignette').style.opacity = '0';
        if (isCrouch) {
          targetSpeed = 3.2 * armorSpeedMult;
          player.stamina = Math.min(player.maxStamina, player.stamina + (5.0 + regenBonus) * dt);
        } else if (isMoving) {
          targetSpeed = (player.stamina <= 0 ? 3.5 : 5.5) * armorSpeedMult;
          player.stamina = Math.min(player.maxStamina, player.stamina + (3.5 + regenBonus) * dt);
        } else {
          player.stamina = Math.min(player.maxStamina, player.stamina + (10.0 + regenBonus) * dt);
        }
      }

      let moveX = 0, moveZ = 0;
      if (keys['w']) moveZ += 1;
      if (keys['s']) moveZ -= 1;
      if (keys['d']) moveX += 1;
      if (keys['a']) moveX -= 1;

      const moveLen = Math.hypot(moveX, moveZ);
      if (moveLen > 0) {
        const rad = player.yaw;
        const forwardX = -Math.sin(rad), forwardZ = -Math.cos(rad);
        const rightX = Math.cos(rad), rightZ = -Math.sin(rad);

        player.vx = ((forwardX * moveZ + rightX * moveX) / moveLen) * targetSpeed;
        player.vz = ((forwardZ * moveZ + rightZ * moveX) / moveLen) * targetSpeed;
      } else {
        player.vx = 0;
        player.vz = 0;
      }

      // Grawitacja i pozycja
      player.vy -= 22.0 * dt;
      const nextX = player.x + player.vx * dt;
      const nextZ = player.z + player.vz * dt;
      player.y += player.vy * dt;

      const eyeOffset = isCrouch ? 0.95 : 1.7;
      const footY = player.y - eyeOffset;
      const resolved = resolveHorizontalCollisions(nextX, nextZ, footY);
      player.x = resolved.x;
      player.z = resolved.z;

      // Kolizja z rurami: kucanie [C] przechodzi dołem, skok górą, a zderzenie zatrzymuje bez odbijania
      for (const pipe of slidePipes) {
        const headY = footY + (isCrouch ? 0.95 : 1.65);
        if (Math.abs(player.z - pipe.z) < 0.42 && headY > pipe.minY && footY < pipe.maxY) {
          player.z = (player.z < pipe.z) ? (pipe.z - 0.43) : (pipe.z + 0.43);
        }
      }

      const floorY = getFloorHeightAt(player.x, player.z, footY);
      if (player.y - eyeOffset < killFloorY) {
        killPlayer('Upadek w przepaść z toksycznym kwasem!');
        return;
      }

      if (player.vy <= 0 && player.y <= floorY + eyeOffset + 0.12) {
        player.y = floorY + eyeOffset;
        player.vy = 0;
        player.isGrounded = true;
        player.airDashAvailable = true;
      } else {
        player.isGrounded = false;
      }

      // Kamera, zoom ADS i powrót odrzutu broni
      const targetFov = isAiming ? 52 : 75;
      camera.fov += (targetFov - camera.fov) * 14 * dt;
      camera.updateProjectionMatrix();

      let shakeX = 0, shakeY = 0;
      if (screenShakeTimer > 0 && metaState.screenShakeEnabled) {
        screenShakeTimer -= dt;
        shakeX = (Math.random() - 0.5) * 0.05;
        shakeY = (Math.random() - 0.5) * 0.05;
      }
      camera.position.set(player.x + shakeX, player.y + shakeY, player.z);
      camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');

      // Przeładowanie i powrót broni
      if (player.meleeCooldown > 0) player.meleeCooldown = Math.max(0, player.meleeCooldown - dt);
      if (player.meleeTimer > 0) player.meleeTimer = Math.max(0, player.meleeTimer - dt);

      if (player.currentWeapon && player.weapons[player.currentWeapon]) {
        const w = player.weapons[player.currentWeapon];
        if (w.isReloading) {
          w.reloadTimer -= dt;
          if (w.reloadTimer <= 0) {
            w.isReloading = false;
            const needed = w.maxAmmo - w.ammo;
            const toLoad = Math.min(needed, w.reserveAmmo);
            w.ammo += toLoad;
            w.reserveAmmo -= toLoad;
          }
        }
        if (w.mesh) {
          if (player.meleeTimer > 0) {
            const prog = Math.sin((player.meleeTimer / 0.22) * Math.PI);
            w.mesh.position.set(0.18 - prog * 0.16, -0.22 + prog * 0.06, -0.55 - prog * 0.32);
            w.mesh.rotation.set(-prog * 0.65, prog * 0.55, prog * 0.35);
          } else {
            const basePos = isAiming ? new THREE.Vector3(0, -0.15, -0.42) : new THREE.Vector3(0.28, -0.24, -0.55);
            w.mesh.position.lerp(basePos, dt * 15);
            w.mesh.rotation.x += (0 - w.mesh.rotation.x) * dt * 15;
            w.mesh.rotation.y += (0 - w.mesh.rotation.y) * dt * 15;
            w.mesh.rotation.z += (0 - w.mesh.rotation.z) * dt * 15;
          }
        }
      }

      // Zbieranie monet i ogniw amunicji
      const magnetBonus = (player.activeArmorMods && player.activeArmorMods.armorCoinMagnet) || 0;
      const pickupRange = 1.4 + magnetBonus;

      coins.forEach(c => {
        if (!c.active) return;
        c.mesh.rotation.y += 3.0 * dt;
        const dist = Math.hypot(player.x - c.x, player.z - c.z);
        if (magnetBonus > 0 && dist < pickupRange && dist > 0.35) {
          c.mesh.position.x += (player.x - c.mesh.position.x) * 6.5 * dt;
          c.mesh.position.z += (player.z - c.mesh.position.z) * 6.5 * dt;
          c.x = c.mesh.position.x;
          c.z = c.mesh.position.z;
        }
        if (dist < 1.35 && Math.abs((player.y - 0.85) - c.y) < 1.6) {
          c.active = false;
          scene.remove(c.mesh);
          player.roundCoins += c.val;
          metaState.coins += c.val;
          saveGame();
          sound.coin();
          showDamagePopup(`+${c.val} 🪙`);
        }
      });

      ammoPickups.forEach(a => {
        if (!a.active) return;
        a.mesh.rotation.y += 2.4 * dt;
        a.mesh.position.y = a.y + Math.sin(performance.now() * 0.005 + a.z) * 0.08;
        const dist = Math.hypot(player.x - a.x, player.z - a.z);
        if (dist < 1.45 && Math.abs((player.y - 0.85) - a.y) < 1.7) {
          a.active = false;
          scene.remove(a.mesh);
          player.weapons.pistol.reserveAmmo += a.pistolAmt;
          if (metaState.shotgunUnlocked) {
            player.weapons.shotgun.reserveAmmo += a.shotgunAmt;
          }
          sound.reload();
          showDamagePopup(`🔋 +${a.pistolAmt} AMMO`);
          if (player.currentWeapon && player.weapons[player.currentWeapon].ammo === 0) {
            reloadCurrentWeapon();
          }
        }
      });

      // Zbieranie pojemników medycznych (+15 HP)
      medkitPickups.forEach(m => {
        if (!m.active) return;
        m.mesh.rotation.y += 2.0 * dt;
        m.mesh.position.y = m.y + Math.sin(performance.now() * 0.0045 + m.z) * 0.09;
        const dist = Math.hypot(player.x - m.x, player.z - m.z);
        if (dist < 1.5 && Math.abs((player.y - 0.85) - m.y) < 1.7) {
          m.active = false;
          scene.remove(m.mesh);
          sound.heal();
          if (player.hp < player.maxHp) {
            const healed = Math.min(m.healAmt, player.maxHp - player.hp);
            player.hp = Math.min(player.maxHp, player.hp + m.healAmt);
            showDamagePopup(`💚 +${Math.ceil(healed)} HP`, 'heal');
          } else {
            player.stamina = Math.min(player.maxStamina, player.stamina + 25);
            showDamagePopup(`💚 PEŁNE HP (+25 KONDYCJI)`, 'heal');
          }
        }
      });

      // AI przeciwników: płynny ruch, odrzut trafień i telegrafowane strzały z lufy
      const nowSec = performance.now() * 0.001;
      const tmpMuzzlePos = new THREE.Vector3();

      enemies.forEach(en => {
        if (!en.active) return;

        // Rozbłysk po trafieniu
        if (en.hitFlash > 0) {
          en.hitFlash -= dt;
          if (en.hitFlash <= 0 && en.flashMats) {
            en.flashMats.forEach(fm => {
              fm.mat.color.copy(fm.baseColor);
              if (fm.mat.emissive && fm.baseEmissive) fm.mat.emissive.copy(fm.baseEmissive);
            });
          }
        }

        // Odrzut sylwetki przy trafieniu
        if (en.staggerTimer > 0) {
          en.staggerTimer = Math.max(0, en.staggerTimer - dt);
        }
        if (en.bodyPivot) {
          const staggerKick = en.staggerTimer > 0 ? Math.sin((en.staggerTimer / 0.18) * Math.PI) * -0.22 : 0;
          en.bodyPivot.rotation.x = staggerKick;
        }

        const dist = Math.hypot(player.x - en.x, player.z - en.z);
        const isCharging = en.chargeTimer > 0;
        let moveSpeedFactor = 0;

        if (dist < 34) {
          en.group.lookAt(player.x, en.y, player.z);

          // Płynny ruch boczny (zatrzymuje się na ułamek sekundy przy celowaniu strzału)
          if (!en.isBoss && !isCharging) {
            const prevX = en.x;
            en.strafePhase += (en.isDrone ? 2.1 : 1.75) * dt;
            const amp = en.isDrone ? 1.55 : 1.15;
            const nx = en.baseX + Math.sin(en.strafePhase) * amp;
            const res = resolveHorizontalCollisions(nx, en.z, en.y);
            en.x = res.x;
            en.group.position.x = en.x;
            moveSpeedFactor = Math.min(1, Math.abs(en.x - prevX) / Math.max(0.001, dt * 1.8));
          }

          // Faza ładowania strzału (błysk na lufie ostrzega gracza)
          if (en.chargeTimer > 0) {
            en.chargeTimer -= dt;
            const totalCharge = en.isBoss ? 0.26 : 0.32;
            const prog = 1 - Math.max(0, en.chargeTimer / totalCharge);
            if (en.muzzleMesh) {
              en.muzzleMesh.visible = true;
              const s = 0.65 + prog * 1.15;
              en.muzzleMesh.scale.set(s, s, s);
            }
            if (en.chargeTimer <= 0) {
              if (en.muzzleMesh) en.muzzleMesh.visible = false;
              en.shootCooldown = en.isBoss ? 1.05 : 1.75;
              en.recoilTimer = 0.18;

              // Pozycja startowa pocisku dokładnie z lufy broni
              if (en.muzzleMesh) {
                en.group.updateMatrixWorld(true);
                en.muzzleMesh.getWorldPosition(tmpMuzzlePos);
              } else {
                tmpMuzzlePos.set(en.x, en.y + 1.4, en.z);
              }

              const dir = new THREE.Vector3(
                player.x - tmpMuzzlePos.x,
                (player.y - 0.25) - tmpMuzzlePos.y,
                player.z - tmpMuzzlePos.z
              ).normalize();

              const bMesh = spawnEnemyBoltMesh(tmpMuzzlePos, dir, en.isBoss);
              const boltSpeed = en.isBoss ? 31 : 27;
              enemyProjectiles.push({
                mesh: bMesh,
                x: tmpMuzzlePos.x, y: tmpMuzzlePos.y, z: tmpMuzzlePos.z,
                vx: dir.x * boltSpeed, vy: dir.y * boltSpeed, vz: dir.z * boltSpeed,
                dmg: en.isBoss ? 22 : 14,
                life: 2.5
              });
              sound.enemyShot(en.isBoss);
            }
          } else {
            en.shootCooldown -= dt;
            if (en.shootCooldown <= 0) {
              en.chargeTimer = en.isBoss ? 0.26 : 0.32;
              sound.enemyCharge();
            }
          }
        } else {
          en.chargeTimer = 0;
          if (en.muzzleMesh) en.muzzleMesh.visible = false;
        }

        // Odrzut ramienia po wystrzale
        if (en.recoilTimer > 0) {
          en.recoilTimer = Math.max(0, en.recoilTimer - dt);
        }

        // Animacje proceduralne modeli zsynchronizowane z ruchem
        if (en.isDrone && en.animParts) {
          if (en.animParts.dronePivot) {
            en.animParts.dronePivot.position.y = 1.6 + Math.sin(nowSec * 4.2 + en.z) * 0.14;
            en.animParts.dronePivot.rotation.z = Math.cos(en.strafePhase) * 0.14 * moveSpeedFactor;
          }
          if (en.animParts.rotor) en.animParts.rotor.rotation.z += 8.5 * dt;
        } else if (en.animParts) {
          const stride = Math.sin(en.strafePhase * 3.0) * 0.28 * moveSpeedFactor;
          if (en.animParts.legL) en.animParts.legL.rotation.x = stride;
          if (en.animParts.legR) en.animParts.legR.rotation.x = -stride;
          if (en.bodyPivot) {
            en.bodyPivot.position.y = Math.abs(Math.sin(en.strafePhase * 3.0)) * 0.05 * moveSpeedFactor;
          }
          if (en.animParts.armR) {
            const recoilRot = en.recoilTimer > 0 ? -Math.sin((en.recoilTimer / 0.18) * Math.PI) * 0.34 : 0;
            en.animParts.armR.rotation.x = recoilRot;
          }
          if (en.animParts.core) en.animParts.core.rotation.y += 2.4 * dt;
        }
      });

      // Pociski wrogów (uwzględniają osłony i ściany!)
      for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = enemyProjectiles[i];
        ep.x += ep.vx * dt;
        ep.y += ep.vy * dt;
        ep.z += ep.vz * dt;
        ep.life -= dt;
        if (ep.mesh) ep.mesh.position.set(ep.x, ep.y, ep.z);

        // Zatrzymanie pocisku na skrzyniach / ścianach
        for (const b of colliders) {
          if (ep.x >= b.minX && ep.x <= b.maxX && ep.y >= b.minY && ep.y <= b.maxY && ep.z >= b.minZ && ep.z <= b.maxZ) {
            ep.life = 0;
            break;
          }
        }

        if (ep.life > 0) {
          const distToPlayer = Math.hypot(ep.x - player.x, ep.z - player.z);
          if (distToPlayer < 0.7 && Math.abs(ep.y - (player.y - 0.35)) < 0.95) {
            player.hp -= ep.dmg;
            ep.life = 0;
            sound.damage();
            if (metaState.screenShakeEnabled) screenShakeTimer = 0.14;
            showDamagePopup(`-${ep.dmg} HP`, true);
            if (player.hp <= 0) {
              killPlayer('Zastrzelony przez patrol Cyber-Strażników!');
              return;
            }
          }
        }

        if (ep.life <= 0) {
          if (ep.mesh) scene.remove(ep.mesh);
          enemyProjectiles.splice(i, 1);
        }
      }

      // Aktualizacja odłamków i iskier po zniszczeniu wrogów
      if (typeof explosionParticles !== 'undefined') {
        for (let i = explosionParticles.length - 1; i >= 0; i--) {
          const pt = explosionParticles[i];
          pt.vy -= 14.0 * dt;
          pt.mesh.position.x += pt.vx * dt;
          pt.mesh.position.y += pt.vy * dt;
          pt.mesh.position.z += pt.vz * dt;
          pt.mesh.rotation.x += pt.rx * dt;
          pt.mesh.rotation.y += pt.ry * dt;
          pt.life -= dt;
          const s = Math.max(0.01, pt.life / pt.maxLife);
          pt.mesh.scale.set(s, s, s);
          if (pt.life <= 0) {
            scene.remove(pt.mesh);
            explosionParticles.splice(i, 1);
          }
        }
      }

      // Pociski gracza (precyzyjne hitboxy głowy i tułowia z podkrokami toru lotu)
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        const prevX = p.x, prevY = p.y, prevZ = p.z;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.life -= dt;
        if (p.mesh) p.mesh.position.set(p.x, p.y - 0.04, p.z);

        const steps = 4;
        for (let s = 1; s <= steps && p.life > 0; s++) {
          const t = s / steps;
          const sx = prevX + (p.x - prevX) * t;
          const sy = prevY + (p.y - prevY) * t;
          const sz = prevZ + (p.z - prevZ) * t;

          for (const en of enemies) {
            if (!en.active || p.life <= 0) continue;
            const horizDist = Math.hypot(sx - en.x, sz - en.z);
            let isHit = false;
            let isHead = false;

            if (en.isDrone) {
              if (Math.hypot(sx - en.x, sy - (en.y + 1.6), sz - en.z) < 0.52) {
                isHit = true;
                isHead = Math.abs(sy - (en.y + 1.6)) < 0.22;
              }
            } else {
              const headY = en.isBoss ? en.y + 2.55 : en.y + 1.7;
              const headRadius = en.isBoss ? 0.38 : 0.28;
              const headHalfH = en.isBoss ? 0.26 : 0.23;
              const bodyRadius = en.isBoss ? 0.72 : 0.46;
              const bodyMinY = en.y + 0.2;
              const bodyMaxY = en.isBoss ? en.y + 2.28 : en.y + 1.48;

              if (horizDist < headRadius && Math.abs(sy - headY) <= headHalfH) {
                isHit = true;
                isHead = true;
              } else if (horizDist < bodyRadius && sy >= bodyMinY && sy <= bodyMaxY) {
                isHit = true;
                isHead = false;
              }
            }

            if (isHit) {
              const hsBonus = (player.activeArmorMods && player.activeArmorMods.armorHeadshotBonus) || 0;
              const dmg = isHead ? (p.dmg * 2 + hsBonus) : p.dmg;

              if (isHead) {
                headshotsCount++;
                sound.headshot();
                showDamagePopup(`💥 HEADSHOT! -${dmg}`, true);
                player.stamina = Math.min(player.maxStamina, player.stamina + 8);
              } else {
                sound.damage();
              }

              en.hp -= dmg;
              en.hitFlash = 0.09;
              en.staggerTimer = 0.14;
              if (en.flashMats) {
                en.flashMats.forEach(fm => {
                  fm.mat.color.setHex(0xffffff);
                  if (fm.mat.emissive) fm.mat.emissive.setHex(isHead ? 0xfbbf24 : 0xef4444);
                });
              }
              updateEnemyHpBar(en);
              p.life = 0;

              if (en.hp <= 0) {
                en.active = false;
                scene.remove(en.group);
                spawnEnemyExplosion(en.x, en.y, en.z, en.isBoss, en.isDrone);
                sound.enemyExplode(en.isBoss);
                killsCount++;
                const reward = en.isBoss ? 40 : 10;
                const partsReward = en.isBoss ? 15 : 3;
                player.roundCoins += reward;
                metaState.coins += reward;
                player.roundParts += partsReward;
                metaState.parts += partsReward;
                player.stamina = Math.min(player.maxStamina, player.stamina + 15);
                saveGame();
              }
              break;
            }
          }
        }

        if (p.life <= 0) {
          if (p.mesh) scene.remove(p.mesh);
          projectiles.splice(i, 1);
        }
      }

      // Brama Mety (405 m - tylko w Prologu)
      if (activeLevelId === 'prolog' && player.z >= 405) {
        triggerVictory(formattedTime);
        return;
      }

      if (activeLevelId === 'prolog' && player.z > metaState.bestDistance) {
        metaState.bestDistance = Math.min(405, Math.floor(player.z));
        saveGame();
      }

      // Podpowiedzi kontekstowe podczas Prologu / Tutorialu
      if (activeLevelId === 'prolog' && !metaState.tutorialCompleted) {
        updateTutorialHint(player.z);
      }

      updateHUD();
    }

    function updateTutorialHint(z) {
      const banner = document.getElementById('tutorialHintBanner');
      if (!banner) return;
      let msg = '';
      if (z < 22) msg = '🎓 [1/7] Poruszaj się WASD, sprintuj SHIFT. Uciekaj przed Czerwoną Strefą!';
      else if (z < 45) msg = '🎓 [2/7] Celuj PPM, strzelaj LPM (głowa = 2x DMG). Zbieraj Ogniwa 🔋 i przeładuj [R]!';
      else if (z < 105) msg = '🎓 [3/7] Rozwidlenie! Lewa: szybki skrót z monetami | Prawa: osłony taktyczne.';
      else if (z < 172) msg = '🎓 [4/7] Zbieraj zielone pojemniki medyczne 💚 (+15 HP) oraz monety 🪙.';
      else if (z < 230) msg = '🎓 [5/7] Stacja Kolejowa! Wbiegnij na kładkę po prawej stronie nad jadącym pociągiem!';
      else if (z < 300) msg = '🎓 [6/7] Tunel Techniczny! Przytrzymaj [C], [V] lub [X], aby przejść pod rurami.';
      else if (z < 368) msg = '🎓 [7/7] Hala Reaktora! Omiń wirujące ramiona bokiem i kieruj się do Bramy.';
      else msg = '👑 FINAŁ PROLOGU! Pokonaj Dowódcę (brak ammo = cios bronią [F] / LPM) i wbiegnij w portal!';

      if (banner.innerText !== msg) banner.innerText = msg;
    }

    function killPlayer(reason) {
      isGameRunning = false;
      if (document.pointerLockElement) document.exitPointerLock();
      sound.damage();
      document.getElementById('deathCauseText').innerText = reason;
      document.getElementById('deathDistVal').innerText = `${Math.floor(player.z)} m`;
      document.getElementById('deathKillsVal').innerText = `${killsCount}`;
      document.getElementById('deathHeadshotsVal').innerText = `${headshotsCount}`;
      document.getElementById('deathCoinsVal').innerText = `+${player.roundCoins} 🪙`;
      const dpEl = document.getElementById('deathPartsVal');
      if (dpEl) dpEl.innerText = `+${player.roundParts} 🔧`;
      document.getElementById('deathModal').classList.remove('hidden');
      document.getElementById('deathModal').classList.add('flex');
    }

    function triggerVictory(timeStr) {
      isGameRunning = false;
      if (document.pointerLockElement) document.exitPointerLock();
      sound.win();

      const wasFirstClear = !metaState.tutorialCompleted;
      metaState.tutorialCompleted = true;
      metaState.hasWonLevel1 = true;
      if (wasFirstClear) {
        metaState.selectedLevel = 'level1';
      }
      metaState.coins += 150;
      metaState.parts += 25;
      metaState.bestDistance = 405;
      saveGame();

      const unlockBadge = document.getElementById('victoryUnlockBadge');
      if (unlockBadge) {
        if (wasFirstClear) unlockBadge.classList.remove('hidden');
        else unlockBadge.classList.add('hidden');
      }

      document.getElementById('winTimeVal').innerText = timeStr;
      document.getElementById('winKillsVal').innerText = `${killsCount}`;
      const wpEl = document.getElementById('winPartsVal');
      if (wpEl) wpEl.innerText = `+${player.roundParts + 25} 🔧`;
      updateMenuStatus();
      document.getElementById('victoryModal').classList.remove('hidden');
      document.getElementById('victoryModal').classList.add('flex');
    }

    function returnToMainMenu() {
      isGameRunning = false;
      isPaused = false;
      isAiming = false;
      if (document.pointerLockElement) document.exitPointerLock();

      ['pauseModal', 'deathModal', 'victoryModal'].forEach(id => hideEl(id));

      const hud = document.getElementById('gameHUD');
      if (hud) hud.classList.add('hidden');
      hideEl('crosshair');

      const sv = document.getElementById('speedVignette');
      if (sv) sv.style.opacity = '0';
      const dv = document.getElementById('dangerVignette');
      if (dv) dv.style.opacity = '0';

      showFlex('startMenu');
      showFlex('topMenuStatus');

      updateMenuStatus();
    }
