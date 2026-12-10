/* =========================================================================
       6. PROCEDURALNE TEKSTURY (CANVAS 2D)
       ========================================================================= */
    function finalizeCanvasTexture(canvas) {
      const tex = new THREE.CanvasTexture(canvas);
      tex.matrixAutoUpdate = true;
      tex.updateMatrix();
      tex.needsUpdate = true;
      return tex;
    }

    function createGridTexture() {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, 128, 128);
      return finalizeCanvasTexture(c);
    }

    function createHazardTexture() {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#0f172a';
      for (let i = -128; i < 256; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 16, 0);
        ctx.lineTo(i - 48, 128);
        ctx.lineTo(i - 64, 128);
        ctx.closePath();
        ctx.fill();
      }
      return finalizeCanvasTexture(c);
    }

    function createContainerTexture(baseColorHex) {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = baseColorHex;
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      for (let x = 8; x < 128; x += 16) {
        ctx.fillRect(x, 0, 6, 128);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, 124, 124);
      return finalizeCanvasTexture(c);
    }

    function createSkyscraperTexture() {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#05070e';
      ctx.fillRect(0, 0, 128, 256);
      for (let y = 10; y < 240; y += 14) {
        for (let x = 8; x < 120; x += 18) {
          if (Math.random() < 0.45) {
            ctx.fillStyle = Math.random() < 0.2 ? '#f59e0b' : '#38bdf8';
            ctx.fillRect(x, y, 10, 6);
          }
        }
      }
      return finalizeCanvasTexture(c);
    }

    function createSignTexture(title, sub, borderColor) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, 500, 116);
      ctx.textAlign = 'center';
      ctx.fillStyle = borderColor;
      ctx.font = 'bold 34px monospace';
      ctx.fillText(title, 256, 54, 468);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(sub, 256, 98, 468);
      return finalizeCanvasTexture(c);
    }

    function createEnemyHpTexture(hp, maxHp, isBoss = false) {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 28;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(2, 2, 124, 24);
      ctx.strokeStyle = isBoss ? '#f59e0b' : '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, 124, 24);

      const ratio = Math.max(0, Math.min(1, hp / maxHp));
      ctx.fillStyle = ratio > 0.5 ? '#22c55e' : (ratio > 0.25 ? '#f59e0b' : '#ef4444');
      ctx.fillRect(6, 6, Math.floor(116 * ratio), 16);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.ceil(hp)}/${maxHp}`, 64, 18);

      return finalizeCanvasTexture(c);
    }
