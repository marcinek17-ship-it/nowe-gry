    /* ==========================================================================
       ACTIVE IN-GAME SPELLS & PASSIVES
       ========================================================================== */
    const SPELL_DEFS = {
      soul_bolt: { name: 'Soul Bolt', namePl: 'Pocisk Duszy', icon: '🔮', type: 'active' },
      blades: { name: 'Spectral Blades', namePl: 'Widmowe Ostrza', icon: '⚔️', type: 'active' },
      lightning: { name: 'Chain Lightning', namePl: 'Piorun Łańcuchowy', icon: '⚡', type: 'active' },
      hellfire: { name: 'Hellfire Meteors', namePl: 'Piekielne Meteory', icon: '🔥', type: 'active' },
      plague: { name: 'Plague Flask', namePl: 'Fiolka Plagi', icon: '🧪', type: 'active' },
      glacial: { name: 'Glacial Shards', namePl: 'Lodowe Odłamki', icon: '❄️', type: 'active' },
      
      might: { name: 'Might', namePl: 'Czysta Siła', icon: '💪', type: 'passive', desc: '+15% All Damage' },
      agility: { name: 'Swiftness', namePl: 'Zwinność', icon: '👢', type: 'passive', desc: '+10% Movement Speed' },
      reach: { name: 'Reach', namePl: 'Pole Rażenia', icon: '💥', type: 'passive', desc: '+15% Effect Area' },
      alacrity: { name: 'Alacrity', namePl: 'Szybkość Zaklęć', icon: '⏳', type: 'passive', desc: '-10% Cooldowns' },
      vitality: { name: 'Vitality', namePl: 'Witalność', icon: '❤️', type: 'passive', desc: '+20% Max HP & Heals' }
    };

    /* ==========================================================================
       IN-GAME ENTITIES & REFINED LEVEL 1 GAMEPLAY
       ========================================================================== */
    const AUTO_ENGAGE_RANGE = 380;

    let player = {
      x: 0, y: 0, vx: 0, vy: 0,
      facing: 1, animTime: 0,
      hp: 100, maxHp: 100,
      speed: 200,
      level: 1, xp: 0, nextXp: 15,
      kills: 0, goldRun: 0,
      survivalTimer: 0,
      spells: {},
      passives: {},
      rerollsLeft: 1,
      revivesLeft: 0,
      invulnTimer: 1.0
    };

    let enemies = [];
    let enemyProjectiles = [];
    let projectiles = [];
    let particles = [];
    let drops = [];
    let tombstones = [];
    let floatingTexts = [];
    let keys = {};
    let mousePos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let boss = null;
    let freezeTimer = 0;
    let bladeAngle = 0;
    let screenShakeTime = 0;
    let vacuumActiveTimer = 0;
    let vacuumOrigin = { x: 0, y: 0 };
    let eliteTimer = 0;

    window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
    window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
    window.addEventListener('mousemove', e => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
    });

    let touchControl = { active: false, startX: 0, startY: 0, curX: 0, curY: 0 };
    window.addEventListener('touchstart', e => {
      if (currentState !== STATE.PLAYING) return;
      const t = e.touches[0];
      touchControl.active = true;
      touchControl.startX = t.clientX;
      touchControl.startY = t.clientY;
      touchControl.curX = t.clientX;
      touchControl.curY = t.clientY;
      mousePos.x = t.clientX;
      mousePos.y = t.clientY;
    });
    window.addEventListener('touchmove', e => {
      if (!touchControl.active) return;
      const t = e.touches[0];
      touchControl.curX = t.clientX;
      touchControl.curY = t.clientY;
      mousePos.x = t.clientX;
      mousePos.y = t.clientY;
    });
    window.addEventListener('touchend', () => { touchControl.active = false; });

    function initTombstones() {
      tombstones = [];
      for (let i = 0; i < 35; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 140 + Math.random() * 850;
        tombstones.push({
          x: player.x + Math.cos(ang) * dist,
          y: player.y + Math.sin(ang) * dist,
          hp: 35, maxHp: 35,
          radius: 20
        });
      }
    }

    function resetGame() {
      const hero = HEROES.find(h => h.id === metaSave.activeHeroId) || HEROES[0];
      const hData = metaSave.heroes[hero.id];
      const rankInfo = HERO_RANKS[hData.rank];

      let hpMult = 1.0 + (metaSave.forgeUpgrades['u_vitality'] || 0) * 0.15;
      let spdMult = 1.0 + (metaSave.forgeUpgrades['u_speed'] || 0) * 0.06;
      let revives = metaSave.forgeUpgrades['u_resurrect'] || 0;
      let rerolls = 1 + (metaSave.forgeUpgrades['u_reroll'] || 0);

      const pipsHp = 1.0 + (hData.pips[0] * 0.04);
      const pipsSpd = 1.0 + (hData.pips[1] * 0.02);

      const finalMaxHp = Math.round(hero.baseHp * rankInfo.statMult * hpMult * pipsHp);
      const finalSpeed = Math.round(hero.speed * rankInfo.statMult * spdMult * pipsSpd);

      player = {
        x: 0, y: 0, vx: 0, vy: 0,
        facing: 1, animTime: 0,
        hp: finalMaxHp, maxHp: finalMaxHp,
        speed: finalSpeed,
        level: 1, xp: 0, nextXp: 15,
        kills: 0, goldRun: 0,
        survivalTimer: 0,
        spells: { [hero.startSpell]: 1 },
        passives: {},
        rerollsLeft: rerolls,
        revivesLeft: revives,
        invulnTimer: 1.0
      };

      enemies = [];
      enemyProjectiles = [];
      projectiles = [];
      particles = [];
      drops = [];
      floatingTexts = [];
      boss = null;
      freezeTimer = 0;
      bladeAngle = 0;
      screenShakeTime = 0;
      vacuumActiveTimer = 0;
      eliteTimer = 0;

      initTombstones();

      const initialPackSize = 16;
      for (let i = 0; i < initialPackSize; i++) {
        const ang = (i / initialPackSize) * Math.PI * 2;
        const dist = 320 + Math.random() * 180;
        const type = i % 2 === 0 ? 'ghoul' : 'skeleton';
        enemies.push({
          x: player.x + Math.cos(ang) * dist,
          y: player.y + Math.sin(ang) * dist,
          type: type,
          hp: 36, maxHp: 36, dmg: 12, speed: 82, radius: 18, xp: 4,
          isElite: false, hitFlash: 0, animTime: Math.random() * 10
        });
      }

      updateHUD();
      renderSpellsDock();
    }

    function checkLevelUp() {
      while (player.xp >= player.nextXp) {
        player.xp -= player.nextXp;
        player.level++;
        player.nextXp = Math.round(player.nextXp * 1.35);
        triggerLevelUp();
      }
    }

    function updateHUD() {
      document.getElementById('hudLevel').innerText = player.level;
      const xpPct = Math.min(100, Math.floor((player.xp / player.nextXp) * 100));
      document.getElementById('hudXpFill').style.width = `${xpPct}%`;
      document.getElementById('hudXpText').innerText = `${player.xp} / ${player.nextXp}`;

      const mins = Math.floor(player.survivalTimer / 60);
      const secs = Math.floor(player.survivalTimer % 60);
      document.getElementById('hudTimer').innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

      const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
      document.getElementById('hudHpFill').style.width = `${hpPct}%`;
      document.getElementById('hudHpText').innerText = `${Math.ceil(player.hp)}/${player.maxHp}`;

      document.getElementById('hudGold').innerText = player.goldRun;

      const killsLabel = document.getElementById('hudKills');
      const killsIcon = document.getElementById('hudKillsIcon');
      if (boss) {
        killsIcon.innerText = '👑';
        killsLabel.innerText = 'BOSS 0 / 1';
        killsLabel.className = 'font-mono font-bold text-amber-300 text-xs sm:text-sm animate-pulse';
      } else {
        killsIcon.innerText = '💀';
        killsLabel.innerText = `${player.kills} / 500`;
        killsLabel.className = 'font-mono font-bold text-purple-200 text-xs sm:text-sm';
      }
    }

    function renderSpellsDock() {
      const dock = document.getElementById('hudSpellsDock');
      dock.innerHTML = '';
      Object.keys(player.spells).forEach(spKey => {
        const sp = SPELL_DEFS[spKey];
        const lvl = player.spells[spKey];
        const el = document.createElement('div');
        el.className = 'w-9 h-9 rounded-xl bg-purple-950/80 border border-purple-500/60 flex flex-col items-center justify-center relative text-sm shadow-md';
        el.innerHTML = `<span>${sp.icon}</span><span class="absolute -bottom-1 -right-1 text-[9px] font-mono font-bold bg-fuchsia-900 px-1 rounded-full text-white">${lvl}</span>`;
        dock.appendChild(el);
      });
      Object.keys(player.passives).forEach(passKey => {
        const pass = SPELL_DEFS[passKey];
        const lvl = player.passives[passKey];
        const el = document.createElement('div');
        el.className = 'w-9 h-9 rounded-xl bg-indigo-950/80 border border-indigo-500/60 flex flex-col items-center justify-center relative text-sm shadow-md';
        el.innerHTML = `<span>${pass.icon}</span><span class="absolute -bottom-1 -right-1 text-[9px] font-mono font-bold bg-indigo-800 px-1 rounded-full text-white">${lvl}</span>`;
        dock.appendChild(el);
      });
    }

