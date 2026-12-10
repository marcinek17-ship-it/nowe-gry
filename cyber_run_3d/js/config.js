/* =========================================================================
       3. 5-KLASOWY SYSTEM RZADKOŚCI PANCERZY (ROZŁĄCZNE PROGI POZ. 1-5 + PRZEMIANA 3→1)
       ========================================================================= */
    const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

    const RARITY_TIERS = {
      common: { id: 'common', name: 'Zwykły', color: '#94a3b8', mult: 1.00, step: 0.06, upgBaseCost: 5, upgCostStep: 5 },
      uncommon: { id: 'uncommon', name: 'Ulepszony', color: '#22c55e', mult: 1.35, step: 0.08, upgBaseCost: 10, upgCostStep: 8 },
      rare: { id: 'rare', name: 'Rzadki', color: '#38bdf8', mult: 1.80, step: 0.10, upgBaseCost: 18, upgCostStep: 12 },
      epic: { id: 'epic', name: 'Epicki', color: '#a855f7', mult: 2.40, step: 0.13, upgBaseCost: 30, upgCostStep: 18 },
      legendary: { id: 'legendary', name: 'Legendarny', color: '#f59e0b', mult: 3.20, step: 0.20, upgBaseCost: 50, upgCostStep: 25 }
    };

    const ITEM_MAX_LEVEL = 5;

    const GEAR_ARCHETYPES = [
      { id: 'head_scout', slot: 'head', nameBase: 'Wizjer Zwiadowcy', icon: '🥽', desc: 'Optyka zwiadowcza regenerująca siły operacyjne.', baseStats: { bonusHp: 6, bonusStamina: 12, bonusRegen: 0.6 } },
      { id: 'head_assault', slot: 'head', nameBase: 'Hełm Szturmowy K-4', icon: '🪖', desc: 'Wzmocniona czasza chroniąca przed ostrzałem blasterowym.', baseStats: { bonusHp: 18, bonusStamina: 4, bonusHeadshotDmg: 0 } },
      { id: 'head_sniper', slot: 'head', nameBase: 'Wizjer Snajperski Apex', icon: '🎯', desc: 'Celownik laserowy wzmacniający trafienia w wizjery wrogów.', baseStats: { bonusHp: 8, bonusHeadshotDmg: 8, bonusAmmoRes: 10 } },
      { id: 'chest_exo', slot: 'chest', nameBase: 'Egzopancerz Tytan', icon: '🛡️', desc: 'Masywny pancerz bioniczny pochłaniający energię uderzeń.', baseStats: { bonusHp: 26, bonusStamina: 5, bonusSpeed: -0.01 } },
      { id: 'chest_runner', slot: 'chest', nameBase: 'Kamizelka Pędowa V-1', icon: '🦺', desc: 'Ultralekka kamizelka kompozytowa obniżająca zmęczenie biegiem.', baseStats: { bonusHp: 12, bonusStamina: 16, bonusSprintDiscount: 0.12 } },
      { id: 'chest_stabilizer', slot: 'chest', nameBase: 'Uprząż Stabilizacyjna', icon: '🎽', desc: 'Stabilizuje broń i redukuje wstrząsy podczas walki.', baseStats: { bonusHp: 14, bonusStamina: 8, bonusReloadSpeed: 0.10 } },
      { id: 'pants_servos', slot: 'pants', nameBase: 'Nogawice Wspomagane', icon: '🩳', desc: 'Hydrauliczne serwomotory ułatwiające wysokie wybicie.', baseStats: { bonusHp: 8, bonusStamina: 14, bonusJumpDiscount: 0.20 } },
      { id: 'pants_blast', slot: 'pants', nameBase: 'Pancerz Przeciwodłamkowy', icon: '👖', desc: 'Izolowane panele pancerne chroniące nogi przed kwasem i wybuchem.', baseStats: { bonusHp: 20, bonusStamina: 6, bonusSpeed: 0.01 } },
      { id: 'pants_cargo', slot: 'pants', nameBase: 'Spodnie Taktyczne Cargo', icon: '🧳', desc: 'Pojemne ładownice na dodatkowe ogniwa i amunicję śrutową.', baseStats: { bonusHp: 10, bonusStamina: 10, bonusAmmoRes: 16 } },
      { id: 'boots_runner', slot: 'boots', nameBase: 'Buty Kinetyczne Pęd', icon: '👟', desc: 'Magnetyczne podeszwy wydłużające krok i sprint.', baseStats: { bonusSpeed: 0.06, bonusStamina: 8, bonusHp: 4 } },
      { id: 'boots_acrobat', slot: 'boots', nameBase: 'Trzewiki Ślizgowe Stryker', icon: '🥾', desc: 'Teflonowe nakładki wydłużające wślizg pod rury.', baseStats: { bonusSpeed: 0.03, bonusSlideBoost: 0.35, bonusJumpDiscount: 0.15 } },
      { id: 'boots_magnet', slot: 'boots', nameBase: 'Buty Magnetyczne V-Apex', icon: '🧲', desc: 'Pole magnetyczne przyciągające monety z większego dystansu.', baseStats: { bonusCoinMagnet: 2.5, bonusStamina: 14, bonusHp: 6 } }
    ];

    function getItemLevel(item) {
      return Math.max(1, Math.min(ITEM_MAX_LEVEL, Number(item && item.level) || 1));
    }

    function getItemMultiplier(rarityId, level = 1) {
      const tier = RARITY_TIERS[rarityId] || RARITY_TIERS.common;
      const lvl = Math.max(1, Math.min(ITEM_MAX_LEVEL, level));
      return +(tier.mult + (lvl - 1) * tier.step).toFixed(3);
    }

    function getItemUpgradeCost(item) {
      const lvl = getItemLevel(item);
      if (lvl >= ITEM_MAX_LEVEL) return 0;
      const tier = RARITY_TIERS[item.rarity] || RARITY_TIERS.common;
      return tier.upgBaseCost + (lvl - 1) * tier.upgCostStep;
    }

    function computeGearStats(archetypeId, rarityId, level = 1) {
      const archetype = GEAR_ARCHETYPES.find(a => a.id === archetypeId);
      if (!archetype) return {};
      const mult = getItemMultiplier(rarityId, level);
      const scaledStats = {};
      Object.entries(archetype.baseStats).forEach(([key, val]) => {
        if (typeof val === 'number') {
          if (val < 1.0 && val > -1.0) scaledStats[key] = +(val * mult).toFixed(3);
          else scaledStats[key] = Math.round(val * mult);
        }
      });
      return scaledStats;
    }

    function getItemEffectiveStats(item) {
      if (!item) return {};
      if (item.archetypeId) {
        return computeGearStats(item.archetypeId, item.rarity, getItemLevel(item));
      }
      return item.stats || {};
    }

    function getNextRarity(rarityId) {
      const idx = RARITY_ORDER.indexOf(rarityId);
      if (idx < 0 || idx >= RARITY_ORDER.length - 1) return null;
      return RARITY_ORDER[idx + 1];
    }

    function countReadyFusions() {
      const groups = {};
      metaState.inventory.forEach(item => {
        if (!getNextRarity(item.rarity)) return;
        const key = `${item.archetypeId}__${item.rarity}`;
        groups[key] = (groups[key] || 0) + 1;
      });
      return Object.values(groups).filter(c => c >= 3).length;
    }

    let lastRevealedLootItem = null;
    let lastOpenedCrateType = 'scout';
    let crateCanvasAnimId = null;
    let currentArmoryTab = 'equip';
    let currentArmoryFilter = 'all';
    let currentArmoryUpgFilter = 'all';


    function generateGearItem(tierKey, forcedArchetypeId = null) {
      const archetype = forcedArchetypeId
        ? (GEAR_ARCHETYPES.find(a => a.id === forcedArchetypeId) || GEAR_ARCHETYPES[0])
        : GEAR_ARCHETYPES[Math.floor(Math.random() * GEAR_ARCHETYPES.length)];
      const tier = RARITY_TIERS[tierKey] || RARITY_TIERS.common;
      const scaledStats = computeGearStats(archetype.id, tier.id, 1);

      const prefixMap = { common: '', uncommon: 'Ulepszony ', rare: 'Wzmocniony ', epic: 'Prototypowy ', legendary: 'Naczelny ' };

      return {
        uid: 'gear_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
        slot: archetype.slot,
        archetypeId: archetype.id,
        rarity: tier.id,
        level: 1,
        spentParts: 0,
        icon: archetype.icon,
        name: `${prefixMap[tier.id]}${archetype.nameBase}`,
        desc: archetype.desc,
        stats: scaledStats
      };
    }
