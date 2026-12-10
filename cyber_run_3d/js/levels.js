/* =========================================================================
       7. BUDOWA POZIOMÓW (PROLOG 0-405 M ORAZ POZIOM 1 - CZYSTA PODŁOGA)
       ========================================================================= */
    function addStaticBox(w, h, d, x, y, z, mat, hasCollision = true) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      levelGroup.add(mesh);
      if (hasCollision) {
        colliders.push({
          minX: x - w / 2, maxX: x + w / 2,
          minY: y - h / 2, maxY: y + h / 2,
          minZ: z - d / 2, maxZ: z + d / 2
        });
      }
      return mesh;
    }

    function addNeonSign(x, y, z, title, sub, color) {
      const tex = createSignTexture(title, sub, color);
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 1.05),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
      );
      sign.position.set(x, y, z);
      sign.rotation.y = Math.PI;
      levelGroup.add(sign);
    }

    function clearLevelScene() {
      if (levelGroup) {
        while (levelGroup.children.length > 0) {
          levelGroup.remove(levelGroup.children[0]);
        }
      }
      coins.forEach(c => { if (c.mesh) scene.remove(c.mesh); });
      coins = [];
      ammoPickups.forEach(a => { if (a.mesh) scene.remove(a.mesh); });
      ammoPickups = [];
      medkitPickups.forEach(m => { if (m.mesh) scene.remove(m.mesh); });
      medkitPickups = [];
      enemies.forEach(en => { if (en.group) scene.remove(en.group); });
      enemies = [];
      projectiles.forEach(p => { if (p.mesh) scene.remove(p.mesh); });
      projectiles = [];
      enemyProjectiles.forEach(ep => { if (ep.mesh) scene.remove(ep.mesh); });
      enemyProjectiles = [];
      if (typeof explosionParticles !== 'undefined') {
        explosionParticles.forEach(pt => { if (pt.mesh) scene.remove(pt.mesh); });
        explosionParticles = [];
      }

      colliders = [];
      slidePipes = [];
      machineCoreArms = [];
      portalRingOuter = null;
      portalRingInner = null;
      chaseZone.mesh = null;
      train.mesh = null;
    }

    function loadLevelGeometry(levelId) {
      activeLevelId = levelId || 'prolog';
      clearLevelScene();
      if (activeLevelId === 'level1') {
        buildLevel1Floor();
      } else {
        buildLevel();
      }
    }

    function buildLevel1Floor() {
      chaseZone.active = false;
      const floorTex = createGridTexture();
      floorTex.wrapS = THREE.RepeatWrapping;
      floorTex.wrapT = THREE.RepeatWrapping;
      floorTex.repeat.set(16, 40);
      floorTex.updateMatrix();

      const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 });
      const borderMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

      // Szeroka, czysta podłoga do swobodnego chodzenia (32m szerokości x 120m długości)
      addStaticBox(32, 1, 120, 0, -0.5, 50, floorMat, false);

      // Niskie obramowania graniczne, żeby gracz nie spadł poza płytę
      addStaticBox(1, 3.5, 120, -16.5, 1.25, 50, wallMat, true);
      addStaticBox(1, 3.5, 120, 16.5, 1.25, 50, wallMat, true);
      addStaticBox(34, 3.5, 1, 0, 1.25, -10.5, wallMat, true);
      addStaticBox(34, 3.5, 1, 0, 1.25, 110.5, wallMat, true);

      // Delikatne neonowe linie na krawędziach podłogi
      addStaticBox(0.18, 0.08, 120, -15.8, 0.05, 50, borderMat, false);
      addStaticBox(0.18, 0.08, 120, 15.8, 0.05, 50, borderMat, false);

      addNeonSign(0, 3.4, 14, 'POZIOM 1 // NOWY SEKTOR', 'CZYSTA PLATFORMA TESTOWA', '#22d3ee');
    }

    function buildLevel() {
      chaseZone.active = true;
      colliders = [];
      slidePipes = [];
      machineCoreArms = [];

      const floorMat = new THREE.MeshStandardMaterial({ map: createGridTexture(), roughness: 0.8 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
      const hazardStripeMat = new THREE.MeshStandardMaterial({ map: createHazardTexture(), roughness: 0.6 });
      const contBlueMat = new THREE.MeshStandardMaterial({ map: createContainerTexture('#0369a1'), roughness: 0.6 });
      const contOrangeMat = new THREE.MeshStandardMaterial({ map: createContainerTexture('#b45309'), roughness: 0.6 });
      const crateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });

      // SEKTOR 1: DOKI STARTOWE (-12 - 45 m, przedłużona strefa startowa bez dziury z tyłu)
      addStaticBox(10, 1, 57, 0, -0.5, 16.5, floorMat, false);
      addStaticBox(1, 6, 57, -5.5, 2.5, 16.5, wallMat, true);
      addStaticBox(1, 6, 57, 5.5, 2.5, 16.5, wallMat, true);
      addStaticBox(1.8, 1.5, 1.8, -2.2, 0.75, 18, crateMat, true);
      addStaticBox(1.8, 1.5, 1.8, 2.2, 0.75, 30, crateMat, true);

      // Ściany przejściowe na 45 m (zamykają prześwit między szerokością 10 m a 16 m)
      addStaticBox(4.0, 6, 1, -7.0, 2.5, 45, wallMat, true);
      addStaticBox(4.0, 6, 1, 7.0, 2.5, 45, wallMat, true);

      // SEKTOR 2: ROZWIDLENIE I (45 - 105 m)
      addNeonSign(-3.8, 3.2, 48.5, '<< SKRÓT: MONETY 5x', 'PRZESKOCZ PRZEPAŚĆ Z KWASEM!', '#22c55e');
      addNeonSign(3.8, 3.2, 48.5, 'BEZPIECZNA TRASA >>', 'OSŁONY + STRAŻNIK', '#38bdf8');

      // Podłoga rozwidlenia: prawa strona + środek ciągłe, lewa ma prawdziwą przepaść z kwasem (68 - 73.5 m)
      const acidMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.85 });
      addStaticBox(8.8, 1, 60, 3.6, -0.5, 75, floorMat, false);       // Prawa odnoga + pas środkowy
      addStaticBox(7.2, 1, 23, -4.4, -0.5, 56.5, floorMat, false);    // Lewa przed przepaścią (45 - 68 m)
      addStaticBox(7.2, 1, 31.5, -4.4, -0.5, 89.25, floorMat, false); // Lewa za przepaścią (73.5 - 105 m)

      // Ostrzegawcze krawędzie i świecący kwas w przepaści (68 - 73.5 m)
      addStaticBox(7.2, 0.12, 0.7, -4.4, 0.02, 67.65, hazardStripeMat, false);
      addStaticBox(7.2, 0.12, 0.7, -4.4, 0.02, 73.85, hazardStripeMat, false);
      addStaticBox(7.2, 2.6, 0.4, -4.4, -1.6, 68.0, wallMat, false);
      addStaticBox(7.2, 2.6, 0.4, -4.4, -1.6, 73.5, wallMat, false);
      addStaticBox(7.2, 0.2, 5.5, -4.4, -2.15, 70.75, acidMat, false);

      // Ściany zewnętrzne rozwidlenia
      addStaticBox(1, 6, 60, -8.5, 2.5, 75, wallMat, true);
      addStaticBox(1, 6, 60, 8.5, 2.5, 75, wallMat, true);
      // Centralna ściana rozdzielająca dwie ścieżki
      addStaticBox(1.6, 5.5, 52, 0, 2.25, 75, wallMat, true);

      // Osłony prawej odnogi
      addStaticBox(1.8, 1.5, 1.8, 3.2, 0.75, 62, crateMat, true);
      addStaticBox(1.8, 1.5, 1.8, 5.6, 0.75, 82, crateMat, true);

      // Ściany przejściowe na 105 m (zamykają prześwit między szerokością 16 m a 12 m)
      addStaticBox(3.0, 6, 1, -7.5, 2.5, 105, wallMat, true);
      addStaticBox(3.0, 6, 1, 7.5, 2.5, 105, wallMat, true);

      // SEKTOR 3: ALEJA KONTENEROWA (105 - 170 m)
      addStaticBox(12, 1, 65, 0, -0.5, 137.5, floorMat, false);
      addStaticBox(1, 6, 65, -6.5, 2.5, 137.5, wallMat, true);
      addStaticBox(1, 6, 65, 6.5, 2.5, 137.5, wallMat, true);

      addStaticBox(2.8, 3.0, 7.0, -2.5, 1.5, 120, contBlueMat, true);
      addStaticBox(2.8, 3.0, 7.0, 2.5, 1.5, 138, contOrangeMat, true);
      addStaticBox(2.8, 3.0, 7.0, -2.2, 1.5, 155, contBlueMat, true);
      addStaticBox(1.8, 1.5, 1.8, 2.5, 0.75, 118, crateMat, true);
      addStaticBox(1.8, 1.5, 1.8, -2.5, 0.75, 138, crateMat, true);

      // SEKTOR 4: STACJA KOLEJOWA & KŁADKA /-\ (170 - 230 m)
      buildTrainStationClassic(floorMat, wallMat, hazardStripeMat);

      // SEKTOR 5: TUNEL RUROCIĄGÓW & SZCZELINA (230 - 300 m)
      buildTunnelClassic(floorMat, wallMat, hazardStripeMat);

      // SEKTOR 6: HALA MASZYN Z WIRUJĄCYM RDZENIEM (300 - 370 m)
      buildMachineCoreClassic(floorMat, wallMat, crateMat);

      // SEKTOR 7: BRAMA EWAKUACYJNA (370 - 405 m)
      buildVictoryGateClassic(floorMat, wallMat, crateMat);

      // Czerwona Strefa Pościgu
      const czGeo = new THREE.PlaneGeometry(34, 22);
      const czMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
      chaseZone.mesh = new THREE.Mesh(czGeo, czMat);
      chaseZone.mesh.position.set(0, 6, chaseZone.zPos);
      levelGroup.add(chaseZone.mesh);

      // Pociąg poprzeczny (Z = 205 m)
      const trainGroup = new THREE.Group();
      const trainBody = new THREE.Mesh(
        new THREE.BoxGeometry(24, 3.1, 4.4),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.75, roughness: 0.25 })
      );
      trainGroup.add(trainBody);
      const trainStripe = new THREE.Mesh(
        new THREE.BoxGeometry(24.1, 0.4, 4.5),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      trainStripe.position.y = 0.5;
      trainGroup.add(trainStripe);
      trainGroup.position.set(train.xPos, 1.55, train.zPos);
      levelGroup.add(trainGroup);
      train.mesh = trainGroup;

      // Wieżowce i przęsła tła
      const skyTex = createSkyscraperTexture();
      for (let i = 0; i < 22; i++) {
        const h = 55 + Math.random() * 85;
        const bMesh = new THREE.Mesh(
          new THREE.BoxGeometry(16, h, 16),
          new THREE.MeshBasicMaterial({ map: skyTex })
        );
        const side = i % 2 === 0 ? 1 : -1;
        bMesh.position.set(side * (26 + Math.random() * 28), h / 2 - 12, i * 20);
        levelGroup.add(bMesh);
      }

      spawnLevelPickups();
      spawnAllLevelEnemies();
      if (typeof applySpaceKitToProlog === 'function') {
        applySpaceKitToProlog(levelGroup);
      }
    }

    function buildTrainStationClassic(floorMat, wallMat, hazardStripeMat) {
      const bridgeX = 6.0; // Kładka przysunięta równo do ściany bocznej
      const bridgeW = 3.6;
      addStaticBox(16, 1, 60, 0, -0.5, 200, floorMat, false);

      // Ściany stacji przed i za torowiskiem (Z = 205, prześwit tunelu Z: 201 - 209)
      addStaticBox(1, 7, 31, -8.5, 3, 185.5, wallMat, true);
      addStaticBox(1, 7, 31, 8.5, 3, 185.5, wallMat, true);
      addStaticBox(1, 7, 21, -8.5, 3, 219.5, wallMat, true);
      addStaticBox(1, 7, 21, 8.5, 3, 219.5, wallMat, true);

      // Ściany przejściowe łączące szerokość stacji z Sektorem 3 (170m) i tunelem Sektora 5 (230m)
      addStaticBox(2.5, 7, 1, -7.25, 3, 170, wallMat, true);
      addStaticBox(2.5, 7, 1, 7.25, 3, 170, wallMat, true);
      addStaticBox(4.0, 7, 1, -6.5, 3, 230, wallMat, true);
      addStaticBox(4.0, 7, 1, 6.5, 3, 230, wallMat, true);

      // Nadproża ścian nad wlotami tuneli kolejowych
      addStaticBox(1, 2.5, 8, -8.5, 5.25, 205, wallMat, true);
      addStaticBox(1, 2.5, 8, 8.5, 5.25, 205, wallMat, true);

      // Zabudowane, ciemne tunele kolejowe po obu stronach (pociąg wyjeżdża i znika wewnątrz tuneli)
      const tunnelDarkMat = new THREE.MeshBasicMaterial({ color: 0x02040a });
      const tunnelFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
      [-1, 1].forEach(side => {
        const tx = side * 24;
        // Ściany boczne, sufit, podłoga i zamknięty koniec tunelu
        addStaticBox(32, 0.6, 8, tx, 4.1, 205, tunnelFrameMat, false);
        addStaticBox(32, 0.6, 8, tx, -0.3, 205, tunnelFrameMat, false);
        addStaticBox(32, 4.6, 0.6, tx, 2.0, 201.0, tunnelDarkMat, false);
        addStaticBox(32, 4.6, 0.6, tx, 2.0, 209.0, tunnelDarkMat, false);
        addStaticBox(0.8, 4.6, 8.4, side * 39.5, 2.0, 205, tunnelDarkMat, false);

        // Ostrzegawcza rama wlotu tunelu
        addStaticBox(0.5, 0.45, 7.6, side * 8.1, 3.85, 205, hazardStripeMat, false);
        // Niewidzialna bariera kolizyjna dla gracza przy wlocie tunelu
        colliders.push({
          minX: side * 8.5 - 0.5, maxX: side * 8.5 + 0.5,
          minY: 0, maxY: 6,
          minZ: 201, maxZ: 209
        });
      });

      // Tory kolejowe w poprzek na Z = 205 (ciągnące się w głąb obu tuneli)
      addStaticBox(76, 0.12, 0.25, 0, 0.06, 203.6, hazardStripeMat, false);
      addStaticBox(76, 0.12, 0.25, 0, 0.06, 206.4, hazardStripeMat, false);

      addNeonSign(bridgeX, 3.8, 178, 'STACJA: KŁADKA / - \\', 'BEZPIECZNE PRZEJŚCIE GÓRĄ', '#f59e0b');

      const deckMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
      const railMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      // Rampa wejściowa: 182 - 197 m (15m), Pomost: 197 - 213 m (16m), Rampa zejściowa: 213 - 226 m (13m)
      const upLenZ = 15;
      const downLenZ = 13;
      const upAngle = Math.atan2(4.2, upLenZ);
      const downAngle = Math.atan2(4.2, downLenZ);
      const upSlopeLen = Math.hypot(upLenZ, 4.2);
      const downSlopeLen = Math.hypot(downLenZ, 4.2);
      const halfRail = bridgeW / 2 - 0.1;

      // Rampa wejściowa (182 - 197 m)
      const rampUp = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.35, upSlopeLen), deckMat);
      rampUp.position.set(bridgeX, 2.1, 189.5);
      rampUp.rotation.x = -upAngle;
      levelGroup.add(rampUp);

      [-halfRail, halfRail].forEach(bx => {
        const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, upSlopeLen), railMat);
        rRail.position.set(bridgeX + bx, 2.65, 189.5);
        rRail.rotation.x = -upAngle;
        levelGroup.add(rRail);
      });

      // Środkowy pomost kładki (197 - 213 m, wysokość 4.2 m)
      const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.35, 16), deckMat);
      bridgeTop.position.set(bridgeX, 4.2, 205);
      levelGroup.add(bridgeTop);

      [-halfRail, halfRail].forEach(bx => {
        const bRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 16), railMat);
        bRail.position.set(bridgeX + bx, 4.75, 205);
        levelGroup.add(bRail);
        // Barierka kolizyjna tylko na poziomie górnego pomostu (nie blokuje przejścia dołem)
        colliders.push({
          minX: bridgeX + bx - 0.12, maxX: bridgeX + bx + 0.12,
          minY: 4.1, maxY: 5.8,
          minZ: 197, maxZ: 213
        });
      });

      // Filary wsporcze kładki (równo pod spodem pomostu, nie wystają ponad podłogę)
      [197.4, 212.6].forEach(pz => {
        [-1.6, 1.6].forEach(px => {
          addStaticBox(0.38, 4.0, 0.38, bridgeX + px, 2.0, pz, wallMat, true);
        });
      });

      // Rampa zejściowa (213 - 226 m, zostawia 4 m przejścia do tunelu na 230 m)
      const rampDown = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.35, downSlopeLen), deckMat);
      rampDown.position.set(bridgeX, 2.1, 219.5);
      rampDown.rotation.x = downAngle;
      levelGroup.add(rampDown);

      [-halfRail, halfRail].forEach(bx => {
        const dRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, downSlopeLen), railMat);
        dRail.position.set(bridgeX + bx, 2.65, 219.5);
        dRail.rotation.x = downAngle;
        levelGroup.add(dRail);
      });

      // Widoczne stopnie świetlne na powierzchni obu ramp
      const stepMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
      for (let i = 1; i <= 13; i++) {
        const f = i / 14;
        const stepUp = new THREE.Mesh(new THREE.BoxGeometry(bridgeW - 0.3, 0.08, 0.3), stepMat);
        stepUp.position.set(bridgeX, f * 4.2 + 0.19, 182 + f * upLenZ);
        levelGroup.add(stepUp);

        const stepDown = new THREE.Mesh(new THREE.BoxGeometry(bridgeW - 0.3, 0.08, 0.3), stepMat);
        stepDown.position.set(bridgeX, (1 - f) * 4.2 + 0.19, 213 + f * downLenZ);
        levelGroup.add(stepDown);
      }
    }

    function buildTunnelClassic(floorMat, wallMat, hazardStripeMat) {
      // Podłoga tunelu z prawdziwą szczeliną z kwasem (269 - 273.5 m)
      const acidMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.85 });
      addStaticBox(9, 1, 39, 0, -0.5, 249.5, floorMat, false);    // 230 - 269 m
      addStaticBox(9, 1, 26.5, 0, -0.5, 286.75, floorMat, false); // 273.5 - 300 m

      // Ostrzegawcze krawędzie i świecący kwas w szczelinie
      addStaticBox(9, 0.12, 0.7, 0, 0.02, 268.65, hazardStripeMat, false);
      addStaticBox(9, 0.12, 0.7, 0, 0.02, 273.85, hazardStripeMat, false);
      addStaticBox(9, 2.6, 0.4, 0, -1.6, 269.0, wallMat, false);
      addStaticBox(9, 2.6, 0.4, 0, -1.6, 273.5, wallMat, false);
      addStaticBox(9, 0.2, 4.5, 0, -2.15, 271.25, acidMat, false);

      addStaticBox(1, 5.5, 70, -5.0, 2.25, 265, wallMat, true);
      addStaticBox(1, 5.5, 70, 5.0, 2.25, 265, wallMat, true);

      addNeonSign(0, 3.6, 241, 'TUNEL TECHNICZNY', 'WŚLIZG [C] POD RURAMI LUB SKOK!', '#22d3ee');
      addNeonSign(0, 3.6, 266, 'UWAGA: KWAS!', 'PRZESKOCZ SZCZELINĘ [SPACJA]', '#22c55e');

      const pipeGeo = new THREE.CylinderGeometry(0.28, 0.28, 9, 16);
      const pipeMat = new THREE.MeshStandardMaterial({ map: hazardStripeMat, roughness: 0.4 });
      [246, 258, 284].forEach(zPos => {
        const pipe = new THREE.Mesh(pipeGeo, pipeMat);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0, 1.32, zPos);
        levelGroup.add(pipe);
        // minY: 1.04 (kucanie 0.95 przechodzi dołem), maxY: 1.56 (skok 1.76 przechodzi górą!)
        slidePipes.push({ z: zPos, minY: 1.04, maxY: 1.56 });
      });
    }

    function buildMachineCoreClassic(floorMat, wallMat, crateMat) {
      addStaticBox(20, 1, 70, 0, -0.5, 335, floorMat, false);
      addStaticBox(1, 6.5, 70, -10.5, 2.75, 335, wallMat, true);
      addStaticBox(1, 6.5, 70, 10.5, 2.75, 335, wallMat, true);

      // Ściany przejściowe na 300 m (tunel 9 m ➔ hala 20 m)
      addStaticBox(6.5, 6.5, 1, -7.75, 2.75, 300, wallMat, true);
      addStaticBox(6.5, 6.5, 1, 7.75, 2.75, 300, wallMat, true);

      addNeonSign(0, 3.8, 304, 'HALA REAKTORA', 'OMIJAJ WIRNIK BOKAMI << >>', '#ef4444');

      // Otwarta arena bez bocznych ścian działowych
      // Kolumna reaktora
      const coreHub = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 6.5, 20),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.5 })
      );
      coreHub.position.set(0, 3.25, 335);
      levelGroup.add(coreHub);

      // Wirujące ramiona kinetyczne
      const armMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.7 });
      const arm1 = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.55, 0.55), armMat);
      arm1.position.set(0, 1.15, 335);
      levelGroup.add(arm1);
      machineCoreArms.push(arm1);

      const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 10.2), armMat);
      arm2.position.set(0, 1.15, 335);
      levelGroup.add(arm2);
      machineCoreArms.push(arm2);

      addStaticBox(1.8, 1.5, 1.8, -7.8, 0.75, 322, crateMat, true);
      addStaticBox(1.8, 1.5, 1.8, 7.8, 0.75, 348, crateMat, true);
    }

    function buildVictoryGateClassic(floorMat, wallMat, crateMat) {
      // Ściany przejściowe na 370 m (hala 20 m ➔ brama 12 m)
      addStaticBox(5.0, 7, 1, -8.5, 3.0, 370, wallMat, true);
      addStaticBox(5.0, 7, 1, 8.5, 3.0, 370, wallMat, true);

      addStaticBox(12, 1, 45, 0, -0.5, 392.5, floorMat, false);
      addStaticBox(1, 7, 45, -6.5, 3.0, 392.5, wallMat, true);
      addStaticBox(1, 7, 45, 6.5, 3.0, 392.5, wallMat, true);
      // Ściana zamykająca za portalem (żeby nie było widać pustki)
      addStaticBox(14, 7, 1, 0, 3.0, 415, wallMat, true);

      addStaticBox(1.8, 1.5, 1.8, -2.5, 0.75, 380, crateMat, true);
      addStaticBox(1.8, 1.5, 1.8, 2.5, 0.75, 384, crateMat, true);

      portalRingOuter = new THREE.Mesh(
        new THREE.TorusGeometry(3.6, 0.35, 16, 40),
        new THREE.MeshBasicMaterial({ color: 0x10b981 })
      );
      portalRingOuter.position.set(0, 3.6, 405);
      levelGroup.add(portalRingOuter);

      portalRingInner = new THREE.Mesh(
        new THREE.TorusGeometry(2.6, 0.2, 16, 32),
        new THREE.MeshBasicMaterial({ color: 0x34d399 })
      );
      portalRingInner.position.set(0, 3.6, 405);
      levelGroup.add(portalRingInner);
    }

    function spawnLevelPickups() {
      coins.forEach(c => { if (c.mesh) scene.remove(c.mesh); });
      coins = [];
      ammoPickups.forEach(a => { if (a.mesh) scene.remove(a.mesh); });
      ammoPickups = [];
      medkitPickups.forEach(m => { if (m.mesh) scene.remove(m.mesh); });
      medkitPickups = [];

      // Monety
      for (let z = 8; z <= 38; z += 6) spawnCoin(0, 0.7, z, 1);
      spawnCoin(-4.4, 1.0, 68.5, 5);
      spawnCoin(-4.4, 1.2, 71.0, 5);
      spawnCoin(-4.4, 1.0, 73.5, 5);
      for (let z = 55; z <= 95; z += 10) spawnCoin(4.4, 0.7, z, 2);
      for (let z = 112; z <= 164; z += 8) {
        spawnCoin(z % 16 === 0 ? 3.2 : -3.2, 0.7, z, 2);
      }
      for (let z = 184; z <= 224; z += 3.5) {
        let cy = 0.75;
        if (z < 197) cy = ((z - 182) / 15) * 4.2 + 0.85;
        else if (z <= 213) cy = 4.2 + 0.85;
        else cy = ((226 - z) / 13) * 4.2 + 0.85;
        spawnCoin(6.0, cy, z, 5);
      }
      [246, 258, 284].forEach(zPos => spawnCoin(0, 0.5, zPos, 3));
      for (let z = 315; z <= 355; z += 8) {
        spawnCoin(-7.8, 0.7, z, 3);
        spawnCoin(7.8, 0.7, z, 3);
      }

      // Ogniwa Amunicji rozmieszczone na trasie
      spawnAmmoPickup(0, 0.65, 24, 4, 2);
      spawnAmmoPickup(-4.4, 0.65, 60, 4, 2);
      spawnAmmoPickup(4.4, 0.65, 70, 4, 2);
      spawnAmmoPickup(2.2, 0.65, 120, 4, 2);
      spawnAmmoPickup(-2.2, 0.65, 146, 4, 2);
      spawnAmmoPickup(6.0, 4.95, 205, 5, 2);
      spawnAmmoPickup(0, 0.65, 252, 4, 2);
      spawnAmmoPickup(-7.8, 0.65, 330, 4, 2);
      spawnAmmoPickup(7.8, 0.65, 330, 4, 2);
      spawnAmmoPickup(0, 0.65, 374, 6, 3);

      // Pojemniki regeneracyjne (+15 HP) w kluczowych punktach trasy
      spawnMedkitPickup(0, 0.72, 134, 15);
      spawnMedkitPickup(0, 0.72, 275, 15);
      spawnMedkitPickup(-2.5, 0.72, 376, 15);
    }

    function spawnMedkitPickup(x, y, z, healAmt = 15) {
      const group = new THREE.Group();

      // Obudowa pojemnika medycznego
      const caseMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.42, 0.34),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.35, roughness: 0.3 })
      );
      group.add(caseMesh);

      // Ciemna ramka ochronna
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 });
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.07, 0.38), trimMat);
      topBar.position.y = 0.21;
      group.add(topBar);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.07, 0.38), trimMat);
      botBar.position.y = -0.21;
      group.add(botBar);

      // Świecący szmaragdowy krzyż (+) po obu stronach pojemnika
      const crossMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
      [0.175, -0.175].forEach(cz => {
        const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 0.02), crossMat);
        vBar.position.z = cz;
        group.add(vBar);
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.02), crossMat);
        hBar.position.z = cz;
        group.add(hBar);
      });

      // Subtelny pierścień energetyczny pod pojemnikiem
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.42, 20),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = -0.35;
      group.add(halo);

      group.position.set(x, y, z);
      scene.add(group);
      medkitPickups.push({ mesh: group, x, y, z, healAmt, active: true });
    }

    function spawnAmmoPickup(x, y, z, pistolAmt = 4, shotgunAmt = 2) {
      const group = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.52, 12),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.7, metalness: 0.5, roughness: 0.2 })
      );
      group.add(core);

      const capMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 });
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 12), capMat);
      topCap.position.y = 0.26;
      group.add(topCap);

      const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 12), capMat);
      botCap.position.y = -0.26;
      group.add(botCap);

      group.position.set(x, y, z);
      scene.add(group);
      ammoPickups.push({ mesh: group, x, y, z, pistolAmt, shotgunAmt, active: true });
    }

    function spawnAllLevelEnemies() {
      enemies.forEach(en => { if (en.group) scene.remove(en.group); });
      enemies = [];

      spawnEnemy(0, 0, 36, 'guard');
      spawnEnemy(4.4, 0, 76, 'guard');
      spawnEnemy(-2.2, 0, 128, 'guard');
      spawnEnemy(2.4, 0, 152, 'guard');
      spawnEnemy(0, 0, 260, 'drone');
      spawnEnemy(-7.8, 0, 338, 'guard');
      spawnEnemy(7.8, 0, 338, 'guard');
      spawnEnemy(0, 0, 392, 'boss');
    }
