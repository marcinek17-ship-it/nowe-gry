/* =========================================================================
       6B. LOADER MODELI 3D KENNEY (MODULAR SPACE KIT .GLB)
       ========================================================================= */
    const SPACE_KIT_BASE_PATH = 'assets/models/space/';
    const SPACE_KIT_MANIFEST = {
      gate: 'gate.glb',
      wall: 'template-wall.glb',
      wallDetail: 'template-wall-detail-a.glb',
      floorDetail: 'template-floor-detail.glb',
      pillar: 'template-detail.glb',
      cables: 'cables.glb'
    };

    const spaceKitAssets = {
      models: {},
      loaded: false,
      loading: false,
      failedProtocol: false
    };

    function preloadSpaceKitAssets() {
      if (spaceKitAssets.loaded || spaceKitAssets.loading) return;

      if (window.location.protocol === 'file:') {
        spaceKitAssets.failedProtocol = true;
        console.info('[SpaceKit] Wykryto tryb file:// — uruchom grę przez start.bat, aby wczytać modele 3D Kenney (.glb).');
        return;
      }

      if (typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') {
        console.warn('[SpaceKit] Brak THREE.GLTFLoader — pomijam modele .glb.');
        return;
      }

      spaceKitAssets.loading = true;
      const loader = new THREE.GLTFLoader();
      const entries = Object.entries(SPACE_KIT_MANIFEST);
      let doneCount = 0;

      entries.forEach(([key, fileName]) => {
        loader.load(
          SPACE_KIT_BASE_PATH + fileName,
          (gltf) => {
            const root = gltf.scene;
            root.traverse((child) => {
              if (child.isMesh && child.material) {
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach((m) => {
                  if (m.roughness !== undefined) m.roughness = Math.min(0.85, m.roughness);
                  if (m.metalness !== undefined) m.metalness = Math.min(0.45, m.metalness);
                });
              }
            });
            spaceKitAssets.models[key] = root;
            doneCount++;
            if (doneCount === entries.length) {
              spaceKitAssets.loading = false;
              spaceKitAssets.loaded = true;
              if (activeLevelId === 'prolog' && levelGroup) {
                applySpaceKitToProlog(levelGroup);
              }
            }
          },
          undefined,
          (err) => {
            console.warn(`[SpaceKit] Nie udało się wczytać ${fileName}:`, err);
            doneCount++;
            if (doneCount === entries.length) {
              spaceKitAssets.loading = false;
              spaceKitAssets.loaded = Object.keys(spaceKitAssets.models).length > 0;
              if (spaceKitAssets.loaded && activeLevelId === 'prolog' && levelGroup) {
                applySpaceKitToProlog(levelGroup);
              }
            }
          }
        );
      });
    }

    function placeSpaceModel(parent, key, x, y, z, rotY = 0, sx = 1, sy = 1, sz = 1) {
      const proto = spaceKitAssets.models[key];
      if (!proto) return null;
      const clone = proto.clone(true);
      clone.position.set(x, y, z);
      clone.rotation.y = rotY;
      clone.scale.set(sx, sy, sz);
      parent.add(clone);
      return clone;
    }

    function lineCorridorWalls(parent, zStart, zEnd, innerHalfW, scaleY = 1.42) {
      let idx = 0;
      for (let z = zStart + 2; z <= zEnd - 1.5; z += 4) {
        const key = (idx % 3 === 1 && spaceKitAssets.models.wallDetail) ? 'wallDetail' : 'wall';
        // Lewa ściana (front skierowany w +X, do wnętrza korytarza)
        placeSpaceModel(parent, key, -innerHalfW - 0.02, 0, z, Math.PI / 2, 1, scaleY, 1);
        // Prawa ściana (front skierowany w -X, do wnętrza korytarza)
        placeSpaceModel(parent, key, innerHalfW + 0.02, 0, z, -Math.PI / 2, 1, scaleY, 1);
        idx++;
      }
    }

    function applySpaceKitToProlog(parentGroup) {
      if (!parentGroup || !spaceKitAssets.loaded) return;

      // Usuń poprzednią warstwę dekoracji, jeśli była już dodana
      const existing = parentGroup.getObjectByName('spaceKitPrologLayer');
      if (existing) parentGroup.remove(existing);

      const decor = new THREE.Group();
      decor.name = 'spaceKitPrologLayer';
      parentGroup.add(decor);

      // 1. Modułowe ściany sci-fi wzdłuż wszystkich sektorów Prologu
      lineCorridorWalls(decor, -10, 44, 5.0, 1.42);   // Sektor 1: Doki
      lineCorridorWalls(decor, 46, 104, 8.0, 1.42);   // Sektor 2: Rozwidlenie (zewnętrzne)
      lineCorridorWalls(decor, 106, 169, 6.0, 1.42);  // Sektor 3: Aleja Kontenerowa
      lineCorridorWalls(decor, 171, 199, 8.0, 1.62);  // Sektor 4: Stacja przed torami
      lineCorridorWalls(decor, 211, 229, 8.0, 1.62);  // Sektor 4: Stacja za torami
      lineCorridorWalls(decor, 231, 299, 4.5, 1.30);  // Sektor 5: Tunel Techniczny
      lineCorridorWalls(decor, 301, 369, 10.0, 1.52); // Sektor 6: Hala Reaktora
      lineCorridorWalls(decor, 371, 413, 6.0, 1.62);  // Sektor 7: Brama Ewakuacyjna

      // 2. Masywne bramy/śluzy stacji na przejściach między sektorami
      placeSpaceModel(decor, 'gate', 0, 0, 45, 0, 2.35, 1.30, 1.15);   // Wejście na Rozwidlenie
      placeSpaceModel(decor, 'gate', 0, 0, 105, 0, 2.85, 1.30, 1.15);  // Wejście w Aleję Kontenerową
      placeSpaceModel(decor, 'gate', 0, 0, 170, 0, 2.85, 1.45, 1.15);  // Wejście na Stację Kolejową
      placeSpaceModel(decor, 'gate', 0, 0, 230, 0, 2.15, 1.22, 1.15);  // Wejście do Tunelu Technicznego
      placeSpaceModel(decor, 'gate', 0, 0, 300, 0, 2.15, 1.32, 1.15);  // Wejście do Hali Reaktora
      placeSpaceModel(decor, 'gate', 0, 0, 370, 0, 2.85, 1.48, 1.15);  // Wejście na Finał
      placeSpaceModel(decor, 'gate', 0, 0, 405, 0, 2.25, 1.58, 1.35);  // Rama Portalu Ewakuacyjnego

      // 3. Płyty podłogowe sci-fi w głównych korytarzach (omijają przepaście z kwasem!)
      for (let z = 2; z <= 42; z += 4) {
        placeSpaceModel(decor, 'floorDetail', 0, -0.04, z, 0, 1.0, 1.0, 1.0);
      }
      for (let z = 108; z <= 166; z += 4) {
        placeSpaceModel(decor, 'floorDetail', 0, -0.04, z, 0, 1.0, 1.0, 1.0);
      }
      for (let z = 234; z <= 264; z += 4) {
        placeSpaceModel(decor, 'floorDetail', 0, -0.04, z, 0, 1.0, 1.0, 1.0);
      }
      for (let z = 276; z <= 296; z += 4) {
        placeSpaceModel(decor, 'floorDetail', 0, -0.04, z, 0, 1.0, 1.0, 1.0);
      }
      for (let z = 374; z <= 402; z += 4) {
        placeSpaceModel(decor, 'floorDetail', 0, -0.04, z, 0, 1.0, 1.0, 1.0);
      }

      // 4. Filary techniczne przy ścianach (nie blokują ścieżki biegu)
      [14, 34].forEach(z => {
        placeSpaceModel(decor, 'pillar', -4.6, 0, z, 0, 0.55, 1.38, 0.55);
        placeSpaceModel(decor, 'pillar', 4.6, 0, z, Math.PI, 0.55, 1.38, 0.55);
      });
      [314, 335, 356].forEach(z => {
        placeSpaceModel(decor, 'pillar', -9.4, 0, z, 0, 0.75, 1.50, 0.75);
        placeSpaceModel(decor, 'pillar', 9.4, 0, z, Math.PI, 0.75, 1.50, 0.75);
      });

      // 5. Kable techniczne na podłodze wzdłuż ścian
      [10, 26, 56, 92, 126, 150, 240, 288, 320, 350, 386].forEach((z, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const xOff = (z >= 46 && z <= 104) ? 6.8 : (z >= 301 && z <= 369) ? 8.5 : (z >= 231 && z <= 299) ? 3.5 : 4.0;
        placeSpaceModel(decor, 'cables', side * xOff, 0.01, z, (i % 4) * (Math.PI / 2), 1.0, 1.0, 1.0);
      });
    }
