/* =========================================================================
       5. SILNIK THREE.JS I STAN ROZGRYWKI
       ========================================================================= */
    let scene, camera, renderer, levelGroup;
    let isGameRunning = false;
    let isPaused = false;
    let lastTime = 0;
    let activeLevelId = 'prolog';
    let player = {
      x: 0, y: 1.7, z: 0,
      vx: 0, vy: 0, vz: 0,
      pitch: 0, yaw: Math.PI,
      hp: 100, maxHp: 100,
      stamina: 100, maxStamina: 100,
      isGrounded: true,
      isCrouching: false,
      isSliding: false,
      slideTimer: 0,
      airDashAvailable: true,
      meleeTimer: 0,
      meleeCooldown: 0,
      currentWeapon: 'pistol',
      weapons: {
        pistol: { name: 'Pistolet Plazmowy', icon: '🔫', ammo: 5, maxAmmo: 8, reserveAmmo: 0, reloadTime: 1.2, isReloading: false, reloadTimer: 0, mesh: null },
        shotgun: { name: 'Shotgun Bojowy', icon: '💥', ammo: 4, maxAmmo: 4, reserveAmmo: 6, reloadTime: 1.8, isReloading: false, reloadTimer: 0, mesh: null }
      },
      aimZoom: 0,
      roundCoins: 0,
      roundParts: 0,
      activeArmorMods: {}
    };

    let enemies = [];
    let projectiles = [];
    let enemyProjectiles = [];
    let explosionParticles = [];
    let coins = [];
    let ammoPickups = [];
    let medkitPickups = [];
    let colliders = [];
    let slidePipes = [];
    let killFloorY = -2.2;

    let chaseZone = { zPos: -15, speed: 4.0, active: true, mesh: null };
    let train = { xPos: -38, zPos: 205, speed: 26.0, dir: 1, mesh: null };
    let machineCoreArms = [];
    let portalRingOuter = null;
    let portalRingInner = null;

    let keys = {};
    let isAiming = false;
    let headshotsCount = 0;
    let killsCount = 0;
    let roundStartTime = 0;
    let screenShakeTimer = 0;

    function initThree() {
      const container = document.getElementById('gameContainer');
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x070d1c);
      scene.fog = new THREE.FogExp2(0x070d1c, 0.0095);

      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 800);
      camera.position.set(0, 1.7, 0);
      scene.add(camera);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;
      renderer.outputEncoding = THREE.sRGBEncoding;
      container.appendChild(renderer.domElement);

      const ambient = new THREE.AmbientLight(0x93c5fd, 0.58);
      scene.add(ambient);

      const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x1e293b, 0.55);
      scene.add(hemiLight);

      const dirLight = new THREE.DirectionalLight(0xf8fafc, 0.9);
      dirLight.position.set(14, 38, 22);
      scene.add(dirLight);

      levelGroup = new THREE.Group();
      scene.add(levelGroup);

      buildWeaponModels();
      loadLevelGeometry(metaState.tutorialCompleted ? metaState.selectedLevel : 'prolog');

      window.addEventListener('resize', onWindowResize);
      setupInputListeners();
    }

    function onWindowResize() {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function buildWeaponModels() {
      // Pistolet Plazmowy FPP
      const pistolGroup = new THREE.Group();
      const pBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.11, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 })
      );
      pistolGroup.add(pBody);

      const pBarrel = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.04, 0.28),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      );
      pBarrel.position.set(0, 0.045, -0.02);
      pistolGroup.add(pBarrel);

      pistolGroup.position.set(0.28, -0.24, -0.55);
      camera.add(pistolGroup);
      player.weapons.pistol.mesh = pistolGroup;

      // Shotgun Bojowy FPP
      const shotgunGroup = new THREE.Group();
      const sBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.13, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x311042, metalness: 0.6, roughness: 0.4 })
      );
      shotgunGroup.add(sBody);

      const sCore = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.05, 0.50),
        new THREE.MeshBasicMaterial({ color: 0xa855f7 })
      );
      sCore.position.set(0, 0.05, -0.05);
      shotgunGroup.add(sCore);

      shotgunGroup.position.set(0.28, -0.24, -0.55);
      shotgunGroup.visible = false;
      camera.add(shotgunGroup);
      player.weapons.shotgun.mesh = shotgunGroup;
    }


/* =========================================================================
       8. LOGIKA PODŁOŻA I KOLIZJI
       ========================================================================= */
    function getFloorHeightAt(x, z, currentFootY = 0) {
      if (activeLevelId === 'level1') return 0.0;

      // Przepaść 1: Sektor 2, lewa odnoga (68.0 - 73.5 m)
      if (x < -0.8 && z > 68.0 && z < 73.5) {
        return -10.0;
      }

      // Przepaść 2: Sektor 5, tunel techniczny (269.0 - 273.5 m)
      if (z > 269.0 && z < 273.5) {
        return -10.0;
      }

      // Sektor 4: Kładka /-\ przy ścianie (x: 4.1 - 7.9, z: 182 - 226)
      if (z >= 182 && z <= 226 && x >= 4.1 && x <= 7.9) {
        let deckY = 0.0;
        if (z < 197) deckY = ((z - 182) / 15) * 4.2;
        else if (z <= 213) deckY = 4.2;
        else deckY = ((226 - z) / 13) * 4.2;

        if (currentFootY >= deckY - 1.1) {
          return deckY;
        }
      }
      return 0.0;
    }

    function resolveHorizontalCollisions(nx, nz, footY) {
      const r = 0.45;
      let outX = nx, outZ = nz;
      for (const b of colliders) {
        if (footY + 1.5 > b.minY && footY + 0.1 < b.maxY) {
          if (outX + r > b.minX && outX - r < b.maxX && outZ + r > b.minZ && outZ - r < b.maxZ) {
            const overlapL = (outX + r) - b.minX;
            const overlapR = b.maxX - (outX - r);
            const overlapF = (outZ + r) - b.minZ;
            const overlapB = b.maxZ - (outZ - r);
            const minOv = Math.min(overlapL, overlapR, overlapF, overlapB);
            if (minOv === overlapL) outX = b.minX - r;
            else if (minOv === overlapR) outX = b.maxX + r;
            else if (minOv === overlapF) outZ = b.minZ - r;
            else if (minOv === overlapB) outZ = b.maxZ + r;
          }
        }
      }
      return { x: outX, z: outZ };
    }


/* =========================================================================
       12. PĘTLA RENDEROWANIA
       ========================================================================= */
    function sanitizeSceneMaterials() {
      if (!scene) return;
      scene.traverse(obj => {
        if (!obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(mat => {
          ['map', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'normalMap', 'alphaMap'].forEach(slot => {
            const tex = mat[slot];
            if (tex && (!tex.matrix || !tex.matrix.elements)) {
              mat[slot] = null;
              mat.needsUpdate = true;
            }
          });
        });
      });
    }

    function animate(time) {
      requestAnimationFrame(animate);
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      if (isGameRunning && !isPaused) {
        updateGame(dt);
      } else if (!isGameRunning && camera) {
        camera.position.set(Math.sin(time * 0.00045) * 7, 3.8, 12 + Math.cos(time * 0.00045) * 6);
        camera.lookAt(0, 1.4, 30);
      }

      if (renderer && scene && camera) {
        sanitizeSceneMaterials();
        renderer.render(scene, camera);
      }
    }
