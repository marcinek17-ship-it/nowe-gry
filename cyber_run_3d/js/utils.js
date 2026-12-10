/* =========================================================================
       0. FUNKCJE POMOCNICZE UI
       ========================================================================= */
    function safeListen(id, event, handler) {
      const el = document.getElementById(id);
      if (el) el.addEventListener(event, handler);
    }

    function showFlex(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('hidden');
      el.classList.add('flex');
    }

    function hideEl(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.add('hidden');
      el.classList.remove('flex');
    }

    /* =========================================================================
       1. SYNTEZATOR DŹWIĘKÓW WEB AUDIO
       ========================================================================= */
    class WebAudioSFX {
      constructor() {
        this.ctx = null;
        this.enabled = true;
      }
      init() {
        if (this.ctx) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.15) {
        if (!this.enabled || !this.ctx) return;
        try {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
          gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start();
          osc.stop(this.ctx.currentTime + duration);
        } catch (e) {}
      }
      shotPistol() { this.playTone(480, 'sawtooth', 0.12, 0.2); }
      shotShotgun() { this.playTone(180, 'triangle', 0.22, 0.35); }
      headshot() { this.playTone(880, 'sine', 0.15, 0.25); }
      coin() { this.playTone(980, 'sine', 0.08, 0.15); }
      jump() { this.playTone(280, 'sine', 0.12, 0.1); }
      dash() { this.playTone(340, 'triangle', 0.18, 0.2); }
      damage() { this.playTone(90, 'sawtooth', 0.25, 0.3); }
      reload() { this.playTone(600, 'sine', 0.1, 0.15); }
      melee() { this.playTone(150, 'triangle', 0.14, 0.28); }
      enemyCharge() { this.playTone(320, 'sine', 0.14, 0.08); }
      enemyShot(isBoss = false) {
        this.playTone(isBoss ? 140 : 260, 'sawtooth', isBoss ? 0.2 : 0.13, isBoss ? 0.18 : 0.12);
      }
      enemyExplode(isBoss = false) {
        this.playTone(isBoss ? 75 : 110, 'sawtooth', isBoss ? 0.35 : 0.22, isBoss ? 0.28 : 0.2);
        setTimeout(() => this.playTone(isBoss ? 55 : 80, 'triangle', 0.22, 0.18), 55);
      }
      heal() {
        [523, 659, 784].forEach((f, i) => setTimeout(() => this.playTone(f, 'sine', 0.16, 0.18), i * 65));
      }
      win() {
        [440, 554, 659, 880].forEach((f, i) => setTimeout(() => this.playTone(f, 'sine', 0.2, 0.2), i * 90));
      }
    }
    const sound = new WebAudioSFX();

    /* =========================================================================
       2. IKONA ZĘBATKI (CANVAS)
       ========================================================================= */
    function renderGearIcon() {
      const c = document.getElementById('gearIconCanvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 20, 20);
      ctx.save();
      ctx.translate(10, 10);
      ctx.strokeStyle = '#94a3b8';
      ctx.fillStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-2, -9, 4, 3);
        ctx.fillRect(-2, -9, 4, 3);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }


    function showDamagePopup(text, style = false) {
      const p = document.getElementById('damagePopup');
      if (!p) return;
      p.innerText = text;
      const colorClass = style === 'heal' ? 'text-emerald-400' : (style ? 'text-rose-400' : 'text-amber-300');
      p.className = `absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-40 text-sm mono font-black transition-all duration-300 opacity-100 ${colorClass}`;
      setTimeout(() => { p.classList.remove('opacity-100'); p.classList.add('opacity-0'); }, 750);
    }
