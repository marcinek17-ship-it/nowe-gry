const ARMOR_SLOT_DEFS = [
  { key: 'head', label: 'GŁOWA', icon: '🥽' },
  { key: 'chest', label: 'KLATKA', icon: '🛡️' },
  { key: 'pants', label: 'SPODNIE', icon: '👖' },
  { key: 'boots', label: 'BUTY', icon: '👟' }
];

let selectedWorkbenchSlot = 'head';
let fusionSelectedUids = [];
let lastForgedShowcase = null;
let isFusionAnimating = false;
let fusionFxAnimId = null;

function getRarityCardStyle(color, isActive = false) {
  const bg = isActive
    ? `linear-gradient(135deg, ${color}3b 0%, rgba(10, 15, 28, 0.94) 68%, ${color}20 100%)`
    : `linear-gradient(135deg, ${color}26 0%, rgba(10, 15, 28, 0.95) 68%, ${color}12 100%)`;
  const border = isActive ? color : `${color}b8`;
  const shadow = isActive
    ? `0 0 18px ${color}38, inset 0 0 20px ${color}22`
    : `0 4px 14px rgba(0, 0, 0, 0.45), inset 0 0 14px ${color}16`;
  return { bg, border, shadow };
}

function getRarityIconBoxStyle(color) {
  return `background: radial-gradient(circle at 50% 50%, ${color}55 0%, ${color}22 68%, rgba(2, 6, 23, 0.96) 100%); border-color: ${color}; box-shadow: inset 0 0 12px ${color}45, 0 0 10px ${color}28;`;
}

function formatStatMeta(statKey, val) {
  if (statKey === 'bonusHp') return { label: 'Pancerz (HP)', text: `${val >= 0 ? '+' : ''}${val} HP`, color: '#f87171' };
  if (statKey === 'bonusStamina') return { label: 'Kondycja', text: `${val >= 0 ? '+' : ''}${val} STAM`, color: '#22d3ee' };
  if (statKey === 'bonusSpeed') {
    const pct = Math.round(val * 100);
    return { label: 'Mobilność', text: `${pct >= 0 ? '+' : ''}${pct}% SPD`, color: pct >= 0 ? '#34d399' : '#fbbf24' };
  }
  if (statKey === 'bonusHeadshotDmg') return { label: 'Moc w Wizjer', text: `+${val} DMG`, color: '#c084fc' };
  if (statKey === 'bonusJumpDiscount') return { label: 'Koszt Skoku', text: `-${Math.round(val * 100)}%`, color: '#38bdf8' };
  if (statKey === 'bonusSprintDiscount') return { label: 'Koszt Sprintu', text: `-${Math.round(val * 100)}%`, color: '#2dd4bf' };
  if (statKey === 'bonusCoinMagnet') return { label: 'Magnes Monet', text: `+${val}m`, color: '#fbbf24' };
  if (statKey === 'bonusAmmoRes') return { label: 'Zapas Amunicji', text: `+${val}`, color: '#60a5fa' };
  if (statKey === 'bonusRegen') return { label: 'Regeneracja', text: `+${val}/s`, color: '#4ade80' };
  if (statKey === 'bonusReloadSpeed') return { label: 'Przeładowanie', text: `-${Math.round(val * 100)}%`, color: '#f472b6' };
  if (statKey === 'bonusSlideBoost') return { label: 'Wślizg', text: `+${Math.round(val * 100)}%`, color: '#34d399' };
  return { label: statKey, text: `${val}`, color: '#e2e8f0' };
}

function getItemStatComparisons(item) {
  const lvl = getItemLevel(item);
  const isMax = lvl >= ITEM_MAX_LEVEL;
  const curStats = computeGearStats(item.archetypeId, item.rarity, lvl);
  const nextStats = isMax ? curStats : computeGearStats(item.archetypeId, item.rarity, lvl + 1);

  return Object.keys(curStats)
    .filter(k => curStats[k] !== 0 || (nextStats[k] && nextStats[k] !== 0))
    .map(k => {
      const curMeta = formatStatMeta(k, curStats[k]);
      const nextMeta = formatStatMeta(k, nextStats[k]);
      return {
        key: k,
        label: curMeta.label,
        curText: curMeta.text,
        nextText: nextMeta.text,
        changed: curMeta.text !== nextMeta.text,
        color: curMeta.color
      };
    });
}

window.goToEquipSlot = function(slotKey) {
  currentArmoryFilter = slotKey || 'all';
  document.querySelectorAll('.armory-filter-btn').forEach(b => {
    const f = b.getAttribute('data-filter');
    if (f === currentArmoryFilter) {
      b.className = 'armory-filter-btn px-2.5 py-1 rounded-md bg-purple-600 text-white font-bold shadow-[0_0_10px_rgba(168,85,247,0.4)] cursor-pointer';
    } else {
      b.className = 'armory-filter-btn px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer';
    }
  });
  renderArmoryUI(currentArmoryFilter, 'equip');
};

function renderArmoryUI(filter = currentArmoryFilter, tab = currentArmoryTab) {
  currentArmoryFilter = filter || 'all';
  currentArmoryTab = tab || 'equip';

  if (currentArmoryTab !== 'fusion') {
    lastForgedShowcase = null;
  }

  const partsEl = document.getElementById('armoryPartsDisplay');
  if (partsEl) partsEl.innerText = `${metaState.parts}`;

  // Aktualizacja licznika gotowych przemian 3→1 na zakładce
  const readyFusions = countReadyFusions();
  const fusionBadge = document.getElementById('armoryFusionReadyBadge');
  if (fusionBadge) {
    if (readyFusions > 0) {
      fusionBadge.innerText = `${readyFusions}`;
      fusionBadge.classList.remove('hidden');
    } else {
      fusionBadge.classList.add('hidden');
    }
  }

  // Styl aktywnej zakładki w górnym nagłówku Zbrojowni
  document.querySelectorAll('.armory-tab-btn').forEach(btn => {
    const tKey = btn.getAttribute('data-armory-tab');
    if (tKey === currentArmoryTab) {
      if (tKey === 'fusion') {
        btn.className = 'armory-tab-btn px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-black shadow-[0_0_12px_rgba(245,158,11,0.35)] transition cursor-pointer flex items-center gap-1.5';
      } else if (tKey === 'upgrade') {
        btn.className = 'armory-tab-btn px-2.5 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-black shadow-[0_0_12px_rgba(56,189,248,0.35)] transition cursor-pointer';
      } else if (tKey === 'upgrade2') {
        btn.className = 'armory-tab-btn px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black shadow-[0_0_12px_rgba(16,185,129,0.35)] transition cursor-pointer';
      } else {
        btn.className = 'armory-tab-btn px-2.5 py-1.5 rounded-lg bg-purple-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.35)] transition cursor-pointer';
      }
    } else {
      btn.className = 'armory-tab-btn px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white transition cursor-pointer flex items-center gap-1.5';
    }
  });

  // Przełączanie pełnoekranowych podstron Zbrojowni
  const pageEquip = document.getElementById('armoryPageEquip');
  const pageFusion = document.getElementById('armoryPageFusion');
  const pageUpgrade = document.getElementById('armoryPageUpgrade');
  const pageUpgrade2 = document.getElementById('armoryPageUpgrade2');

  if (pageEquip) {
    pageEquip.classList.toggle('hidden', currentArmoryTab !== 'equip');
    pageEquip.classList.toggle('flex', currentArmoryTab === 'equip');
  }
  if (pageFusion) {
    pageFusion.classList.toggle('hidden', currentArmoryTab !== 'fusion');
    pageFusion.classList.toggle('flex', currentArmoryTab === 'fusion');
  }
  if (pageUpgrade) {
    pageUpgrade.classList.toggle('hidden', currentArmoryTab !== 'upgrade');
    pageUpgrade.classList.toggle('flex', currentArmoryTab === 'upgrade');
  }
  if (pageUpgrade2) {
    pageUpgrade2.classList.toggle('hidden', currentArmoryTab !== 'upgrade2');
    pageUpgrade2.classList.toggle('flex', currentArmoryTab === 'upgrade2');
  }

  if (currentArmoryTab === 'fusion') {
    renderArmoryFusion();
    return;
  }

  if (currentArmoryTab === 'upgrade') {
    renderArmoryUpgrades();
    return;
  }

  if (currentArmoryTab === 'upgrade2') {
    renderArmoryWorkbench();
    return;
  }

  const leftContainer = document.getElementById('equippedLeftSlots');
  const rightContainer = document.getElementById('equippedRightSlots');
  if (!leftContainer || !rightContainer) return;
  leftContainer.innerHTML = '';
  rightContainer.innerHTML = '';

  const slotDefs = [
    { key: 'head', label: 'GŁOWA', side: 'left' },
    { key: 'chest', label: 'KLATKA', side: 'left' },
    { key: 'pants', label: 'SPODNIE', side: 'left' },
    { key: 'weapon', label: 'BROŃ', side: 'right' },
    { key: 'boots', label: 'BUTY', side: 'right' }
  ];

  let totalHp = 0, totalStamina = 0, totalSpeed = 0;

  slotDefs.forEach(def => {
    const slotKey = def.key;
    let item = null;
    let rarityTier = null;
    let itemLvl = 1;

    if (slotKey === 'weapon') {
      if (metaState.equipped.weapon === 'shotgun' && metaState.shotgunUnlocked) {
        item = { name: 'Shotgun', color: '#a855f7', glyph: 'shotgun' };
      } else {
        item = { name: 'Pistolet', color: '#38bdf8', glyph: 'pistol' };
      }
    } else if (metaState.equipped[slotKey]) {
      item = metaState.inventory.find(i => i.uid === metaState.equipped[slotKey]);
      if (item) {
        rarityTier = RARITY_TIERS[item.rarity] || RARITY_TIERS.common;
        itemLvl = getItemLevel(item);
        const eff = getItemEffectiveStats(item);
        totalHp += eff.bonusHp || 0;
        totalStamina += eff.bonusStamina || 0;
        totalSpeed += Math.round((eff.bonusSpeed || 0) * 100);
      }
    }

    const color = rarityTier ? rarityTier.color : (item ? item.color : '#475569');
    const isEmpty = !item;
    const slotEl = document.createElement('div');
    slotEl.className = 'rounded-xl px-2.5 py-1.5 flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left border-2 transition hover:brightness-110 relative';
    if (isEmpty) {
      slotEl.style.background = 'rgba(15, 23, 42, 0.85)';
      slotEl.style.borderColor = 'rgba(71, 85, 105, 0.45)';
    } else {
      const st = getRarityCardStyle(color, true);
      slotEl.style.background = st.bg;
      slotEl.style.borderColor = st.border;
      slotEl.style.boxShadow = st.shadow;
    }

    const cid = `slotGlyph_${slotKey}`;
    const iconBoxStyle = isEmpty
      ? 'background: rgba(2, 6, 23, 0.9); border-color: rgba(51, 65, 85, 0.6);'
      : getRarityIconBoxStyle(color);

    slotEl.innerHTML = `
      <div class="w-11 h-11 rounded-lg border flex items-center justify-center flex-shrink-0" style="${iconBoxStyle}">
        <canvas id="${cid}" width="96" height="96" class="w-10 h-10 block"></canvas>
      </div>
      <div class="min-w-0 flex-1 w-full">
        <div class="flex items-center justify-center sm:justify-between gap-1 text-[9px] mono font-bold tracking-wider">
          <span style="color: ${isEmpty ? '#94a3b8' : color}">${def.label}</span>
          ${item && slotKey !== 'weapon' ? `<span class="text-sky-300">P${itemLvl}</span>` : ''}
        </div>
        <div class="text-[11px] font-bold text-white truncate" title="${item ? item.name : 'Puste'}">${item ? item.name : 'Puste'}</div>
        ${item && slotKey !== 'weapon' ? `<button onclick="unequipSlot('${slotKey}')" class="text-[9px] text-rose-400 hover:text-rose-300 underline mono cursor-pointer">Zdejmij</button>` : ''}
      </div>
    `;

    if (def.side === 'left') leftContainer.appendChild(slotEl);
    else rightContainer.appendChild(slotEl);

    drawGearOnCanvas(document.getElementById(cid), item && item.glyph ? item.glyph : slotKey, color, isEmpty);
  });

  const hpEl = document.getElementById('armorBonusHp');
  const stEl = document.getElementById('armorBonusStamina');
  const spEl = document.getElementById('armorBonusSpeed');
  if (hpEl) hpEl.innerText = `+${totalHp} HP`;
  if (stEl) stEl.innerText = `+${totalStamina} STAM`;
  if (spEl) spEl.innerText = `+${totalSpeed}% SPD`;

  drawOperatorHologram();
  renderInventoryGrid(currentArmoryFilter);
}

function formatItemShortStats(stats) {
  const parts = [];
  if (stats.bonusHp) parts.push(`+${stats.bonusHp} HP`);
  if (stats.bonusStamina) parts.push(`+${stats.bonusStamina} STAM`);
  if (stats.bonusSpeed) parts.push(`+${Math.round(stats.bonusSpeed * 100)}% SPD`);
  if (stats.bonusHeadshotDmg) parts.push(`+${stats.bonusHeadshotDmg} HS`);
  if (stats.bonusCoinMagnet) parts.push(`+${stats.bonusCoinMagnet}m MAG`);
  if (stats.bonusAmmoRes) parts.push(`+${stats.bonusAmmoRes} AMMO`);
  return parts.slice(0, 2).join(' | ') || '+Bonus';
}

function renderInventoryGrid(filter = 'all') {
  const grid = document.getElementById('inventoryGrid');
  if (!grid) return;
  grid.innerHTML = '';

  if (filter === 'all' || filter === 'weapon') {
    const isPistolEq = metaState.equipped.weapon === 'pistol';
    const pStyle = getRarityCardStyle('#38bdf8', isPistolEq);
    const pCard = document.createElement('div');
    pCard.className = 'cyber-card p-2.5 rounded-xl border-2 flex items-center justify-between gap-2';
    pCard.style.background = pStyle.bg;
    pCard.style.borderColor = pStyle.border;
    pCard.style.boxShadow = pStyle.shadow;
    pCard.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-12 h-12 rounded-xl border-2 flex items-center justify-center flex-shrink-0" style="${getRarityIconBoxStyle('#38bdf8')}">
          <canvas id="invCanvasPistol" width="96" height="96" class="w-10 h-10 block"></canvas>
        </div>
        <div class="min-w-0">
          <div class="text-xs font-black text-white truncate">Pistolet Plazmowy</div>
          <div class="text-[10px] mono text-cyan-300 font-bold">BROŃ • 40 DMG HS</div>
        </div>
      </div>
      <button onclick="equipWeapon('pistol')" class="px-2.5 py-1.5 text-[11px] mono font-black rounded-lg cursor-pointer flex-shrink-0 ${isPistolEq ? 'bg-cyan-400 text-slate-950' : 'bg-slate-900/90 border border-cyan-500/40 text-cyan-200 hover:bg-cyan-500/20'}">
        ${isPistolEq ? 'ZAŁOŻONY' : 'WYBIERZ'}
      </button>
    `;
    grid.appendChild(pCard);
    drawGearOnCanvas(document.getElementById('invCanvasPistol'), 'pistol', '#38bdf8', false);

    if (metaState.shotgunUnlocked) {
      const isShotEq = metaState.equipped.weapon === 'shotgun';
      const sStyle = getRarityCardStyle('#a855f7', isShotEq);
      const sCard = document.createElement('div');
      sCard.className = 'cyber-card p-2.5 rounded-xl border-2 flex items-center justify-between gap-2';
      sCard.style.background = sStyle.bg;
      sCard.style.borderColor = sStyle.border;
      sCard.style.boxShadow = sStyle.shadow;
      sCard.innerHTML = `
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-12 h-12 rounded-xl border-2 flex items-center justify-center flex-shrink-0" style="${getRarityIconBoxStyle('#a855f7')}">
            <canvas id="invCanvasShotgun" width="96" height="96" class="w-10 h-10 block"></canvas>
          </div>
          <div class="min-w-0">
            <div class="text-xs font-black text-white truncate">Shotgun Bojowy</div>
            <div class="text-[10px] mono text-purple-300 font-bold">BROŃ • 6 Śrucin</div>
          </div>
        </div>
        <button onclick="equipWeapon('shotgun')" class="px-2.5 py-1.5 text-[11px] mono font-black rounded-lg cursor-pointer flex-shrink-0 ${isShotEq ? 'bg-purple-500 text-white' : 'bg-slate-900/90 border border-purple-500/40 text-purple-200 hover:bg-purple-500/20'}">
          ${isShotEq ? 'ZAŁOŻONY' : 'WYBIERZ'}
        </button>
      `;
      grid.appendChild(sCard);
      drawGearOnCanvas(document.getElementById('invCanvasShotgun'), 'shotgun', '#a855f7', false);
    }
  }

  if (filter === 'all' || ['head', 'chest', 'pants', 'boots'].includes(filter)) {
    const matchingItems = metaState.inventory
      .filter(item => filter === 'all' || item.slot === filter)
      .sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity) || getItemLevel(b) - getItemLevel(a));

    matchingItems.forEach((item, idx) => {
      const isEq = metaState.equipped[item.slot] === item.uid;
      const tier = RARITY_TIERS[item.rarity] || RARITY_TIERS.common;
      const lvl = getItemLevel(item);
      const eff = getItemEffectiveStats(item);
      const invCid = `invItemCanvas_${idx}_${item.slot}`;

      const st = getRarityCardStyle(tier.color, isEq);
      const card = document.createElement('div');
      card.className = 'cyber-card p-2.5 rounded-xl border-2 flex items-center justify-between gap-2';
      card.style.background = st.bg;
      card.style.borderColor = st.border;
      card.style.boxShadow = st.shadow;

      card.innerHTML = `
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-12 h-12 rounded-xl border-2 flex items-center justify-center flex-shrink-0 relative" style="${getRarityIconBoxStyle(tier.color)}">
            <canvas id="${invCid}" width="96" height="96" class="w-10 h-10 block"></canvas>
            <span class="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.2 rounded-md bg-slate-950 border text-[9px] mono font-black" style="border-color: ${tier.color}; color: ${tier.color}">P${lvl}</span>
          </div>
          <div class="min-w-0">
            <div class="text-xs font-black text-white truncate" title="${item.name}">${item.name}</div>
            <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
              <span class="text-[9px] mono px-1.5 py-0.5 rounded font-black uppercase border leading-none" style="color: ${tier.color}; background-color: ${tier.color}28; border-color: ${tier.color}80">${tier.name}</span>
              <span class="text-[10px] mono text-emerald-300 font-bold truncate">${formatItemShortStats(eff)}</span>
            </div>
          </div>
        </div>
        <button onclick="equipItem('${item.uid}')" class="px-2.5 py-1.5 text-[11px] mono font-black rounded-lg cursor-pointer flex-shrink-0 border transition hover:brightness-110" style="background-color: ${isEq ? tier.color : `${tier.color}26`}; border-color: ${tier.color}; color: ${isEq ? '#090d16' : '#f8fafc'}">
          ${isEq ? 'ZAŁOŻONY' : 'ZAŁÓŻ'}
        </button>
      `;
      grid.appendChild(card);
      drawGearOnCanvas(document.getElementById(invCid), item.slot, tier.color, false);
    });
  }
}

/* =========================================================================
   WARIANT 1 ULEPSZANIA: 4 DUŻE KARTY (2×2) NA ZAŁOŻONY SPRZĘT
   ========================================================================= */
function renderArmoryUpgrades() {
  const grid = document.getElementById('armoryUpgradeGrid');
  if (!grid) return;
  grid.innerHTML = '';

  ARMOR_SLOT_DEFS.forEach(def => {
    const uid = metaState.equipped[def.key];
    const item = uid ? metaState.inventory.find(i => i.uid === uid) : null;
    const cid = `upgV1Canvas_${def.key}`;

    if (!item) {
      const emptyCard = document.createElement('div');
      emptyCard.className = 'rounded-2xl border-2 border-dashed border-slate-700/80 bg-slate-900/50 p-4 flex flex-col items-center justify-center text-center gap-2.5 min-h-[210px]';
      emptyCard.innerHTML = `
        <div class="text-[10px] mono font-bold tracking-widest text-slate-400 uppercase">${def.label} • PUSTY SLOT</div>
        <canvas id="${cid}" width="96" height="96" class="w-14 h-14 block opacity-70"></canvas>
        <div class="text-xs text-slate-400 mono">Załóż element w Ekwipunku, aby móc go ulepszać.</div>
        <button type="button" onclick="goToEquipSlot('${def.key}')" class="px-3.5 py-1.5 rounded-lg bg-purple-600/85 hover:bg-purple-500 text-white text-[11px] mono font-bold uppercase transition cursor-pointer">
          🎒 ZAŁÓŻ W EKWIPUNKU
        </button>
      `;
      grid.appendChild(emptyCard);
      drawGearOnCanvas(document.getElementById(cid), def.key, '#64748b', true);
      return;
    }

    const tier = RARITY_TIERS[item.rarity] || RARITY_TIERS.common;
    const lvl = getItemLevel(item);
    const isMax = lvl >= ITEM_MAX_LEVEL;
    const cost = getItemUpgradeCost(item);
    const canAfford = !isMax && metaState.parts >= cost;
    const statRows = getItemStatComparisons(item);
    const st = getRarityCardStyle(tier.color, true);

    let pips = '';
    for (let i = 1; i <= ITEM_MAX_LEVEL; i++) {
      pips += `<div class="h-2 flex-1 rounded-sm transition-all ${i <= lvl ? 'bg-sky-400 shadow-[0_0_8px_#38bdf8]' : 'bg-slate-800/90'}"></div>`;
    }

    const statsHtml = statRows.map(r => `
      <div class="flex items-center justify-between text-[11px] mono bg-slate-950/75 border border-slate-800/80 rounded-lg px-2.5 py-1">
        <span class="text-slate-400">${r.label}</span>
        <span class="font-bold">
          <span style="color: ${r.color}">${r.curText}</span>
          ${!isMax && r.changed ? `<span class="text-slate-500 mx-1">➔</span><span class="text-emerald-300 font-black">${r.nextText}</span>` : ''}
        </span>
      </div>
    `).join('');

    const card = document.createElement('div');
    card.className = 'cyber-card rounded-2xl border-2 p-3.5 sm:p-4 flex flex-col justify-between gap-3';
    card.style.background = st.bg;
    card.style.borderColor = st.border;
    card.style.boxShadow = st.shadow;

    card.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="w-16 h-16 rounded-xl border-2 flex items-center justify-center flex-shrink-0 relative" style="${getRarityIconBoxStyle(tier.color)}">
          <canvas id="${cid}" width="120" height="120" class="w-14 h-14 block"></canvas>
          <span class="absolute -bottom-1.5 -right-1.5 px-1.5 rounded-md bg-slate-950 border text-[9px] mono font-black" style="border-color: ${tier.color}; color: ${tier.color}">P${lvl}</span>
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] mono font-black uppercase tracking-widest" style="color: ${tier.color}">${def.label}</span>
            <span class="text-[11px] mono font-black text-sky-300">POZ. ${lvl} / ${ITEM_MAX_LEVEL}</span>
          </div>
          <div class="text-sm font-black text-white truncate mt-0.5" title="${item.name}">${item.name}</div>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-[9px] mono px-1.5 py-0.5 rounded font-black uppercase border leading-none" style="color: ${tier.color}; background-color: ${tier.color}28; border-color: ${tier.color}80">${tier.name}</span>
            ${item.spentParts ? `<span class="text-[9px] mono text-amber-300/90">Zwrot: ${item.spentParts} 🔧</span>` : ''}
          </div>
        </div>
      </div>

      <div class="space-y-1.5">${statsHtml}</div>

      <div class="space-y-2">
        <div class="flex gap-1.5">${pips}</div>
        <button type="button" onclick="upgradeGearItem('${item.uid}')" class="w-full py-2.5 rounded-xl text-xs mono font-black uppercase tracking-wider transition ${isMax ? 'bg-slate-800 text-slate-400 cursor-not-allowed' : (canAfford ? 'bg-gradient-to-r from-sky-500 to-cyan-400 hover:brightness-110 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.35)] cursor-pointer' : 'bg-slate-800/90 text-slate-500 border border-slate-700 cursor-not-allowed')}" ${isMax || !canAfford ? 'disabled' : ''}>
          ${isMax ? '✓ MAKSYMALNY POZIOM (5/5)' : `🔧 ULEPSZ DO POZ. ${lvl + 1} • ${cost} 🔧`}
        </button>
      </div>
    `;

    grid.appendChild(card);
    drawGearOnCanvas(document.getElementById(cid), item.slot, tier.color, false);
  });
}

/* =========================================================================
   WARIANT 2 ULEPSZANIA: STÓŁ WARSZTATOWY (GÓRA 4 SLOTY / DÓŁ DUŻY PODGLĄD)
   ========================================================================= */
window.selectWorkbenchSlot = function(slotKey) {
  selectedWorkbenchSlot = slotKey;
  renderArmoryWorkbench();
};

function renderArmoryWorkbench() {
  const slotBar = document.getElementById('workbenchSlotBar');
  const detail = document.getElementById('workbenchDetailPanel');
  if (!slotBar || !detail) return;
  slotBar.innerHTML = '';

  // Jeśli wybrany slot jest pusty, ale inny jest założony, zostawiamy wybór użytkownika (domyślnie startuje od pierwszego założonego)
  if (!metaState.equipped[selectedWorkbenchSlot]) {
    const firstEquipped = ARMOR_SLOT_DEFS.find(d => metaState.equipped[d.key]);
    if (firstEquipped && !ARMOR_SLOT_DEFS.some(d => d.key === selectedWorkbenchSlot)) {
      selectedWorkbenchSlot = firstEquipped.key;
    }
  }

  // 1. Górny pasek 4 założonych slotów
  ARMOR_SLOT_DEFS.forEach(def => {
    const uid = metaState.equipped[def.key];
    const item = uid ? metaState.inventory.find(i => i.uid === uid) : null;
    const isSel = selectedWorkbenchSlot === def.key;
    const tier = item ? (RARITY_TIERS[item.rarity] || RARITY_TIERS.common) : null;
    const color = tier ? tier.color : '#475569';
    const lvl = item ? getItemLevel(item) : 0;
    const cid = `wbSlotCanvas_${def.key}`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.onclick = () => selectWorkbenchSlot(def.key);
    btn.className = `rounded-xl p-2 border-2 flex items-center gap-2.5 text-left transition cursor-pointer ${isSel ? 'ring-2 ring-emerald-400 scale-[1.01]' : 'opacity-80 hover:opacity-100'}`;

    if (item) {
      const st = getRarityCardStyle(color, isSel);
      btn.style.background = st.bg;
      btn.style.borderColor = isSel ? '#34d399' : st.border;
      btn.style.boxShadow = st.shadow;
    } else {
      btn.style.background = 'rgba(15, 23, 42, 0.75)';
      btn.style.borderColor = isSel ? '#34d399' : 'rgba(71, 85, 105, 0.45)';
    }

    btn.innerHTML = `
      <div class="w-11 h-11 rounded-lg border flex items-center justify-center flex-shrink-0" style="${item ? getRarityIconBoxStyle(color) : 'background: rgba(2,6,23,0.9); border-color: rgba(51,65,85,0.6);'}">
        <canvas id="${cid}" width="96" height="96" class="w-9 h-9 block"></canvas>
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between text-[9px] mono font-bold">
          <span style="color: ${item ? color : '#94a3b8'}">${def.label}</span>
          ${item ? `<span class="text-sky-300">P${lvl}/5</span>` : ''}
        </div>
        <div class="text-[11px] font-black text-white truncate">${item ? item.name : 'Pusty slot'}</div>
      </div>
    `;

    slotBar.appendChild(btn);
    drawGearOnCanvas(document.getElementById(cid), def.key, color, !item);
  });

  // 2. Dolny panel Stołu Warsztatowego
  const activeDef = ARMOR_SLOT_DEFS.find(d => d.key === selectedWorkbenchSlot) || ARMOR_SLOT_DEFS[0];
  const activeUid = metaState.equipped[activeDef.key];
  const activeItem = activeUid ? metaState.inventory.find(i => i.uid === activeUid) : null;

  if (!activeItem) {
    detail.style.background = '';
    detail.style.borderColor = '';
    detail.innerHTML = `
      <div class="flex flex-col items-center justify-center text-center py-8 gap-3">
        <canvas id="wbEmptyCanvas" width="140" height="140" class="w-24 h-24 block opacity-70"></canvas>
        <div class="text-sm font-black text-white uppercase mono">SLOT ${activeDef.label} JEST PUSTY</div>
        <div class="text-xs mono text-slate-400 max-w-sm">Załóż element w zakładce Ekwipunek, aby wyświetlić go na stole warsztatowym i ulepszyć za Części Techniczne (🔧).</div>
        <button type="button" onclick="goToEquipSlot('${activeDef.key}')" class="mt-1 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs mono font-black uppercase transition cursor-pointer">
          🎒 PRZEJDŹ DO EKWIPUNKU
        </button>
      </div>
    `;
    drawGearOnCanvas(document.getElementById('wbEmptyCanvas'), activeDef.key, '#64748b', true);
    return;
  }

  const tier = RARITY_TIERS[activeItem.rarity] || RARITY_TIERS.common;
  const lvl = getItemLevel(activeItem);
  const isMax = lvl >= ITEM_MAX_LEVEL;
  const cost = getItemUpgradeCost(activeItem);
  const canAfford = !isMax && metaState.parts >= cost;
  const curMult = getItemMultiplier(activeItem.rarity, lvl);
  const nextMult = isMax ? curMult : getItemMultiplier(activeItem.rarity, lvl + 1);
  const statRows = getItemStatComparisons(activeItem);
  const st = getRarityCardStyle(tier.color, true);

  detail.style.background = st.bg;
  detail.style.borderColor = st.border;

  let pips = '';
  for (let i = 1; i <= ITEM_MAX_LEVEL; i++) {
    pips += `<div class="h-2.5 flex-1 rounded-sm ${i <= lvl ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-800/90'}"></div>`;
  }

  const statsTableHtml = statRows.map(r => `
    <div class="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800/90 text-xs mono">
      <span class="text-slate-300 font-bold">${r.label}</span>
      <div class="flex items-center gap-2">
        <span class="font-bold" style="color: ${r.color}">${r.curText}</span>
        ${!isMax && r.changed ? `<span class="text-slate-500">➔</span><span class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-black">${r.nextText}</span>` : (isMax ? '<span class="text-[10px] text-amber-300 font-bold">MAX</span>' : '')}
      </div>
    </div>
  `).join('');

  detail.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-center max-w-4xl mx-auto w-full">
      <!-- LEWA STRONA: DUŻY PODGLĄD 2.5D -->
      <div class="md:col-span-5 flex flex-col items-center text-center bg-slate-950/70 border rounded-2xl p-4 relative" style="border-color: ${tier.color}77">
        <div class="w-full flex items-center justify-between text-[10px] mono font-black uppercase mb-2">
          <span style="color: ${tier.color}">${activeDef.label}</span>
          <span class="px-2 py-0.5 rounded border" style="color: ${tier.color}; background-color: ${tier.color}25; border-color: ${tier.color}80">${tier.name}</span>
        </div>

        <div class="w-36 h-36 rounded-2xl border-2 flex items-center justify-center my-1" style="${getRarityIconBoxStyle(tier.color)}">
          <canvas id="wbMainPreviewCanvas" width="160" height="160" class="w-32 h-32 block"></canvas>
        </div>

        <h3 class="text-base font-black text-white uppercase tracking-wide mt-2">${activeItem.name}</h3>
        <p class="text-[11px] text-slate-400 mono mt-1 leading-snug">${activeItem.desc || ''}</p>

        <div class="w-full mt-3 space-y-1">
          <div class="flex justify-between text-[10px] mono font-bold">
            <span class="text-slate-400">POZIOM MODYFIKACJI</span>
            <span class="text-emerald-300">${lvl} / ${ITEM_MAX_LEVEL}</span>
          </div>
          <div class="flex gap-1.5">${pips}</div>
        </div>
      </div>

      <!-- PRAWA STRONA: PORÓWNANIE STATYSTYK I PRZYCISK ULEPSZENIA -->
      <div class="md:col-span-7 flex flex-col gap-3">
        <div class="flex items-center justify-between text-xs mono border-b border-slate-800 pb-2">
          <span class="text-slate-300 font-bold uppercase tracking-wider">PARAMETRY BOJOWE</span>
          <span class="text-slate-400">Mnożnik: <b class="text-white">x${curMult.toFixed(2)}</b>${!isMax ? ` ➔ <b class="text-emerald-300">x${nextMult.toFixed(2)}</b>` : ' (MAX)'}</span>
        </div>

        <div class="space-y-2">${statsTableHtml}</div>

        <div class="flex items-center justify-between text-[11px] mono bg-slate-950/60 border border-slate-800/80 rounded-xl px-3.5 py-2">
          <span class="text-slate-400">Zainwestowane części (100% zwrotu przy przemianie):</span>
          <span class="text-amber-300 font-black">${activeItem.spentParts || 0} 🔧</span>
        </div>

        <button type="button" onclick="upgradeGearItem('${activeItem.uid}')" class="w-full py-3.5 rounded-xl text-sm mono font-black uppercase tracking-widest transition ${isMax ? 'bg-slate-800 text-slate-400 cursor-not-allowed' : (canAfford ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 hover:brightness-110 text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.4)] cursor-pointer' : 'bg-slate-800/90 text-slate-500 border border-slate-700 cursor-not-allowed')}" ${isMax || !canAfford ? 'disabled' : ''}>
          ${isMax ? '✓ OSIĄGNIĘTO MAKSYMALNY POZIOM' : `🛠️ ULEPSZ DO POZ. ${lvl + 1} (${cost} 🔧)`}
        </button>
      </div>
    </div>
  `;

  drawGearOnCanvas(document.getElementById('wbMainPreviewCanvas'), activeItem.slot, tier.color, false);
}

/* =========================================================================
   PRZEMIANA 3→1 Z ANIMACJĄ WIĄZEK ENERGII I WYBUCHU ISKIER
   ========================================================================= */
function getEligibleFusionGroups() {
  const groupMap = {};
  metaState.inventory.forEach(item => {
    const nextRarity = getNextRarity(item.rarity);
    if (!nextRarity) return;
    const key = `${item.archetypeId}__${item.rarity}`;
    if (!groupMap[key]) {
      groupMap[key] = {
        key,
        archetypeId: item.archetypeId,
        rarity: item.rarity,
        nextRarity,
        items: []
      };
    }
    groupMap[key].items.push(item);
  });

  // Pokazujemy wyłącznie grupy, które mają co najmniej 3 sztuki
  return Object.values(groupMap)
    .filter(g => g.items.length >= 3)
    .sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity) || a.archetypeId.localeCompare(b.archetypeId));
}

function renderArmoryFusion() {
  const list = document.getElementById('armoryFusionList');
  if (!list) return;
  list.innerHTML = '';

  const eligibleGroups = getEligibleFusionGroups();
  const eligibleUidSet = new Set();
  const eligibleItems = [];
  let totalReadySets = 0;

  eligibleGroups.forEach(g => {
    totalReadySets += Math.floor(g.items.length / 3);
    const sortedGroupItems = g.items.slice().sort((a, b) => {
      const aEq = metaState.equipped[a.slot] === a.uid ? 1 : 0;
      const bEq = metaState.equipped[b.slot] === b.uid ? 1 : 0;
      return aEq - bEq || getItemLevel(a) - getItemLevel(b);
    });
    sortedGroupItems.forEach(it => {
      eligibleUidSet.add(it.uid);
      eligibleItems.push(it);
    });
  });

  // Oczyszczanie wybranych slotów, jeśli przedmioty już nie kwalifikują się do fuzji
  fusionSelectedUids = fusionSelectedUids.filter(uid => eligibleUidSet.has(uid)).slice(0, 3);
  const selectedItems = fusionSelectedUids
    .map(uid => metaState.inventory.find(i => i.uid === uid))
    .filter(Boolean);

  if (selectedItems.length > 0) {
    const baseArch = selectedItems[0].archetypeId;
    const baseRar = selectedItems[0].rarity;
    fusionSelectedUids = selectedItems
      .filter(i => i.archetypeId === baseArch && i.rarity === baseRar)
      .map(i => i.uid);
  }

  const activeItems = fusionSelectedUids
    .map(uid => metaState.inventory.find(i => i.uid === uid))
    .filter(Boolean);
  const activeKey = activeItems.length > 0 ? `${activeItems[0].archetypeId}__${activeItems[0].rarity}` : null;

  // 1. Render 3 górnych slotów wejściowych
  for (let i = 0; i < 3; i++) {
    const slotEl = document.getElementById(`fusionSlot${i}`);
    if (!slotEl) continue;
    slotEl.style.transform = '';
    const it = activeItems[i];
    if (it) {
      const tier = RARITY_TIERS[it.rarity] || RARITY_TIERS.common;
      const lvl = getItemLevel(it);
      const st = getRarityCardStyle(tier.color, true);
      const cid = `fusSlotCanvas_${i}`;
      slotEl.className = 'w-20 h-20 sm:w-24 sm:h-24 rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition hover:brightness-110 relative p-1';
      slotEl.style.background = st.bg;
      slotEl.style.borderColor = st.border;
      slotEl.style.boxShadow = st.shadow;
      slotEl.title = `${it.name} (kliknij, aby wyjąć)`;
      slotEl.innerHTML = `
        <canvas id="${cid}" width="96" height="96" class="w-11 h-11 sm:w-12 sm:h-12 block"></canvas>
        <div class="text-[9px] font-bold text-white truncate w-full text-center px-1 leading-tight">${it.name}</div>
        <span class="absolute top-1 left-1.5 text-[8px] mono font-black" style="color: ${tier.color}">P${lvl}</span>
        <span class="absolute top-0.5 right-1.5 text-[9px] text-rose-400 font-black">✕</span>
      `;
      drawGearOnCanvas(document.getElementById(cid), it.slot, tier.color, false);
    } else {
      slotEl.className = 'w-20 h-20 sm:w-24 sm:h-24 rounded-xl border-2 border-dashed border-slate-700 bg-slate-900/80 flex flex-col items-center justify-center cursor-default transition relative p-1';
      slotEl.style.background = '';
      slotEl.style.borderColor = '';
      slotEl.style.boxShadow = '';
      slotEl.title = '';
      slotEl.innerHTML = `
        <span class="text-lg text-slate-600 font-black">+</span>
        <span class="text-[9px] mono text-slate-500 font-bold">SLOT ${i + 1}</span>
      `;
    }
  }

  // 2. Render prawego okienka wynikowego (podgląd lub świeżo wytopiony przedmiot)
  const resultEl = document.getElementById('fusionResultSlot');
  if (resultEl) {
    resultEl.style.transform = '';
    if (activeItems.length > 0) {
      const sample = activeItems[0];
      const nextRarity = getNextRarity(sample.rarity);
      const nextTier = RARITY_TIERS[nextRarity] || RARITY_TIERS.legendary;
      const archetype = GEAR_ARCHETYPES.find(a => a.id === sample.archetypeId);
      const prefixMap = { common: '', uncommon: 'Ulepszony ', rare: 'Wzmocniony ', epic: 'Prototypowy ', legendary: 'Naczelny ' };
      const previewName = archetype ? `${prefixMap[nextTier.id]}${archetype.nameBase}` : sample.name;
      const isReady = activeItems.length === 3;
      const st = getRarityCardStyle(nextTier.color, isReady);

      resultEl.className = `w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 flex flex-col items-center justify-center text-center p-1.5 relative transition ${isReady ? '' : 'opacity-75 border-dashed'}`;
      resultEl.style.background = st.bg;
      resultEl.style.borderColor = st.border;
      resultEl.style.boxShadow = st.shadow;
      resultEl.innerHTML = `
        <span class="text-[8px] mono font-black uppercase px-1.5 py-0.5 rounded leading-none mb-0.5" style="color: ${nextTier.color}; background-color: ${nextTier.color}28">${nextTier.name}</span>
        <canvas id="fusResultCanvas" width="96" height="96" class="w-12 h-12 sm:w-14 sm:h-14 block"></canvas>
        <div class="text-[9px] font-black text-white truncate w-full px-1 leading-tight" title="${previewName}">${previewName}</div>
        ${!isReady ? `<span class="absolute -bottom-2 px-1.5 py-0.5 rounded-full bg-slate-950 border border-amber-400/60 text-[8px] mono font-black text-amber-300">${activeItems.length}/3</span>` : ''}
      `;
      drawGearOnCanvas(document.getElementById('fusResultCanvas'), sample.slot, nextTier.color, false);
    } else if (lastForgedShowcase) {
      if (lastForgedShowcase.type === 'batch') {
        const st = getRarityCardStyle(lastForgedShowcase.color, true);
        resultEl.className = 'w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 flex flex-col items-center justify-center text-center p-1.5 relative transition';
        resultEl.style.background = st.bg;
        resultEl.style.borderColor = st.border;
        resultEl.style.boxShadow = `0 0 26px ${lastForgedShowcase.color}66, ${st.shadow}`;
        resultEl.innerHTML = `
          <span class="text-[8px] mono font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 leading-none mb-1">GOTOWE!</span>
          <div class="text-2xl font-black text-white leading-none">+${lastForgedShowcase.count}</div>
          <div class="text-[9px] mono font-bold text-amber-300 uppercase mt-1">PRZEMIENIONO</div>
        `;
      } else {
        const forged = lastForgedShowcase.item;
        const tier = RARITY_TIERS[forged.rarity] || RARITY_TIERS.common;
        const st = getRarityCardStyle(tier.color, true);
        resultEl.className = 'w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 flex flex-col items-center justify-center text-center p-1.5 relative transition';
        resultEl.style.background = st.bg;
        resultEl.style.borderColor = st.border;
        resultEl.style.boxShadow = `0 0 28px ${tier.color}66, ${st.shadow}`;
        resultEl.innerHTML = `
          <span class="text-[8px] mono font-black uppercase px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 leading-none mb-0.5">WYTOPIONO!</span>
          <canvas id="fusResultCanvas" width="96" height="96" class="w-12 h-12 sm:w-14 sm:h-14 block"></canvas>
          <div class="text-[9px] font-black text-white truncate w-full px-1 leading-tight" title="${forged.name}">${forged.name}</div>
        `;
        drawGearOnCanvas(document.getElementById('fusResultCanvas'), forged.slot, tier.color, false);
      }
    } else {
      resultEl.className = 'w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/80 flex flex-col items-center justify-center text-center p-1.5 relative transition';
      resultEl.style.background = '';
      resultEl.style.borderColor = '';
      resultEl.style.boxShadow = '';
      resultEl.innerHTML = `
        <span class="text-2xl text-slate-600 font-black">?</span>
        <span class="text-[9px] mono text-slate-500 font-bold uppercase mt-0.5">WYNIK</span>
      `;
    }
  }

  // 3. Przyciski ZAMIEŃ i ZAMIEŃ WSZYSTKO + podpowiedź zwrotu 🔧
  const btnFuseSel = document.getElementById('btnFuseSelected');
  if (btnFuseSel) {
    const canFuseSel = !isFusionAnimating && activeItems.length === 3;
    btnFuseSel.disabled = !canFuseSel;
    btnFuseSel.className = canFuseSel
      ? 'w-full py-2.5 px-3 rounded-xl text-xs mono font-black uppercase bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.4)] cursor-pointer transition'
      : 'w-full py-2.5 px-3 rounded-xl text-xs mono font-black uppercase bg-slate-800 text-slate-500 cursor-not-allowed transition';
  }

  const btnFuseAll = document.getElementById('btnFuseAll');
  if (btnFuseAll) {
    const canFuseAll = !isFusionAnimating && totalReadySets > 0;
    btnFuseAll.disabled = !canFuseAll;
    btnFuseAll.innerText = totalReadySets > 0 ? `⚡⚡ ZAMIEŃ WSZYSTKO (${totalReadySets})` : '⚡⚡ ZAMIEŃ WSZYSTKO';
    btnFuseAll.className = canFuseAll
      ? 'w-full py-2 px-3 rounded-xl text-[11px] mono font-black uppercase bg-purple-600 hover:bg-purple-500 text-white border border-purple-400/50 shadow-[0_0_14px_rgba(168,85,247,0.3)] cursor-pointer transition'
      : 'w-full py-2 px-3 rounded-xl text-[11px] mono font-black uppercase bg-slate-800 text-slate-500 cursor-not-allowed transition';
  }

  const refundHint = document.getElementById('fusionRefundHint');
  if (refundHint) {
    const selectedRefund = activeItems.reduce((acc, it) => acc + (Number(it.spentParts) || 0), 0);
    if (selectedRefund > 0) {
      refundHint.innerHTML = `<span class="text-emerald-400 font-bold">Zwrot części: +${selectedRefund} 🔧</span>`;
    } else if (activeItems.length > 0) {
      refundHint.innerText = `Wybrano ${activeItems.length} / 3 szt.`;
    } else {
      refundHint.innerText = totalReadySets > 0 ? 'Kliknij 3 sztuki poniżej' : 'Brak pełnych trójek';
    }
  }

  // 4. Dolna siatka pojedynczych przedmiotów (tylko grupy >= 3 szt.)
  if (eligibleItems.length === 0) {
    list.innerHTML = `
      <div class="col-span-full py-12 text-center text-xs mono text-slate-500 border border-dashed border-slate-800 rounded-xl px-4">
        Brak przedmiotów gotowych do przemiany. Gdy zbierzesz min. <b>3 takie same sztuki</b> jednej rangi, pojawią się tutaj!
      </div>`;
    return;
  }

  eligibleItems.forEach((item, idx) => {
    const tier = RARITY_TIERS[item.rarity] || RARITY_TIERS.common;
    const lvl = getItemLevel(item);
    const isEq = metaState.equipped[item.slot] === item.uid;
    const selIndex = fusionSelectedUids.indexOf(item.uid);
    const isSelected = selIndex !== -1;
    const itemKey = `${item.archetypeId}__${item.rarity}`;
    const isOtherGroup = activeKey && activeKey !== itemKey;
    const cid = `fusItemCanvas_${idx}`;

    const st = getRarityCardStyle(tier.color, isSelected);
    const card = document.createElement('button');
    card.type = 'button';
    card.onclick = () => toggleFusionItem(item.uid);
    card.className = `cyber-card p-2 rounded-xl border-2 flex flex-col items-center text-center gap-1.5 cursor-pointer relative transition ${isSelected ? 'ring-2 ring-amber-400 scale-[0.98]' : ''} ${isOtherGroup ? 'opacity-55 hover:opacity-100' : ''}`;
    card.style.background = st.bg;
    card.style.borderColor = isSelected ? '#fbbf24' : st.border;
    card.style.boxShadow = st.shadow;

    card.innerHTML = `
      <div class="w-12 h-12 rounded-xl border-2 flex items-center justify-center relative" style="${getRarityIconBoxStyle(tier.color)}">
        <canvas id="${cid}" width="96" height="96" class="w-10 h-10 block"></canvas>
        <span class="absolute -bottom-1.5 -right-1.5 px-1 rounded bg-slate-950 border text-[8px] mono font-black" style="border-color: ${tier.color}; color: ${tier.color}">P${lvl}</span>
      </div>
      <div class="w-full min-w-0">
        <div class="text-[11px] font-black text-white truncate leading-tight" title="${item.name}">${item.name}</div>
        <div class="text-[9px] mono font-bold uppercase mt-0.5" style="color: ${tier.color}">${tier.name}</div>
      </div>
      ${isEq ? '<span class="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" title="Założony"></span>' : ''}
      ${isSelected ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[9px] mono font-black leading-none">✓ #${selIndex + 1}</span>` : ''}
    `;

    list.appendChild(card);
    drawGearOnCanvas(document.getElementById(cid), item.slot, tier.color, false);
  });
}

function playFusionAnimation(fromColor, toColor, onPeak, onDone) {
  const box = document.getElementById('fusionForgeBox');
  const canvas = document.getElementById('fusionFxCanvas');
  const resultEl = document.getElementById('fusionResultSlot');
  const slotEls = [0, 1, 2].map(i => document.getElementById(`fusionSlot${i}`));

  if (!box || !canvas || !resultEl) {
    if (onPeak) onPeak();
    if (onDone) onDone();
    return;
  }

  const boxRect = box.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(boxRect.width));
  canvas.height = Math.max(1, Math.round(boxRect.height));
  const ctx = canvas.getContext('2d');

  const centerOf = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left - boxRect.left + r.width / 2,
      y: r.top - boxRect.top + r.height / 2
    };
  };

  const origins = slotEls.map(el => el ? centerOf(el) : { x: canvas.width * 0.25, y: canvas.height * 0.5 });
  const target = centerOf(resultEl);

  const particles = [];
  for (let i = 0; i < 60; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 2.4 + Math.random() * 7.5;
    particles.push({
      x: target.x,
      y: target.y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 1.2,
      size: 2 + Math.random() * 3.8,
      color: Math.random() < 0.72 ? toColor : '#ffffff',
      alpha: 1
    });
  }

  const chargeDur = 440;
  const burstDur = 520;
  const totalDur = chargeDur + burstDur;
  const startTime = performance.now();
  let peakTriggered = false;

  if (fusionFxAnimId) cancelAnimationFrame(fusionFxAnimId);
  sound.init();
  sound.reload();

  function frame(now) {
    const elapsed = now - startTime;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (elapsed < chargeDur) {
      const p = elapsed / chargeDur;
      // Drżenie 3 slotów
      slotEls.forEach(el => {
        if (!el) return;
        const sx = (Math.random() - 0.5) * (p * 7);
        const sy = (Math.random() - 0.5) * (p * 7);
        el.style.transform = `translate(${sx}px, ${sy}px) scale(${1 - p * 0.06})`;
      });

      // Wiązki energii ze slotów do okienka wyniku
      origins.forEach((orig, idx) => {
        const grad = ctx.createLinearGradient(orig.x, orig.y, target.x, target.y);
        grad.addColorStop(0, fromColor);
        grad.addColorStop(1, toColor);

        ctx.save();
        ctx.strokeStyle = grad;
        ctx.shadowColor = toColor;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2 + p * 4;
        ctx.globalAlpha = 0.45 + p * 0.55;
        ctx.beginPath();
        const midX = (orig.x + target.x) / 2;
        const midY = (orig.y + target.y) / 2 + (idx - 1) * 18 * (1 - p);
        ctx.moveTo(orig.x, orig.y);
        ctx.quadraticCurveTo(midX, midY, target.x, target.y);
        ctx.stroke();

        // Kula energii lecąca po krzywej
        const t = Math.min(1, p * 1.15);
        const inv = 1 - t;
        const ox = inv * inv * orig.x + 2 * inv * t * midX + t * t * target.x;
        const oy = inv * inv * orig.y + 2 * inv * t * midY + t * t * target.y;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ox, oy, 3.5 + p * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Ładowanie rdzenia w okienku wynikowym
      const glowR = 24 + p * 56;
      const rad = ctx.createRadialGradient(target.x, target.y, 4, target.x, target.y, glowR);
      rad.addColorStop(0, '#ffffff');
      rad.addColorStop(0.4, toColor + 'cc');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(target.x, target.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      fusionFxAnimId = requestAnimationFrame(frame);
    } else if (elapsed < totalDur) {
      if (!peakTriggered) {
        peakTriggered = true;
        slotEls.forEach(el => { if (el) el.style.transform = ''; });
        if (onPeak) onPeak();
      }

      const bp = (elapsed - chargeDur) / burstDur;

      // Subtelny pop okienka wynikowego
      const rEl = document.getElementById('fusionResultSlot');
      if (rEl) {
        const popScale = 1 + Math.sin(Math.min(1, bp * 2.2) * Math.PI) * 0.12;
        rEl.style.transform = `scale(${popScale.toFixed(3)})`;
      }

      // Błysk rdzenia
      if (bp < 0.35) {
        const flashAlpha = (1 - bp / 0.35) * 0.85;
        const fGrad = ctx.createRadialGradient(target.x, target.y, 2, target.x, target.y, 85);
        fGrad.addColorStop(0, `rgba(255,255,255,${flashAlpha})`);
        fGrad.addColorStop(0.5, toColor + '88');
        fGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(target.x, target.y, 85, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fala uderzeniowa
      ctx.save();
      ctx.strokeStyle = toColor;
      ctx.globalAlpha = Math.max(0, 1 - bp);
      ctx.lineWidth = 4 * (1 - bp) + 1;
      ctx.beginPath();
      ctx.arc(target.x, target.y, 18 + bp * 110, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Iskry w kolorze nowej rangi
      particles.forEach(pt => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.18;
        pt.alpha = Math.max(0, 1 - bp * 1.1);
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      fusionFxAnimId = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      slotEls.forEach(el => { if (el) el.style.transform = ''; });
      const rEl = document.getElementById('fusionResultSlot');
      if (rEl) rEl.style.transform = '';
      if (onDone) onDone();
    }
  }

  fusionFxAnimId = requestAnimationFrame(frame);
}

function playFuseAllWave(accentColor, onDone) {
  const box = document.getElementById('fusionForgeBox');
  const canvas = document.getElementById('fusionFxCanvas');
  const resultEl = document.getElementById('fusionResultSlot');
  if (!box || !canvas || !resultEl) {
    if (onDone) onDone();
    return;
  }

  const boxRect = box.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(boxRect.width));
  canvas.height = Math.max(1, Math.round(boxRect.height));
  const ctx = canvas.getContext('2d');

  const rRect = resultEl.getBoundingClientRect();
  const cx = rRect.left - boxRect.left + rRect.width / 2;
  const cy = rRect.top - boxRect.top + rRect.height / 2;

  const particles = [];
  for (let i = 0; i < 75; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 3 + Math.random() * 9;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 1.5,
      size: 2.2 + Math.random() * 4,
      color: i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? accentColor : '#fbbf24')
    });
  }

  const dur = 680;
  const start = performance.now();
  if (fusionFxAnimId) cancelAnimationFrame(fusionFxAnimId);

  function frame(now) {
    const p = (now - start) / dur;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (p < 1) {
      // Podwójna fala uderzeniowa
      [0, 0.16].forEach(delay => {
        const lp = Math.max(0, (p - delay) / (1 - delay));
        if (lp <= 0) return;
        ctx.save();
        ctx.strokeStyle = delay === 0 ? accentColor : '#fbbf24';
        ctx.globalAlpha = Math.max(0, 1 - lp);
        ctx.lineWidth = 4 * (1 - lp) + 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 20 + lp * 180, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      particles.forEach(pt => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.18;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      fusionFxAnimId = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (onDone) onDone();
    }
  }

  fusionFxAnimId = requestAnimationFrame(frame);
}

window.toggleFusionItem = function(uid) {
  if (isFusionAnimating) return;
  const item = metaState.inventory.find(i => i.uid === uid);
  if (!item) return;

  lastForgedShowcase = null;
  const existingIdx = fusionSelectedUids.indexOf(uid);
  if (existingIdx !== -1) {
    fusionSelectedUids.splice(existingIdx, 1);
  } else {
    if (fusionSelectedUids.length > 0) {
      const first = metaState.inventory.find(i => i.uid === fusionSelectedUids[0]);
      if (!first || first.archetypeId !== item.archetypeId || first.rarity !== item.rarity) {
        fusionSelectedUids = [uid];
      } else if (fusionSelectedUids.length < 3) {
        fusionSelectedUids.push(uid);
      } else {
        showDamagePopup('⚠️ WSZYSTKIE 3 SLOTY SĄ PEŁNE — KLIKNIJ ZAMIEŃ!', false);
        return;
      }
    } else {
      fusionSelectedUids = [uid];
    }
  }

  sound.init();
  sound.reload();
  renderArmoryFusion();
};

window.removeFusionSlot = function(slotIdx) {
  if (isFusionAnimating) return;
  if (slotIdx < 0 || slotIdx >= fusionSelectedUids.length) return;
  fusionSelectedUids.splice(slotIdx, 1);
  renderArmoryFusion();
};

window.executeSelectedFusion = function() {
  if (isFusionAnimating || fusionSelectedUids.length !== 3) return;
  const toConsume = fusionSelectedUids
    .map(uid => metaState.inventory.find(i => i.uid === uid))
    .filter(Boolean);
  if (toConsume.length !== 3) return;

  const { archetypeId, rarity } = toConsume[0];
  if (!toConsume.every(i => i.archetypeId === archetypeId && i.rarity === rarity)) return;

  const nextRarity = getNextRarity(rarity);
  if (!nextRarity) return;

  const curTier = RARITY_TIERS[rarity] || RARITY_TIERS.common;
  const nextTier = RARITY_TIERS[nextRarity] || RARITY_TIERS.legendary;

  isFusionAnimating = true;
  const btnSel = document.getElementById('btnFuseSelected');
  const btnAll = document.getElementById('btnFuseAll');
  if (btnSel) btnSel.disabled = true;
  if (btnAll) btnAll.disabled = true;

  playFusionAnimation(
    curTier.color,
    nextTier.color,
    () => {
      const consumeUids = new Set(toConsume.map(i => i.uid));
      let refundedParts = 0;
      let wasEquippedSlot = null;

      toConsume.forEach(it => {
        refundedParts += Number(it.spentParts) || 0;
        if (metaState.equipped[it.slot] === it.uid) {
          wasEquippedSlot = it.slot;
        }
      });

      metaState.inventory = metaState.inventory.filter(i => !consumeUids.has(i.uid));
      const forged = generateGearItem(nextRarity, archetypeId);
      metaState.inventory.push(forged);

      if (wasEquippedSlot) {
        metaState.equipped[wasEquippedSlot] = forged.uid;
      }
      if (refundedParts > 0) {
        metaState.parts += refundedParts;
      }

      fusionSelectedUids = [];
      lastForgedShowcase = { type: 'single', item: forged };
      saveGame();
      sound.win();

      showDamagePopup(
        refundedParts > 0
          ? `⚡ PRZEMIANA: ${forged.name.toUpperCase()} (${nextTier.name})! ZWROT +${refundedParts} 🔧`
          : `⚡ PRZEMIANA: ${forged.name.toUpperCase()} (${nextTier.name})!`,
        'heal'
      );
      updateMenuStatus();
      renderArmoryUI(currentArmoryFilter, 'fusion');
    },
    () => {
      isFusionAnimating = false;
      renderArmoryUI(currentArmoryFilter, 'fusion');
    }
  );
};

window.executeFuseAll = function() {
  if (isFusionAnimating) return;
  const groups = getEligibleFusionGroups();
  if (groups.length === 0) return;

  let totalForged = 0;
  let totalRefunded = 0;
  let highestRarityIdx = 0;
  const consumeUids = new Set();
  const newlyForged = [];

  groups.forEach(g => {
    const setsCount = Math.floor(g.items.length / 3);
    if (setsCount <= 0) return;

    const rIdx = RARITY_ORDER.indexOf(g.nextRarity);
    if (rIdx > highestRarityIdx) highestRarityIdx = rIdx;

    const sorted = g.items.slice().sort((a, b) => (metaState.equipped[a.slot] === a.uid ? 1 : 0) - (metaState.equipped[b.slot] === b.uid ? 1 : 0));

    for (let s = 0; s < setsCount; s++) {
      const triple = sorted.slice(s * 3, s * 3 + 3);
      let wasEqSlot = null;

      triple.forEach(it => {
        consumeUids.add(it.uid);
        totalRefunded += Number(it.spentParts) || 0;
        if (metaState.equipped[it.slot] === it.uid) {
          wasEqSlot = it.slot;
        }
      });

      const forged = generateGearItem(g.nextRarity, g.archetypeId);
      newlyForged.push(forged);
      totalForged++;

      if (wasEqSlot) {
        metaState.equipped[wasEqSlot] = forged.uid;
      }
    }
  });

  if (totalForged === 0) return;

  metaState.inventory = metaState.inventory.filter(i => !consumeUids.has(i.uid));
  newlyForged.forEach(it => metaState.inventory.push(it));
  if (totalRefunded > 0) metaState.parts += totalRefunded;

  const topTier = RARITY_TIERS[RARITY_ORDER[highestRarityIdx]] || RARITY_TIERS.epic;
  fusionSelectedUids = [];
  lastForgedShowcase = { type: 'batch', count: totalForged, color: topTier.color };
  isFusionAnimating = true;

  saveGame();
  sound.init();
  sound.win();

  showDamagePopup(
    totalRefunded > 0
      ? `⚡⚡ PRZEMIENIONO ${totalForged}× PRZEDMIOTÓW! ZWROT +${totalRefunded} 🔧`
      : `⚡⚡ PRZEMIENIONO ${totalForged}× PRZEDMIOTÓW!`,
    'heal'
  );
  updateMenuStatus();
  renderArmoryUI(currentArmoryFilter, 'fusion');

  playFuseAllWave(topTier.color, () => {
    isFusionAnimating = false;
    renderArmoryUI(currentArmoryFilter, 'fusion');
  });
};

window.upgradeGearItem = function(uid) {
  const item = metaState.inventory.find(i => i.uid === uid);
  if (!item) return;
  const lvl = getItemLevel(item);
  if (lvl >= ITEM_MAX_LEVEL) return;
  const cost = getItemUpgradeCost(item);
  if (metaState.parts < cost) {
    sound.init(); sound.damage();
    showDamagePopup('❌ ZA MAŁO CZĘŚCI TECHNICZNYCH (🔧)!', true);
    return;
  }

  sound.init();
  metaState.parts -= cost;
  item.level = lvl + 1;
  item.spentParts = (Number(item.spentParts) || 0) + cost;
  item.stats = getItemEffectiveStats(item);
  saveGame();
  sound.coin();
  showDamagePopup(`🔧 ${item.name.toUpperCase()} ➔ POZ. ${item.level}!`, 'heal');
  updateMenuStatus();
  renderArmoryUI(currentArmoryFilter, currentArmoryTab);
};

window.equipWeapon = function(type) {
  metaState.equipped.weapon = type;
  player.currentWeapon = type;
  saveGame();
  renderArmoryUI();
  updateHUD();
};

window.equipItem = function(uid) {
  const it = metaState.inventory.find(i => i.uid === uid);
  if (!it) return;
  metaState.equipped[it.slot] = it.uid;
  saveGame();
  renderArmoryUI();
};

window.unequipSlot = function(slot) {
  metaState.equipped[slot] = null;
  saveGame();
  renderArmoryUI();
};

function renderUpgradesUI() {
  const grid = document.getElementById('upgradesGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const coinsEl = document.getElementById('upgradesCoinsDisplay');
  if (coinsEl) coinsEl.innerText = `${metaState.coins} 🪙`;

  let totalLvl = 0;
  let totalMax = 0;

  Object.entries(upgradeDefs).forEach(([key, upg]) => {
    totalLvl += upg.level;
    totalMax += upg.maxLevel;

    const isMax = upg.level >= upg.maxLevel;
    const cost = Math.round(upg.baseCost * Math.pow(upg.costMult, upg.level));
    const canAfford = metaState.coins >= cost && !isMax;

    const card = document.createElement('div');
    card.className = 'cyber-card cyber-cut-sm border border-slate-800 hover:border-cyan-500/50 p-3 flex flex-col justify-between';

    let pips = '';
    for (let i = 0; i < upg.maxLevel; i++) {
      pips += `<div class="h-1.5 flex-1 rounded-sm mx-0.5 ${i < upg.level ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]' : 'bg-slate-800'}"></div>`;
    }

    card.innerHTML = `
      <div>
        <div class="flex items-center justify-between mb-1">
          <span class="text-xs font-bold text-white flex items-center gap-1.5">
            <span>${upg.icon}</span> <span>${upg.name}</span>
          </span>
          <span class="text-[10px] mono text-cyan-300 font-bold">${upg.level}/${upg.maxLevel}</span>
        </div>
        <div class="text-[10px] text-slate-400 mono mb-2">${upg.fmt(upg.apply(upg.level || 1))}</div>
        <div class="flex w-full mb-3">${pips}</div>
      </div>
      <button class="btn-upgrade-action w-full py-1.5 rounded-lg text-xs mono font-bold uppercase transition cursor-pointer ${isMax ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : (canAfford ? 'bg-gradient-to-r from-cyan-500 to-teal-400 hover:brightness-110 text-slate-950' : 'bg-slate-800 text-slate-400')}" ${isMax || !canAfford ? 'disabled' : ''}>
        ${isMax ? 'MAKSIMUM' : `${cost} 🪙`}
      </button>
    `;

    if (canAfford) {
      card.querySelector('.btn-upgrade-action').addEventListener('click', () => {
        sound.init();
        metaState.coins -= cost;
        upg.level++;
        saveGame();
        sound.coin();
        renderUpgradesUI();
        updateMenuStatus();
      });
    }

    grid.appendChild(card);
  });

  const progEl = document.getElementById('upgradesTotalProgress');
  if (progEl) progEl.innerText = `${totalLvl} / ${totalMax} MODUŁÓW`;
}
