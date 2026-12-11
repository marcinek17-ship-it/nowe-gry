    /* ==========================================================================
       HERO SANCTUM & INTEGRATED ARMORY
       ========================================================================== */
    let currentSanctumHeroId = 'cultist';
    let currentArmoryFilter = 'ALL';

    function openHeroSanctum(heroId) {
      currentSanctumHeroId = heroId;
      setGlobalTopBarVisible(false);
      document.getElementById('heroSelectModal').classList.add('hidden');
      document.getElementById('heroSanctumModal').classList.remove('hidden');
      renderHeroSanctumUI();
    }

    function renderHeroSanctumUI() {
      const hero = HEROES.find(h => h.id === currentSanctumHeroId);
      const hData = metaSave.heroes[hero.id];
      const rankInfo = HERO_RANKS[hData.rank];

      document.getElementById('sanctumHeroName').innerText = hero.name.toUpperCase();
      gyHeroImage(document.getElementById('sanctumHeroArt'),hero,true);
      const badge = document.getElementById('sanctumRankBadge');
      badge.innerText = currentLang === 'pl' ? rankInfo.namePl : rankInfo.name;
      badge.style.color = rankInfo.color;
      badge.style.borderColor = rankInfo.color;

      document.getElementById('sanctumGoldDisplay').innerText = metaSave.gold;
      document.getElementById('sanctumShardsDisplay').innerText = hData.shards;
      document.getElementById('sanctumPuzzlesDisplay').innerText = hData.puzzles;
      document.getElementById('sanctumPipsCapLabel').innerText = `(${currentLang === 'pl' ? 'MAKS.' : 'MAX'} ${rankInfo.pipsCap} ${currentLang === 'pl' ? 'KRESEK' : 'PIPS'})`;

      const statNames = [
        { key: 'hp', name: currentLang === 'pl' ? 'Maksymalne Zdrowie' : 'Max Health', icon: '❤️' },
        { key: 'speed', name: currentLang === 'pl' ? 'Prędkość Ruchu' : 'Movement Speed', icon: '👢' },
        { key: 'damage', name: currentLang === 'pl' ? 'Moc Magiczna' : 'Arcane Might', icon: '⚔️' },
        { key: 'cooldown', name: currentLang === 'pl' ? 'Szybkość Zaklęć' : 'Spell Alacrity', icon: '⏳' },
        { key: 'area', name: currentLang === 'pl' ? 'Pole Rażenia' : 'Effect Area', icon: '💥' }
      ];

      const listContainer = document.getElementById('sanctumStatsList');
      listContainer.innerHTML = '';

      let allMaxed = true;
      hData.pips.forEach((pip, idx) => {
        const isMax = pip >= rankInfo.pipsCap;
        if (!isMax) allMaxed = false;
        const cost = rankInfo.baseUpgradeCost + (pip * rankInfo.costStep);

        const row = document.createElement('div');
        row.className = 'flex items-center justify-between p-2.5 rounded-xl bg-purple-950/40 border border-purple-800/40 text-xs';
        
        let pipsHtml = '';
        for (let i = 0; i < rankInfo.pipsCap; i++) {
          const filled = i < pip;
          pipsHtml += `<div class="h-2 flex-1 rounded-sm mx-0.5 ${filled ? 'bg-gradient-to-t from-fuchsia-600 to-purple-400 shadow-sm' : 'bg-gray-800 border border-gray-700/50'}"></div>`;
        }

        row.innerHTML = `
          <div class="flex-1 mr-3">
            <div class="flex justify-between items-center mb-1">
              <span class="font-cinzel font-bold text-gray-200 flex items-center gap-1.5">
                <span>${statNames[idx].icon}</span>
                <span>${statNames[idx].name}</span>
              </span>
              <span class="font-mono text-purple-300 font-bold">${pip} / ${rankInfo.pipsCap}</span>
            </div>
            <div class="flex w-full">${pipsHtml}</div>
          </div>
          <button class="btn-pip-upgrade px-3 py-1.5 rounded-xl font-mono font-bold text-xs flex items-center gap-1 transition active:scale-95 ${isMax ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : (hData.shards >= cost ? 'bg-gradient-to-r from-fuchsia-700 to-purple-600 text-white shadow-md' : 'bg-gray-800/80 text-gray-400')}" ${isMax ? 'disabled' : ''}>
            <span>${isMax ? 'MAX' : `${cost} 🔮`}</span>
          </button>
        `;

        const btn = row.querySelector('.btn-pip-upgrade');
        if (!isMax && hData.shards >= cost) {
          btn.addEventListener('click', () => {
            sound.init();
            hData.shards -= cost;
            hData.pips[idx]++;
            writeSave();
            sound.playTone(550, 'triangle', 0.15, 0.25);
            renderHeroSanctumUI();
            updateEquippedHeroPreview();
          });
        }

        listContainer.appendChild(row);
      });

      const evolveBanner = document.getElementById('sanctumEvolveBanner');
      if (hData.rank >= HERO_RANKS.length - 1) {
        evolveBanner.className = 'p-3.5 rounded-xl border border-amber-500/60 bg-amber-950/40 text-center text-xs font-cinzel font-bold text-amber-300';
        evolveBanner.innerText = currentLang === 'pl' ? '👑 MAKSYMALNA RANGA LEGENDARNA OSIĄGNIĘTA!' : '👑 MAXIMUM LEGENDARY RANK ATTAINED!';
      } else {
        const nextRank = HERO_RANKS[hData.rank + 1];
        const shardsMet = hData.shards >= rankInfo.evolveCost;
        const puzzlesMet = hData.puzzles >= rankInfo.evolvePuzzles;
        const canEvolve = allMaxed && shardsMet && puzzlesMet;

        evolveBanner.className = `p-3.5 rounded-xl border flex flex-col gap-2 ${canEvolve ? 'border-fuchsia-500 bg-fuchsia-950/40 shadow-[0_0_25px_rgba(217,70,239,0.35)]' : 'border-purple-900/60 bg-purple-950/20'}`;
        
        evolveBanner.innerHTML = `
          <div class="flex justify-between items-center text-xs font-cinzel">
            <span class="text-gray-300">${currentLang === 'pl' ? 'Następna Ranga:' : 'Next Rank:'} <b style="color: ${nextRank.color}">${currentLang === 'pl' ? nextRank.namePl : nextRank.name}</b></span>
            <div class="flex items-center gap-3 font-mono font-bold">
              <span class="${shardsMet ? 'text-fuchsia-300' : 'text-red-400'}">🔮 ${hData.shards}/${rankInfo.evolveCost}</span>
              <span class="${puzzlesMet ? 'text-teal-300' : 'text-red-400'}">🧩 ${hData.puzzles}/${rankInfo.evolvePuzzles}</span>
            </div>
          </div>
          <button id="btnEvolveRank" class="w-full py-2.5 rounded-xl font-cinzel font-extrabold text-xs tracking-wider transition active:scale-95 ${canEvolve ? 'bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 text-white shadow-lg' : 'bg-gray-800 text-gray-500 cursor-not-allowed'}" ${canEvolve ? '' : 'disabled'}>
            ⚡ ${currentLang === 'pl' ? 'PRZEPROWADŹ EWOLUCJĘ' : 'ASCEND HERO RANK'}
          </button>
        `;

        if (canEvolve) {
          document.getElementById('btnEvolveRank').addEventListener('click', () => {
            sound.init();
            hData.shards -= rankInfo.evolveCost;
            hData.puzzles -= rankInfo.evolvePuzzles;
            hData.rank++;
            hData.pips = [0, 0, 0, 0, 0];
            writeSave();
            sound.playLevelUp();
            showToast(currentLang === 'pl' ? `🎉 AWANS DO RANGI ${nextRank.namePl}!` : `🎉 ASCENDED TO ${nextRank.name}!`);
            renderHeroSanctumUI();
            updateEquippedHeroPreview();
          });
        }
      }

      renderSanctumArmory();
    }

    function renderSanctumArmory() {
      const hero = HEROES.find(h => h.id === currentSanctumHeroId);
      const hData = metaSave.heroes[hero.id];
      const itemList = document.getElementById('armoryItemList');
      itemList.innerHTML = '';

      const items = metaSave.inventory.filter(it => currentArmoryFilter === 'ALL' || it.type === currentArmoryFilter);
      document.getElementById('armoryItemCount').innerText = `${items.length} ${currentLang === 'pl' ? 'przedmiotów' : 'items'}`;

      if (items.length === 0) {
        itemList.innerHTML = `<div class="h-32 flex flex-col items-center justify-center text-center text-xs text-purple-400/60 p-4 border border-dashed border-purple-900/60 rounded-xl">
          <span>📦</span>
          <span>${currentLang === 'pl' ? 'Brak przedmiotów w tej kategorii. Otwórz skrzynie w Krypcie Skarbów!' : 'No items in this category. Open chests in the Treasure Vault!'}</span>
        </div>`;
      } else {
        items.forEach(item => {
          const rankInfo = HERO_RANKS[item.tier];
          const isEquippedHere = hData.equipped[item.type] === item.uid;
          
          const card = document.createElement('div');
          card.className = `flex items-center justify-between p-2 rounded-xl bg-purple-950/30 border ${isEquippedHere ? 'border-fuchsia-500 bg-fuchsia-950/30' : 'border-purple-900/50'} text-xs`;

          const name = currentLang === 'pl' ? item.namePl : item.name;
          card.innerHTML = `
            <div class="flex items-center gap-2.5">
              <span class="text-2xl p-1 rounded-lg bg-black/60 border" style="border-color: ${rankInfo.color}">${item.icon}</span>
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="font-cinzel font-bold text-gray-200">${name}</span>
                  <span class="text-[9px] font-mono px-1.5 py-0.2 rounded font-bold" style="color: ${rankInfo.color}; background-color: ${rankInfo.color}22">${currentLang === 'pl' ? rankInfo.namePl : rankInfo.name}</span>
                </div>
                <span class="text-[10px] text-purple-300/80 font-mono">${getItemStatText(item)}</span>
              </div>
            </div>
            <button class="btn-armory-equip px-3 py-1 rounded-lg text-[11px] font-cinzel font-bold transition active:scale-95 ${isEquippedHere ? 'bg-fuchsia-900/80 text-fuchsia-200 border border-fuchsia-500/50' : 'bg-purple-900/70 hover:bg-purple-800 text-purple-100 border border-purple-600/40'}">
              ${isEquippedHere ? (currentLang === 'pl' ? 'WYPOSAŻONY' : 'EQUIPPED') : (currentLang === 'pl' ? 'ZAŁÓŻ' : 'EQUIP')}
            </button>
          `;

          card.querySelector('.btn-armory-equip').addEventListener('click', () => {
            sound.init();
            if (isEquippedHere) {
              hData.equipped[item.type] = null;
            } else {
              hData.equipped[item.type] = item.uid;
            }
            writeSave();
            renderHeroSanctumUI();
          });

          itemList.appendChild(card);
        });
      }

      const slotsContainer = document.getElementById('armoryActiveSlots');
      slotsContainer.innerHTML = '';
      const slotDefs = [
        { type: 'WEAPON', label: currentLang === 'pl' ? '⚔️ BROŃ' : '⚔️ WEAPON' },
        { type: 'ARMOR', label: currentLang === 'pl' ? '🛡️ SZATA' : '🛡️ ARMOR' },
        { type: 'RELIC', label: currentLang === 'pl' ? '💍 RELIKT' : '💍 RELIC' }
      ];

      slotDefs.forEach(slot => {
        const equippedUid = hData.equipped[slot.type];
        const eqItem = metaSave.inventory.find(it => it.uid === equippedUid);

        const slotCard = document.createElement('div');
        slotCard.className = 'flex flex-col items-center justify-between p-2 rounded-xl bg-black/60 border border-purple-900/60 text-center relative min-h-[90px]';

        if (eqItem) {
          const rankInfo = HERO_RANKS[eqItem.tier];
          slotCard.style.borderColor = rankInfo.color;
          slotCard.innerHTML = `
            <div class="text-[10px] font-cinzel font-bold text-gray-400 mb-1">${slot.label}</div>
            <div class="text-2xl">${eqItem.icon}</div>
            <div class="text-[10px] font-cinzel font-bold text-gray-200 truncate w-full">${currentLang === 'pl' ? eqItem.namePl : eqItem.name}</div>
            <button class="btn-slot-unequip text-[9px] text-red-400 hover:text-red-300 font-bold mt-1">✕ ${currentLang === 'pl' ? 'Zdejmij' : 'Remove'}</button>
          `;
          slotCard.querySelector('.btn-slot-unequip').addEventListener('click', () => {
            sound.init();
            hData.equipped[slot.type] = null;
            writeSave();
            renderHeroSanctumUI();
          });
        } else {
          slotCard.innerHTML = `
            <div class="text-[10px] font-cinzel font-bold text-gray-400 mb-1">${slot.label}</div>
            <div class="text-2xl opacity-40">🕳️</div>
            <div class="text-[9px] text-gray-500 font-mono">${currentLang === 'pl' ? 'Puste' : 'Empty'}</div>
          `;
        }

        slotsContainer.appendChild(slotCard);
      });
    }

    function getItemStatText(item) {
      const v = item.val[item.tier];
      switch (item.stat) {
        case 'dmg': return `+${Math.round(v * 100)}% DMG`;
        case 'atkSpeed': return `+${Math.round(v * 100)}% Atk Speed`;
        case 'crit': return `+${Math.round(v * 100)}% Crit Chance`;
        case 'cd': return `-${Math.round(v * 100)}% Cooldown`;
        case 'area': return `+${Math.round(v * 100)}% Area`;
        case 'hp': return `+${v} Max HP`;
        case 'armor': return `+${Math.round(v * 100)}% Armor`;
        case 'regen': return `+${v} HP/s Regen`;
        case 'speed': return `+${Math.round(v * 100)}% Speed`;
        case 'gold': return `+${Math.round(v * 100)}% Gold`;
        case 'magnet': return `+${Math.round(v * 100)}% Magnet`;
        case 'xp': return `+${Math.round(v * 100)}% XP`;
        default: return '+Power';
      }
    }

    ['btnArmoryFilterAll', 'btnArmoryFilterWeapon', 'btnArmoryFilterArmor', 'btnArmoryFilterRelic'].forEach(id => {
      document.getElementById(id).addEventListener('click', (e) => {
        sound.init();
        currentArmoryFilter = e.currentTarget.getAttribute('data-armory-filter');
        ['btnArmoryFilterAll', 'btnArmoryFilterWeapon', 'btnArmoryFilterArmor', 'btnArmoryFilterRelic'].forEach(b => {
          const btn = document.getElementById(b);
          if (btn.getAttribute('data-armory-filter') === currentArmoryFilter) {
            btn.className = 'py-1.5 text-[11px] font-cinzel font-bold rounded-lg bg-purple-900 text-white transition active:scale-95 shadow';
          } else {
            btn.className = 'py-1.5 text-[11px] font-cinzel font-bold rounded-lg bg-purple-950/60 text-purple-300 hover:text-white transition active:scale-95';
          }
        });
        renderSanctumArmory();
      });
    });

