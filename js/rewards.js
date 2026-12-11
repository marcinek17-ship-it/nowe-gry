    /* ==========================================================================
       LEVEL 1 REWARDS: SHARDS 🔮, PUZZLES 🧩 & GOLD 🪙
       ========================================================================== */
    function handleGameOver(isVictory) {
      if(gy.finished)return;
      gy.finished=true;
      currentState = STATE.GAMEOVER;
      setGlobalTopBarVisible(false);

      const targetDuration = 300;
      const survivalTime = player.survivalTimer;
      const progressRatio = Math.min(1.0, survivalTime / targetDuration);

      const reached=survivalTime>=GRAVEYARD.duration;
      const gainedShards=isVictory?100:reached?65:Math.floor(progressRatio*60);
      const gainedPuzzles=isVictory?6:reached?4:survivalTime>=240?3:survivalTime>=180?2:survivalTime>=120?1:0;
      const bonusGold=isVictory?500:reached?100:0;

      const totalGoldGained = player.goldRun + bonusGold;
      metaSave.gold += totalGoldGained;

      const activeH = metaSave.heroes[GRAVEYARD.hero];
      activeH.shards += gainedShards;
      activeH.puzzles = (activeH.puzzles || 0) + gainedPuzzles;

      writeSave();

      document.getElementById('hud').classList.add('hidden');
      document.getElementById('gameOverModal').classList.remove('hidden');

      const title = document.getElementById('goHeaderTitle');
      const icon = document.getElementById('goHeaderIcon');
      const sub = document.getElementById('goHeaderSub');

      if (isVictory) {
        icon.innerText = '👑';
        title.innerText = currentLang === 'pl' ? 'ŚWIT NADEJSZEDŁ - OTCHŁAŃ POKONANA!' : 'DAWN ARRIVES - ABYSS CONQUERED!';
        title.className = 'font-cinzel text-2xl sm:text-3xl font-black text-amber-300 glow-gold mb-1';
        sub.innerText = currentLang === 'pl' ? 'Malakor został wygnany, a cmentarz oczyszczony porannym blaskiem.' : 'Malakor is banished, purifying the graveyard.';
      } else {
        icon.innerText = '💀';
        title.innerText = currentLang === 'pl' ? 'ŚMIERĆ CIĘ POCHŁONĘŁA' : 'DEATH CLAIMED YOU';
        title.className = 'font-cinzel text-2xl sm:text-3xl font-black text-red-400 glow-red mb-1';
        sub.innerText = currentLang === 'pl' ? 'Twoja dusza roztrzaskała się wśród cmentarnych cieni.' : 'Your soul was consumed by the graveyard shadows.';
      }

      const mins = Math.floor(survivalTime / 60);
      const secs = Math.floor(survivalTime % 60);
      document.getElementById('goStatTime').innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      document.getElementById('goStatKills').innerText = player.kills;
      document.getElementById('goStatGold').innerText = `+${player.goldRun} 🪙 ${bonusGold > 0 ? `(+${bonusGold} BONUS)` : ''}`;
      document.getElementById('goStatShards').innerText = `+${gainedShards} 🔮`;
      document.getElementById('goStatPuzzles').innerText = `+${gainedPuzzles} 🧩`;
      document.getElementById('goStatBank').innerText = `${metaSave.gold} 🪙`;

      updateMenuBankDisplay();
      updateEquippedHeroPreview();
    }

