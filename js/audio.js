    /* ==========================================================================
       WEB AUDIO PROCEDURAL SYNTHESIZER
       ========================================================================== */
    class ProceduralSoundEngine {
      constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.sfxGain = null;
      }
      init() {
        if (this.ctx) return;
        try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AudioContext();
          this.masterGain = this.ctx.createGain();
          this.sfxGain = this.ctx.createGain();
          this.sfxGain.connect(this.masterGain);
          this.masterGain.connect(this.ctx.destination);
          this.updateVolumes();
        } catch (e) {
          console.warn('AudioContext not supported');
        }
      }
      updateVolumes() {
        if (!this.ctx) return;
        const m = gameSettings.masterVol;
        const s = gameSettings.sfxVol;
        this.masterGain.gain.setValueAtTime(m, this.ctx.currentTime);
        this.sfxGain.gain.setValueAtTime(s, this.ctx.currentTime);
      }
      playTone(freq, type = 'sine', duration = 0.15, vol = 0.3) {
        if (!this.ctx) return;
        try {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
          gain.gain.setValueAtTime(vol, this.ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start();
          osc.stop(this.ctx.currentTime + duration);
        } catch(e) {}
      }
      playHit() { this.playTone(130, 'sawtooth', 0.1, 0.22); }
      playKill() { this.playTone(320, 'square', 0.15, 0.2); }
      playCoin() { this.playTone(880, 'triangle', 0.1, 0.2); }
      playHeal() {
        [440, 660, 880].forEach((f, i) => {
          setTimeout(() => this.playTone(f, 'sine', 0.2, 0.25), i * 70);
        });
      }
      playBomb() { this.playTone(70, 'sawtooth', 0.6, 0.45); }
      playFreeze() {
        [900, 750, 600].forEach((f, i) => {
          setTimeout(() => this.playTone(f, 'sine', 0.25, 0.25), i * 60);
        });
      }
      playVacuum() {
        [300, 500, 750, 950].forEach((f, i) => {
          setTimeout(() => this.playTone(f, 'triangle', 0.18, 0.25), i * 50);
        });
      }
      playRockSmash() { this.playTone(110, 'square', 0.14, 0.3); }
      playLevelUp() {
        [440, 554, 659, 880].forEach((f, i) => {
          setTimeout(() => this.playTone(f, 'sine', 0.25, 0.25), i * 80);
        });
      }
      playChestShake() { this.playTone(90, 'triangle', 0.1, 0.3); }
      playChestOpen() {
        [300, 450, 600, 900].forEach((f, i) => {
          setTimeout(() => this.playTone(f, 'sine', 0.3, 0.3), i * 90);
        });
      }
      playEliteAlert() {
        [220, 290, 370, 440].forEach((f, i) => {
          setTimeout(() => this.playTone(f, 'sawtooth', 0.2, 0.35), i * 80);
        });
      }
    }
    const sound = new ProceduralSoundEngine();

