function startCrateOpeningAnimation(crateType, item) {
  lastRevealedLootItem = item;
  lastOpenedCrateType = crateType;
  const modal = document.getElementById('lootRevealModal');
  const card = document.getElementById('lootCardContainer');
  const canvas = document.getElementById('crateCanvas');
  if (!modal || !canvas) return;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  card.classList.remove('opacity-100', 'scale-100');
  card.classList.add('opacity-0', 'scale-90');

  const ctx = canvas.getContext('2d');
  const tier = RARITY_TIERS[item.rarity] || RARITY_TIERS.common;
  const crateImg = getPreRenderedCrate(crateType);

  let startTime = performance.now();
  const shakeDuration = 780;
  const explosionTime = 1280;

  const particles = [];
  for (let i = 0; i < 80; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 3.2 + Math.random() * 8.5;
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2 + 6,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 2.8,
      color: Math.random() < 0.7 ? tier.color : '#ffffff',
      size: 2.5 + Math.random() * 4.2,
      alpha: 1.0,
      decay: 0.02
    });
  }

  if (crateCanvasAnimId) cancelAnimationFrame(crateCanvasAnimId);

  function renderFrame(now) {
    const elapsed = now - startTime;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2 + 6;

    if (elapsed < shakeDuration) {
      const prog = elapsed / shakeDuration;
      const shakeX = (Math.random() - 0.5) * (prog * 16);
      const shakeY = (Math.random() - 0.5) * (prog * 10);
      const scale = 1 + prog * 0.14;

      // Snopy światła w kolorze wylosowanej rzadkości
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 125 * prog + 30);
      glow.addColorStop(0, tier.color + '88');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(cx + shakeX, cy + shakeY);
      ctx.scale(scale, scale);
      ctx.drawImage(crateImg, -120, -100, 240, 200);
      ctx.restore();

      crateCanvasAnimId = requestAnimationFrame(renderFrame);
    } else if (elapsed < explosionTime) {
      const boomProg = (elapsed - shakeDuration) / (explosionTime - shakeDuration);

      // Fala uderzeniowa
      ctx.save();
      ctx.strokeStyle = tier.color;
      ctx.globalAlpha = Math.max(0, 1 - boomProg);
      ctx.lineWidth = 4 * (1 - boomProg) + 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 25 + boomProg * 140, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.alpha = Math.max(0, p.alpha - p.decay);
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      crateCanvasAnimId = requestAnimationFrame(renderFrame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      populateLootCard(item, tier);
      card.classList.remove('opacity-0', 'scale-90');
      card.classList.add('opacity-100', 'scale-100');
      sound.win();
    }
  }

  sound.reload();
  crateCanvasAnimId = requestAnimationFrame(renderFrame);
}

function populateLootCard(item, tier) {
  const card = document.getElementById('lootCardContainer');
  if (card) {
    card.style.borderColor = tier.color;
    card.style.boxShadow = `0 0 40px ${tier.color}44`;
  }

  const slotMap = { head: 'GŁOWA', chest: 'KLATKA', pants: 'SPODNIE', boots: 'BUTY' };
  const slotTag = document.getElementById('lootSlotTag');
  if (slotTag) slotTag.innerText = slotMap[item.slot] || item.slot.toUpperCase();

  const badge = document.getElementById('lootRarityBadge');
  if (badge) {
    badge.innerText = tier.name;
    badge.style.backgroundColor = `${tier.color}25`;
    badge.style.color = tier.color;
  }

  const itemCanvas = document.getElementById('lootItemCanvas');
  if (itemCanvas) drawGearOnCanvas(itemCanvas, item.slot, tier.color, false);

  const nameEl = document.getElementById('lootItemName');
  if (nameEl) {
    nameEl.innerText = item.name;
    nameEl.style.color = tier.color;
  }

  const statsContainer = document.getElementById('lootItemStatsList');
  if (statsContainer) {
    statsContainer.innerHTML = '';
    const eff = getItemEffectiveStats(item);
    Object.entries(eff).forEach(([statKey, val]) => {
      let label = statKey;
      let formatted = `${val}`;
      if (statKey === 'bonusHp') { label = 'Pancerz'; formatted = `+${val} HP`; }
      else if (statKey === 'bonusStamina') { label = 'Kondycja'; formatted = `+${val} STAM`; }
      else if (statKey === 'bonusSpeed') { label = 'Mobilność'; formatted = `+${Math.round(val * 100)}%`; }
      else if (statKey === 'bonusHeadshotDmg') { label = 'Moc w Wizjer'; formatted = `+${val} DMG`; }
      else if (statKey === 'bonusJumpDiscount') { label = 'Koszt Skoku'; formatted = `-${Math.round(val * 100)}%`; }
      else if (statKey === 'bonusSprintDiscount') { label = 'Koszt Sprintu'; formatted = `-${Math.round(val * 100)}%`; }
      else if (statKey === 'bonusCoinMagnet') { label = 'Magnes Monet'; formatted = `+${val}m`; }
      else if (statKey === 'bonusAmmoRes') { label = 'Zapas Amunicji'; formatted = `+${val}`; }
      else if (statKey === 'bonusRegen') { label = 'Regeneracja'; formatted = `+${val}/s`; }
      else if (statKey === 'bonusReloadSpeed') { label = 'Przeładowanie'; formatted = `-${Math.round(val * 100)}%`; }
      else if (statKey === 'bonusSlideBoost') { label = 'Wślizg'; formatted = `+${Math.round(val * 100)}%`; }

      const row = document.createElement('div');
      row.className = 'flex justify-between items-center';
      row.innerHTML = `<span class="text-slate-400">${label}:</span> <span class="text-emerald-400 font-bold">${formatted}</span>`;
      statsContainer.appendChild(row);
    });
  }

  const costMap = { scout: 45, military: 110, blackmarket: 260 };
  const cost = costMap[lastOpenedCrateType] || 45;
  const againBtn = document.getElementById('lootOpenAgainBtn');
  if (againBtn) {
    const canAfford = metaState.coins >= cost;
    againBtn.innerText = `PONOWNIE (${cost} 🪙)`;
    againBtn.disabled = !canAfford;
    againBtn.className = canAfford
      ? 'py-2.5 px-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black rounded-xl text-xs uppercase mono transition shadow-md cursor-pointer'
      : 'py-2.5 px-3 bg-slate-800 text-slate-500 font-bold rounded-xl text-xs uppercase mono cursor-not-allowed';
  }
}

function openLootCrate(type) {
  sound.init();
  let cost = 45;
  let rollTiers = [];

  if (type === 'scout') {
    cost = 45;
    rollTiers = [{ tier: 'common', weight: 70 }, { tier: 'uncommon', weight: 25 }, { tier: 'rare', weight: 5 }];
  } else if (type === 'military') {
    cost = 110;
    rollTiers = [{ tier: 'common', weight: 20 }, { tier: 'uncommon', weight: 50 }, { tier: 'rare', weight: 25 }, { tier: 'epic', weight: 5 }];
  } else if (type === 'blackmarket') {
    cost = 260;
    rollTiers = [{ tier: 'uncommon', weight: 15 }, { tier: 'rare', weight: 50 }, { tier: 'epic', weight: 28 }, { tier: 'legendary', weight: 7 }];
  }

  if (metaState.coins < cost) {
    showDamagePopup('❌ ZA MAŁO MONET NA TĘ SKRZYNIĘ!', true);
    sound.damage();
    return;
  }

  metaState.coins -= cost;

  const totalWeight = rollTiers.reduce((acc, r) => acc + r.weight, 0);
  let rand = Math.random() * totalWeight;
  let chosenTier = rollTiers[0].tier;

  for (const entry of rollTiers) {
    if (rand < entry.weight) {
      chosenTier = entry.tier;
      break;
    }
    rand -= entry.weight;
  }

  const newItem = generateGearItem(chosenTier);
  metaState.inventory.push(newItem);
  saveGame();

  renderStoreUI();
  updateMenuStatus();
  startCrateOpeningAnimation(type, newItem);
}


function renderStoreUI() {
  const coinsEl = document.getElementById('storeCoinsVal');
  if (coinsEl) coinsEl.innerText = `${metaState.coins} 🪙`;

  const btnShotgun = document.getElementById('btnBuyShotgunStore');
  if (btnShotgun) {
    if (metaState.shotgunUnlocked) {
      btnShotgun.innerText = 'POSIADANY';
      btnShotgun.className = 'w-full py-1.5 bg-slate-800 text-slate-400 font-mono text-xs uppercase rounded-lg cursor-not-allowed';
      btnShotgun.onclick = null;
    } else {
      const canAfford = metaState.coins >= 150;
      btnShotgun.innerText = '150 🪙';
      btnShotgun.className = `w-full py-1.5 rounded-lg text-xs mono uppercase font-black transition cursor-pointer ${canAfford ? 'bg-purple-600 hover:bg-purple-500 text-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`;
      btnShotgun.onclick = () => {
        if (metaState.coins >= 150) {
          sound.init();
          metaState.coins -= 150;
          metaState.shotgunUnlocked = true;
          metaState.equipped.weapon = 'shotgun';
          saveGame();
          sound.reload();
          showDamagePopup('💥 ODBLOKOWANO SHOTGUN!');
          renderStoreUI();
          updateMenuStatus();
        }
      };
    }
  }

  drawStoreGraphics();
}
