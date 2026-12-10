function updateMenuStatus() {
      const coinsEl = document.getElementById('mainCoinsDisplay');
      if (coinsEl) coinsEl.innerText = `${metaState.coins}`;
      const partsEl = document.getElementById('mainPartsDisplay');
      if (partsEl) partsEl.innerText = `${metaState.parts}`;

      const unlocked = !!metaState.tutorialCompleted;
      if (!unlocked) metaState.selectedLevel = 'prolog';
      const sel = metaState.selectedLevel || 'prolog';

      // Aktualizacja węzłów mapy poziomów
      const btnProlog = document.getElementById('btnMapProlog');
      const btnLvl1 = document.getElementById('btnMapLevel1');
      const prologStat = document.getElementById('mapPrologStatus');
      const lvl1Stat = document.getElementById('mapLevel1Status');
      const mapLine = document.getElementById('mapProgressLine');
      const badge = document.getElementById('selectedLevelBadge');

      if (prologStat) {
        prologStat.innerText = unlocked ? '✓ UKOŃCZONO' : 'TUTORIAL';
        prologStat.className = unlocked
          ? 'text-[9px] mono font-black uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 mb-1.5'
          : 'text-[9px] mono font-black uppercase px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 mb-1.5';
      }

      if (lvl1Stat) {
        lvl1Stat.innerText = unlocked ? 'ODBLOKOWANY' : '🔒 ZABLOK.';
        lvl1Stat.className = unlocked
          ? 'text-[9px] mono font-black uppercase px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 mb-1.5'
          : 'text-[9px] mono font-black uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400 mb-1.5';
      }

      if (mapLine) mapLine.style.width = unlocked ? '50%' : '0%';

      if (btnProlog) {
        btnProlog.className = sel === 'prolog'
          ? 'relative z-10 flex flex-col items-center text-center p-3 rounded-xl bg-slate-950/95 border-2 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.28)] transition cursor-pointer'
          : 'relative z-10 flex flex-col items-center text-center p-3 rounded-xl bg-slate-950/85 border-2 border-slate-700 hover:border-cyan-500/60 transition cursor-pointer';
      }

      if (btnLvl1) {
        if (!unlocked) {
          btnLvl1.className = 'relative z-10 flex flex-col items-center text-center p-3 rounded-xl bg-slate-950/70 border-2 border-slate-800 opacity-55 transition cursor-pointer';
        } else {
          btnLvl1.className = sel === 'level1'
            ? 'relative z-10 flex flex-col items-center text-center p-3 rounded-xl bg-slate-950/95 border-2 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.28)] transition cursor-pointer'
            : 'relative z-10 flex flex-col items-center text-center p-3 rounded-xl bg-slate-950/85 border-2 border-slate-700 hover:border-cyan-500/60 transition cursor-pointer';
        }
      }

      if (badge) {
        badge.innerText = sel === 'level1' ? 'WYBRANY: POZIOM 1' : 'WYBRANY: PROLOG';
      }

      // Pasek szczegółów wybranego sektora
      const best = metaState.bestDistance || 0;
      const pct = Math.min(100, Math.floor((best / 405) * 100));
      const labelEl = document.getElementById('menuSectorLabel');
      const bestEl = document.getElementById('menuBestDist');
      const fillEl = document.getElementById('menuBestDistFill');
      const subEl = document.getElementById('menuSectorSubtext');

      if (sel === 'level1') {
        if (labelEl) labelEl.innerText = '🏙️ POZIOM 1: NOWY SEKTOR (BAZA)';
        if (bestEl) bestEl.innerText = 'CZYSTA PODŁOGA';
        if (fillEl) fillEl.style.width = '100%';
        if (subEl) subEl.innerHTML = '<span>SWOBODNY RUCH</span><span>BRAK STREFY POŚCIGU</span><span>GOTOWY DO ROZBUDOWY</span>';
      } else {
        if (labelEl) labelEl.innerText = '🏆 REKORD PROLOGU (TUTORIAL)';
        if (bestEl) bestEl.innerText = `${best} m (${pct}%)`;
        if (fillEl) fillEl.style.width = `${pct}%`;
        if (subEl) subEl.innerHTML = '<span>DOKI (0m)</span><span>STACJA (170m)</span><span>BRAMA (405m)</span>';
      }

      const startBtn = document.getElementById('btnStartRaid');
      if (startBtn) {
        if (!unlocked) startBtn.innerText = '🎓 DOKOŃCZ PROLOG (TUTORIAL)';
        else if (sel === 'level1') startBtn.innerText = '🚀 WEJDŹ: POZIOM 1 (NOWY SEKTOR)';
        else startBtn.innerText = '🎓 ZAGRAJ PONOWNIE: PROLOG';
      }

      const lockNotice = document.getElementById('tutorialLockNotice');
      if (lockNotice) {
        if (unlocked) lockNotice.classList.add('hidden');
        else lockNotice.classList.remove('hidden');
      }

      ['btnOpenArmory', 'btnOpenUpgrades', 'btnOpenStore'].forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        const badgeLock = btn.querySelector('.lock-badge');
        if (unlocked) {
          btn.classList.remove('opacity-50', 'grayscale');
          btn.title = '';
          if (badgeLock) badgeLock.classList.add('hidden');
        } else {
          btn.classList.add('opacity-50', 'grayscale');
          btn.title = 'Ukończ Prolog (405 m), aby odblokować';
          if (badgeLock) badgeLock.classList.remove('hidden');
        }
      });
    }

    function updateHUD() {
      const distEl = document.getElementById('hudDistance');
      const targetEl = document.getElementById('hudDistanceTarget');
      const gapEl = document.getElementById('hudZoneGap');
      const coinsEl = document.getElementById('hudCoins');
      const progEl = document.getElementById('hudProgressFill');

      if (activeLevelId === 'level1') {
        if (distEl) distEl.innerText = `${Math.floor(player.z)} m`;
        if (targetEl) targetEl.innerText = '(POZIOM 1)';
        if (gapEl) gapEl.innerText = 'WYŁĄCZONA';
        if (progEl) progEl.style.width = '100%';
      } else {
        if (distEl) distEl.innerText = `${Math.floor(player.z)} m`;
        if (targetEl) targetEl.innerText = '/ 405 m';
        if (gapEl) gapEl.innerText = `${Math.max(0, Math.floor(player.z - chaseZone.zPos))} m`;
        const pct = Math.min(100, Math.floor((player.z / 405) * 100));
        if (progEl) progEl.style.width = `${pct}%`;
      }
      if (coinsEl) coinsEl.innerText = `${player.roundCoins}`;
      const partsHudEl = document.getElementById('hudParts');
      if (partsHudEl) partsHudEl.innerText = `${player.roundParts}`;

      const hpText = document.getElementById('hudHpText');
      if (hpText) hpText.innerText = `${Math.ceil(player.hp)} / ${player.maxHp}`;
      const hpFill = document.getElementById('hudHpFill');
      if (hpFill) hpFill.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;

      const stText = document.getElementById('hudStaminaText');
      if (stText) stText.innerText = `${Math.ceil(player.stamina)} / ${player.maxStamina}`;
      const stFill = document.getElementById('hudStaminaFill');
      if (stFill) stFill.style.width = `${Math.max(0, (player.stamina / player.maxStamina) * 100)}%`;

      const w = player.weapons[player.currentWeapon] || player.weapons.pistol;
      if (w) {
        const wIcon = document.getElementById('hudWeaponIcon');
        const wName = document.getElementById('hudWeaponName');
        const wMag = document.getElementById('hudAmmoMag');
        const wRes = document.getElementById('hudAmmoReserve');
        const wStat = document.getElementById('hudWeaponStatus');
        if (wIcon) wIcon.innerText = w.icon;
        if (wName) wName.innerText = w.name.toUpperCase();
        if (wMag) wMag.innerText = `${w.ammo}`;
        if (wRes) wRes.innerText = `${w.reserveAmmo}`;
        if (wStat) {
          if (w.isReloading) wStat.innerText = 'PRZEŁADOWANIE...';
          else if (w.ammo <= 0 && w.reserveAmmo <= 0) wStat.innerText = 'PUSTY! [LPM / F: Uderz bronią]';
          else wStat.innerText = 'GOTOWA [R: Przeładuj | F: Cios]';
        }
      }
    }

    function togglePause() {
      if (!isGameRunning) return;
      isPaused = !isPaused;
      const m = document.getElementById('pauseModal');
      if (!m) return;
      if (isPaused) {
        if (document.pointerLockElement) document.exitPointerLock();
        m.classList.remove('hidden');
        m.classList.add('flex');
      } else {
        if (renderer && renderer.domElement) renderer.domElement.requestPointerLock();
        m.classList.add('hidden');
        m.classList.remove('flex');
      }
    }

    function startRaid() {
      sound.init();

      const levelToLoad = metaState.tutorialCompleted ? (metaState.selectedLevel || 'level1') : 'prolog';
      chaseZone.zPos = -15;
      train.xPos = -38;
      loadLevelGeometry(levelToLoad);

      // Reset gracza
      player.x = 0; player.y = 1.7; player.z = 0;
      player.vx = 0; player.vy = 0; player.vz = 0;
      player.pitch = 0; player.yaw = Math.PI;
      player.isGrounded = true;
      player.airDashAvailable = true;
      player.meleeTimer = 0;
      player.meleeCooldown = 0;
      player.roundCoins = 0;
      player.roundParts = 0;
      headshotsCount = 0;
      killsCount = 0;
      roundStartTime = performance.now();
      isAiming = false;

      // Statystyki z ulepszeń i pancerza
      const hpBonus = upgradeDefs.armorPlating.apply(upgradeDefs.armorPlating.level);
      const stamBonus = upgradeDefs.lungCapacity.apply(upgradeDefs.lungCapacity.level);
      const pistolMagBonus = upgradeDefs.pistolMag.apply(upgradeDefs.pistolMag.level);
      const shotgunMagBonus = upgradeDefs.shotgunMag.apply(upgradeDefs.shotgunMag.level);

      let armorHp = 0, armorStam = 0, armorSpeed = 0, armorHeadshot = 0, armorJumpDisc = 0, armorCoinMag = 0, armorAmmoRes = 0;
      ['head', 'chest', 'pants', 'boots'].forEach(slot => {
        const uid = metaState.equipped[slot];
        if (uid) {
          const it = metaState.inventory.find(i => i.uid === uid);
          if (it) {
            const eff = getItemEffectiveStats(it);
            armorHp += eff.bonusHp || 0;
            armorStam += eff.bonusStamina || 0;
            armorSpeed += eff.bonusSpeed || 0;
            armorHeadshot += eff.bonusHeadshotDmg || 0;
            armorJumpDisc += eff.bonusJumpDiscount || 0;
            armorCoinMag += eff.bonusCoinMagnet || 0;
            armorAmmoRes += eff.bonusAmmoRes || 0;
          }
        }
      });

      player.activeArmorMods = {
        armorSpeedBonus: armorSpeed,
        armorHeadshotBonus: armorHeadshot,
        armorJumpDiscount: armorJumpDisc,
        armorCoinMagnet: armorCoinMag
      };
      player.maxHp = 100 + hpBonus + armorHp;
      player.hp = player.maxHp;
      player.maxStamina = 100 + stamBonus + armorStam;
      player.stamina = player.maxStamina;

      // Broń i amunicja startowa (Pistolet: 5 na start, maks. 8 w magazynku + ulepszenia)
      player.weapons.pistol.maxAmmo = 8 + pistolMagBonus;
      player.weapons.pistol.ammo = 5;
      player.weapons.pistol.reserveAmmo = armorAmmoRes;
      player.weapons.pistol.isReloading = false;

      player.weapons.shotgun.maxAmmo = 4 + shotgunMagBonus;
      player.weapons.shotgun.ammo = player.weapons.shotgun.maxAmmo;
      player.weapons.shotgun.reserveAmmo = 6 + Math.floor(armorAmmoRes / 2);
      player.weapons.shotgun.isReloading = false;

      player.currentWeapon = (metaState.equipped.weapon === 'shotgun' && metaState.shotgunUnlocked) ? 'shotgun' : 'pistol';
      if (player.weapons.pistol.mesh) player.weapons.pistol.mesh.visible = (player.currentWeapon === 'pistol');
      if (player.weapons.shotgun.mesh) player.weapons.shotgun.mesh.visible = (player.currentWeapon === 'shotgun');

      ['startMenu', 'topMenuStatus', 'tutorialIntroOverlay', 'pauseModal', 'deathModal', 'victoryModal'].forEach(id => hideEl(id));

      const tutBanner = document.getElementById('tutorialHintBanner');
      if (tutBanner) {
        if (activeLevelId === 'prolog' && !metaState.tutorialCompleted) {
          tutBanner.classList.remove('hidden');
          updateTutorialHint(0);
        } else {
          tutBanner.classList.add('hidden');
        }
      }

      const hud = document.getElementById('gameHUD');
      if (hud) hud.classList.remove('hidden');
      showFlex('crosshair');

      isGameRunning = true;
      isPaused = false;
      updateHUD();
      if (renderer && renderer.domElement) renderer.domElement.requestPointerLock();
    }


/* =========================================================================
       15. INICJALIZACJA I OBSŁUGA PRZYCISKÓW
       ========================================================================= */
    window.onload = function() {
      loadGame();
      initThree();
      if (typeof preloadSpaceKitAssets === 'function') preloadSpaceKitAssets();
      renderGearIcon();
      updateMenuStatus();
      requestAnimationFrame(animate);

      // Przy pierwszym wejściu (nieukończony Prolog) pokazujemy ekran natychmiastowego startu Tutorialu
      if (!metaState.tutorialCompleted) {
        hideEl('startMenu');
        showFlex('tutorialIntroOverlay');
      }

      safeListen('btnStartTutorialNow', 'click', startRaid);
      safeListen('btnStartRaid', 'click', startRaid);

      safeListen('btnSkipTutorialIntro', 'click', () => {
        sound.init();
        metaState.tutorialCompleted = true;
        metaState.selectedLevel = 'level1';
        if (metaState.coins < 500) metaState.coins = 500;
        if (metaState.parts < 35) metaState.parts = 35;
        saveGame();
        loadLevelGeometry('level1');
        hideEl('tutorialIntroOverlay');
        showFlex('startMenu');
        showFlex('topMenuStatus');
        updateMenuStatus();
        showDamagePopup('🔓 PROLOG POMINIĘTY — LOBBY ODBLOKOWANE!', 'heal');
      });

      safeListen('btnOpenSaveFromIntro', 'click', () => {
        const statusEl = document.getElementById('saveStorageStatus');
        if (statusEl) statusEl.innerText = `TRYB: ${saveBackendLabel}`;
        showFlex('settingsModal');
      });

      safeListen('btnExportSaveCode', 'click', exportSaveCode);
      safeListen('btnImportSaveCode', 'click', importSaveCode);

      safeListen('btnMapProlog', 'click', () => {
        sound.init();
        metaState.selectedLevel = 'prolog';
        saveGame();
        loadLevelGeometry('prolog');
        updateMenuStatus();
      });

      safeListen('btnMapLevel1', 'click', () => {
        sound.init();
        if (!metaState.tutorialCompleted) {
          sound.damage();
          showDamagePopup('🔒 UKOŃCZ PROLOG (405 m), ABY ODBLOKOWAĆ POZIOM 1!', true);
          return;
        }
        metaState.selectedLevel = 'level1';
        saveGame();
        loadLevelGeometry('level1');
        updateMenuStatus();
      });

      safeListen('btnMapLevel2', 'click', () => {
        sound.init();
        showDamagePopup('🚧 POZIOM 2: RAFINERIA — WKRÓTCE!');
      });

      safeListen('btnOpenArmory', 'click', () => {
        if (!metaState.tutorialCompleted) {
          sound.init(); sound.damage();
          showDamagePopup('🔒 UKOŃCZ PROLOG (405 m), ABY ODBLOKOWAĆ ZBROJOWNIĘ!', true);
          return;
        }
        renderArmoryUI();
        const m = document.getElementById('armoryModal');
        if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
      });
      safeListen('btnCloseArmory', 'click', () => {
        const m = document.getElementById('armoryModal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
      });

      safeListen('btnOpenUpgrades', 'click', () => {
        if (!metaState.tutorialCompleted) {
          sound.init(); sound.damage();
          showDamagePopup('🔒 UKOŃCZ PROLOG (405 m), ABY ODBLOKOWAĆ ULEPSZENIA!', true);
          return;
        }
        renderUpgradesUI();
        const m = document.getElementById('upgradesModal');
        if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
      });
      safeListen('btnCloseUpgrades', 'click', () => {
        const m = document.getElementById('upgradesModal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
      });

      safeListen('btnOpenStore', 'click', () => {
        if (!metaState.tutorialCompleted) {
          sound.init(); sound.damage();
          showDamagePopup('🔒 UKOŃCZ PROLOG (405 m), ABY ODBLOKOWAĆ SKLEP!', true);
          return;
        }
        renderStoreUI();
        const m = document.getElementById('storeModal');
        if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
      });
      safeListen('btnCloseStore', 'click', () => {
        const m = document.getElementById('storeModal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
      });

      safeListen('btnOpenSettings', 'click', () => {
        const sensSlider = document.getElementById('sliderMouseSens');
        const sensVal = document.getElementById('mouseSensVal');
        const shakeCheck = document.getElementById('checkScreenShake');
        const statusEl = document.getElementById('saveStorageStatus');
        if (sensSlider) sensSlider.value = metaState.mouseSensitivity;
        if (sensVal) sensVal.innerText = `${metaState.mouseSensitivity.toFixed(1)}x`;
        if (shakeCheck) shakeCheck.checked = metaState.screenShakeEnabled;
        if (statusEl) statusEl.innerText = `TRYB: ${saveBackendLabel}`;
        const m = document.getElementById('settingsModal');
        if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
      });
      safeListen('btnCloseSettings', 'click', () => {
        const m = document.getElementById('settingsModal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
      });

      safeListen('btnToggleSound', 'click', (e) => {
        sound.enabled = !sound.enabled;
        e.currentTarget.innerText = sound.enabled ? 'WŁĄCZONE' : 'WYŁĄCZONE';
        e.currentTarget.className = sound.enabled
          ? 'px-3 py-1 bg-cyan-600 text-slate-950 font-bold rounded cursor-pointer'
          : 'px-3 py-1 bg-slate-700 text-slate-300 font-bold rounded cursor-pointer';
      });

      safeListen('sliderMouseSens', 'input', (e) => {
        metaState.mouseSensitivity = parseFloat(e.target.value) || 1.0;
        const sensVal = document.getElementById('mouseSensVal');
        if (sensVal) sensVal.innerText = `${metaState.mouseSensitivity.toFixed(1)}x`;
        saveGame();
      });

      safeListen('checkScreenShake', 'change', (e) => {
        metaState.screenShakeEnabled = !!e.target.checked;
        saveGame();
      });

      safeListen('btnOpenKnowledge', 'click', () => {
        const m = document.getElementById('knowledgeModal');
        if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
      });
      safeListen('btnCloseKnowledge', 'click', () => {
        const m = document.getElementById('knowledgeModal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
      });

      safeListen('btnPauseGame', 'click', togglePause);
      safeListen('btnResumeGame', 'click', togglePause);
      safeListen('btnRestartFromPause', 'click', () => {
        const m = document.getElementById('pauseModal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
        startRaid();
      });
      safeListen('btnQuitToMenu', 'click', returnToMainMenu);

      safeListen('btnRetryDeath', 'click', () => {
        const m = document.getElementById('deathModal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
        startRaid();
      });
      safeListen('btnMenuFromDeath', 'click', returnToMainMenu);

      safeListen('btnPlayAgainWin', 'click', () => {
        const m = document.getElementById('victoryModal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
        startRaid();
      });
      safeListen('winMenuBtn', 'click', returnToMainMenu);

      safeListen('btnOpenCrateScout', 'click', () => openLootCrate('scout'));
      safeListen('btnOpenCrateMilitary', 'click', () => openLootCrate('military'));
      safeListen('btnOpenCrateBlackMarket', 'click', () => openLootCrate('blackmarket'));

      safeListen('lootRevealConfirmBtn', 'click', () => {
        hideEl('lootRevealModal');
      });

      safeListen('lootOpenAgainBtn', 'click', () => {
        hideEl('lootRevealModal');
        openLootCrate(lastOpenedCrateType);
      });

      safeListen('lootGoArmoryBtn', 'click', () => {
        hideEl('lootRevealModal');
        hideEl('storeModal');
        renderArmoryUI();
        showFlex('armoryModal');
      });

      safeListen('lootEquipImmediatelyBtn', 'click', () => {
        if (lastRevealedLootItem) {
          metaState.equipped[lastRevealedLootItem.slot] = lastRevealedLootItem.uid;
          saveGame();
          showDamagePopup(`✓ ZAŁOŻONO: ${lastRevealedLootItem.name.toUpperCase()}`);
        }
        hideEl('lootRevealModal');
      });

      safeListen('btnResetSaveData', 'click', () => {
        try { localStorage.removeItem(SAVE_STORAGE_KEY); } catch (e) {}
        try { sessionStorage.removeItem(SAVE_STORAGE_KEY); } catch (e) {}
        try { if (typeof window.name === 'string' && window.name.startsWith(WINDOW_NAME_PREFIX)) window.name = ''; } catch (e) {}
        metaState.coins = 500;
        metaState.parts = 35;
        metaState.bestDistance = 0;
        metaState.tutorialCompleted = false;
        metaState.selectedLevel = 'prolog';
        metaState.hasWonLevel1 = false;
        metaState.pistolUnlocked = true;
        metaState.shotgunUnlocked = false;
        metaState.equipped = { weapon: 'pistol', head: null, chest: null, pants: null, boots: null };
        metaState.inventory = [];
        Object.values(upgradeDefs).forEach(u => { u.level = 0; });
        saveGame();
        loadLevelGeometry('prolog');
        hideEl('upgradesModal');
        updateMenuStatus();
        showDamagePopup('🔄 STAN GRY ZRESETOWANY — PROLOG PONOWNIE AKTYWNY');
      });

      document.querySelectorAll('.armory-filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          document.querySelectorAll('.armory-filter-btn').forEach(b => {
            b.className = 'armory-filter-btn px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer';
          });
          e.currentTarget.className = 'armory-filter-btn px-2.5 py-1 rounded-md bg-purple-600 text-white font-bold shadow-[0_0_10px_rgba(168,85,247,0.4)] cursor-pointer';
          renderArmoryUI(e.currentTarget.getAttribute('data-filter'), 'equip');
        });
      });

      document.querySelectorAll('.armory-upg-filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          document.querySelectorAll('.armory-upg-filter-btn').forEach(b => {
            b.className = 'armory-upg-filter-btn px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer';
          });
          e.currentTarget.className = 'armory-upg-filter-btn px-2.5 py-1 rounded-md bg-sky-500 text-slate-950 font-black cursor-pointer';
          currentArmoryUpgFilter = e.currentTarget.getAttribute('data-filter') || 'all';
          renderArmoryUI(currentArmoryFilter, 'upgrade');
        });
      });

      document.querySelectorAll('.armory-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const targetTab = e.currentTarget.getAttribute('data-armory-tab');
          renderArmoryUI(currentArmoryFilter, targetTab);
        });
      });
    };
