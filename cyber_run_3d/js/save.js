/* =========================================================================
       4. STAN META-PROGRESSION I WIELOWARSTWOWY AUTOZAPIS
       ========================================================================= */
    const SAVE_STORAGE_KEY = 'cyberrun_save_v4';
    const WINDOW_NAME_PREFIX = 'CYBERRUN_SAVE:';
    let saveBackendLabel = 'PAMIĘĆ SESJI';

    let metaState = {
      coins: 500,
      parts: 35,
      bestDistance: 0,
      hasWonLevel1: false,
      tutorialCompleted: false,
      selectedLevel: 'prolog',
      pistolUnlocked: true,
      shotgunUnlocked: false,
      equipped: { weapon: 'pistol', head: null, chest: null, pants: null, boots: null },
      inventory: [],
      mouseSensitivity: 1.0,
      screenShakeEnabled: true
    };

    const upgradeDefs = {
      lungCapacity: { name: 'Pojemność Płuc', icon: '🫁', level: 0, maxLevel: 5, baseCost: 45, costMult: 1.7, apply: (l) => l * 10, fmt: (v) => `+${v} Kondycji` },
      staminaRegen: { name: 'Tempo Oddechu', icon: '💨', level: 0, maxLevel: 5, baseCost: 50, costMult: 1.7, apply: (l) => l * 0.8, fmt: (v) => `+${v.toFixed(1)}/s Regeneracji` },
      sprintDiscount: { name: 'Ergonomia Sprintu', icon: '🏃', level: 0, maxLevel: 5, baseCost: 60, costMult: 1.8, apply: (l) => l * 0.06, fmt: (v) => `-${Math.round(v * 100)}% Zmęczenia` },
      armorPlating: { name: 'Pancerz Balistyczny', icon: '🛡️', level: 0, maxLevel: 5, baseCost: 55, costMult: 1.7, apply: (l) => l * 10, fmt: (v) => `+${v} Maksymalnego HP` },
      kineticDamage: { name: 'Moc Kinetyczna', icon: '💥', level: 0, maxLevel: 5, baseCost: 70, costMult: 1.8, apply: (l) => l * 2, fmt: (v) => `+${v} Obrażeń Pocisków` },
      costDiscount: { name: 'Serwomechanizmy', icon: '🦾', level: 0, maxLevel: 5, baseCost: 65, costMult: 1.8, apply: (l) => l * 0.05, fmt: (v) => `-${Math.round(v * 100)}% Kosztu Akcji` },
      pistolMag: { name: 'Magazynek Pistoletu', icon: '🔋', level: 0, maxLevel: 5, baseCost: 60, costMult: 1.7, apply: (l) => l * 2, fmt: (v) => `+${v} Naboi w Magazynku` },
      shotgunMag: { name: 'Komora Shotguna', icon: '🪖', level: 0, maxLevel: 5, baseCost: 90, costMult: 1.9, apply: (l) => l * 1, fmt: (v) => `+${v} Śrutów w Magazynku` },
      fastReload: { name: 'Szybkie Ładowanie', icon: '⚡', level: 0, maxLevel: 5, baseCost: 75, costMult: 1.8, apply: (l) => l * 0.08, fmt: (v) => `-${Math.round(v * 100)}% Czasu Przeładowania` }
    };

    function buildSavePayload() {
      const upgLevels = {};
      Object.keys(upgradeDefs).forEach(k => upgLevels[k] = upgradeDefs[k].level);
      return {
        coins: metaState.coins,
        parts: metaState.parts,
        bestDistance: metaState.bestDistance,
        hasWonLevel1: metaState.hasWonLevel1,
        tutorialCompleted: metaState.tutorialCompleted,
        selectedLevel: metaState.selectedLevel,
        pistolUnlocked: true,
        shotgunUnlocked: metaState.shotgunUnlocked,
        equipped: metaState.equipped,
        inventory: metaState.inventory,
        mouseSensitivity: metaState.mouseSensitivity,
        screenShakeEnabled: metaState.screenShakeEnabled,
        upgrades: upgLevels
      };
    }

    function applySavePayload(parsed) {
      if (!parsed || typeof parsed !== 'object') return false;
      metaState.coins = Number(parsed.coins) || 0;
      metaState.parts = parsed.parts !== undefined ? (Number(parsed.parts) || 0) : 35;
      metaState.bestDistance = Number(parsed.bestDistance) || 0;
      metaState.hasWonLevel1 = !!parsed.hasWonLevel1;
      metaState.tutorialCompleted = parsed.tutorialCompleted !== undefined ? !!parsed.tutorialCompleted : !!metaState.hasWonLevel1;
      metaState.selectedLevel = parsed.selectedLevel || (metaState.tutorialCompleted ? 'level1' : 'prolog');
      if (!metaState.tutorialCompleted) metaState.selectedLevel = 'prolog';
      metaState.pistolUnlocked = true;
      metaState.shotgunUnlocked = !!parsed.shotgunUnlocked;
      metaState.equipped = parsed.equipped || { weapon: 'pistol', head: null, chest: null, pants: null, boots: null };
      if (!metaState.equipped.weapon) metaState.equipped.weapon = 'pistol';
      metaState.inventory = Array.isArray(parsed.inventory) ? parsed.inventory : [];
      metaState.mouseSensitivity = Number(parsed.mouseSensitivity) || 1.0;
      metaState.screenShakeEnabled = parsed.screenShakeEnabled !== undefined ? !!parsed.screenShakeEnabled : true;
      Object.values(upgradeDefs).forEach(u => { u.level = 0; });
      if (parsed.upgrades && typeof parsed.upgrades === 'object') {
        Object.keys(parsed.upgrades).forEach(k => {
          if (upgradeDefs[k]) upgradeDefs[k].level = Math.max(0, Math.min(upgradeDefs[k].maxLevel, Number(parsed.upgrades[k]) || 0));
        });
      }
      return true;
    }

    function loadGame() {
      let raw = null;

      try {
        raw = localStorage.getItem(SAVE_STORAGE_KEY);
        if (raw) saveBackendLabel = 'LOCALSTORAGE';
      } catch (e) {}

      if (!raw) {
        try {
          raw = sessionStorage.getItem(SAVE_STORAGE_KEY);
          if (raw) saveBackendLabel = 'SESSIONSTORAGE';
        } catch (e) {}
      }

      if (!raw) {
        try {
          if (typeof window.name === 'string' && window.name.startsWith(WINDOW_NAME_PREFIX)) {
            raw = window.name.slice(WINDOW_NAME_PREFIX.length);
            saveBackendLabel = 'PAMIĘĆ OKNA';
          }
        } catch (e) {}
      }

      if (raw) {
        try {
          applySavePayload(JSON.parse(raw));
        } catch (e) {}
      }
    }

    function saveGame() {
      const json = JSON.stringify(buildSavePayload());
      let savedLocal = false;

      try {
        localStorage.setItem(SAVE_STORAGE_KEY, json);
        savedLocal = true;
        saveBackendLabel = 'LOCALSTORAGE';
      } catch (e) {}

      try {
        sessionStorage.setItem(SAVE_STORAGE_KEY, json);
        if (!savedLocal) saveBackendLabel = 'SESSIONSTORAGE';
      } catch (e) {}

      try {
        window.name = WINDOW_NAME_PREFIX + json;
        if (!savedLocal && saveBackendLabel === 'PAMIĘĆ SESJI') saveBackendLabel = 'PAMIĘĆ OKNA';
      } catch (e) {}
    }

    function exportSaveCode() {
      try {
        const json = JSON.stringify(buildSavePayload());
        const encoded = btoa(unescape(encodeURIComponent(json)));
        const tempArea = document.createElement('textarea');
        tempArea.value = encoded;
        tempArea.style.position = 'fixed';
        tempArea.style.opacity = '0';
        document.body.appendChild(tempArea);
        tempArea.focus();
        tempArea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(tempArea);

        const inp = document.getElementById('inputImportSave');
        if (inp) inp.value = encoded;
        showDamagePopup(copied ? '📋 KOD ZAPISU SKOPIOWANY!' : '📋 KOD WYGENEROWANY W POLU!', 'heal');
      } catch (e) {
        showDamagePopup('❌ BŁĄD GENEROWANIA KODU ZAPISU', true);
      }
    }

    function importSaveCode() {
      const inp = document.getElementById('inputImportSave');
      if (!inp) return;
      const code = inp.value.trim();
      if (!code) {
        showDamagePopup('⚠️ WKLEJ NAJPIERW KOD ZAPISU!', true);
        return;
      }
      try {
        const json = decodeURIComponent(escape(atob(code)));
        const parsed = JSON.parse(json);
        if (applySavePayload(parsed)) {
          saveGame();
          loadLevelGeometry(metaState.tutorialCompleted ? metaState.selectedLevel : 'prolog');
          hideEl('tutorialIntroOverlay');
          hideEl('settingsModal');
          showFlex('startMenu');
          showFlex('topMenuStatus');
          updateMenuStatus();
          sound.init();
          sound.coin();
          showDamagePopup('✅ ZAPIS WCZYTANY POMYŚLNIE!', 'heal');
        }
      } catch (e) {
        showDamagePopup('❌ NIEPRAWIDŁOWY KOD ZAPISU!', true);
      }
    }
