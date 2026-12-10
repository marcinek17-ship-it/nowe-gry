    /* ==========================================================================
       PERSISTENT SAVE DATA & SETTINGS
       ========================================================================== */
    let metaSave = {
      gold: 1600,
      activeHeroId: 'cultist',
      heroes: {
        cultist: { rank: 0, pips: [0, 0, 0, 0, 0], shards: 150, puzzles: 0, equipped: { WEAPON: null, ARMOR: null, RELIC: null } },
        pyro: { rank: 0, pips: [0, 0, 0, 0, 0], shards: 40, puzzles: 0, equipped: { WEAPON: null, ARMOR: null, RELIC: null } },
        lich: { rank: 0, pips: [0, 0, 0, 0, 0], shards: 40, puzzles: 0, equipped: { WEAPON: null, ARMOR: null, RELIC: null } },
        knight: { rank: 0, pips: [0, 0, 0, 0, 0], shards: 40, puzzles: 0, equipped: { WEAPON: null, ARMOR: null, RELIC: null } },
        druid: { rank: 0, pips: [0, 0, 0, 0, 0], shards: 40, puzzles: 0, equipped: { WEAPON: null, ARMOR: null, RELIC: null } },
        alchemist: { rank: 0, pips: [0, 0, 0, 0, 0], shards: 40, puzzles: 0, equipped: { WEAPON: null, ARMOR: null, RELIC: null } }
      },
      inventory: [],
      forgeUpgrades: {},
      highScoreTime: 0,
      highScoreKills: 0
    };

    let gameSettings = {
      masterVol: 0.8,
      sfxVol: 0.8,
      screenShake: true,
      damageNumbers: true,
      aimMode: 'auto'
    };

    function readSave() {
      try {
        const raw = localStorage.getItem('soul_weaver_save_v4');
        if (raw) {
          const parsed = JSON.parse(raw);
          metaSave = Object.assign(metaSave, parsed);
        }
        if (metaSave.gold === undefined || metaSave.gold < 1600) {
          metaSave.gold = 1600;
        }
        HEROES.forEach(h => {
          if (!metaSave.heroes[h.id]) {
            metaSave.heroes[h.id] = { rank: 0, pips: [0, 0, 0, 0, 0], shards: 40, puzzles: 0, equipped: { WEAPON: null, ARMOR: null, RELIC: null } };
          }
          if (metaSave.heroes[h.id].puzzles === undefined) metaSave.heroes[h.id].puzzles = 0;
          if (metaSave.heroes[h.id].shards === undefined) metaSave.heroes[h.id].shards = 40;
          if (!metaSave.heroes[h.id].equipped) metaSave.heroes[h.id].equipped = { WEAPON: null, ARMOR: null, RELIC: null };
        });
      } catch (e) {
        console.warn('Could not read save');
      }
    }

    function writeSave() {
      try {
        localStorage.setItem('soul_weaver_save_v4', JSON.stringify(metaSave));
      } catch (e) {}
    }

    function updateMenuBankDisplay() {
      const g = metaSave.gold;
      document.getElementById('menuGoldDisplay').innerText = g;
      const vEl = document.getElementById('vaultBankedGold');
      if (vEl) vEl.innerText = g;
      const sEl = document.getElementById('shopBankedGold');
      if (sEl) sEl.innerText = g;
    }

    function updateEquippedHeroPreview() {
      const hero = HEROES.find(h => h.id === metaSave.activeHeroId) || HEROES[0];
      const hData = metaSave.heroes[hero.id];
      const rankInfo = HERO_RANKS[hData.rank] || HERO_RANKS[0];
      
      document.getElementById('menuHeroName').innerText = hero.name.toUpperCase();
      document.getElementById('menuHeroIcon').innerText = hero.icon;
      const rankBadge = document.getElementById('menuHeroRank');
      rankBadge.innerText = currentLang === 'pl' ? rankInfo.namePl : rankInfo.name;
      rankBadge.style.color = rankInfo.color;
      rankBadge.style.borderColor = rankInfo.color;

      document.getElementById('menuHeroShards').innerText = `🔮 ${hData.shards}`;
      document.getElementById('menuHeroPuzzles').innerText = `🧩 ${hData.puzzles}`;
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.innerText = msg;
      toast.classList.remove('opacity-0');
      toast.classList.add('opacity-100');
      setTimeout(() => {
        toast.classList.remove('opacity-100');
        toast.classList.add('opacity-0');
      }, 2400);
    }

