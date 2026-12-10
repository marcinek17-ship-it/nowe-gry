    /* ==========================================================================
       LEVEL UP MODAL
       ========================================================================== */
    function triggerLevelUp() {
      currentState = STATE.LEVELUP;
      sound.playLevelUp();
      document.getElementById('levelUpModal').classList.remove('hidden');
      document.getElementById('rerollCountBadge').innerText = player.rerollsLeft;
      renderLevelUpCards();
    }

    function renderLevelUpCards() {
      const container = document.getElementById('levelUpCardsContainer');
      container.innerHTML = '';

      const pool = Object.keys(SPELL_DEFS);
      const shuffled = pool.sort(() => 0.5 - Math.random());
      const chosen = shuffled.slice(0, 3);

      chosen.forEach(key => {
        const def = SPELL_DEFS[key];
        const isCurrent = (def.type === 'active' ? player.spells[key] : player.passives[key]) || 0;
        const nextLvl = isCurrent + 1;

        const card = document.createElement('div');
        card.className = 'flex flex-col justify-between p-4 rounded-2xl bg-gradient-to-b from-[#1c1333] to-[#0c0817] border-2 border-purple-600/70 hover:border-fuchsia-400 cursor-pointer transition shadow-lg active:scale-95';

        const name = currentLang === 'pl' ? def.namePl : def.name;
        card.innerHTML = `
          <div>
            <div class="text-4xl text-center mb-2">${def.icon}</div>
            <h3 class="font-cinzel text-sm sm:text-base font-black text-gray-100 text-center mb-1">${name}</h3>
            <span class="block text-center text-[10px] font-mono font-bold text-fuchsia-300 uppercase mb-2">
              ${isCurrent === 0 ? (currentLang === 'pl' ? 'NOWE ZAKLĘCIE' : 'NEW SPELL') : `${currentLang === 'pl' ? 'POZIOM' : 'LEVEL'} ${nextLvl}`}
            </span>
            <p class="text-[11px] text-purple-300/80 text-center">${def.desc || (currentLang === 'pl' ? '+20% Mocy i skuteczności' : '+20% Power & efficiency')}</p>
          </div>
          <button class="w-full mt-3 py-2 rounded-xl bg-purple-900/80 hover:bg-purple-800 text-purple-100 font-cinzel font-bold text-xs">
            ${currentLang === 'pl' ? 'WYBIERZ' : 'SELECT'}
          </button>
        `;

        card.addEventListener('click', () => {
          sound.init();
          if (def.type === 'active') {
            player.spells[key] = nextLvl;
          } else {
            player.passives[key] = nextLvl;
            if (key === 'vitality') {
              const hpBonus = Math.round(player.maxHp * 0.2);
              player.maxHp += hpBonus;
              player.hp += hpBonus;
              showToast(`+${hpBonus} MAX HP!`);
            }
          }
          document.getElementById('levelUpModal').classList.add('hidden');
          currentState = STATE.PLAYING;
          renderSpellsDock();
          updateHUD();
        });

        container.appendChild(card);
      });
    }

    document.getElementById('btnRerollLevelUp').addEventListener('click', () => {
      if (player.rerollsLeft <= 0) return;
      sound.init();
      player.rerollsLeft--;
      document.getElementById('rerollCountBadge').innerText = player.rerollsLeft;
      renderLevelUpCards();
    });

