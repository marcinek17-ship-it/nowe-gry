/* =========================================================================
       13. PRE-RENDERING 2.5D NA OFFSCREEN CANVAS (SKLEP I SKRZYNIE)
       ========================================================================= */
    const storeAssetCache = {};

    function createOffscreen(w, h, drawFn) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      drawFn(ctx, w, h);
      return c;
    }

    function getPreRenderedWeapon(type) {
      const key = 'weapon_' + type;
      if (storeAssetCache[key]) return storeAssetCache[key];

      storeAssetCache[key] = createOffscreen(224, 160, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);

        // Poświata w tle
        const glow = ctx.createRadialGradient(w * 0.52, h * 0.5, 10, w * 0.52, h * 0.5, 95);
        glow.addColorStop(0, type === 'shotgun' ? 'rgba(168, 85, 247, 0.28)' : 'rgba(34, 211, 238, 0.26)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Cień rzucany pod bronią
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.80, 74, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(w * 0.5, h * 0.52);
        ctx.rotate(-0.08);

        if (type === 'pistol') {
          // Chwyt pistoletu 2.5D
          const gripGrad = ctx.createLinearGradient(-46, 0, -20, 48);
          gripGrad.addColorStop(0, '#334155');
          gripGrad.addColorStop(1, '#0f172a');
          ctx.fillStyle = gripGrad;
          ctx.beginPath();
          ctx.moveTo(-42, 4);
          ctx.lineTo(-14, 4);
          ctx.lineTo(-24, 46);
          ctx.lineTo(-52, 42);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Osłona spustu
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-16, 8);
          ctx.lineTo(12, 8);
          ctx.lineTo(6, 24);
          ctx.lineTo(-20, 24);
          ctx.stroke();

          // Korpus zamka 2.5D
          const bodyGrad = ctx.createLinearGradient(0, -28, 0, 12);
          bodyGrad.addColorStop(0, '#475569');
          bodyGrad.addColorStop(0.45, '#1e293b');
          bodyGrad.addColorStop(1, '#0b1120');
          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.moveTo(-54, -22);
          ctx.lineTo(62, -22);
          ctx.lineTo(72, -12);
          ctx.lineTo(72, 6);
          ctx.lineTo(-46, 6);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Górna faza (2.5D bevel)
          ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
          ctx.beginPath();
          ctx.moveTo(-54, -22);
          ctx.lineTo(62, -22);
          ctx.lineTo(66, -16);
          ctx.lineTo(-50, -16);
          ctx.closePath();
          ctx.fill();

          // Szyna plazmowa (świecąca)
          ctx.fillStyle = '#22d3ee';
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 12;
          ctx.fillRect(-26, -13, 86, 6);
          ctx.shadowBlur = 0;

          // Wywietrzniki chłodzące
          ctx.fillStyle = '#020617';
          for (let i = 0; i < 4; i++) {
            ctx.fillRect(10 + i * 11, -3, 6, 5);
          }

          // Celownik
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(54, -27, 6, 5);
          ctx.fillRect(-48, -26, 5, 4);
        } else {
          // SHOTGUN BOJOWY 2.5D
          // Kolba
          const stockGrad = ctx.createLinearGradient(-92, 0, -42, 34);
          stockGrad.addColorStop(0, '#3b1554');
          stockGrad.addColorStop(1, '#12081c');
          ctx.fillStyle = stockGrad;
          ctx.beginPath();
          ctx.moveTo(-92, -6);
          ctx.lineTo(-42, -14);
          ctx.lineTo(-42, 12);
          ctx.lineTo(-88, 28);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#6b21a8';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Komora zamkowa
          const recGrad = ctx.createLinearGradient(0, -24, 0, 14);
          recGrad.addColorStop(0, '#4c1d95');
          recGrad.addColorStop(0.5, '#1e1033');
          recGrad.addColorStop(1, '#090512');
          ctx.fillStyle = recGrad;
          ctx.fillRect(-44, -20, 62, 28);
          ctx.strokeStyle = '#7e22ce';
          ctx.strokeRect(-44, -20, 62, 28);

          // Lufa górna i dolna
          ctx.fillStyle = '#334155';
          ctx.fillRect(18, -19, 76, 11);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(18, -6, 66, 9);

          // Żebrowana pompka
          ctx.fillStyle = '#581c87';
          ctx.fillRect(24, -4, 42, 14);
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 1.5;
          for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.moveTo(28 + i * 6.5, -4);
            ctx.lineTo(28 + i * 6.5, 10);
            ctx.stroke();
          }

          // Rdzeń energetyczny + kolimator
          ctx.fillStyle = '#c084fc';
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 12;
          ctx.fillRect(-34, -12, 42, 5);
          ctx.fillRect(-16, -28, 22, 6);
          ctx.shadowBlur = 0;
        }

        ctx.restore();
      });

      return storeAssetCache[key];
    }

    function getPreRenderedCrate(type) {
      const key = 'crate_v2_' + type;
      if (storeAssetCache[key]) return storeAssetCache[key];

      storeAssetCache[key] = createOffscreen(240, 200, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2 + 10;

        // Miękki cień kontaktowy pod skrzynią
        const shadowGrad = ctx.createRadialGradient(cx, cy + 58, 12, cx, cy + 58, 84);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 58, 84, 22, 0, 0, Math.PI * 2);
        ctx.fill();

        // Pomocnicza funkcja rysowania wielokąta
        const poly = (pts) => {
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.closePath();
        };

        if (type === 'scout') {
          // TIER I: Ciężka przemysłowa skrzynia pancerna Złomiarza (2.5D)
          const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 92);
          glow.addColorStop(0, 'rgba(148, 163, 184, 0.24)');
          glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, w, h);

          // Lewa ściana z przetłoczeniem
          const leftGrad = ctx.createLinearGradient(cx - 70, cy - 22, cx, cy + 56);
          leftGrad.addColorStop(0, '#334155');
          leftGrad.addColorStop(1, '#111827');
          ctx.fillStyle = leftGrad;
          poly([[cx - 68, cy - 18], [cx, cy + 10], [cx, cy + 56], [cx - 68, cy + 28]]);
          ctx.fill();
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Wgłębiony panel na lewej ścianie
          ctx.fillStyle = '#0f172a';
          poly([[cx - 58, cy - 4], [cx - 10, cy + 16], [cx - 10, cy + 44], [cx - 58, cy + 24]]);
          ctx.fill();
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Prawa ściana (ciemniejsza - kierunek światła z lewej góry)
          const rightGrad = ctx.createLinearGradient(cx, cy + 10, cx + 68, cy + 28);
          rightGrad.addColorStop(0, '#1e293b');
          rightGrad.addColorStop(1, '#090d16');
          ctx.fillStyle = rightGrad;
          poly([[cx, cy + 10], [cx + 68, cy - 18], [cx + 68, cy + 28], [cx, cy + 56]]);
          ctx.fill();
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Żebrowanie prawej ściany
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 2;
          for (let i = 0; i < 3; i++) {
            const ox = cx + 16 + i * 16;
            const oy = cy + 12 - i * 6.5;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ox, oy + 26);
            ctx.stroke();
          }

          // Grube wieko górne (wyższa krawędź 2.5D)
          const lidTopGrad = ctx.createLinearGradient(cx - 72, cy - 54, cx + 72, cy + 6);
          lidTopGrad.addColorStop(0, '#64748b');
          lidTopGrad.addColorStop(0.5, '#334155');
          lidTopGrad.addColorStop(1, '#1e293b');
          ctx.fillStyle = lidTopGrad;
          poly([[cx, cy - 52], [cx + 72, cy - 22], [cx, cy + 8], [cx - 72, cy - 22]]);
          ctx.fill();
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Wewnętrzna płyta na wieku z uchwytem
          ctx.fillStyle = '#1e293b';
          poly([[cx, cy - 42], [cx + 48, cy - 22], [cx, cy - 2], [cx - 48, cy - 22]]);
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Pasy ostrzegawcze na lewym dolnym rancie
          ctx.fillStyle = '#eab308';
          for (let i = 0; i < 4; i++) {
            const bx = cx - 54 + i * 12;
            const by = cy + 18 + i * 5;
            poly([[bx, by], [bx + 6, by + 2.5], [bx + 3, by + 11], [bx - 3, by + 8.5]]);
            ctx.fill();
          }

          // Centralna stalowa klamra i lampka kontrolna
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(cx - 9, cy + 2, 18, 24);
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cx - 9, cy + 2, 18, 24);
          ctx.fillStyle = '#38bdf8';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 8;
          ctx.fillRect(cx - 4, cy + 9, 8, 5);
          ctx.shadowBlur = 0;

        } else if (type === 'military') {
          // TIER II: Wojskowa walizka taktyczna kompozytowa (2.5D)
          const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 100);
          glow.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
          glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, w, h);

          // Lewa ściana korpusu
          const lGrad = ctx.createLinearGradient(cx - 76, cy - 16, cx, cy + 56);
          lGrad.addColorStop(0, '#164e63');
          lGrad.addColorStop(1, '#081b2c');
          ctx.fillStyle = lGrad;
          poly([[cx - 74, cy - 14], [cx, cy + 16], [cx, cy + 56], [cx - 74, cy + 26]]);
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Prawa ściana korpusu
          const rGrad = ctx.createLinearGradient(cx, cy + 16, cx + 74, cy + 26);
          rGrad.addColorStop(0, '#0c2a42');
          rGrad.addColorStop(1, '#05101c');
          ctx.fillStyle = rGrad;
          poly([[cx, cy + 16], [cx + 74, cy - 14], [cx + 74, cy + 26], [cx, cy + 56]]);
          ctx.fill();
          ctx.stroke();

          // Pancerne odbojniki narożne
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.2;
          poly([[cx - 10, cy + 12], [cx + 10, cy + 12], [cx + 10, cy + 58], [cx, cy + 62], [cx - 10, cy + 58]]);
          ctx.fill();
          ctx.stroke();

          // Górna pokrywa z przetłoczeniami
          const tGrad = ctx.createLinearGradient(cx - 76, cy - 52, cx + 76, cy + 16);
          tGrad.addColorStop(0, '#0284c7');
          tGrad.addColorStop(0.45, '#0f2942');
          tGrad.addColorStop(1, '#071526');
          ctx.fillStyle = tGrad;
          poly([[cx, cy - 48], [cx + 76, cy - 18], [cx, cy + 12], [cx - 76, cy - 18]]);
          ctx.fill();
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.8;
          ctx.stroke();

          // 3 żebra wzmacniające na wieku
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
          ctx.lineWidth = 3;
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath();
            ctx.moveTo(cx - 34 + i * 16, cy - 26 + i * 6.5);
            ctx.lineTo(cx + 6 + i * 16, cy - 10 + i * 6.5);
            ctx.stroke();
          }

          // Świecąca linia LED w szczelinie
          ctx.strokeStyle = '#22d3ee';
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 14;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx - 70, cy - 12);
          ctx.lineTo(cx, cy + 16);
          ctx.lineTo(cx + 70, cy - 12);
          ctx.stroke();
          ctx.shadowBlur = 0;

          // Dwa zamki taktyczne z diodami
          [-34, 24].forEach(ox => {
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.4;
            ctx.fillRect(cx + ox, cy - 2, 12, 22);
            ctx.strokeRect(cx + ox, cy - 2, 12, 22);
            ctx.fillStyle = '#22d3ee';
            ctx.fillRect(cx + ox + 3, cy + 6, 6, 4);
          });

        } else {
          // TIER III: Obsydianowo-złota kapsuła Czarnego Rynku (2.5D)
          const glow = ctx.createRadialGradient(cx, cy - 4, 12, cx, cy - 4, 106);
          glow.addColorStop(0, 'rgba(245, 158, 11, 0.44)');
          glow.addColorStop(0.55, 'rgba(217, 119, 6, 0.14)');
          glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, w, h);

          // Korpus dolny (ścięty oktagon z fazowaniem)
          const baseGrad = ctx.createLinearGradient(cx - 66, cy - 12, cx + 66, cy + 56);
          baseGrad.addColorStop(0, '#291c12');
          baseGrad.addColorStop(0.5, '#140d09');
          baseGrad.addColorStop(1, '#090604');
          ctx.fillStyle = baseGrad;
          poly([
            [cx - 66, cy - 14], [cx - 32, cy + 12], [cx + 32, cy + 12], [cx + 66, cy - 14],
            [cx + 58, cy + 34], [cx + 28, cy + 56], [cx - 28, cy + 56], [cx - 58, cy + 34]
          ]);
          ctx.fill();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Złote żebra boczne
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(cx - 32, cy + 12); ctx.lineTo(cx - 28, cy + 56);
          ctx.moveTo(cx + 32, cy + 12); ctx.lineTo(cx + 28, cy + 56);
          ctx.stroke();

          // Górna kopuła obsydianowa
          const domeGrad = ctx.createLinearGradient(cx - 66, cy - 58, cx + 66, cy + 12);
          domeGrad.addColorStop(0, '#78350f');
          domeGrad.addColorStop(0.4, '#361b0b');
          domeGrad.addColorStop(1, '#140b06');
          ctx.fillStyle = domeGrad;
          poly([
            [cx - 32, cy - 54], [cx + 32, cy - 54], [cx + 66, cy - 14],
            [cx + 32, cy + 12], [cx - 32, cy + 12], [cx - 66, cy - 14]
          ]);
          ctx.fill();
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Złota korona na szczycie kopuły
          ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
          poly([[cx - 22, cy - 46], [cx + 22, cy - 46], [cx + 36, cy - 22], [cx - 36, cy - 22]]);
          ctx.fill();
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Świecący rdzeń diamentowy w gnieździe
          ctx.fillStyle = '#090604';
          poly([[cx, cy - 22], [cx + 22, cy + 8], [cx, cy + 38], [cx - 22, cy + 8]]);
          ctx.fill();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.stroke();

          const coreGrad = ctx.createRadialGradient(cx, cy + 6, 2, cx, cy + 6, 20);
          coreGrad.addColorStop(0, '#fef9c3');
          coreGrad.addColorStop(0.5, '#fbbf24');
          coreGrad.addColorStop(1, '#d97706');
          ctx.fillStyle = coreGrad;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 18;
          poly([[cx, cy - 13], [cx + 13, cy + 8], [cx, cy + 29], [cx - 13, cy + 8]]);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      return storeAssetCache[key];
    }

    function drawStoreGraphics() {
      const pairs = [
        ['storeCanvasPistol', () => getPreRenderedWeapon('pistol')],
        ['storeCanvasShotgun', () => getPreRenderedWeapon('shotgun')],
        ['crateIconScout', () => getPreRenderedCrate('scout')],
        ['crateIconMilitary', () => getPreRenderedCrate('military')],
        ['crateIconBlackMarket', () => getPreRenderedCrate('blackmarket')]
      ];

      pairs.forEach(([id, getter]) => {
        const c = document.getElementById(id);
        if (!c) return;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(getter(), 0, 0, c.width, c.height);
      });
    }

    function getPreRenderedGear(slot, color = '#38bdf8', isEmpty = false) {
      const key = `gear25d_${slot}_${color}_${isEmpty ? 'empty' : 'full'}`;
      if (storeAssetCache[key]) return storeAssetCache[key];

      storeAssetCache[key] = createOffscreen(140, 140, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;

        if (isEmpty) {
          // Dyskretny, estetyczny placeholder pustego slotu
          ctx.save();
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy); ctx.lineTo(cx + 10, cy);
          ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 10);
          ctx.stroke();
          ctx.restore();
          return;
        }

        // Poświata w kolorze rzadkości
        const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 62);
        glow.addColorStop(0, color + '44');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Cień pod przedmiotem
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.beginPath();
        ctx.ellipse(cx, h - 22, 40, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(cx, cy - 2);

        if (slot === 'head') {
          // HEŁM TAKTYCZNY 2.5D
          const domeGrad = ctx.createLinearGradient(-32, -40, 32, 34);
          domeGrad.addColorStop(0, '#64748b');
          domeGrad.addColorStop(0.45, '#1e293b');
          domeGrad.addColorStop(1, '#090d16');
          ctx.fillStyle = domeGrad;
          ctx.beginPath();
          ctx.arc(0, -4, 34, Math.PI * 0.96, Math.PI * 0.04);
          ctx.lineTo(36, 20);
          ctx.lineTo(18, 36);
          ctx.lineTo(-18, 36);
          ctx.lineTo(-36, 20);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Górny grzebień hełmu
          ctx.fillStyle = '#334155';
          ctx.fillRect(-7, -38, 14, 24);
          ctx.fillStyle = color;
          ctx.fillRect(-3, -34, 6, 16);

          // Osłona szczęki i wentylacja
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.moveTo(-26, 12);
          ctx.lineTo(26, 12);
          ctx.lineTo(16, 33);
          ctx.lineTo(-16, 33);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Świecący panoramiczny wizjer
          const visorGrad = ctx.createLinearGradient(-26, -8, 26, 8);
          visorGrad.addColorStop(0, color);
          visorGrad.addColorStop(0.5, '#ffffff');
          visorGrad.addColorStop(1, color);
          ctx.fillStyle = visorGrad;
          ctx.shadowColor = color;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(-28, -8);
          ctx.lineTo(28, -8);
          ctx.lineTo(23, 8);
          ctx.lineTo(6, 5);
          ctx.lineTo(0, 9);
          ctx.lineTo(-6, 5);
          ctx.lineTo(-23, 8);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;

          // Moduły słuchawkowe po bokach
          ctx.fillStyle = '#334155';
          ctx.fillRect(-40, -6, 7, 22);
          ctx.fillRect(33, -6, 7, 22);

        } else if (slot === 'chest') {
          // EGZOPANCERZ KLATKI 2.5D
          const vestGrad = ctx.createLinearGradient(-36, -40, 36, 42);
          vestGrad.addColorStop(0, '#475569');
          vestGrad.addColorStop(0.5, '#1e293b');
          vestGrad.addColorStop(1, '#090d16');
          ctx.fillStyle = vestGrad;
          ctx.beginPath();
          ctx.moveTo(-36, -28);
          ctx.lineTo(-16, -40);
          ctx.lineTo(0, -24);
          ctx.lineTo(16, -40);
          ctx.lineTo(36, -28);
          ctx.lineTo(30, 32);
          ctx.lineTo(0, 42);
          ctx.lineTo(-30, 32);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Naramienniki
          ctx.fillStyle = '#334155';
          ctx.fillRect(-42, -30, 14, 22);
          ctx.fillRect(28, -30, 14, 22);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(-42, -30, 14, 22);
          ctx.strokeRect(28, -30, 14, 22);

          // Płyty piersiowe
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-24, -18, 48, 22);
          ctx.strokeStyle = '#475569';
          ctx.strokeRect(-24, -18, 48, 22);

          // Segmenty brzucha
          for (let i = 0; i < 2; i++) {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-18, 10 + i * 11, 36, 8);
            ctx.strokeStyle = '#475569';
            ctx.strokeRect(-18, 10 + i * 11, 36, 8);
          }

          // Rdzeń energetyczny na klatce
          ctx.fillStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(10, -6);
          ctx.lineTo(0, 2);
          ctx.lineTo(-10, -6);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;

        } else if (slot === 'pants') {
          // SPODNIE TAKTYCZNE / EGZOSZKIELET 2.5D
          const legGrad = ctx.createLinearGradient(-30, -40, 30, 42);
          legGrad.addColorStop(0, '#475569');
          legGrad.addColorStop(0.5, '#1e293b');
          legGrad.addColorStop(1, '#0b1120');
          ctx.fillStyle = legGrad;
          ctx.beginPath();
          ctx.moveTo(-28, -38);
          ctx.lineTo(28, -38);
          ctx.lineTo(34, 40);
          ctx.lineTo(10, 40);
          ctx.lineTo(0, -2);
          ctx.lineTo(-10, 40);
          ctx.lineTo(-34, 40);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Pas taktyczny z klamrą
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-29, -38, 58, 11);
          ctx.fillStyle = color;
          ctx.fillRect(-7, -36, 14, 7);

          // Nakolanniki pancerne + linie energetyczne
          [-21, 11].forEach(kx => {
            ctx.fillStyle = '#334155';
            ctx.fillRect(kx, 2, 16, 16);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.6;
            ctx.strokeRect(kx, 2, 16, 16);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fillRect(kx + 4, 8, 8, 4);
            ctx.shadowBlur = 0;
          });

        } else if (slot === 'boots') {
          // BUTY KINETYCZNE 2.5D (DYNAMICZNY PROFIL SNEAKERA/BUTA BOJOWEGO)
          ctx.rotate(-0.08);

          // Cholewka buta
          const bootGrad = ctx.createLinearGradient(-38, -36, 40, 26);
          bootGrad.addColorStop(0, '#64748b');
          bootGrad.addColorStop(0.45, '#1e293b');
          bootGrad.addColorStop(1, '#0b1120');
          ctx.fillStyle = bootGrad;
          ctx.beginPath();
          ctx.moveTo(-36, -32);
          ctx.lineTo(-4, -34);
          ctx.lineTo(6, -6);
          ctx.lineTo(34, 2);
          ctx.quadraticCurveTo(46, 6, 44, 22);
          ctx.lineTo(-38, 22);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Panel boczny wzmacniający
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.moveTo(-30, -18);
          ctx.lineTo(-6, -16);
          ctx.lineTo(20, 6);
          ctx.lineTo(-30, 12);
          ctx.closePath();
          ctx.fill();

          // Świecące paski kinetyczne / sznurowanie
          ctx.strokeStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-2, -20); ctx.lineTo(12, -16);
          ctx.moveTo(4, -10); ctx.lineTo(18, -6);
          ctx.moveTo(10, 0); ctx.lineTo(24, 3);
          ctx.stroke();

          // Podeszwa z podświetlanym rdzeniem amortyzacji
          ctx.fillStyle = '#334155';
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.roundRect(-40, 20, 86, 13, 6);
          ctx.fill();
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 12;
          ctx.fillRect(-32, 24, 68, 4);
          ctx.shadowBlur = 0;
        }

        ctx.restore();
      });

      return storeAssetCache[key];
    }

    function drawGearOnCanvas(canvas, slot, color, isEmpty = false) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (slot === 'pistol' || slot === 'shotgun') {
        ctx.drawImage(getPreRenderedWeapon(slot), 0, 0, canvas.width, canvas.height);
      } else {
        ctx.drawImage(getPreRenderedGear(slot, color, isEmpty), 0, 0, canvas.width, canvas.height);
      }
    }

    function drawOperatorHologram() {
      const c = document.getElementById('operatorHoloCanvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      const w = c.width, h = c.height;
      ctx.clearRect(0, 0, w, h);

      const getSlotInfo = (slot) => {
        const uid = metaState.equipped[slot];
        if (!uid) return { equipped: false, color: '#38bdf8' };
        const it = metaState.inventory.find(i => i.uid === uid);
        if (!it) return { equipped: false, color: '#38bdf8' };
        return { equipped: true, color: (RARITY_TIERS[it.rarity] && RARITY_TIERS[it.rarity].color) || '#38bdf8' };
      };

      const head = getSlotInfo('head');
      const chest = getSlotInfo('chest');
      const pants = getSlotInfo('pants');
      const boots = getSlotInfo('boots');
      const cx = w / 2;

      // 1. Platforma holograficzna i stożek światła
      const beamGrad = ctx.createLinearGradient(cx, h - 26, cx, 40);
      beamGrad.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
      beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 72, h - 24);
      ctx.lineTo(cx + 72, h - 24);
      ctx.lineTo(cx + 46, 36);
      ctx.lineTo(cx - 46, 36);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, h - 22, 74, 14, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, h - 22, 52, 9, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 2. BAZOWY KOMBINEZON OPERATORA (ANATOMICZNY CIENIOWANY MODEL)
      const suitGrad = ctx.createLinearGradient(cx - 40, 40, cx + 40, 290);
      suitGrad.addColorStop(0, '#334155');
      suitGrad.addColorStop(0.5, '#1e293b');
      suitGrad.addColorStop(1, '#0b1120');

      // Ramiona i ręce
      ctx.fillStyle = suitGrad;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      // Lewe ramię
      ctx.beginPath();
      ctx.moveTo(cx - 34, 88);
      ctx.lineTo(cx - 52, 102);
      ctx.lineTo(cx - 56, 178);
      ctx.lineTo(cx - 42, 182);
      ctx.lineTo(cx - 34, 128);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Prawe ramię
      ctx.beginPath();
      ctx.moveTo(cx + 34, 88);
      ctx.lineTo(cx + 52, 102);
      ctx.lineTo(cx + 56, 178);
      ctx.lineTo(cx + 42, 182);
      ctx.lineTo(cx + 34, 128);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Szyja
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - 9, 68, 18, 18);

      // 3. SPODNIE / NOGI (BAZA LUB ZAŁOŻONY PANCERZ)
      const legFill = ctx.createLinearGradient(cx - 30, 174, cx + 30, 278);
      legFill.addColorStop(0, pants.equipped ? '#475569' : '#1e293b');
      legFill.addColorStop(1, '#090d16');
      ctx.fillStyle = legFill;
      ctx.strokeStyle = pants.equipped ? pants.color : '#475569';
      ctx.lineWidth = pants.equipped ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - 28, 172);
      ctx.lineTo(cx + 28, 172);
      ctx.lineTo(cx + 34, 276);
      ctx.lineTo(cx + 11, 276);
      ctx.lineTo(cx, 206);
      ctx.lineTo(cx - 11, 276);
      ctx.lineTo(cx - 34, 276);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (pants.equipped) {
        // Pancerne nakolanniki z poświatą
        [-27, 13].forEach(kx => {
          ctx.fillStyle = '#1e293b';
          ctx.strokeStyle = pants.color;
          ctx.lineWidth = 1.6;
          ctx.fillRect(cx + kx, 224, 14, 18);
          ctx.strokeRect(cx + kx, 224, 14, 18);
          ctx.fillStyle = pants.color;
          ctx.shadowColor = pants.color;
          ctx.shadowBlur = 8;
          ctx.fillRect(cx + kx + 3, 231, 8, 4);
          ctx.shadowBlur = 0;
        });
      }

      // 4. BUTY (BAZOWE LUB ZAŁOŻONE KINETYCZNE)
      [-1, 1].forEach(side => {
        const bx = side < 0 ? cx - 38 : cx + 10;
        ctx.fillStyle = boots.equipped ? '#334155' : '#0f172a';
        ctx.strokeStyle = boots.equipped ? boots.color : '#475569';
        ctx.lineWidth = boots.equipped ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.roundRect(bx, 274, 28, 28, [4, 4, 7, 7]);
        ctx.fill();
        ctx.stroke();

        // Podeszwa
        ctx.fillStyle = boots.equipped ? boots.color : '#334155';
        if (boots.equipped) {
          ctx.shadowColor = boots.color;
          ctx.shadowBlur = 10;
        }
        ctx.fillRect(bx + 2, 294, 24, 5);
        ctx.shadowBlur = 0;
      });

      // 5. KLATKA / EGZOPANCERZ
      const torsoGrad = ctx.createLinearGradient(cx - 38, 84, cx + 38, 176);
      torsoGrad.addColorStop(0, chest.equipped ? '#64748b' : '#263449');
      torsoGrad.addColorStop(0.5, '#1e293b');
      torsoGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = torsoGrad;
      ctx.strokeStyle = chest.equipped ? chest.color : '#475569';
      ctx.lineWidth = chest.equipped ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 38, 86);
      ctx.lineTo(cx + 38, 86);
      ctx.lineTo(cx + 28, 174);
      ctx.lineTo(cx - 28, 174);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (chest.equipped) {
        // Naramienniki taktyczne i świecący rdzeń
        [-48, 34].forEach(px => {
          ctx.fillStyle = '#334155';
          ctx.strokeStyle = chest.color;
          ctx.lineWidth = 1.8;
          ctx.fillRect(cx + px, 84, 14, 24);
          ctx.strokeRect(cx + px, 84, 14, 24);
        });
        ctx.fillStyle = chest.color;
        ctx.shadowColor = chest.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(cx, 102);
        ctx.lineTo(cx + 10, 114);
        ctx.lineTo(cx, 126);
        ctx.lineTo(cx - 10, 114);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 18, 102, 36, 26);
      }

      // 6. GŁOWA / HEŁM TAKTYCZNY
      const headGrad = ctx.createLinearGradient(cx - 22, 22, cx + 22, 72);
      headGrad.addColorStop(0, head.equipped ? '#64748b' : '#334155');
      headGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = headGrad;
      ctx.strokeStyle = head.equipped ? head.color : '#64748b';
      ctx.lineWidth = head.equipped ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.arc(cx, 48, 22, Math.PI, 0);
      ctx.lineTo(cx + 22, 62);
      ctx.lineTo(cx + 11, 72);
      ctx.lineTo(cx - 11, 72);
      ctx.lineTo(cx - 22, 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wizjer
      ctx.fillStyle = head.equipped ? head.color : '#38bdf8';
      ctx.shadowColor = head.equipped ? head.color : '#38bdf8';
      ctx.shadowBlur = head.equipped ? 12 : 6;
      ctx.fillRect(cx - 15, 44, 30, 8);
      ctx.shadowBlur = 0;
    }
