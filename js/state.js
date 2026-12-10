    /* ==========================================================================
       GAME STATE & GLOBAL CONSTANTS
       ========================================================================== */
    const STATE = {
      MENU: 'MENU',
      PLAYING: 'PLAYING',
      LEVELUP: 'LEVELUP',
      GAMEOVER: 'GAMEOVER',
      SHOP: 'SHOP',
      HERO_SELECT: 'HERO_SELECT'
    };

    let currentState = STATE.MENU;
    let canvas = document.getElementById('gameCanvas');
    let ctx = canvas.getContext('2d');
    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;

    function resizeCanvas() {
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
      canvas.width = viewportWidth;
      canvas.height = viewportHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

