/* =========================================================================
       9. PRZECIWNICY, PASKI HP, SMUGI POCISKÓW I EKSPLOZJE
       ========================================================================= */
    function spawnEnemy(x, y, z, type = 'guard') {
      const group = new THREE.Group();
      const bodyPivot = new THREE.Group();
      group.add(bodyPivot);

      const isBoss = type === 'boss';
      const isDrone = type === 'drone';
      const maxHp = isBoss ? 160 : (isDrone ? 50 : 60);

      const flashMats = [];
      const regMat = (mat) => {
        flashMats.push({
          mat,
          baseColor: mat.color.clone(),
          baseEmissive: mat.emissive ? mat.emissive.clone() : null
        });
        return mat;
      };

      // Wyraźny kontrast względem ciemnych korytarzy (stalowo-biały pancerz + mocne akcenty)
      const darkArmorMat = regMat(new THREE.MeshStandardMaterial({
        color: isBoss ? 0x29151a : (isDrone ? 0x1e293b : 0x334155),
        metalness: 0.65,
        roughness: 0.35
      }));
      const plateMat = regMat(new THREE.MeshStandardMaterial({
        color: isBoss ? 0xb91c1c : (isDrone ? 0x94a3b8 : 0xcbd5e1),
        metalness: 0.52,
        roughness: 0.32
      }));
      const accentMat = regMat(new THREE.MeshStandardMaterial({
        color: isBoss ? 0xfbbf24 : (isDrone ? 0x38bdf8 : 0xff3b30),
        emissive: isBoss ? 0xf59e0b : (isDrone ? 0x0ea5e9 : 0xef4444),
        emissiveIntensity: 1.0,
        roughness: 0.18
      }));
      const gunMat = regMat(new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.85,
        roughness: 0.22
      }));

      // Świecąca kula ładowania / błysku lufy
      const muzzleMat = new THREE.MeshBasicMaterial({
        color: isBoss ? 0xfef08a : (isDrone ? 0x7dd3fc : 0xff6b6b),
        transparent: true,
        opacity: 0.95
      });
      const muzzleMesh = new THREE.Mesh(
        new THREE.SphereGeometry(isBoss ? 0.18 : 0.12, 10, 10),
        muzzleMat
      );
      muzzleMesh.visible = false;

      let animParts = {};

      if (isDrone) {
        // DRON BOJOWY
        const dronePivot = new THREE.Group();
        dronePivot.position.y = 1.6;
        bodyPivot.add(dronePivot);

        const hull = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 1), plateMat);
        dronePivot.add(hull);

        const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.14, 8), darkArmorMat);
        capTop.position.y = 0.28;
        dronePivot.add(capTop);

        const eyeHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.16, 12), darkArmorMat);
        eyeHousing.rotation.x = Math.PI / 2;
        eyeHousing.position.set(0, 0.02, 0.36);
        dronePivot.add(eyeHousing);

        const eyeLens = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), accentMat);
        eyeLens.position.set(0, 0.02, 0.43);
        dronePivot.add(eyeLens);

        [-1, 1].forEach(side => {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.34), darkArmorMat);
          wing.position.set(side * 0.58, 0.06, -0.04);
          wing.rotation.z = side * -0.22;
          dronePivot.add(wing);

          const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.28, 10), plateMat);
          pod.position.set(side * 0.74, -0.02, -0.04);
          dronePivot.add(pod);

          const thruster = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.11, 12), accentMat);
          thruster.rotation.x = Math.PI / 2;
          thruster.position.set(side * 0.74, -0.17, -0.04);
          dronePivot.add(thruster);
        });

        [-0.14, 0.14].forEach(bx => {
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.46, 8), gunMat);
          barrel.rotation.x = Math.PI / 2;
          barrel.position.set(bx, -0.26, 0.25);
          dronePivot.add(barrel);
        });

        muzzleMesh.position.set(0, -0.26, 0.52);
        dronePivot.add(muzzleMesh);

        const rotor = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.035, 8, 24), accentMat);
        rotor.rotation.x = Math.PI / 2;
        rotor.position.y = 0.40;
        dronePivot.add(rotor);

        animParts = { dronePivot, rotor };
      } else if (isBoss) {
        // DOWÓDCA BRAMY (CIĘŻKI EGZO-MECH, głowa na y = 2.55)
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.05, 0.44), darkArmorMat);
        legL.position.set(-0.38, 0.52, 0);
        bodyPivot.add(legL);
        const legR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.05, 0.44), darkArmorMat);
        legR.position.set(0.38, 0.52, 0);
        bodyPivot.add(legR);

        const torso = new THREE.Mesh(new THREE.BoxGeometry(1.30, 1.25, 0.74), plateMat);
        torso.position.set(0, 1.58, 0);
        bodyPivot.add(torso);

        const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.76, 0.18), darkArmorMat);
        chestPlate.position.set(0, 1.66, 0.36);
        bodyPivot.add(chestPlate);

        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), accentMat);
        core.position.set(0, 1.68, 0.48);
        bodyPivot.add(core);

        const steelTrimMat = regMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.28 }));
        [-1, 1].forEach(side => {
          const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.54, 0.80), steelTrimMat);
          pauldron.position.set(side * 0.86, 2.02, 0);
          bodyPivot.add(pauldron);

          const trim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.82), accentMat);
          trim.position.set(side * 0.86, 2.26, 0);
          bodyPivot.add(trim);

          const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.78, 10), gunMat);
          cannon.rotation.x = Math.PI / 2;
          cannon.position.set(side * 0.86, 2.38, 0.26);
          bodyPivot.add(cannon);
        });

        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.34), plateMat);
        armL.position.set(-0.84, 1.38, 0.12);
        bodyPivot.add(armL);

        const armR = new THREE.Group();
        armR.position.set(0.84, 1.62, 0.08);
        const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.34), plateMat);
        upperArm.position.y = -0.22;
        armR.add(upperArm);
        const heavyGun = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.98), gunMat);
        heavyGun.position.set(0, -0.34, 0.48);
        armR.add(heavyGun);
        const gunGlow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.76), accentMat);
        gunGlow.position.set(0, -0.24, 0.52);
        armR.add(gunGlow);
        muzzleMesh.position.set(0, -0.34, 1.02);
        armR.add(muzzleMesh);
        bodyPivot.add(armR);

        const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.48, 0.58), steelTrimMat);
        helmet.position.set(0, 2.55, 0.02);
        bodyPivot.add(helmet);

        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.15, 0.12), accentMat);
        visor.position.set(0, 2.57, 0.29);
        bodyPivot.add(visor);

        [-0.22, 0.22].forEach(hx => {
          const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), accentMat);
          horn.position.set(hx, 2.89, -0.04);
          bodyPivot.add(horn);
        });

        animParts = { legL, legR, core, armR, baseArmRotX: 0 };
      } else {
        // CYBER-STRAŻNIK (jasnostalowy pancerz na ciemnym kombinezonie, głowa na y = 1.7)
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.76, 0.24), darkArmorMat);
        legL.position.set(-0.20, 0.38, 0);
        bodyPivot.add(legL);

        const legR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.76, 0.24), darkArmorMat);
        legR.position.set(0.20, 0.38, 0);
        bodyPivot.add(legR);

        [-0.20, 0.20].forEach(lx => {
          const knee = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.09), plateMat);
          knee.position.set(lx, 0.44, 0.12);
          bodyPivot.add(knee);
        });

        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.74, 0.42), plateMat);
        torso.position.set(0, 1.12, 0);
        bodyPivot.add(torso);

        const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.16, 0.09), accentMat);
        chestCore.position.set(0, 1.18, 0.21);
        bodyPivot.add(chestCore);

        [-0.44, 0.44].forEach(sx => {
          const pad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.40), plateMat);
          pad.position.set(sx, 1.38, 0);
          bodyPivot.add(pad);
        });

        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.20), darkArmorMat);
        armL.position.set(-0.44, 1.05, 0.08);
        armL.rotation.x = -0.35;
        bodyPivot.add(armL);

        const armR = new THREE.Group();
        armR.position.set(0.44, 1.24, 0.05);
        const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.20), darkArmorMat);
        rSleeve.position.set(0, -0.14, 0.12);
        rSleeve.rotation.x = -1.1;
        armR.add(rSleeve);

        const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.68), gunMat);
        rifle.position.set(-0.04, -0.14, 0.48);
        armR.add(rifle);

        const rifleStripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.48), accentMat);
        rifleStripe.position.set(-0.04, -0.07, 0.52);
        armR.add(rifleStripe);

        muzzleMesh.position.set(-0.04, -0.14, 0.86);
        armR.add(muzzleMesh);
        bodyPivot.add(armR);

        const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.39, 0.44), plateMat);
        helmet.position.set(0, 1.70, 0);
        bodyPivot.add(helmet);

        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.13, 0.09), accentMat);
        visor.position.set(0, 1.72, 0.21);
        bodyPivot.add(visor);

        const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 6), darkArmorMat);
        antenna.position.set(-0.22, 1.92, -0.08);
        bodyPivot.add(antenna);

        animParts = { legL, legR, armR, baseArmRotX: 0 };
      }

      // Pasek zdrowia (THREE.Sprite) nad wrogiem
      const hpTex = createEnemyHpTexture(maxHp, maxHp, isBoss);
      const hpSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: hpTex, transparent: true }));
      hpSprite.scale.set(isBoss ? 2.1 : 1.4, 0.35, 1);
      hpSprite.position.set(0, isBoss ? 3.35 : 2.38, 0);
      group.add(hpSprite);

      group.position.set(x, y, z);
      scene.add(group);

      enemies.push({
        group,
        bodyPivot,
        hpSprite,
        flashMats,
        animParts,
        muzzleMesh,
        hitFlash: 0,
        staggerTimer: 0,
        chargeTimer: 0,
        recoilTimer: 0,
        x, y, z,
        baseX: x,
        hp: maxHp,
        maxHp,
        isBoss,
        isDrone,
        active: true,
        shootCooldown: 1.2 + Math.random() * 0.8,
        strafePhase: Math.random() * Math.PI * 2
      });
    }

    function updateEnemyHpBar(en) {
      if (!en.hpSprite) return;
      if (en.hpSprite.material.map) en.hpSprite.material.map.dispose();
      en.hpSprite.material.map = createEnemyHpTexture(en.hp, en.maxHp, en.isBoss);
      en.hpSprite.material.needsUpdate = true;
    }

    function spawnEnemyBoltMesh(startPos, dir, isBoss = false) {
      const boltGeo = new THREE.CylinderGeometry(isBoss ? 0.09 : 0.055, isBoss ? 0.09 : 0.055, isBoss ? 1.35 : 0.95, 8);
      boltGeo.rotateX(Math.PI / 2);
      const boltMat = new THREE.MeshBasicMaterial({ color: isBoss ? 0xfbbf24 : 0xff3b30 });
      const mesh = new THREE.Mesh(boltGeo, boltMat);
      mesh.position.copy(startPos);
      mesh.lookAt(startPos.clone().addScaledVector(dir, 10));
      scene.add(mesh);
      return mesh;
    }

    function spawnEnemyExplosion(x, y, z, isBoss = false, isDrone = false) {
      if (typeof explosionParticles === 'undefined') return;
      const count = isBoss ? 24 : 14;
      const mainColor = isBoss ? 0xf59e0b : (isDrone ? 0x38bdf8 : 0xef4444);
      const secondaryColor = isBoss ? 0xfef08a : 0xcbd5e1;

      for (let i = 0; i < count; i++) {
        const size = (isBoss ? 0.16 : 0.11) + Math.random() * 0.12;
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(size, size, size),
          new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? secondaryColor : mainColor })
        );
        const py = y + (isBoss ? 1.5 : 1.1) + (Math.random() - 0.5) * 0.8;
        mesh.position.set(x + (Math.random() - 0.5) * 0.5, py, z + (Math.random() - 0.5) * 0.5);
        scene.add(mesh);

        const ang = Math.random() * Math.PI * 2;
        const spd = 2.2 + Math.random() * (isBoss ? 7.5 : 5.2);
        explosionParticles.push({
          mesh,
          vx: Math.cos(ang) * spd,
          vy: 2.0 + Math.random() * 5.2,
          vz: Math.sin(ang) * spd,
          rx: (Math.random() - 0.5) * 10,
          ry: (Math.random() - 0.5) * 10,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8
        });
      }
    }

    function spawnCoin(x, y, z, val = 1) {
      const geo = new THREE.CylinderGeometry(0.34, 0.34, 0.08, 16);
      const mat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, y, z);
      scene.add(mesh);
      coins.push({ mesh, x, y, z, val, active: true });
    }

    function spawnTracerMesh(startPos, dir, isShotgun) {
      const tracerGeo = new THREE.CylinderGeometry(isShotgun ? 0.025 : 0.035, isShotgun ? 0.025 : 0.035, isShotgun ? 1.4 : 2.2, 8);
      tracerGeo.rotateX(Math.PI / 2);
      const tracerMat = new THREE.MeshBasicMaterial({ color: isShotgun ? 0xfbbf24 : 0x38bdf8 });
      const mesh = new THREE.Mesh(tracerGeo, tracerMat);
      mesh.position.copy(startPos).addScaledVector(dir, 0.8);
      mesh.lookAt(startPos.clone().addScaledVector(dir, 10));
      scene.add(mesh);
      return mesh;
    }
