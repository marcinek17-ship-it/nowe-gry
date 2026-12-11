    /* ==========================================================================
       CANVAS PROCEDURAL RENDERING & HIGH DETAIL GOTHIC GRAPHICS
       ========================================================================== */
    function renderGame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const camera=gyCamera();
      ctx.save();
      let left=camera.left,top=camera.top;
      if(screenShakeTime>0&&gameSettings.screenShake){
        const h=GRAVEYARD.half;
        left=Math.max(-h,Math.min(h-camera.w,left+Math.random()*8-4));
        top=Math.max(-h,Math.min(h-camera.h,top+Math.random()*8-4));
      }
      ctx.scale(camera.scale,camera.scale);
      ctx.translate(-left,-top);

      gyDrawGround();
      for(const o of [...gy.decor,...gy.objects,...gy.portals,...tombstones])gyGroundObject(o);
      gyDrawHazards();
      gy.decor.filter(o=>o.ground).forEach(o=>gyDrawObject(o));
      const worldObjects=[...gy.decor.filter(o=>!o.ground).map(o=>({y:o.y,draw:()=>gyDrawObject(o)})),...gy.portals.map(o=>({y:o.y,draw:()=>gyDrawPortal(o)})),...gy.objects.map(o=>({y:o.y,draw:()=>gyDrawObject(o)})),...tombstones.map(t=>({y:t.y,draw:()=>gyDrawTomb(t)})),...enemies.map(e=>({y:e.y,draw:()=>gyDrawEnemy(e)})),{y:player.y,draw:()=>{if(!gyDrawHero(player))drawPlayer(player);}}];
      if(boss)worldObjects.push({y:boss.y,draw:()=>gyDrawBoss(boss)});
      drops.forEach(d=>drawDropItem(d));
      worldObjects.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());

      enemyProjectiles.forEach(ep => {
        if (ep.type === 'bone_arrow') {
          drawBoneArrow(ep);
        } else {
          ctx.fillStyle = '#c084fc';
          ctx.shadowColor = '#c084fc';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      projectiles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      if (player.spells['blades']) {
        const lvl = player.spells['blades'];
        const bladeCount = 1 + lvl;
        const orbitDist = 65;
        for (let b = 0; b < bladeCount; b++) {
          const curAng = bladeAngle + (b * (Math.PI * 2 / bladeCount));
          const bx = player.x + Math.cos(curAng) * orbitDist;
          const by = player.y + Math.sin(curAng) * orbitDist;
          drawSpectralBlade(bx, by, curAng);
        }
      }

      particles.forEach(pt => {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.font = 'bold 12px "JetBrains Mono"';
      floatingTexts.forEach(ft => {
        ctx.fillStyle = ft.color || '#f87171';
        ctx.fillText(ft.text, ft.x, ft.y);
      });

      gyDrawFence();
      ctx.restore();
      gyDrawTeleportOverlay();

      if (currentState === STATE.PLAYING && gameSettings.aimMode === 'manual') {
        ctx.save();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 1.8;
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 8;
        
        ctx.beginPath();
        ctx.arc(mousePos.x, mousePos.y, 9, 0, Math.PI * 2);
        ctx.moveTo(mousePos.x - 14, mousePos.y);
        ctx.lineTo(mousePos.x - 4, mousePos.y);
        ctx.moveTo(mousePos.x + 4, mousePos.y);
        ctx.lineTo(mousePos.x + 14, mousePos.y);
        ctx.moveTo(mousePos.x, mousePos.y - 14);
        ctx.lineTo(mousePos.x, mousePos.y - 4);
        ctx.moveTo(mousePos.x, mousePos.y + 4);
        ctx.lineTo(mousePos.x, mousePos.y + 14);
        ctx.stroke();

        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(mousePos.x, mousePos.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (freezeTimer > 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    /* ==========================================================================
       DETAILED PROCEDURAL CANVAS GRAPHICS (CLEAN VECTOR SILHOUETTES)
       ========================================================================== */
    function drawTombstone(tb) {
      ctx.save();
      ctx.translate(tb.x, tb.y);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(0, 11, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 10);
      ctx.lineTo(-12, -8);
      ctx.quadraticCurveTo(0, -22, 12, -8);
      ctx.lineTo(12, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-2, -12, 4, 14);
      ctx.fillRect(-6, -8, 12, 3);

      if (tb.hp < tb.maxHp) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.lineTo(3, 4);
        ctx.stroke();
      }

      ctx.restore();
    }

    function drawDropItem(d) {
      if (d.type === 'xp') {
        ctx.fillStyle = '#c084fc';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - 6);
        ctx.lineTo(d.x + 5, d.y);
        ctx.lineTo(d.x, d.y + 6);
        ctx.lineTo(d.x - 5, d.y);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (d.type === 'gold') {
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else {
        ctx.font = '20px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        let emoji = '🥩';
        if (d.type === 'magnet') emoji = '🧲';
        if (d.type === 'bomb') emoji = '💣';
        if (d.type === 'freeze') emoji = '⏱️';
        ctx.fillText(emoji, d.x, d.y);
      }
    }

    function drawBoneArrow(ep) {
      ctx.save();
      ctx.translate(ep.x, ep.y);
      ctx.rotate(ep.angle);

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#dc2626';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(8, -4);
      ctx.lineTo(9, 0);
      ctx.lineTo(8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-14, -3);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-14, 3);
      ctx.stroke();

      ctx.restore();
    }

    /* HIGH-DETAIL PROCEDURAL ENEMY SPRITES */
    function drawEnemyProcedural(en) {
      ctx.save();
      ctx.translate(en.x, en.y);

      // Deep ground contact shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, en.radius * 0.85, en.radius * 1.05, en.radius * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Elite Arcane Floor Sigil & Runic Aura (Replaced simple yellow circle!)
      if (en.isElite) {
        ctx.save();
        const rotTime = en.animTime * 0.8;
        ctx.strokeStyle = '#f59e0b';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 1.8;
        
        ctx.beginPath();
        ctx.arc(0, 4, en.radius + 12, 0, Math.PI * 2);
        ctx.stroke();

        // Pulsing runic ticks
        for (let r = 0; r < 6; r++) {
          const rAng = rotTime + (r * Math.PI / 3);
          const rx1 = Math.cos(rAng) * (en.radius + 8);
          const ry1 = 4 + Math.sin(rAng) * (en.radius + 8);
          const rx2 = Math.cos(rAng) * (en.radius + 14);
          const ry2 = 4 + Math.sin(rAng) * (en.radius + 14);
          ctx.beginPath();
          ctx.moveTo(rx1, ry1);
          ctx.lineTo(rx2, ry2);
          ctx.stroke();
        }
        ctx.restore();
      }

      const facing = (player.x < en.x) ? -1 : 1;
      ctx.save();
      ctx.scale(facing, 1);

      if (en.hitFlash > 0) {
        ctx.filter = 'brightness(2.5)';
      }

      const stride = Math.sin(en.animTime * 2.2) * 2;

      // 1. GHOUL
      if (en.type === 'ghoul') {
        ctx.fillStyle = '#2d3748';
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 15, 0.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#4a5568';
        ctx.beginPath();
        ctx.arc(4, -13, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ef4444';
        ctx.fillRect(7, -15, 2.5, 2);
        ctx.fillRect(4, -15, 2, 2);

        ctx.strokeStyle = '#718096';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(2, -4);
        ctx.lineTo(14, 1 + stride);
        ctx.moveTo(-2, -4);
        ctx.lineTo(10, 4 - stride);
        ctx.stroke();

      // 2. SKELETON
      } else if (en.type === 'skeleton') {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(0, 10);
        ctx.moveTo(-7, -5); ctx.lineTo(7, -5);
        ctx.moveTo(-6, -1); ctx.lineTo(6, -1);
        ctx.moveTo(-5, 3); ctx.lineTo(5, 3);
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(0, -14, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(1, -16, 2, 2.5);
        ctx.fillRect(-3, -16, 2, 2.5);

        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(6, 2);
        ctx.lineTo(18, -6);
        ctx.stroke();

      // 3. ARCHER
      } else if (en.type === 'archer') {
        ctx.fillStyle = '#1e1338';
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(11, 12);
        ctx.lineTo(-10, 12);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#0f0a1c';
        ctx.beginPath();
        ctx.arc(2, -12, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(4, -13, 2, 2);

        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(10, -2, 14, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();

        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(10 + Math.cos(-Math.PI * 0.4) * 14, -2 + Math.sin(-Math.PI * 0.4) * 14);
        ctx.lineTo(10 + Math.cos(Math.PI * 0.4) * 14, -2 + Math.sin(Math.PI * 0.4) * 14);
        ctx.stroke();

      // 4. PIEKIELNY OGAR (HELLHOUND - COMPLETE HIGH-DETAIL OVERHAUL)
      } else if (en.type === 'hound') {
        // Muscular curved predatory torso
        ctx.fillStyle = '#181216';
        ctx.beginPath();
        ctx.moveTo(-14, 4);
        ctx.quadraticCurveTo(-16, -6, -4, -8);
        ctx.quadraticCurveTo(8, -10, 15, -2);
        ctx.lineTo(12, 6);
        ctx.quadraticCurveTo(0, 8, -14, 4);
        ctx.fill();

        // Hind and front legs with claws
        ctx.strokeStyle = '#261b22';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, 4); ctx.lineTo(-13, 14 + stride);
        ctx.moveTo(8, 5); ctx.lineTo(11, 14 - stride);
        ctx.stroke();

        // Spiked steel collar
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(9, -8);
        ctx.lineTo(13, 1);
        ctx.stroke();

        // Wolf-Demon Head & Jagged Jaw
        ctx.fillStyle = '#22151d';
        ctx.beginPath();
        ctx.moveTo(11, -8);
        ctx.lineTo(21, -3);
        ctx.lineTo(15, 3);
        ctx.closePath();
        ctx.fill();

        // Razor Sharp White Fangs
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(16, 0); ctx.lineTo(18, 4); ctx.lineTo(19, 0);
        ctx.fill();

        // Infernal Glowing Crimson Eyes
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#dc2626';
        ctx.shadowBlur = 6;
        ctx.fillRect(15, -5, 3, 2);
        ctx.shadowBlur = 0;

        // Flaming spines along the spine (animated flicker)
        const spineFlicker = Math.sin(en.animTime * 6) * 1.5;
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, -7); ctx.lineTo(-6, -14 + spineFlicker);
        ctx.moveTo(-2, -9); ctx.lineTo(0, -17 + spineFlicker);
        ctx.moveTo(4, -9); ctx.lineTo(7, -15 + spineFlicker);
        ctx.stroke();

        // Whipping bone tail
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, 2);
        ctx.quadraticCurveTo(-22, -2, -19, -9 + stride);
        ctx.stroke();

      // 5. NIETOPERZ CIENI / GARGOYLE (SHADOW BAT - DETAILED WINGS & EARS)
      } else if (en.type === 'bat') {
        const wingFlap = Math.sin(en.animTime * 5.5) * 12;

        // Furred Demonic Torso & Talons
        ctx.fillStyle = '#1e102d';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Hooked feet claws
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-3, 8); ctx.lineTo(-4, 13);
        ctx.moveTo(3, 8); ctx.lineTo(4, 13);
        ctx.stroke();

        // Gothic Articulated Wing Bones & Membranes
        ctx.fillStyle = '#3b1854';
        ctx.strokeStyle = '#581c87';
        ctx.lineWidth = 2;

        // Right Wing
        ctx.beginPath();
        ctx.moveTo(3, -4);
        ctx.lineTo(14, -14 + wingFlap);
        ctx.lineTo(24, -4 + wingFlap * 0.8);
        ctx.quadraticCurveTo(18, 6 + wingFlap * 0.5, 5, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Left Wing
        ctx.beginPath();
        ctx.moveTo(-3, -4);
        ctx.lineTo(-14, -14 + wingFlap);
        ctx.lineTo(-24, -4 + wingFlap * 0.8);
        ctx.quadraticCurveTo(-18, 6 + wingFlap * 0.5, -5, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pointed Gothic Ears & Demon Head
        ctx.fillStyle = '#29113e';
        ctx.beginPath();
        ctx.moveTo(-5, -6); ctx.lineTo(-7, -16); ctx.lineTo(-2, -9);
        ctx.moveTo(5, -6); ctx.lineTo(7, -16); ctx.lineTo(2, -9);
        ctx.fill();

        // Glowing Crimson Slit Eyes
        ctx.fillStyle = '#f43f5e';
        ctx.shadowColor = '#e11d48';
        ctx.shadowBlur = 6;
        ctx.fillRect(-3, -4, 2, 2);
        ctx.fillRect(1, -4, 2, 2);
        ctx.shadowBlur = 0;
      }

      // ELITE MONSTER UPGRADES (Spiked Armor, Pauldrons & Arcane Great-Cleaver!)
      if (en.isElite) {
        // Spiked Iron Pauldrons (Shoulder Armor)
        ctx.fillStyle = '#451a03';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(-14, -10); ctx.lineTo(-22, -18); ctx.lineTo(-10, -16);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(14, -10); ctx.lineTo(22, -18); ctx.lineTo(10, -16);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Heavy Runic Great-Cleaver in Hand
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(10, 2); ctx.lineTo(24, -10);
        ctx.stroke();

        ctx.fillStyle = '#1c1917';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(22, -12);
        ctx.lineTo(34, -22);
        ctx.lineTo(28, -6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }

      ctx.restore(); // restore facing scale

      // Elite Demonic Crown
      if (en.isElite) {
        ctx.font = 'bold 18px serif';
        ctx.textAlign = 'center';
        ctx.fillText('👑', 0, -en.radius - 12);
      }

      // Health Bar
      if (en.hp < en.maxHp || en.isElite) {
        const barW = Math.max(en.isElite ? 42 : 24, en.radius * 1.8);
        const barH = en.isElite ? 6 : 4;
        const barX = -barW / 2;
        const barY = -en.radius - (en.isElite ? 22 : 12);
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(barX, barY, barW, barH);
        
        ctx.fillStyle = en.isElite ? '#f59e0b' : '#ef4444';
        const fillW = Math.max(0, (en.hp / en.maxHp) * barW);
        ctx.fillRect(barX, barY, fillW, barH);

        ctx.strokeStyle = en.isElite ? '#fef08a' : '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barW, barH);
      }

      if (freezeTimer > 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.beginPath();
        ctx.arc(0, 0, en.radius + 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    /* MALAKOR - HIGH TIER MONUMENTAL ARCHDEMON */
    function drawBossProcedural(b) {
      ctx.save();
      ctx.translate(b.x, b.y);

      // Deep ground abyss shadow
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.beginPath();
      ctx.ellipse(0, b.radius * 0.95, b.radius * 1.4, b.radius * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const wingFlap = Math.sin(b.animTime * 1.8) * 8;

      // Massive Archdemon Wings
      ctx.save();
      ctx.fillStyle = b.phase === 2 ? '#450a0a' : '#140822';
      ctx.strokeStyle = b.phase === 2 ? '#dc2626' : '#7c3aed';
      ctx.lineWidth = 2.5;

      // Left Sweeping Wing
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.quadraticCurveTo(-45, -60 + wingFlap, -75, -25 + wingFlap);
      ctx.lineTo(-65, 5 + wingFlap * 0.5);
      ctx.quadraticCurveTo(-40, 20, -10, 15);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Right Sweeping Wing
      ctx.beginPath();
      ctx.moveTo(10, -10);
      ctx.quadraticCurveTo(45, -60 + wingFlap, 75, -25 + wingFlap);
      ctx.lineTo(65, 5 + wingFlap * 0.5);
      ctx.quadraticCurveTo(40, 20, 10, 15);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Netherfire glowing veins in wings
      ctx.strokeStyle = b.phase === 2 ? '#f59e0b' : '#c084fc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-15, -8); ctx.lineTo(-55, -28 + wingFlap);
      ctx.moveTo(15, -8); ctx.lineTo(55, -28 + wingFlap);
      ctx.stroke();
      ctx.restore();

      // Obsidian Plate Cuirass (Torso)
      ctx.fillStyle = '#0a0612';
      ctx.strokeStyle = '#581c87';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 28, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Pulsing Netherfire Soul Core
      ctx.fillStyle = b.phase === 2 ? '#ef4444' : '#a855f7';
      ctx.shadowColor = b.phase === 2 ? '#dc2626' : '#9333ea';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Heavy Horned Skull Face
      ctx.fillStyle = '#1e112a';
      ctx.beginPath();
      ctx.arc(0, -26, 14, 0, Math.PI * 2);
      ctx.fill();

      // Giant Sweeping Demon Horns with Gold Rings
      ctx.strokeStyle = b.phase === 2 ? '#ef4444' : '#f59e0b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-8, -34); ctx.quadraticCurveTo(-24, -54, -36, -38);
      ctx.moveTo(8, -34); ctx.quadraticCurveTo(24, -54, 36, -38);
      ctx.stroke();

      // Burning Nether Eyes
      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 8;
      ctx.fillRect(-6, -29, 4, 3);
      ctx.fillRect(2, -29, 4, 3);
      ctx.shadowBlur = 0;

      // Towering Void Great-Scythe in Right Arm
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(22, 22); ctx.lineTo(38, -48);
      ctx.stroke();

      ctx.fillStyle = b.phase === 2 ? '#ef4444' : '#a855f7';
      ctx.shadowColor = b.phase === 2 ? '#dc2626' : '#9333ea';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(38, -48);
      ctx.quadraticCurveTo(65, -55, 52, -26);
      ctx.quadraticCurveTo(44, -38, 38, -48);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Majestic Floating Demon Crown
      ctx.font = '26px serif';
      ctx.textAlign = 'center';
      ctx.fillText('👑', 0, -52);

      ctx.restore();
    }

    function drawSpectralBlade(x, y, ang) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang + Math.PI / 2);

      ctx.fillStyle = '#c084fc';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(8, 0, 0, 14);
      ctx.quadraticCurveTo(2, 0, 0, -14);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.restore();
    }

    function drawPlayer(p) {
      const hero = HEROES.find(h => h.id === metaSave.activeHeroId) || HEROES[0];
      const hData = metaSave.heroes[hero.id];
      const rankInfo = HERO_RANKS[hData.rank];

      ctx.save();
      ctx.translate(p.x, p.y);

      ctx.strokeStyle = rankInfo.color;
      ctx.shadowColor = rankInfo.color;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 16, 20, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (hData.rank === 4) {
        ctx.font = '16px serif';
        ctx.textAlign = 'center';
        ctx.fillText('👑', 0, -28);
      }

      ctx.scale(p.facing, 1);

      if (p.invulnTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
        ctx.globalAlpha = 0.4;
      }

      ctx.font = '34px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hero.icon, 0, 0);

      ctx.globalAlpha = 1.0;
      ctx.restore();
    }

