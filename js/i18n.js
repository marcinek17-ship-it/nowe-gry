    /* ==========================================================================
       LOCALIZATION DICTIONARY (EN & PL)
       ========================================================================== */
    let currentLang = 'en';

    const I18N = {
      en: {
        code: 'EN',
        flag: '🇬🇧',
        menu_subtitle: 'Dark Survival Roguelite',
        menu_sub2: 'Level 1: Cursed Graveyard (05:00 / 500 Kills)',
        menu_manage: 'MANAGE',
        btn_enter_graveyard: 'ENTER LEVEL 1',
        btn_heroes: 'HEROES',
        btn_vault: 'VAULT',
        btn_forge: 'SOUL FORGE',
        hero_select_title: 'HERO ROSTER',
        hero_select_sub: 'Six distinct acolytes. Choose your vessel for the expedition.',
        btn_close: 'CLOSE',
        btn_back: 'BACK',
        btn_back_roster: 'BACK',
        sanctum_sub: 'Sanctum of eternal mastery and evolution',
        label_shards: 'SHARDS',
        label_puzzles: 'PUZZLES',
        armory_title: 'HERO ARMORY',
        armory_active_slots: 'EQUIPPED GEAR',
        filter_all: 'ALL',
        filter_weapon: '⚔️ WEAPON',
        filter_armor: '🛡️ ARMOR',
        filter_relic: '💍 RELIC',
        hero_stats_title: 'HERO STAT PROGRESSION',
        shop_title: 'SOUL FORGE',
        shop_sub: 'Transmute gathered souls into eternal power',
        btn_reset_save: 'Reset Progress',
        vault_title: 'TREASURE VAULT',
        vault_sub: 'Open chests for gear items and hero puzzles (fuse 3➔1)',
        tab_chests: 'CHESTS',
        tab_fusion: 'FUSION (3➔1)',
        fusion_desc: 'Synthetic Forge: Fuse 3 identical items of the same tier into 1 higher tier item.',
        btn_claim_loot: 'CLAIM LOOT',
        btn_open_again: 'OPEN AGAIN',
        btn_no_gold: 'NEED GOLD',
        btn_reroll: 'REROLL CARDS',
        levelup_sub: 'Choose 1 mystical empowerment for this expedition',
        stat_time: 'Survival Time:',
        stat_kills: 'Enemies Vanquished:',
        stat_gold: 'Gold Souls Plundered:',
        stat_shards: 'Hero Shards:',
        stat_puzzles: 'Hero Puzzles:',
        stat_bank: 'Total Bank Balance:',
        btn_play_again: 'PLAY AGAIN',
        btn_menu: 'MAIN MENU',
        settings_title: 'SETTINGS',
        set_master_vol: 'Master Volume:',
        set_sfx_vol: 'SFX Volume:',
        set_screen_shake: 'Screen Shake',
        set_dmg_numbers: 'Floating DMG Numbers',
        toast_aim_auto: '🎯 Target Mode: AUTO-AIM',
        toast_aim_manual: '🎯 Target Mode: CURSOR / MANUAL'
      },
      pl: {
        code: 'PL',
        flag: '🇵🇱',
        menu_subtitle: 'Mroczny Survival Roguelite',
        menu_sub2: 'Poziom 1: Przeklęty Cmentarz (05:00 / 500 Wrogów)',
        menu_manage: 'ZARZĄDZAJ',
        btn_enter_graveyard: 'ROZPOCZNIJ POZIOM 1',
        btn_heroes: 'BOHATEROWIE',
        btn_vault: 'SKRZYNIE',
        btn_forge: 'KUŹNIA DUSZ',
        hero_select_title: 'KOMNATA BOHATERÓW',
        hero_select_sub: 'Sześciu mrocznych adeptów. Wybierz postać na wyprawę.',
        btn_close: 'ZAMKNIJ',
        btn_back: 'POWRÓT',
        btn_back_roster: 'POWRÓT',
        sanctum_sub: 'Komnata doskonalenia mocy i ewolucji esencji',
        label_shards: 'ODŁAMKÓW',
        label_puzzles: 'PUZZLI',
        armory_title: 'ZBROJOWNIA BOHATERA',
        armory_active_slots: 'AKTYWNE WYPOSAŻENIE',
        filter_all: 'WSZYSTKO',
        filter_weapon: '⚔️ BROŃ',
        filter_armor: '🛡️ SZATA',
        filter_relic: '💍 RELIKT',
        hero_stats_title: 'ROZWÓJ STATYSTYK BOHATERA',
        shop_title: 'KUŹNIA DUSZ',
        shop_sub: 'Przekuwaj zdobyte dusze w wieczystą potęgę',
        btn_reset_save: 'Zresetuj Zapis',
        vault_title: 'KRYPTA SKARBÓW',
        vault_sub: 'Otwieraj skrzynie z rynsztunkiem i puzzlami bohaterów (łącz 3➔1)',
        tab_chests: 'SKRZYNIE',
        tab_fusion: 'ŁĄCZENIE (3➔1)',
        fusion_desc: 'Kuźnia Syntetyczna: Połącz 3 identyczne przedmioty tej samej rangi w 1 egzemplarz wyższego poziomu.',
        btn_claim_loot: 'ZABIERZ ŁUP',
        btn_open_again: 'OTWÓRZ ZNOWU',
        btn_no_gold: 'BRAK ZŁOTA',
        btn_reroll: 'PRZETASUJ KARTY',
        levelup_sub: 'Wybierz jedno z 3 mistycznych wzmocnień na tę wyprawę',
        stat_time: 'Czas Przetrwania:',
        stat_kills: 'Pokonani Wrogowie:',
        stat_gold: 'Zdobyte Złoto:',
        stat_shards: 'Odłamki Bohatera:',
        stat_puzzles: 'Puzzle Bohatera:',
        stat_bank: 'Łączny Bank Złota:',
        btn_play_again: 'ZAGRAJ PONOWNIE',
        btn_menu: 'MENU GŁÓWNE',
        settings_title: 'USTAWIENIA',
        set_master_vol: 'Głośność Główna:',
        set_sfx_vol: 'Efekty Dźwiękowe:',
        set_screen_shake: 'Wstrząsy Ekranu',
        set_dmg_numbers: 'Liczby Obrażeń',
        toast_aim_auto: '🎯 Celowanie: AUTOMATYCZNE',
        toast_aim_manual: '🎯 Celowanie: RĘCZNE / KURSOR'
      }
    };

    function t(key) {
      return (I18N[currentLang] && I18N[currentLang][key]) || key;
    }

    function setGlobalTopBarVisible(visible) {
      const bar = document.getElementById('globalTopBar');
      if (bar) {
        if (visible) bar.classList.remove('hidden');
        else bar.classList.add('hidden');
      }
    }

    function applyLanguageUI() {
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.innerHTML = t(key);
      });
      document.getElementById('langCode').innerText = I18N[currentLang].code;
      document.getElementById('langFlag').innerText = I18N[currentLang].flag;
      const setLangCode = document.getElementById('settingsLangCode');
      const setLangFlag = document.getElementById('settingsLangFlag');
      if (setLangCode) setLangCode.innerText = I18N[currentLang].code;
      if (setLangFlag) setLangFlag.innerText = I18N[currentLang].flag;
      
      updateEquippedHeroPreview();
      if (currentState === STATE.SHOP) renderShopUI();
      if (currentState === STATE.HERO_SELECT) renderHeroSelectUI();
      if (!document.getElementById('heroSanctumModal').classList.contains('hidden')) {
        renderHeroSanctumUI();
      }
      if (!document.getElementById('vaultModal').classList.contains('hidden')) {
        renderChestsUI();
      }
    }

