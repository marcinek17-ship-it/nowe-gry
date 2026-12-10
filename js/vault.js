    /* ==========================================================================
       TREASURE VAULT: 4 CHESTS & GACHA PUZZLES
       ========================================================================== */
    let lastOpenedChest = null;

    function openVaultModal(tab = 'chests') {
      sound.init();
      currentState = STATE.SHOP;
      setGlobalTopBarVisible(false);
      document.getElementById('vaultModal').classList.remove('hidden');
      switchVaultTab(tab);
    }

    function switchVaultTab(tab) {
      const btnChests = document.getElementById('btnTabChests');
      const btnFusion = document.getElementById('btnTabFusion');
      const tabChests = document.getElementById('vaultChestsTab');
      const tabFusion = document.getElementById('vaultFusionTab');

      if (tab === 'chests') {
        btnChests.className = 'px-3.5 py-1 rounded-lg bg-sky-900/80 text-sky-100 transition active:scale-95 shadow';
        btnFusion.className = 'px-3.5 py-1 rounded-lg text-gray-400 hover:text-sky-200 transition active:scale-95';
        tabChests.classList.remove('hidden');
        tabFusion.classList.add('hidden');
        renderChestsUI();
      } else {
        btnFusion.className = 'px-3.5 py-1 rounded-lg bg-sky-900/80 text-sky-100 transition active:scale-95 shadow';
        btnChests.className = 'px-3.5 py-1 rounded-lg text-gray-400 hover:text-sky-200 transition active:scale-95';
        tabChests.classList.add('hidden');
        tabFusion.classList.remove('hidden');
        renderFusionUI();
      }
      updateMenuBankDisplay();
    }

    document.getElementById('btnTabChests').addEventListener('click', () => switchVaultTab('chests'));
    document.getElementById('btnTabFusion').addEventListener('click', () => switchVaultTab('fusion'));

    function renderChestsUI() {
      const grid = document.getElementById('vaultChestsTab');
      grid.innerHTML = '';

      CHESTS.forEach(chest => {
        const canAfford = metaSave.gold >= chest.cost;
        const card = document.createElement('div');
        card.className = 'flex flex-col justify-between p-4 rounded-2xl bg-[#0d1224]/90 border border-sky-800/60 shadow-lg relative overflow-hidden';

        const name = currentLang === 'pl' ? chest.name : chest.nameEn;
        card.innerHTML = `
          <div>
            <div class="text-4xl text-center mb-2">${chest.icon}</div>
            <h4 class="font-cinzel text-sm font-extrabold text-sky-200 text-center mb-1">${name}</h4>
            <div class="text-center font-mono font-bold text-amber-300 text-sm mb-3">🪙 ${chest.cost}</div>

            <div class="space-y-1 bg-black/50 p-2.5 rounded-xl border border-sky-950 text-[10px] font-mono text-gray-300 mb-3">
              <div class="text-fuchsia-300 font-bold">🔮 ${currentLang === 'pl' ? 'Odłamki:' : 'Shards:'} ${chest.shards[0]}–${chest.shards[1]}</div>
              <div class="text-teal-300 font-bold">🧩 ${currentLang === 'pl' ? 'Puzzle:' : 'Puzzles:'} ${chest.puzzles[0]}–${chest.puzzles[1]} (Gacha)</div>
              <div class="text-gray-400 font-sans mt-1">${currentLang === 'pl' ? 'Szanse:' : 'Odds:'}</div>
              <div class="grid grid-cols-2 gap-1 text-[9px]">
                <span class="text-gray-400">Common: ${chest.odds[0]}%</span>
                <span class="text-green-400">Uncommon: ${chest.odds[1]}%</span>
                <span class="text-blue-400">Rare: ${chest.odds[2]}%</span>
                <span class="text-purple-400">Epic: ${chest.odds[3]}%</span>
                <span class="text-amber-400 col-span-2">Legendary: ${chest.odds[4]}%</span>
              </div>
            </div>
          </div>

          <button class="btn-open-chest w-full py-2.5 rounded-xl font-cinzel font-bold text-xs tracking-wider transition active:scale-95 ${canAfford ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-md' : 'bg-gray-800 text-gray-500 cursor-not-allowed'}" ${canAfford ? '' : 'disabled'}>
            ${canAfford ? (currentLang === 'pl' ? 'OTWÓRZ SKRZYNIĘ' : 'OPEN CHEST') : (currentLang === 'pl' ? 'BRAK ZŁOTA' : 'NEED GOLD')}
          </button>
        `;

        if (canAfford) {
          card.querySelector('.btn-open-chest').addEventListener('click', () => {
            openChest(chest);
          });
        }

        grid.appendChild(card);
      });
    }

    function renderFusionUI() {
      const container = document.getElementById('vaultFusionList');
      container.innerHTML = '';

      const counts = {};
      metaSave.inventory.forEach(it => {
        const key = `${it.id}_tier${it.tier}`;
        if (!counts[key]) counts[key] = { item: it, count: 0 };
        counts[key].count++;
      });

      const fusables = Object.values(counts).filter(c => c.count >= 3 && c.item.tier < 4);

      if (fusables.length === 0) {
        container.innerHTML = `
          <div class="h-48 flex flex-col items-center justify-center text-center text-xs text-purple-400/60 p-6 border border-dashed border-purple-900/60 rounded-2xl">
            <span class="text-3xl mb-2">⛓️</span>
            <span>${currentLang === 'pl' ? 'Brak przedmiotów do połączenia. Aby połączyć przedmiot, musisz posiadać co najmniej 3 identyczne egzemplarze tej samej rangi.' : 'No items ready for fusion. You must own at least 3 identical copies of the same tier to forge a higher tier.'}</span>
          </div>
        `;
        return;
      }

      fusables.forEach(f => {
        const item = f.item;
        const curRank = HERO_RANKS[item.tier];
        const nextRank = HERO_RANKS[item.tier + 1];

        const row = document.createElement('div');
        row.className = 'flex items-center justify-between p-3 rounded-2xl bg-[#0c0e1e]/90 border border-sky-800/50 shadow-md text-xs';

        const name = currentLang === 'pl' ? item.namePl : item.name;
        row.innerHTML = `
          <div class="flex items-center gap-3">
            <span class="text-3xl p-1.5 rounded-xl bg-black/60 border" style="border-color: ${curRank.color}">${item.icon}</span>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-cinzel font-bold text-gray-200 text-sm">${name}</span>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded font-bold" style="color: ${curRank.color}; background-color: ${curRank.color}22">${currentLang === 'pl' ? curRank.namePl : curRank.name}</span>
                <span class="text-gray-400 font-bold">➔</span>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded font-bold" style="color: ${nextRank.color}; background-color: ${nextRank.color}22">${currentLang === 'pl' ? nextRank.namePl : nextRank.name}</span>
              </div>
              <div class="font-mono text-sky-300 font-bold mt-0.5">
                ${f.count} / 3 ${currentLang === 'pl' ? 'SZTUKI' : 'COPIES'}
              </div>
            </div>
          </div>

          <button class="btn-fuse-action px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-black font-cinzel font-black text-xs tracking-wider transition active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.5)]">
            ⚡ ${currentLang === 'pl' ? 'POŁĄCZ (3➔1)' : 'FUSE (3➔1)'}
          </button>
        `;

        row.querySelector('.btn-fuse-action').addEventListener('click', () => {
          sound.init();
          let removed = 0;
          for (let i = metaSave.inventory.length - 1; i >= 0; i--) {
            if (metaSave.inventory[i].id === item.id && metaSave.inventory[i].tier === item.tier) {
              metaSave.inventory.splice(i, 1);
              removed++;
              if (removed === 3) break;
            }
          }
          const newItem = Object.assign({}, item, {
            tier: item.tier + 1,
            uid: 'it_' + Math.random().toString(36).substr(2, 9)
          });
          metaSave.inventory.push(newItem);
          writeSave();
          sound.playLevelUp();
          showToast(currentLang === 'pl' ? `✨ STWORZONO: ${name} (${nextRank.namePl})!` : `✨ FORGED: ${name} (${nextRank.name})!`);
          renderFusionUI();
        });

        container.appendChild(row);
      });
    }

    function openChest(chest) {
      if (metaSave.gold < chest.cost) return;
      sound.init();
      lastOpenedChest = chest;
      metaSave.gold -= chest.cost;

      const roll = Math.random() * 100;
      let cumulative = 0;
      let wonTier = 0;
      for (let i = 0; i < chest.odds.length; i++) {
        cumulative += chest.odds[i];
        if (roll <= cumulative) {
          wonTier = i;
          break;
        }
      }

      const baseItem = BASE_ITEMS[Math.floor(Math.random() * BASE_ITEMS.length)];
      const wonItem = Object.assign({}, baseItem, {
        tier: wonTier,
        uid: 'it_' + Math.random().toString(36).substr(2, 9)
      });
      metaSave.inventory.push(wonItem);

      const wonShards = Math.floor(chest.shards[0] + Math.random() * (chest.shards[1] - chest.shards[0] + 1));
      metaSave.heroes[metaSave.activeHeroId].shards += wonShards;

      const wonPuzzlesCount = Math.floor(chest.puzzles[0] + Math.random() * (chest.puzzles[1] - chest.puzzles[0] + 1));
      for (let i = 0; i < wonPuzzlesCount; i++) {
        const randHero = HEROES[Math.floor(Math.random() * HEROES.length)].id;
        metaSave.heroes[randHero].puzzles = (metaSave.heroes[randHero].puzzles || 0) + 1;
      }

      writeSave();
      playChestOpeningCinematic(chest, wonItem, wonShards, wonPuzzlesCount);
    }

    function playChestOpeningCinematic(chest, item, shards, puzzlesCount) {
      const modal = document.getElementById('chestRevealModal');
      const graphic = document.getElementById('chestRevealGraphic');
      const title = document.getElementById('chestRevealTitle');
      const sub = document.getElementById('chestRevealSub');
      const card = document.getElementById('chestRevealCard');
      const details = document.getElementById('chestRevealDetails');
      const buttons = document.getElementById('chestRevealButtons');
      const rankInfo = HERO_RANKS[item.tier];

      modal.classList.remove('hidden');
      graphic.className = 'w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center text-6xl sm:text-7xl mb-4 animate-chest-shake';
      graphic.innerText = chest.icon;
      title.innerText = currentLang === 'pl' ? 'OTWIERANIE SKRZYNI...' : 'UNSEALING CHEST...';
      sub.innerText = currentLang === 'pl' ? 'Magiczna pieczęć pęka pod naporem mocy' : 'The arcane lock cracks under mystical pressure';

      // Ukrycie karty i przycisków na czas drżenia skrzyni
      card.classList.add('hidden');
      if (details) details.classList.add('hidden');
      if (buttons) buttons.classList.add('hidden');

      sound.playChestShake();

      setTimeout(() => {
        sound.playChestOpen();
        graphic.className = 'w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center text-6xl sm:text-7xl mb-4 animate-loot-rise';
        graphic.innerText = item.icon;

        title.innerText = currentLang === 'pl' ? 'SKARB ODKRYTY!' : 'TREASURE UNSEALED!';
        sub.innerText = currentLang === 'pl' ? 'Zdobyto rynsztunek oraz puzzle adeptów' : 'Acquired equipment and hero puzzle fragments';

        card.classList.remove('hidden');
        if (details) details.classList.remove('hidden');
        if (buttons) buttons.classList.remove('hidden');

        const name = currentLang === 'pl' ? item.namePl : item.name;
        card.className = `w-full bg-black/80 border-2 rounded-2xl p-4 flex flex-col items-center mb-3 transition animate-loot-rise ${rankInfo.glowClass}`;
        card.style.borderColor = rankInfo.color;
        card.innerHTML = `
          <div class="text-4xl mb-1">${item.icon}</div>
          <h4 class="font-cinzel text-base font-black text-gray-100">${name}</h4>
          <span class="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase mb-2" style="color: ${rankInfo.color}; background-color: ${rankInfo.color}22">
            ${currentLang === 'pl' ? rankInfo.namePl : rankInfo.name}
          </span>
          <p class="font-mono text-xs text-sky-300 font-bold">${getItemStatText(item)}</p>
        `;

        document.getElementById('chestRevealShardsText').innerText = `+${shards} ${currentLang === 'pl' ? 'Odłamków dla aktywnego adepta' : 'Shards for current hero'}`;
        document.getElementById('chestRevealPuzzlesText').innerText = `+${puzzlesCount} ${currentLang === 'pl' ? 'Puzzli rozlosowanych do kolekcji' : 'Puzzles distributed to collection'}`;

        const btnAgain = document.getElementById('btnOpenAgainChest');
        const canAffordAgain = metaSave.gold >= chest.cost;
        btnAgain.disabled = !canAffordAgain;
        if (canAffordAgain) {
          btnAgain.className = 'py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-black font-cinzel font-black text-xs tracking-wider transition active:scale-95 shadow-md border-amber-400';
          btnAgain.innerHTML = `📦 ${currentLang === 'pl' ? 'OTWÓRZ ZNOWU' : 'OPEN AGAIN'} (${chest.cost} 🪙)`;
          btnAgain.onclick = () => {
            modal.classList.add('hidden');
            openChest(chest);
          };
        } else {
          btnAgain.className = 'py-3 px-4 rounded-xl bg-gray-800 text-gray-500 border-gray-700 font-cinzel font-bold text-xs cursor-not-allowed';
          btnAgain.innerHTML = `📦 ${currentLang === 'pl' ? 'BRAK ZŁOTA' : 'NEED GOLD'} (${chest.cost} 🪙)`;
          btnAgain.onclick = null;
        }

        updateMenuBankDisplay();
        updateEquippedHeroPreview();
      }, 700);
    }

    document.getElementById('btnClaimChestLoot').addEventListener('click', () => {
      document.getElementById('chestRevealModal').classList.add('hidden');
      if (!document.getElementById('vaultModal').classList.contains('hidden')) {
        renderChestsUI();
      }
    });

