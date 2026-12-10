    /* ==========================================================================
       DATA STRUCTURES: HERO RANKS & BALANCED 5-TIER ECONOMY
       ========================================================================== */
    const HERO_RANKS = [
      { id: 0, name: 'COMMON', namePl: 'ZWYKŁY', color: '#94a3b8', borderClass: 'border-tier-common', glowClass: 'glow-tier-common', pipsCap: 5, statMult: 1.0, baseUpgradeCost: 20, costStep: 6, evolveCost: 125, evolvePuzzles: 15 },
      { id: 1, name: 'UNCOMMON', namePl: 'NIEZWYKŁY', color: '#22c55e', borderClass: 'border-tier-uncommon', glowClass: 'glow-tier-uncommon', pipsCap: 10, statMult: 1.15, baseUpgradeCost: 45, costStep: 8, evolveCost: 450, evolvePuzzles: 40 },
      { id: 2, name: 'RARE', namePl: 'RZADKI', color: '#3b82f6', borderClass: 'border-tier-rare', glowClass: 'glow-tier-rare', pipsCap: 15, statMult: 1.30, baseUpgradeCost: 90, costStep: 10, evolveCost: 1025, evolvePuzzles: 90 },
      { id: 3, name: 'EPIC', namePl: 'EPICKI', color: '#a855f7', borderClass: 'border-tier-epic', glowClass: 'glow-tier-epic', pipsCap: 20, statMult: 1.45, baseUpgradeCost: 130, costStep: 12, evolveCost: 1500, evolvePuzzles: 180 },
      { id: 4, name: 'LEGENDARY', namePl: 'LEGENDARNY', color: '#f59e0b', borderClass: 'border-tier-legendary', glowClass: 'glow-tier-legendary', pipsCap: 30, statMult: 1.65, baseUpgradeCost: 140, costStep: 6, evolveCost: 0, evolvePuzzles: 0 }
    ];

    const HEROES = [
      { id: 'cultist', name: 'Shadow Cultist', icon: '🧙', startSpell: 'soul_bolt', baseHp: 100, speed: 200, desc: 'Master of targeted soul bolts. Balanced dark vessel.' },
      { id: 'pyro', name: 'Pyromancer Ignis', icon: '🔥', startSpell: 'hellfire', baseHp: 85, speed: 195, desc: 'Conjures devastating meteor strikes upon undead swarms.' },
      { id: 'lich', name: 'Frost Lich', icon: '❄️', startSpell: 'glacial', baseHp: 90, speed: 190, desc: 'Fires piercing frost shards that slow enemy hordes.' },
      { id: 'knight', name: 'Blood Knight', icon: '🩸', startSpell: 'blades', baseHp: 150, speed: 180, desc: 'Heavily armored bruiser wielding orbital scythes.' },
      { id: 'druid', name: 'Storm Druid', icon: '⚡', startSpell: 'lightning', baseHp: 105, speed: 210, desc: 'Commands cascading chain lightning across cemetery rows.' },
      { id: 'alchemist', name: 'Venom Alchemist', icon: '🧪', startSpell: 'plague', baseHp: 95, speed: 200, desc: 'Hurls corrosive plague flasks creating lingering acid clouds.' }
    ];

    /* ==========================================================================
       EQUIPMENT & VAULT DEFINITIONS
       ========================================================================== */
    const BASE_ITEMS = [
      { id: 'w_reaper', type: 'WEAPON', name: 'Reaper Blade', namePl: 'Ostrze Żniwiarza', icon: '🗡️', stat: 'dmg', val: [0.05, 0.12, 0.22, 0.35, 0.60] },
      { id: 'w_staff', type: 'WEAPON', name: 'Spark Staff', namePl: 'Kostur Iskier', icon: '🪄', stat: 'atkSpeed', val: [0.04, 0.09, 0.16, 0.25, 0.40] },
      { id: 'w_dagger', type: 'WEAPON', name: 'Assassin Dagger', namePl: 'Sztylet Skrytobójcy', icon: '🔪', stat: 'crit', val: [0.03, 0.07, 0.12, 0.18, 0.30] },
      { id: 'w_tome', type: 'WEAPON', name: 'Void Tome', namePl: 'Księga Pustki', icon: '📖', stat: 'cd', val: [0.03, 0.07, 0.12, 0.18, 0.30] },
      { id: 'w_wand', type: 'WEAPON', name: 'Flare Wand', namePl: 'Różdżka Rozbłysku', icon: '🔮', stat: 'area', val: [0.06, 0.14, 0.24, 0.36, 0.55] },
      { id: 'w_lance', type: 'WEAPON', name: 'Pierce Lance', namePl: 'Lanca Przebicia', icon: '🔱', stat: 'dmg', val: [0.04, 0.10, 0.18, 0.28, 0.48] },
      { id: 'w_axe', type: 'WEAPON', name: 'Blood Axe', namePl: 'Krwawy Topór', icon: '🪓', stat: 'dmg', val: [0.05, 0.11, 0.20, 0.32, 0.52] },
      { id: 'w_touch', type: 'WEAPON', name: 'Twilight Touch', namePl: 'Dotyk Zmierzchu', icon: '🖤', stat: 'crit', val: [0.04, 0.08, 0.14, 0.22, 0.35] },

      { id: 'a_shadow', type: 'ARMOR', name: 'Shadow Cloak', namePl: 'Płaszcz Cienia', icon: '🧥', stat: 'hp', val: [15, 35, 70, 120, 200] },
      { id: 'a_stone', type: 'ARMOR', name: 'Stone Armor', namePl: 'Kamienna Zbroja', icon: '🛡️', stat: 'armor', val: [0.03, 0.07, 0.12, 0.18, 0.30] },
      { id: 'a_monk', type: 'ARMOR', name: 'Monk Robe', namePl: 'Szata Mnicha', icon: '🥋', stat: 'regen', val: [0.3, 0.8, 1.5, 2.5, 4.0] },
      { id: 'a_boots', type: 'ARMOR', name: 'Wind Boots', namePl: 'Buty Wiatru', icon: '👢', stat: 'speed', val: [0.04, 0.09, 0.15, 0.22, 0.35] },
      { id: 'a_thorns', type: 'ARMOR', name: 'Thorn Mail', namePl: 'Pancerz Cierni', icon: '🦔', stat: 'armor', val: [0.04, 0.08, 0.14, 0.20, 0.32] },
      { id: 'a_shroud', type: 'ARMOR', name: 'Death Shroud', namePl: 'Całun Śmierci', icon: '🕸️', stat: 'hp', val: [20, 45, 90, 150, 240] },
      { id: 'a_phoenix', type: 'ARMOR', name: 'Phoenix Coat', namePl: 'Płaszcz Feniksa', icon: '🦺', stat: 'regen', val: [0.4, 0.9, 1.8, 3.0, 5.0] },
      { id: 'a_bracers', type: 'ARMOR', name: 'Bone Bracers', namePl: 'Kościane Karwasze', icon: '🦴', stat: 'armor', val: [0.03, 0.06, 0.10, 0.16, 0.26] },

      { id: 'r_greed', type: 'RELIC', name: 'Eye of Greed', namePl: 'Oko Chciwości', icon: '👁️', stat: 'gold', val: [0.08, 0.18, 0.32, 0.50, 0.90] },
      { id: 'r_magnet', type: 'RELIC', name: 'Magnetic Charm', namePl: 'Magnetyczny Talizman', icon: '🧲', stat: 'magnet', val: [0.20, 0.45, 0.80, 1.25, 2.00] },
      { id: 'r_fate', type: 'RELIC', name: 'Fate Hourglass', namePl: 'Klepsydra Losu', icon: '⏳', stat: 'cd', val: [0.03, 0.06, 0.10, 0.15, 0.25] },
      { id: 'r_crystal', type: 'RELIC', name: 'Wisdom Crystal', namePl: 'Kryształ Mądrości', icon: '💎', stat: 'xp', val: [0.06, 0.14, 0.24, 0.36, 0.60] },
      { id: 'r_frost', type: 'RELIC', name: 'Frost Stone', namePl: 'Kamień Zmrożenia', icon: '🧊', stat: 'area', val: [0.05, 0.12, 0.20, 0.30, 0.50] },
      { id: 'r_heart', type: 'RELIC', name: 'Behemoth Heart', namePl: 'Serce Behemota', icon: '🫀', stat: 'hp', val: [25, 50, 100, 180, 300] },
      { id: 'r_berserk', type: 'RELIC', name: 'Berserk Ring', namePl: 'Amulet Berserkera', icon: '💍', stat: 'dmg', val: [0.05, 0.12, 0.22, 0.35, 0.60] },
      { id: 'r_abyss', type: 'RELIC', name: 'Ring of Abyss', namePl: 'Pierścień Otchłani', icon: '🪐', stat: 'crit', val: [0.04, 0.09, 0.16, 0.25, 0.40] }
    ];

    const CHESTS = [
      { id: 'wooden', name: 'Cmentarna Szkatuła', nameEn: 'Graveyard Casket', cost: 400, icon: '🪵', shards: [10, 25], puzzles: [6, 12], odds: [75, 22, 3, 0, 0] },
      { id: 'iron', name: 'Żelazna Skrzynia Rycerza', nameEn: 'Knight Iron Chest', cost: 900, icon: '⛓️', shards: [25, 50], puzzles: [16, 26], odds: [40, 45, 13, 2, 0] },
      { id: 'gold', name: 'Złota Arka Nieumarłych', nameEn: 'Undead Golden Ark', cost: 1800, icon: '👑', shards: [50, 95], puzzles: [36, 54], odds: [0, 35, 50, 13, 2] },
      { id: 'abyss', name: 'Skrzynia Otchłani Malakora', nameEn: 'Malakor Abyss Chest', cost: 3500, icon: '💀', shards: [100, 180], puzzles: [80, 120], odds: [0, 0, 65, 28, 7] }
    ];

