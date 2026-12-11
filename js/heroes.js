    /* ==========================================================================
       HERO SELECT ROSTER
       ========================================================================== */
    function renderHeroSelectUI() {
      const container = document.getElementById('heroListContainer');
      container.innerHTML = '';

      HEROES.forEach(hero => {
        const hData = metaSave.heroes[hero.id];
        const rankInfo = HERO_RANKS[hData.rank];
        const isSelected = metaSave.activeHeroId === hero.id;

        const card = document.createElement('div');
        card.className = `p-4 rounded-2xl bg-[#0e0a1b]/90 border-2 flex flex-col justify-between transition shadow-md ${isSelected ? 'border-fuchsia-500 shadow-[0_0_20px_rgba(217,70,239,0.35)]' : 'border-purple-900/60'}`;

        card.innerHTML = `
          <div>
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center gap-2">
                <span class="text-3xl hero-card-icon">${hero.icon}</span>
                <div>
                  <h3 class="font-cinzel text-sm sm:text-base font-bold text-gray-100">${hero.name}</h3>
                  <span class="text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase" style="color: ${rankInfo.color}; background-color: ${rankInfo.color}22">
                    ${currentLang === 'pl' ? rankInfo.namePl : rankInfo.name}
                  </span>
                </div>
              </div>
              <div class="flex flex-col items-end text-xs font-mono font-bold">
                <span class="text-fuchsia-300">🔮 ${hData.shards}</span>
                <span class="text-teal-300">🧩 ${hData.puzzles}</span>
              </div>
            </div>
            <p class="text-[11px] text-purple-300/80 mb-3">${hero.desc}</p>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-purple-900/50">
            <button class="btn-select-hero py-2 rounded-xl font-cinzel font-bold text-xs transition active:scale-95 ${isSelected ? 'bg-fuchsia-900 text-fuchsia-200 border border-fuchsia-400' : 'bg-purple-950/80 hover:bg-purple-900 text-purple-200 border border-purple-700/60'}">
              ${isSelected ? (currentLang === 'pl' ? 'WYBRANY' : 'SELECTED') : (currentLang === 'pl' ? 'WYBIERZ' : 'SELECT')}
            </button>
            <button class="btn-open-sanctum py-2 rounded-xl font-cinzel font-bold text-xs bg-purple-900/60 hover:bg-purple-800 text-white border border-purple-600/50 transition active:scale-95 flex items-center justify-center gap-1">
              <span>⚡</span>
              <span>${currentLang === 'pl' ? 'KOMNATA' : 'SANCTUM'}</span>
            </button>
          </div>
        `;

        gyHeroImage(card.querySelector('.hero-card-icon'),hero);
        card.querySelector('.btn-select-hero').addEventListener('click', () => {
          sound.init();
          metaSave.activeHeroId = hero.id;
          writeSave();
          renderHeroSelectUI();
          updateEquippedHeroPreview();
        });

        card.querySelector('.btn-open-sanctum').addEventListener('click', () => {
          openHeroSanctum(hero.id);
        });

        container.appendChild(card);
      });
    }

