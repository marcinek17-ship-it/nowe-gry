    /* ==========================================================================
       DYNAMIC OFF-SCREEN ENEMY & ELITE SPAWNING
       ========================================================================== */
    function getOffscreenSpawnPoint(){return gyOffscreen();}
    function spawnMixedEnemyOffscreen(){
      const pt=gyOffscreen(),pool=gyPool(player.survivalTimer);
      gySpawn(pool[Math.floor(Math.random()*pool.length)],pt.x,pt.y);
    }
    function spawnEliteMiniBossOffscreen(){
      const pt=gyOffscreen();
      gySpawn(Math.random()<.5?'elite-knight':'elite-wraith',pt.x,pt.y,true);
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

