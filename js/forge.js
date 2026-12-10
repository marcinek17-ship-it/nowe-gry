    /* ==========================================================================
       SOUL FORGE UPGRADES MATRIX
       ========================================================================== */
    const SHOP_UPGRADES = [
      { id: 'u_vitality', name: 'Blood Vitality', namePl: 'Witalność Krwi', icon: '🩸', max: 5, base: 100, mult: 1.6, val: 0.15, fmt: (v) => `+${Math.round(v * 100)}% Max HP` },
      { id: 'u_plating', name: 'Bone Plating', namePl: 'Pancerz Kości', icon: '🛡️', max: 5, base: 120, mult: 1.6, val: 0.06, fmt: (v) => `-${Math.round(v * 100)}% Damage Taken` },
      { id: 'u_regen', name: 'Spirit Mending', namePl: 'Regeneracja Życia', icon: '🩹', max: 5, base: 150, mult: 1.7, val: 0.5, fmt: (v) => `+${v.toFixed(1)} HP/s` },
      { id: 'u_resurrect', name: 'Soul Resurrection', namePl: 'Zmartwychwstanie', icon: '✨', max: 1, base: 400, mult: 1, val: 1, fmt: () => `+1 Revive with 50% HP` },
      { id: 'u_speed', name: 'Spectral Stride', namePl: 'Widmowy Krok', icon: '👢', max: 5, base: 110, mult: 1.6, val: 0.06, fmt: (v) => `+${Math.round(v * 100)}% Speed` },
      { id: 'u_magnet', name: 'Soul Attunement', namePl: 'Magnes Dusz', icon: '🧲', max: 5, base: 90, mult: 1.5, val: 0.25, fmt: (v) => `+${Math.round(v * 100)}% Magnet Range` },
      { id: 'u_greed', name: 'Reaper\'s Greed', namePl: 'Chciwość Żniwiarza', icon: '💰', max: 5, base: 130, mult: 1.6, val: 0.20, fmt: (v) => `+${Math.round(v * 100)}% Gold Drops` },
      { id: 'u_might', name: 'Arcane Might', namePl: 'Moc Magiczna', icon: '⚔️', max: 5, base: 150, mult: 1.7, val: 0.05, fmt: (v) => `+${Math.round(v * 100)}% All Damage` },
      { id: 'u_haste', name: 'Chronomancy', namePl: 'Chronomancja', icon: '⏳', max: 5, base: 160, mult: 1.7, val: 0.04, fmt: (v) => `-${Math.round(v * 100)}% Cooldowns` },
      { id: 'u_crit', name: 'Fate\'s Edge', namePl: 'Krytyczne Uderzenie', icon: '🎯', max: 5, base: 180, mult: 1.8, val: 0.04, fmt: (v) => `+${Math.round(v * 100)}% Crit Chance` },
      { id: 'u_reach', name: 'Cataclysmic Reach', namePl: 'Pole Rażenia', icon: '💥', max: 5, base: 140, mult: 1.6, val: 0.08, fmt: (v) => `+${Math.round(v * 100)}% Effect Area` },
      { id: 'u_reroll', name: 'Destiny\'s Roll', namePl: 'Przetasowanie Kart', icon: '🎲', max: 3, base: 250, mult: 2.0, val: 1, fmt: (v) => `+${v} Free Rerolls` }
    ];

    function renderShopUI() {
      const grid = document.getElementById('shopGrid');
      grid.innerHTML = '';
      document.getElementById('shopBankedGold').innerText = metaSave.gold;

      SHOP_UPGRADES.forEach(upg => {
        const curLvl = metaSave.forgeUpgrades[upg.id] || 0;
        const isMax = curLvl >= upg.max;
        const cost = Math.round(upg.base * Math.pow(upg.mult, curLvl));
        const canAfford = metaSave.gold >= cost && !isMax;

        const card = document.createElement('div');
        card.className = 'flex items-center justify-between p-3 rounded-2xl bg-[#0c0914]/90 border border-amber-900/50 shadow-md text-xs';

        let pips = '';
        for (let i = 0; i < upg.max; i++) {
          pips += `<div class="h-1.5 flex-1 rounded-sm mx-0.5 ${i < curLvl ? 'bg-amber-400' : 'bg-gray-800'}"></div>`;
        }

        const name = currentLang === 'pl' ? upg.namePl : upg.name;
        card.innerHTML = `
          <div class="flex-1 mr-3">
            <div class="flex items-center justify-between mb-1">
              <span class="font-cinzel font-bold text-gray-200 flex items-center gap-1.5">
                <span>${upg.icon}</span>
                <span>${name}</span>
              </span>
              <span class="font-mono text-amber-300 font-bold">${curLvl} / ${upg.max}</span>
            </div>
            <div class="text-[10px] text-amber-200/70 font-mono mb-1.5">${upg.fmt(upg.val * (curLvl || 1))}</div>
            <div class="flex w-full">${pips}</div>
          </div>
          <button class="btn-buy-forge px-3 py-2 rounded-xl font-mono font-bold text-xs transition active:scale-95 ${isMax ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : (canAfford ? 'bg-gradient-to-r from-amber-600 to-yellow-500 text-black shadow-md' : 'bg-gray-800/80 text-gray-400')}" ${isMax || !canAfford ? 'disabled' : ''}>
            ${isMax ? 'MAX' : `${cost} 🪙`}
          </button>
        `;

        if (canAfford) {
          card.querySelector('.btn-buy-forge').addEventListener('click', () => {
            sound.init();
            metaSave.gold -= cost;
            metaSave.forgeUpgrades[upg.id] = curLvl + 1;
            writeSave();
            sound.playCoin();
            renderShopUI();
            updateMenuBankDisplay();
          });
        }

        grid.appendChild(card);
      });
    }

