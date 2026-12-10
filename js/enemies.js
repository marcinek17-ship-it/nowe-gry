    /* ==========================================================================
       DYNAMIC OFF-SCREEN ENEMY & ELITE SPAWNING
       ========================================================================== */
    function getOffscreenSpawnPoint() {
      const angle = Math.random() * Math.PI * 2;
      const diag = Math.hypot(canvas.width, canvas.height) / 2;
      const spawnDist = diag + 70 + Math.random() * 110;
      return {
        x: player.x + Math.cos(angle) * spawnDist,
        y: player.y + Math.sin(angle) * spawnDist
      };
    }

    function spawnMixedEnemyOffscreen() {
      const pt = getOffscreenSpawnPoint();
      const time = player.survivalTimer;

      let pool = [];
      if (time < 45) {
        pool = [{ type: 'ghoul', w: 60 }, { type: 'skeleton', w: 40 }];
      } else if (time < 90) {
        pool = [{ type: 'ghoul', w: 35 }, { type: 'skeleton', w: 35 }, { type: 'archer', w: 30 }];
      } else if (time < 150) {
        pool = [{ type: 'ghoul', w: 30 }, { type: 'skeleton', w: 25 }, { type: 'archer', w: 25 }, { type: 'hound', w: 20 }];
      } else {
        pool = [{ type: 'ghoul', w: 25 }, { type: 'skeleton', w: 25 }, { type: 'archer', w: 20 }, { type: 'hound', w: 15 }, { type: 'bat', w: 15 }];
      }

      const totalWeight = pool.reduce((acc, curr) => acc + curr.w, 0);
      let roll = Math.random() * totalWeight;
      let chosenType = pool[0].type;
      for (let i = 0; i < pool.length; i++) {
        if (roll <= pool[i].w) {
          chosenType = pool[i].type;
          break;
        }
        roll -= pool[i].w;
      }

      let hp = 36 + time * 0.3;
      let dmg = 12;
      let speed = 82;
      let radius = 17;
      let xp = 4;

      if (chosenType === 'ghoul') {
        hp = 38 + time * 0.3;
        speed = 78 + Math.random() * 15;
      } else if (chosenType === 'skeleton') {
        hp = 35 + time * 0.28;
        speed = 88;
        dmg = 14;
      } else if (chosenType === 'archer') {
        hp = 28 + time * 0.22;
        speed = 82;
        dmg = 10;
        xp = 5;
      } else if (chosenType === 'hound') {
        hp = 26 + time * 0.2;
        speed = 135;
        dmg = 10;
        radius = 16;
      } else if (chosenType === 'bat') {
        hp = 22 + time * 0.18;
        speed = 145;
        dmg = 8;
        radius = 15;
      }

      enemies.push({
        x: pt.x, y: pt.y,
        type: chosenType,
        hp: hp, maxHp: hp,
        dmg: dmg, speed: speed,
        radius: radius, xp: xp,
        isElite: false, hitFlash: 0, animTime: Math.random() * 10
      });
    }

    function spawnEliteMiniBossOffscreen() {
      const pt = getOffscreenSpawnPoint();
      const time = player.survivalTimer;
      const eliteTypes = ['ghoul', 'skeleton', 'hound'];
      const chosenType = eliteTypes[Math.floor(Math.random() * eliteTypes.length)];

      const hp = 350 + time * 2.2;
      enemies.push({
        x: pt.x, y: pt.y,
        type: chosenType,
        hp: hp, maxHp: hp,
        dmg: 26, speed: 96,
        radius: 25, xp: 25,
        isElite: true, hitFlash: 0, animTime: 0
      });

      sound.playEliteAlert();
      showToast(currentLang === 'pl' ? '⚠️ ELITARNY CZEMPION OTCHŁANI PRZYBYWA!' : '⚠️ ELITE TERROR DETECTED!');
    }

    function spawnDamageNumber(x, y, text, color = '#f87171') {
      if (!gameSettings.damageNumbers) return;
      floatingTexts.push({
        x: x + (Math.random() * 16 - 8),
        y: y - 10,
        text: typeof text === 'number' ? Math.round(text) : text,
        color: color,
        life: 0.7
      });
    }

    function spawnParticles(x, y, color, count = 6) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 120;
        particles.push({
          x: x, y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: color,
          radius: 2 + Math.random() * 3,
          life: 0.35 + Math.random() * 0.3
        });
      }
    }

