    /* ==========================================================================
       STARTUP INITIALIZATION & EVENT LISTENERS
       ========================================================================== */
    function initGameApp() {
      readSave();
      applyLanguageUI();
      setGlobalTopBarVisible(true);
      updateMenuBankDisplay();
      updateEquippedHeroPreview();
      requestAnimationFrame(gameLoop);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initGameApp);
    } else {
      initGameApp();
    }

    document.getElementById('btnStartGame').addEventListener('click', () => {
      sound.init();
      resetGame();
      document.getElementById('menuModal').classList.add('hidden');
      setGlobalTopBarVisible(false);
      document.getElementById('hud').classList.remove('hidden');
      currentState = STATE.PLAYING;
    });

    const openHeroModal = () => {
      sound.init();
      currentState = STATE.HERO_SELECT;
      setGlobalTopBarVisible(false);
      renderHeroSelectUI();
      document.getElementById('menuModal').classList.add('hidden');
      document.getElementById('heroSelectModal').classList.remove('hidden');
    };

    document.getElementById('btnOpenHeroSelect').addEventListener('click', openHeroModal);
    document.getElementById('menuEquippedCard').addEventListener('click', openHeroModal);

    document.getElementById('btnCloseHeroSelect').addEventListener('click', () => {
      document.getElementById('heroSelectModal').classList.add('hidden');
      document.getElementById('menuModal').classList.remove('hidden');
      currentState = STATE.MENU;
      setGlobalTopBarVisible(true);
      updateMenuBankDisplay();
      updateEquippedHeroPreview();
    });

    document.getElementById('btnBackFromSanctum').addEventListener('click', () => {
      document.getElementById('heroSanctumModal').classList.add('hidden');
      document.getElementById('heroSelectModal').classList.remove('hidden');
      renderHeroSelectUI();
    });

    document.getElementById('btnOpenVault').addEventListener('click', () => {
      document.getElementById('menuModal').classList.add('hidden');
      openVaultModal('chests');
    });

    document.getElementById('btnCloseVault').addEventListener('click', () => {
      document.getElementById('vaultModal').classList.add('hidden');
      document.getElementById('menuModal').classList.remove('hidden');
      currentState = STATE.MENU;
      setGlobalTopBarVisible(true);
      updateMenuBankDisplay();
      updateEquippedHeroPreview();
    });

    document.getElementById('btnOpenShop').addEventListener('click', () => {
      sound.init();
      currentState = STATE.SHOP;
      setGlobalTopBarVisible(false);
      renderShopUI();
      document.getElementById('menuModal').classList.add('hidden');
      document.getElementById('shopModal').classList.remove('hidden');
    });

    document.getElementById('btnCloseShop').addEventListener('click', () => {
      document.getElementById('shopModal').classList.add('hidden');
      document.getElementById('menuModal').classList.remove('hidden');
      currentState = STATE.MENU;
      setGlobalTopBarVisible(true);
      updateMenuBankDisplay();
      updateEquippedHeroPreview();
    });

    const toggleLang = () => {
      sound.init();
      currentLang = currentLang === 'en' ? 'pl' : 'en';
      applyLanguageUI();
    };
    document.getElementById('btnLangToggle').addEventListener('click', toggleLang);
    const setLangBtn = document.getElementById('btnSettingsLangToggle');
    if (setLangBtn) setLangBtn.addEventListener('click', toggleLang);

    const aimToggleBtn = document.getElementById('btnQuickAimToggle');
    if (aimToggleBtn) {
      aimToggleBtn.addEventListener('click', () => {
        sound.init();
        gameSettings.aimMode = gameSettings.aimMode === 'auto' ? 'manual' : 'auto';
        document.getElementById('hudAimModeText').innerText = gameSettings.aimMode === 'auto' ? 'AUTO-AIM' : 'MANUAL';
        showToast(gameSettings.aimMode === 'auto' ? t('toast_aim_auto') : t('toast_aim_manual'));
      });
    }

    const resetSaveBtn = document.getElementById('btnResetSave');
    if (resetSaveBtn) {
      resetSaveBtn.addEventListener('click', () => {
        if (confirm(currentLang === 'pl' ? 'Czy na pewno chcesz zresetować postęp?' : 'Are you sure you want to reset all progress?')) {
          localStorage.removeItem('soul_weaver_save_v4');
          location.reload();
        }
      });
    }

    const settingsModal = document.getElementById('settingsModal');
    document.getElementById('btnOpenSettings').addEventListener('click', () => {
      sound.init();
      settingsModal.classList.remove('hidden');
    });
    const inGameSettings = document.getElementById('btnInGameSettings');
    if (inGameSettings) {
      inGameSettings.addEventListener('click', () => {
        sound.init();
        settingsModal.classList.remove('hidden');
      });
    }
    document.getElementById('btnCloseSettings').addEventListener('click', () => {
      settingsModal.classList.add('hidden');
    });

    document.getElementById('btnRestartGame').addEventListener('click', () => {
      resetGame();
      document.getElementById('gameOverModal').classList.add('hidden');
      document.getElementById('hud').classList.remove('hidden');
      currentState = STATE.PLAYING;
    });

    document.getElementById('btnReturnMenu').addEventListener('click', () => {
      document.getElementById('gameOverModal').classList.add('hidden');
      document.getElementById('menuModal').classList.remove('hidden');
      currentState = STATE.MENU;
      setGlobalTopBarVisible(true);
      updateMenuBankDisplay();
      updateEquippedHeroPreview();
    });

    document.getElementById('btnGoShop').addEventListener('click', () => {
      document.getElementById('gameOverModal').classList.add('hidden');
      document.getElementById('shopModal').classList.remove('hidden');
      currentState = STATE.SHOP;
      renderShopUI();
    });
