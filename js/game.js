'use strict';

(function () {
  const TF = window.ToyFactory;
  const UPGRADES = TF.UPGRADES;
  const TOY_UPGRADES = TF.TOY_UPGRADES;
  const MILESTONES = TF.MILESTONES;
  const PRESTIGE = TF.PRESTIGE;
  const PRESTIGE_UPGRADES = TF.PRESTIGE_UPGRADES;
  const ACHIEVEMENTS = TF.ACHIEVEMENTS;
  const getUpgradeCost = TF.getUpgradeCost;
  const audio = TF.audio;

  // Same key as older versions on purpose, so existing saves keep loading.
  const SAVE_KEY = 'toy-factory-save-v1';
  const LEGACY_BACKUP_KEY = 'toy-factory-save-v1-backup-before-prestige';
  const UNREADABLE_BACKUP_KEY = 'toy-factory-save-v1-backup-unreadable';
  const SAVE_VERSION = 3;
  const FONT_STEPS = [1, 1.125, 1.25, 1.5, 1.75, 2];
  const DEFAULT_FONT_STEP = 3;
  const OFFLINE_NOTICE_MIN_SECONDS = 30;
  const OFFLINE_TICK_THRESHOLD_SECONDS = 5;

  const els = {};
  const cards = {};
  const toyCards = {};
  const starCards = {};
  const achievementCards = {};
  const textCache = {};
  let state = createDefaultState();
  let announceQueue = [];
  let announceTimer = null;
  let lastTick = performance.now();
  let introDone = false; // the unlock announcement waits for the welcome-back message
  let snowstormActive = false;
  let snowstormRemaining = 0;
  let snowstormNextIn = 0;
  let toyUnlockAnnounced = {};
  let buyMode = '1';
  let comboClicks = 0;
  let comboWindowTimer = null;
  let comboActive = false;
  let comboRemaining = 0;
  let sleighActive = false;
  let sleighRemaining = 0;
  let sleighNextIn = 0;
  let suppressWrapClickUntil = 0;
  let activeHoldSource = null;
  let holdInterval = null;
  let dailyDismissed = false;
  let lastTickWall = Date.now();

  const SNOWSTORM_MIN_DELAY = 240;
  const SNOWSTORM_MAX_DELAY = 480;
  const SNOWSTORM_DURATION = 30;
  const COMBO_CLICK_TARGET = 25;
  const COMBO_WINDOW_SECONDS = 3;
  const COMBO_DURATION = 15;
  const COMBO_MULTIPLIER = 1.5;
  const SLEIGH_MIN_DELAY = 120;
  const SLEIGH_MAX_DELAY = 240;
  const SLEIGH_DURATION = 20;
  const HOLD_INTERVAL_MS = 140;
  const HOLD_COMBO_REDUCTION_MS = 10;
  const HOLD_SNOWSTORM_REDUCTION_MS = 20;

  function createDefaultState() {
    const owned = {};
    const unlocked = {};
    const toyOwned = {};
    const prestigeUpgrades = {};
    const achievements = {};
    const achievementsSeen = {};
    UPGRADES.forEach(function (upgrade) { owned[upgrade.id] = 0; unlocked[upgrade.id] = false; });
    TOY_UPGRADES.forEach(function (upgrade) { toyOwned[upgrade.id] = 0; });
    PRESTIGE_UPGRADES.forEach(function (upgrade) { prestigeUpgrades[upgrade.id] = 0; });
    ACHIEVEMENTS.forEach(function (achievement) { achievements[achievement.id] = false; achievementsSeen[achievement.id] = false; });
    return {
      gifts: 0, total: 0, owned: owned, unlocked: unlocked, toyOwned: toyOwned, toys: 0, totalToys: 0, milestoneIndex: 0,
      muted: false, volume: 100, fontStep: DEFAULT_FONT_STEP, savedAt: Date.now(), version: SAVE_VERSION,
      totalClicks: 0, chestsOpened: 0, lifetimeGifts: 0, playTimeSeconds: 0, bestRate: 0, bestSeasonTotal: 0,
      snowstormsSeen: 0, sleighsClaimed: 0, achievements: achievements, achievementsSeen: achievementsSeen,
      // Prestige data. These survive a new season.
      stars: 0, starsEarned: 0, christmases: 0, prestigeUpgrades: prestigeUpgrades, prestigeAnnounced: false,
      pendingChests: 0, chestMilestones: [], lastDailyDate: '', dailyDaysPlayed: 0, dailyRewardPending: false, dailyReward: null, welcomeSeen: false, seasonClickBonus: 0, seasonAutoBonus: 0,
      fireworks: 0, fireworksEarned: 0, newYears: 0, newYearUnlocked: false, newYearAnnounced: false
    };
  }

  /* ---------- Formatting ---------- */

  function formatNumber(value, spoken, decimals) {
    const places = decimals || 0;
    if (value < 1e6) {
      const rounded = places ? Math.round(value * Math.pow(10, places)) / Math.pow(10, places) : Math.floor(value);
      return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: places }).format(rounded);
    }
    if (value >= 1e36) {
      const exponent = Math.floor(Math.log10(value));
      const coefficient = value / Math.pow(10, exponent);
      const coefficientText = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(coefficient);
      return spoken
        ? coefficientText + ' vezes 10 elevado a ' + exponent
        : coefficientText + 'e' + exponent;
    }
    const units = [
      [1e33, 'dec', 'decilhão', 'decilhões'],
      [1e30, 'non', 'nonilhão', 'nonilhões'],
      [1e27, 'oct', 'octilhão', 'octilhões'],
      [1e24, 'sep', 'septilhão', 'septilhões'],
      [1e21, 'sex', 'sextilhão', 'sextilhões'],
      [1e18, 'qui', 'quintilhão', 'quintilhões'],
      [1e15, 'qua', 'quatrilhão', 'quatrilhões'],
      [1e12, 'tri', 'trilhão', 'trilhões'],
      [1e9, 'bi', 'bilhão', 'bilhões'],
      [1e6, 'mi', 'milhão', 'milhões']
    ];
    for (let i = 0; i < units.length; i += 1) {
      if (value >= units[i][0]) {
        const amount = value / units[i][0];
        const promote = i > 0 && Math.round(amount * 100) / 100 >= 1000;
        const unit = promote ? units[i - 1] : units[i];
        const text = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value / unit[0]);
        return text + ' ' + (spoken ? (text === '1' ? unit[2] : unit[3]) : unit[1]);
      }
    }
    return String(value);
  }

  // Small values keep two decimals now that star bonuses make fractions possible.
  function formatPower(value, spoken) {
    return formatNumber(value, spoken, value < 100 ? 2 : 0);
  }

  function giftsText(amount, spoken) {
    return quantityText(amount, 'presente', 'presentes', spoken);
  }

  function quantityText(amount, singular, plural, spoken, decimals) {
    const places = decimals || 0;
    const shown = places ? Math.round(amount * Math.pow(10, places)) / Math.pow(10, places) : Math.floor(amount);
    return formatNumber(amount, spoken, decimals) + (shown === 1 ? ' ' + singular : ' ' + plural);
  }

  function starsLabel(count, spoken) {
    return formatNumber(count, spoken) + (count === 1 ? ' Estrela de Natal' : ' Estrelas de Natal');
  }

  function fireworksText(count, spoken) {
    return formatNumber(count, spoken) + (count === 1 ? ' Fogo de Artifício' : ' Fogos de Artifício');
  }

  // Texto dos botões de compra: o nome visível começa igual ao nome acessível.
  function buyLabelText(name, count, costText, canBuy) {
    const quantity = count ? ' (' + count + 'x)' : '';
    return canBuy ? 'Comprar ' + name + quantity + ' por ' + costText : name + quantity + ': custa ' + costText;
  }

  function setBuyButton(button, name, count, cost, canBuy, currency) {
    const visibleCost = currency ? currency(cost, false) : giftsText(cost, false);
    const spokenCost = currency ? currency(cost, true) : giftsText(cost, true);
    button.textContent = buyLabelText(name, count, visibleCost, canBuy);
    button.setAttribute('aria-label', buyLabelText(name, count, spokenCost, canBuy) + (canBuy ? '' : ', ainda indisponível para esta quantidade'));
  }

  function unitsOf(count, name) {
    return (count === 1 ? '1 unidade de ' : count + ' unidades de ') + name;
  }

  function boughtText(count, name) {
    return (count === 1 ? '1 unidade de ' + name + ' comprada' : count + ' unidades de ' + name + ' compradas');
  }

  function getBonusPercent(starsEarned) {
    return Math.round(starsEarned * PRESTIGE.bonusPerStar * 100);
  }

  function formatBonus(starsEarned) {
    return '+' + formatNumber(getBonusPercent(starsEarned)) + '%';
  }

  function spokenBonus(starsEarned) {
    return 'mais ' + formatNumber(getBonusPercent(starsEarned), true) + ' por cento';
  }

  function formatDuration(seconds) {
    const total = Math.max(1, Math.round(seconds));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const unit = function (amount, one, many) { return amount + ' ' + (amount === 1 ? one : many); };
    const parts = [];
    if (days) parts.push(unit(days, 'dia', 'dias'));
    if (hours) parts.push(unit(hours, 'hora', 'horas'));
    if (minutes && !days) parts.push(unit(minutes, 'minuto', 'minutos'));
    if (!parts.length) parts.push(unit(total, 'segundo', 'segundos'));
    return parts.join(' e ');
  }

  function setText(element, key, text) {
    if (textCache[key] !== text) { textCache[key] = text; element.textContent = text; }
  }

  /* ---------- Derived values ---------- */

  function getEffects() {
    return TF.getPrestigeEffects(state.prestigeUpgrades);
  }

  function getStarMultiplier() {
    return TF.getStarBonus(state.starsEarned);
  }

  function getFireworkMultiplier() {
    return TF.getFireworkBonus(state.fireworksEarned);
  }

  function getSnowstormMultiplier() {
    return snowstormActive && !document.hidden ? 2 : 1;
  }

  function getComboMultiplier() {
    return comboActive && !document.hidden ? COMBO_MULTIPLIER : 1;
  }

  function getClickPower() {
    const base = UPGRADES.reduce(function (sum, upgrade) {
      return upgrade.type === 'click' ? sum + upgrade.power * state.owned[upgrade.id] : sum;
    }, 1);
    return base * getStarMultiplier() * getFireworkMultiplier() * getEffects().clickMultiplier * (1 + state.seasonClickBonus) * getSnowstormMultiplier() * getComboMultiplier();
  }

  function getRate(includeSnowstorm) {
    const base = UPGRADES.reduce(function (sum, upgrade) {
      return upgrade.type === 'auto' ? sum + upgrade.power * state.owned[upgrade.id] : sum;
    }, 0);
    const eventMultiplier = includeSnowstorm === false ? 1 : getSnowstormMultiplier();
    const comboMultiplier = includeSnowstorm === false ? 1 : getComboMultiplier();
    return base * getStarMultiplier() * getFireworkMultiplier() * getEffects().autoMultiplier * (1 + state.seasonAutoBonus) * eventMultiplier * comboMultiplier;
  }

  function getToyRate(includeSnowstorm) {
    const base = TOY_UPGRADES.reduce(function (sum, upgrade) {
      return sum + upgrade.power * state.toyOwned[upgrade.id];
    }, 0);
    const eventMultiplier = includeSnowstorm === false ? 1 : getSnowstormMultiplier();
    const comboMultiplier = includeSnowstorm === false ? 1 : getComboMultiplier();
    return base * getStarMultiplier() * getFireworkMultiplier() * getEffects().autoMultiplier * (1 + state.seasonAutoBonus) * eventMultiplier * comboMultiplier;
  }

  function costOf(upgrade, effects) {
    return getUpgradeCost(upgrade, state.owned[upgrade.id], (effects || getEffects()).costMultiplier);
  }

  function getPurchasePlan(upgrade, owned, budget, effects) {
    const costMultiplier = (effects || getEffects()).costMultiplier;
    const requested = buyMode === 'max' ? 0 : Number(buyMode);
    let result;
    if (buyMode === 'max') {
      result = TF.getMaxAffordable(upgrade, owned, budget, costMultiplier);
    } else {
      result = {
        count: requested,
        cost: TF.getBulkUpgradeCost(upgrade, owned, requested, costMultiplier)
      };
    }
    const canBuy = result.count > 0 && budget >= result.cost;
    return {
      count: result.count > 0 ? result.count : 1,
      cost: result.count > 0 ? result.cost : getUpgradeCost(upgrade, owned, costMultiplier),
      canBuy: canBuy
    };
  }

  // Everything the Christmas Eve area needs to know about the current season.
  function getPrestigeInfo() {
    const gain = TF.getStarsForTotal(state.total);
    const currentTarget = gain > 0 ? TF.getTotalForStars(gain) : 0;
    const nextTarget = TF.getTotalForStars(gain + 1);
    return {
      gain: gain,
      available: gain >= 1,
      missing: Math.max(0, Math.ceil(nextTarget - state.total)),
      progress: Math.min(100, Math.max(0, ((state.total - currentTarget) / (nextTarget - currentTarget)) * 100))
    };
  }

  function getNewYearInfo() {
    const gain = TF.getFireworksForTotal(state.totalToys);
    const currentTarget = gain > 0 ? TF.getTotalForFireworks(gain) : 0;
    const nextTarget = TF.getTotalForFireworks(gain + 1);
    return {
      gain: gain,
      available: gain >= 1,
      missing: Math.max(0, Math.ceil(nextTarget - state.totalToys)),
      progress: Math.min(100, Math.max(0, ((state.totalToys - currentTarget) / (nextTarget - currentTarget)) * 100))
    };
  }

  /* ---------- Screen reader announcements (live region) ---------- */

  function announce(message) {
    announceQueue.push(message);
    if (announceTimer) return;
    announceTimer = setTimeout(function () {
      const text = announceQueue.join(' ');
      announceQueue = [];
      announceTimer = null;
      els.liveRegion.textContent = '';
      setTimeout(function () { els.liveRegion.textContent = text; }, 40);
    }, 150);
  }

  // Stars, bonus and prestige status are only spoken once they matter: after the first Christmas or once the goal is reached.
  function announceStatus() {
    const info = getPrestigeInfo();
    let message = 'Você tem ' + formatNumber(state.gifts, true) + ' presentes. Produção automática: ' +
      quantityText(getRate(), 'presente', 'presentes', true, 1) + ' por segundo. Cada clique rende ' + formatPower(getClickPower(), true) + ' presentes.';
    if (state.christmases > 0 || info.available || state.newYearUnlocked) {
      const prestigeText = info.available
        ? 'Prestígio disponível: se você entregar os presentes agora, ganha ' + starsLabel(info.gain, true) + '.'
        : 'Prestígio ainda não disponível: faltam ' + formatNumber(info.missing, true) + ' presentes nesta temporada.';
      message += ' Estrelas de Natal: ' + formatNumber(state.stars, true) + ', com bônus de produção ' + spokenBonus(state.starsEarned) + '. ' +
        'Natais celebrados: ' + formatNumber(state.christmases, true) + '. ' + prestigeText;
    }
    if (state.newYearUnlocked) {
      message += ' Brinquedos prontos: ' + formatNumber(state.toys, true) + ', produzindo ' + quantityText(getToyRate(), 'brinquedo', 'brinquedos', true, 1) +
        ' por segundo. Fogos de Artifício: ' + formatNumber(state.fireworks, true) + ', com bônus de ' +
        formatNumber((getFireworkMultiplier() - 1) * 100, true) + ' por cento.';
    }
    const cheapestUnlocked = UPGRADES.reduce(function (cheapest, upgrade) {
      if (!state.unlocked[upgrade.id]) return cheapest;
      const cost = costOf(upgrade);
      if (!cheapest || cost < cheapest.cost) return { upgrade: upgrade, cost: cost };
      return cheapest;
    }, null);
    if (cheapestUnlocked) {
      message += state.gifts >= cheapestUnlocked.cost
        ? ' Você já pode comprar ' + cheapestUnlocked.upgrade.name + ' por ' + formatNumber(cheapestUnlocked.cost, true) + ' presentes.'
        : ' A melhoria mais barata é ' + cheapestUnlocked.upgrade.name + '; faltam ' + formatNumber(Math.ceil(cheapestUnlocked.cost - state.gifts), true) + ' presentes.';
    }
    announce(message);
  }

  /* ---------- Save / load ---------- */

  function saveState() {
    state.savedAt = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (error) { /* storage unavailable */ }
  }

  // Keeps one copy of a save made before the prestige update, in case anything goes wrong.
  function backupLegacySave(raw) {
    try {
      if (localStorage.getItem(LEGACY_BACKUP_KEY) === null) localStorage.setItem(LEGACY_BACKUP_KEY, raw);
    } catch (error) { /* storage unavailable */ }
  }

  function loadState() {
    let raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (error) { return; }
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('unreadable save');
      if (!(data.version >= SAVE_VERSION)) backupLegacySave(raw);
      const safe = function (value, fallback) { return Number.isFinite(value) && value >= 0 ? value : fallback; };
      const safeInt = function (value, fallback) { return Math.floor(safe(value, fallback)); };
      const next = createDefaultState();
      next.gifts = safe(data.gifts, 0);
      next.total = Math.max(safe(data.total, 0), next.gifts);
      next.milestoneIndex = Math.min(safeInt(data.milestoneIndex, 0), MILESTONES.length);
      next.muted = data.muted === true;
      next.volume = Math.min(100, safeInt(data.volume, 100));
      ACHIEVEMENTS.forEach(function (achievement) {
        next.achievements[achievement.id] = Boolean(data.achievements && data.achievements[achievement.id]);
        next.achievementsSeen[achievement.id] = Boolean(data.achievementsSeen && data.achievementsSeen[achievement.id]);
      });
      next.totalClicks = safeInt(data.totalClicks, 0);
      next.chestsOpened = safeInt(data.chestsOpened, 0);
      next.lifetimeGifts = safe(data.lifetimeGifts, next.total);
      next.playTimeSeconds = safe(data.playTimeSeconds, 0);
      next.bestRate = safe(data.bestRate, 0);
      next.bestSeasonTotal = Math.max(safe(data.bestSeasonTotal, 0), next.total);
      next.snowstormsSeen = safeInt(data.snowstormsSeen, 0);
      next.sleighsClaimed = safeInt(data.sleighsClaimed, 0);
      next.toys = safe(data.toys, 0);
      next.totalToys = Math.max(safe(data.totalToys, 0), next.toys);
      TOY_UPGRADES.forEach(function (upgrade) {
        next.toyOwned[upgrade.id] = safeInt(data.toyOwned && data.toyOwned[upgrade.id], 0);
      });
      next.fontStep = data.version >= 2
        ? Math.min(safeInt(data.fontStep, DEFAULT_FONT_STEP), FONT_STEPS.length - 1)
        : DEFAULT_FONT_STEP;
      const hasLegacyProgress = safe(data.total, 0) > 0 || safe(data.gifts, 0) > 0 || (typeof data.lastDailyDate === 'string' && data.lastDailyDate !== '');
      next.welcomeSeen = typeof data.welcomeSeen === 'boolean' ? data.welcomeSeen : hasLegacyProgress;
      next.savedAt = safe(data.savedAt, Date.now());
      UPGRADES.forEach(function (upgrade) {
        next.owned[upgrade.id] = safeInt(data.owned && data.owned[upgrade.id], 0);
        next.unlocked[upgrade.id] = Boolean(data.unlocked && data.unlocked[upgrade.id]);
      });
      // Prestige fields: older saves do not have them, so every one falls back to a safe default.
      next.stars = safeInt(data.stars, 0);
      next.starsEarned = Math.max(safeInt(data.starsEarned, 0), next.stars);
      next.christmases = safeInt(data.christmases, 0);
      next.fireworks = safeInt(data.fireworks, 0);
      next.fireworksEarned = Math.max(safeInt(data.fireworksEarned, 0), next.fireworks);
      next.newYears = safeInt(data.newYears, 0);
      next.newYearUnlocked = data.newYearUnlocked === true || next.christmases >= 1;
      next.newYearAnnounced = data.newYearAnnounced === true;
      next.prestigeAnnounced = data.prestigeAnnounced === true;
      const savedChestMilestones = Array.isArray(data.chestMilestones) ? data.chestMilestones : [];
      next.chestMilestones = savedChestMilestones
        .map(function (value) { return safeInt(value, -1); })
        .filter(function (value) { return value >= 0 && value < MILESTONES.length; });
      next.pendingChests = Math.min(safeInt(data.pendingChests, 0), next.chestMilestones.length);
      next.lastDailyDate = typeof data.lastDailyDate === 'string' ? data.lastDailyDate : '';
      next.dailyDaysPlayed = safeInt(data.dailyDaysPlayed, 0);
      const savedDailyReward = data.dailyReward && typeof data.dailyReward === 'object' &&
        (data.dailyReward.type === 'gifts' || data.dailyReward.type === 'click' || data.dailyReward.type === 'auto' || data.dailyReward.type === 'star') &&
        Number.isFinite(data.dailyReward.amount) && data.dailyReward.amount > 0
        ? { type: data.dailyReward.type, amount: data.dailyReward.amount, rare: data.dailyReward.rare === true }
        : null;
      next.dailyReward = savedDailyReward;
      next.dailyRewardPending = data.dailyRewardPending === true && savedDailyReward !== null;
      next.seasonClickBonus = safe(data.seasonClickBonus, 0);
      next.seasonAutoBonus = safe(data.seasonAutoBonus, 0);
      PRESTIGE_UPGRADES.forEach(function (upgrade) {
        next.prestigeUpgrades[upgrade.id] = Math.min(upgrade.maxLevel, safeInt(data.prestigeUpgrades && data.prestigeUpgrades[upgrade.id], 0));
      });
      state = next;
    } catch (error) {
      try { localStorage.setItem(UNREADABLE_BACKUP_KEY, raw); } catch (storageError) { /* ignore */ }
      state = createDefaultState();
    }
  }

  /* ---------- Upgrade cards ---------- */

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function buildUpgradeCards() {
    els.clickList.textContent = '';
    els.autoList.textContent = '';
    UPGRADES.forEach(function (upgrade) {
      const item = createElement('li', 'upgrade-card');
      item.dataset.upgradeId = upgrade.id;
      const head = createElement('div', 'upgrade-head');
      const name = createElement('h3', 'upgrade-name', upgrade.name);
      const level = createElement('span', 'upgrade-level');
      head.append(name, level);
      const description = createElement('p', 'upgrade-desc', upgrade.description);
      const effect = createElement('p', 'upgrade-effect');
      const button = createElement('button', 'upgrade-buy');
      button.type = 'button';
      button.dataset.upgradeId = upgrade.id;
      item.append(head, description, effect, button);
      (upgrade.type === 'click' ? els.clickList : els.autoList).appendChild(item);
      cards[upgrade.id] = { item: item, level: level, effect: effect, button: button, key: '' };
    });
  }

  function describeEffect(upgrade, level, effects) {
    const star = getStarMultiplier();
    const firework = getFireworkMultiplier();
    if (upgrade.type === 'click') {
      const each = upgrade.power * star * firework * effects.clickMultiplier;
      return 'Cada nível: +' + formatPower(each) + ' por clique. Total: +' + formatPower(each * level) + '.';
    }
    const each = upgrade.power * star * firework * effects.autoMultiplier;
    return 'Cada unidade: ' + quantityText(each, 'presente', 'presentes', true, 1) + ' por segundo. Total: ' + quantityText(each * level, 'presente', 'presentes', true, 1) + ' por segundo.';
  }

  function setSubTabAlert(tab, badge, hasAlert) {
    if (!tab || !badge) return;
    badge.hidden = !hasAlert;
    tab.classList.toggle('has-alert', hasAlert);
    tab.setAttribute('aria-label', tab.textContent.trim() + (hasAlert ? ', há disponibilidade' : ''));
  }

  function updateCards() {
    const effects = getEffects();
    const effectsKey = getStarMultiplier() + '|' + getFireworkMultiplier() + '|' + effects.clickMultiplier + '|' + effects.autoMultiplier + '|' + buyMode;
    let clickAffordable = false;
    let autoAffordable = false;
    UPGRADES.forEach(function (upgrade) {
      const card = cards[upgrade.id];
      const owned = state.owned[upgrade.id];
      const plan = getPurchasePlan(upgrade, owned, state.gifts, effects);
      if (plan.canBuy && state.unlocked[upgrade.id]) {
        if (upgrade.type === 'click') clickAffordable = true;
        else autoAffordable = true;
      }
      card.item.hidden = !state.unlocked[upgrade.id];
      const key = owned + '|' + plan.count + '|' + plan.cost + '|' + plan.canBuy + '|' + effectsKey;
      if (card.key === key) return;
      card.key = key;
      card.level.textContent = 'Nível ' + owned;
      card.effect.textContent = describeEffect(upgrade, owned, effects);
      card.item.classList.toggle('is-affordable', plan.canBuy);
      card.button.setAttribute('aria-disabled', plan.canBuy ? 'false' : 'true');
      setBuyButton(card.button, upgrade.name, plan.count, plan.cost, plan.canBuy);
    });
    const toyAffordable = updateToyCards(effects, effectsKey);
    syncUpgradeSubTabs();
    setSubTabAlert(els.upgradeSubTabClick, els.upgradeSubBadgeClick, clickAffordable);
    setSubTabAlert(els.upgradeSubTabAuto, els.upgradeSubBadgeAuto, autoAffordable);
    setSubTabAlert(els.upgradeSubTabToys, els.upgradeSubBadgeToys, toyAffordable);
    const anyAffordable = clickAffordable || autoAffordable || toyAffordable;
    els.upgradeBadge.hidden = !anyAffordable;
    els.upgradeBadgeSr.hidden = !anyAffordable;
    els.upgradeTab.classList.toggle('has-alert', anyAffordable);
  }

  function buildToyUpgradeCards() {
    els.toyUpgradeList.textContent = '';
    TOY_UPGRADES.forEach(function (upgrade) {
      const item = createElement('li', 'upgrade-card');
      item.dataset.toyUpgradeId = upgrade.id;
      const head = createElement('div', 'upgrade-head');
      const name = createElement('h3', 'upgrade-name', upgrade.name);
      const level = createElement('span', 'upgrade-level');
      head.append(name, level);
      const description = createElement('p', 'upgrade-desc', upgrade.description);
      const effect = createElement('p', 'upgrade-effect');
      const button = createElement('button', 'upgrade-buy');
      button.type = 'button';
      button.dataset.toyUpgradeId = upgrade.id;
      item.append(head, description, effect, button);
      els.toyUpgradeList.appendChild(item);
      toyCards[upgrade.id] = { item: item, level: level, effect: effect, button: button, key: '' };
    });
  }

  function updateToyCards(effects, effectsKey) {
    const visible = state.newYearUnlocked;
    els.toyUpgradesSection.hidden = !visible || activeUpgradeSubTab !== 'toys';
    if (!visible) return false;
    let anyAffordable = false;
    TOY_UPGRADES.forEach(function (upgrade) {
      const card = toyCards[upgrade.id];
      const owned = state.toyOwned[upgrade.id];
      const unlocked = state.total >= upgrade.unlockAt;
      const plan = getPurchasePlan(upgrade, owned, state.gifts, effects);
      const affordable = unlocked && plan.canBuy;
      if (affordable) anyAffordable = true;
      const key = owned + '|' + unlocked + '|' + plan.count + '|' + plan.cost + '|' + affordable + '|' + effectsKey;
      if (card.key === key) return;
      card.key = key;
      card.item.hidden = !unlocked;
      card.level.textContent = 'Nível ' + owned;
      const each = upgrade.power * getStarMultiplier() * getFireworkMultiplier() * effects.autoMultiplier;
      card.effect.textContent = 'Cada unidade: ' + quantityText(each, 'brinquedo', 'brinquedos', true, 1) + ' por segundo. Total: ' + quantityText(each * owned, 'brinquedo', 'brinquedos', true, 1) + ' por segundo.';
      card.item.classList.toggle('is-affordable', affordable);
      card.button.setAttribute('aria-disabled', affordable ? 'false' : 'true');
      setBuyButton(card.button, upgrade.name, plan.count, plan.cost, affordable);
    });
    return anyAffordable;
  }

  /* ---------- Star shop cards ---------- */

  function buildStarCards() {
    els.starList.textContent = '';
    PRESTIGE_UPGRADES.forEach(function (upgrade) {
      const item = createElement('li', 'upgrade-card star-card');
      const head = createElement('div', 'upgrade-head');
      const name = createElement('h3', 'upgrade-name', upgrade.name);
      const level = createElement('span', 'upgrade-level');
      head.append(name, level);
      const description = createElement('p', 'upgrade-desc', upgrade.description);
      const effect = createElement('p', 'upgrade-effect');
      const button = createElement('button', 'upgrade-buy');
      button.type = 'button';
      button.dataset.starUpgradeId = upgrade.id;
      item.append(head, description, effect, button);
      els.starList.appendChild(item);
      starCards[upgrade.id] = { item: item, level: level, effect: effect, button: button, key: '' };
    });
  }

  // Returns true when at least one permanent upgrade can be bought right now.
  function updateStarCards() {
    let anyAffordable = false;
    PRESTIGE_UPGRADES.forEach(function (upgrade) {
      const card = starCards[upgrade.id];
      const level = state.prestigeUpgrades[upgrade.id];
      const maxed = level >= upgrade.maxLevel;
      const cost = maxed ? 0 : TF.getPrestigeUpgradeCost(upgrade, level);
      const affordable = !maxed && state.stars >= cost;
      if (affordable) anyAffordable = true;
      const key = level + '|' + cost + '|' + affordable;
      if (card.key === key) return;
      card.key = key;
      card.level.textContent = 'Nível ' + level + ' de ' + upgrade.maxLevel;
      card.effect.textContent = 'Agora: ' + upgrade.describe(level) +
        (maxed ? ' Nível máximo alcançado.' : ' Próximo nível: ' + upgrade.describe(level + 1));
      card.item.classList.toggle('is-affordable', affordable);
      card.item.classList.toggle('is-maxed', maxed);
      card.button.setAttribute('aria-disabled', affordable ? 'false' : 'true');
      if (maxed) {
        card.button.textContent = 'Nível máximo';
        card.button.setAttribute('aria-label', upgrade.name + ', nível máximo alcançado');
      } else {
        setBuyButton(card.button, upgrade.name, 0, cost, affordable, starsLabel);
      }
    });
    return anyAffordable;
  }

  function getAchievementValue(metric) {
    if (metric === 'upgradesBought') {
      const workshopLevels = UPGRADES.reduce(function (sum, upgrade) { return sum + state.owned[upgrade.id]; }, 0);
      return TOY_UPGRADES.reduce(function (sum, upgrade) { return sum + state.toyOwned[upgrade.id]; }, workshopLevels);
    }
    return state[metric] || 0;
  }

  function buildAchievementCards() {
    els.achievementList.textContent = '';
    ACHIEVEMENTS.forEach(function (achievement) {
      const item = createElement('li', 'achievement-card');
      const name = createElement('h3', 'achievement-name', achievement.name);
      const description = createElement('p', 'achievement-description', achievement.description);
      const status = createElement('p', 'achievement-status');
      item.append(name, description, status);
      els.achievementList.appendChild(item);
      achievementCards[achievement.id] = { item: item, status: status, key: '' };
    });
  }

  function renderAchievements() {
    if (!els.achievementList) return;
    let achievedCount = 0;
    let unseen = false;
    ACHIEVEMENTS.forEach(function (achievement) {
      const achieved = state.achievements[achievement.id] === true;
      if (achieved) achievedCount += 1;
      if (achieved && !state.achievementsSeen[achievement.id]) unseen = true;
      const card = achievementCards[achievement.id];
      const key = achieved ? 'achieved' : 'locked';
      if (card.key === key) return;
      card.key = key;
      card.item.classList.toggle('is-achieved', achieved);
      card.status.textContent = achieved ? 'Conquistada' : 'Bloqueada';
    });
    setText(els.achievementsCount, 'achievements-count', achievedCount + ' de ' + ACHIEVEMENTS.length + ' conquistas');
    els.achievementBadge.hidden = !unseen;
    els.achievementBadgeSr.hidden = !unseen;
    els.achievementTab.classList.toggle('has-alert', unseen);
  }

  function checkAchievements(silent) {
    const newlyUnlocked = [];
    ACHIEVEMENTS.forEach(function (achievement) {
      if (state.achievements[achievement.id] || getAchievementValue(achievement.metric) < achievement.target) return;
      state.achievements[achievement.id] = true;
      newlyUnlocked.push(achievement);
      if (activeTab === 'achievements') state.achievementsSeen[achievement.id] = true;
    });
    if (!newlyUnlocked.length) return;
    if (!silent) {
      announce('Conquistas desbloqueadas: ' + newlyUnlocked.map(function (achievement) { return achievement.name; }).join(', ') + '.');
      audio.playUnlock();
    }
    renderAchievements();
  }

  function markAchievementsSeen() {
    let changed = false;
    ACHIEVEMENTS.forEach(function (achievement) {
      if (state.achievements[achievement.id] && !state.achievementsSeen[achievement.id]) {
        state.achievementsSeen[achievement.id] = true;
        changed = true;
      }
    });
    if (changed) {
      renderAchievements();
      saveState();
    }
  }

  function buyStarUpgrade(id) {
    const upgrade = PRESTIGE_UPGRADES.find(function (item) { return item.id === id; });
    if (!upgrade) return;
    const level = state.prestigeUpgrades[id];
    if (level >= upgrade.maxLevel) {
      announce(upgrade.name + ' já está no nível máximo.');
      return;
    }
    const cost = TF.getPrestigeUpgradeCost(upgrade, level);
    if (state.stars < cost) {
      announce('Estrelas insuficientes. Faltam ' + starsLabel(cost - state.stars, true) + ' para comprar ' + upgrade.name + '.');
      return;
    }
    state.stars -= cost;
    state.prestigeUpgrades[id] = level + 1;
    // New starting helpers also show up in the current season, so the purchase is never wasted.
    if (upgrade.effectKey === 'startingHelpers') state.owned[PRESTIGE.startingHelperId] += upgrade.perLevel;
    audio.playBuy();
    announce(upgrade.name + ' comprada. Nível ' + (level + 1) + ' de ' + upgrade.maxLevel + '. Agora: ' + upgrade.describe(level + 1) +
      ' Estrelas restantes: ' + formatNumber(state.stars, true) + '.');
    renderAll();
    saveState();
  }

  /* ---------- Progress ---------- */

  function checkPrestigeUnlock() {
    if (!introDone || state.prestigeAnnounced || state.total < PRESTIGE.goal) return;
    state.prestigeAnnounced = true;
    announce('Prestígio desbloqueado. A Noite de Natal já está disponível na aba Estrelas de Natal.');
  }

  function checkNewYearAvailability(silent) {
    if (!state.newYearUnlocked || state.newYearAnnounced || !getNewYearInfo().available) return;
    state.newYearAnnounced = true;
    if (!silent) announce('Véspera de Ano Novo desbloqueada. A troca por Fogos de Artifício já está disponível na aba Estrelas de Natal.');
    saveState();
  }

  function checkProgress(silent) {
    let unlockedAny = false;
    UPGRADES.forEach(function (upgrade) {
      if (!state.unlocked[upgrade.id] && state.total >= upgrade.unlockAt) {
        state.unlocked[upgrade.id] = true;
        if (!silent && upgrade.unlockAt > 0) {
          unlockedAny = true;
          announce('Novo item disponível: ' + upgrade.name + '.');
        }
      }
    });
    if (state.newYearUnlocked) {
      TOY_UPGRADES.forEach(function (upgrade) {
        if (state.total < upgrade.unlockAt || toyUnlockAnnounced[upgrade.id]) return;
        toyUnlockAnnounced[upgrade.id] = true;
        if (!silent) {
          unlockedAny = true;
          announce('Novo item disponível: ' + upgrade.name + '.');
        }
      });
    }
    if (unlockedAny && !silent) audio.playUnlock();
    let reached = false;
    while (state.milestoneIndex < MILESTONES.length && state.total >= MILESTONES[state.milestoneIndex]) {
      const milestoneIndex = state.milestoneIndex;
      state.pendingChests += 1;
      state.chestMilestones.push(milestoneIndex);
      state.milestoneIndex += 1;
      reached = true;
      if (!silent) announce('Marco alcançado: ' + formatNumber(MILESTONES[milestoneIndex], true) +
        ' presentes embrulhados. Um presente-surpresa chegou! Toque para abrir.');
    }
    renderChestAlert();
    if (reached && !silent) audio.playMilestone();
    if (!silent) checkPrestigeUnlock();
  }

  function renderSnowstorm() {
    const hidden = !snowstormActive;
    if (els.snowstormStatus.hidden !== hidden) els.snowstormStatus.hidden = hidden;
    els.snowstormStatus.classList.toggle('is-active', !hidden);
    if (!hidden) setText(els.snowstormStatus, 'snowstorm', 'Nevasca ativa: produção em dobro, faltam ' + Math.max(0, Math.ceil(snowstormRemaining)) + ' segundos');
  }

  function scheduleSnowstorm() {
    snowstormNextIn = SNOWSTORM_MIN_DELAY + Math.random() * (SNOWSTORM_MAX_DELAY - SNOWSTORM_MIN_DELAY);
  }

  function startSnowstorm() {
    if (snowstormActive || document.hidden) return;
    snowstormActive = true;
    snowstormRemaining = SNOWSTORM_DURATION;
    refreshHoldInterval();
    state.snowstormsSeen += 1;
    audio.playSnowstormStart();
    announce('Nevasca começou! A produção automática e os cliques valem o dobro por 30 segundos.');
  }

  function updateSnowstorm(seconds) {
    if (document.hidden) return;
    if (snowstormActive) {
      snowstormRemaining -= seconds;
      if (snowstormRemaining <= 0) {
        snowstormActive = false;
        snowstormRemaining = 0;
        refreshHoldInterval();
        scheduleSnowstorm();
        audio.playSnowstormEnd();
        announce('A Nevasca terminou. A produção voltou ao normal.');
      }
    } else {
      snowstormNextIn -= seconds;
      if (snowstormNextIn <= 0) startSnowstorm();
    }
  }

  function renderCombo() {
    const hidden = !comboActive;
    if (els.comboStatus.hidden !== hidden) els.comboStatus.hidden = hidden;
    if (!hidden) setText(els.comboStatus, 'combo', 'Ritmo da Oficina ativo: produção e cliques em 150%, faltam ' + Math.max(0, Math.ceil(comboRemaining)) + ' segundos');
  }

  function clearComboWindow() {
    comboClicks = 0;
    if (comboWindowTimer) {
      clearTimeout(comboWindowTimer);
      comboWindowTimer = null;
    }
  }

  function startCombo() {
    clearComboWindow();
    comboActive = true;
    comboRemaining = COMBO_DURATION;
    refreshHoldInterval();
    audio.playCombo();
    announce('Ritmo da Oficina ativado! Produção automática e cliques valem 50% a mais por 15 segundos.');
  }

  function registerComboClick() {
    if (comboActive) return;
    comboClicks += 1;
    if (comboWindowTimer) clearTimeout(comboWindowTimer);
    comboWindowTimer = setTimeout(function () {
      comboClicks = 0;
      comboWindowTimer = null;
    }, COMBO_WINDOW_SECONDS * 1000);
    if (comboClicks >= COMBO_CLICK_TARGET) startCombo();
  }

  function updateCombo(seconds) {
    if (!comboActive) return;
    comboRemaining -= seconds;
    if (comboRemaining <= 0) {
      comboActive = false;
      comboRemaining = 0;
      refreshHoldInterval();
      announce('Ritmo da Oficina terminou. A produção voltou ao normal.');
    }
  }

  function renderSleighEvent() {
    const hidden = !sleighActive;
    if (els.sleighEventButton.hidden !== hidden) els.sleighEventButton.hidden = hidden;
  }

  function scheduleSleigh() {
    sleighNextIn = SLEIGH_MIN_DELAY + Math.random() * (SLEIGH_MAX_DELAY - SLEIGH_MIN_DELAY);
  }

  function startSleighEvent() {
    if (sleighActive || document.hidden) return;
    sleighActive = true;
    sleighRemaining = SLEIGH_DURATION;
    audio.playSleighAlert();
    announce('Trenó de Passagem disponível! Toque no botão para resgatar a recompensa.');
  }

  function updateSleighEvent(seconds) {
    if (document.hidden) return;
    if (sleighActive) {
      sleighRemaining -= seconds;
      if (sleighRemaining <= 0) {
        sleighActive = false;
        sleighRemaining = 0;
        scheduleSleigh();
      }
      return;
    }
    sleighNextIn -= seconds;
    if (sleighNextIn <= 0) startSleighEvent();
  }

  function claimSleighEvent() {
    if (!sleighActive) return;
    const automaticReward = getRate() * 90;
    const clickReward = getClickPower() * 25;
    const reward = Math.max(automaticReward, clickReward);
    sleighActive = false;
    sleighRemaining = 0;
    state.sleighsClaimed += 1;
    scheduleSleigh();
    addGifts(reward);
    audio.playSleighClaim();
    announce('Trenó de Passagem resgatado! Você ganhou ' + giftsText(reward, true) + '.');
    renderAll();
    saveState();
  }

  function getLocalDateKey() {
    const now = new Date();
    const pad = function (value) { return String(value).padStart(2, '0'); };
    return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  }

  function claimDailyChest() {
    const today = getLocalDateKey();
    if (state.lastDailyDate === '') {
      state.lastDailyDate = today;
      saveState();
      return false;
    }
    if (state.lastDailyDate === today) {
      if (state.dailyRewardPending && !els.offlineDialog.open && !dailyDismissed) openDailyRewardDialog();
      return false;
    }
    if (state.dailyRewardPending && state.dailyReward) {
      const previousReward = state.dailyReward;
      applyChestReward(previousReward);
      state.dailyRewardPending = false;
      state.dailyReward = null;
      checkAchievements(false);
      announce('A recompensa diária anterior foi coletada automaticamente: ' + rewardText(previousReward));
    }
    dailyDismissed = false;
    const lastMilestoneIndex = Math.max(0, MILESTONES.length - 1);
    const milestoneIndex = Math.min(lastMilestoneIndex, Math.max(0, state.milestoneIndex - 1));
    state.dailyReward = rollChestReward(milestoneIndex);
    state.lastDailyDate = today;
    state.dailyDaysPlayed += 1;
    state.dailyRewardPending = true;
    announce('Recompensa diária disponível: 1 presente-surpresa para reivindicar.');
    if (!els.offlineDialog.open) openDailyRewardDialog();
    return true;
  }

  function openDailyRewardDialog() {
    if (!state.dailyRewardPending || !state.dailyReward || els.dailyRewardDialog.open) return;
    els.dailyRewardText.textContent = 'Você está no dia ' + formatNumber(state.dailyDaysPlayed) + ' de recompensas diárias. ' +
      'Sua recompensa de hoje é: ' + rewardText(state.dailyReward) + ' Reivindique para receber.';
    if (typeof els.dailyRewardDialog.showModal === 'function') els.dailyRewardDialog.showModal();
    else els.dailyRewardDialog.setAttribute('open', '');
    els.dailyRewardTitle.focus();
  }

  function applyChestReward(reward) {
    if (reward.type === 'gifts') state.gifts += reward.amount;
    if (reward.type === 'click') state.seasonClickBonus += reward.amount;
    if (reward.type === 'auto') state.seasonAutoBonus += reward.amount;
    if (reward.type === 'star') {
      state.stars += reward.amount;
      state.starsEarned += reward.amount;
    }
  }

  function claimDailyReward() {
    if (!state.dailyRewardPending || !state.dailyReward) return;
    const reward = state.dailyReward;
    applyChestReward(reward);
    state.dailyRewardPending = false;
    state.dailyReward = null;
    if (typeof els.dailyRewardDialog.close === 'function' && els.dailyRewardDialog.open) els.dailyRewardDialog.close('claim');
    else els.dailyRewardDialog.removeAttribute('open');
    audio.playChestOpen(reward.rare);
    checkAchievements(false);
    announce('Recompensa diária reivindicada: ' + rewardText(reward));
    renderAll();
    saveState();
    els.wrapButton.focus();
  }

  function rollChestReward(milestoneIndex) {
    const index = Math.max(0, Math.min(MILESTONES.length - 1, milestoneIndex || 0));
    const effects = getEffects();
    const starChance = Math.min(0.35, Math.min(0.25, 0.05 + index * 0.03) + effects.chestLuck);
    const roll = Math.random();
    if (roll < starChance) return { type: 'star', amount: 1, rare: true };
    const bonus = 0.10 + Math.min(0.15, Math.floor(index / 2) * 0.05);
    if (roll < starChance + 0.50) {
      return {
        type: 'gifts',
        amount: Math.max(10, Math.round(MILESTONES[index] * (0.20 + Math.random() * 0.25) * effects.chestGiftMultiplier)),
        rare: false
      };
    }
    if (roll < starChance + 0.75) return { type: 'click', amount: bonus, rare: false };
    return { type: 'auto', amount: bonus, rare: false };
  }

  function rewardText(reward) {
    if (reward.type === 'star') return 'Estrela de Natal rara! +1 Estrela de Natal.';
    if (reward.type === 'gifts') return 'Pacote de Presentes: +' + formatNumber(reward.amount) + ' presentes.';
    if (reward.type === 'click') return 'Bônus de Clique da Temporada: +' + formatNumber(reward.amount * 100) + '% por clique.';
    return 'Bônus de Produção da Temporada: +' + formatNumber(reward.amount * 100) + '% na produção automática.';
  }

  function renderChestAlert() {
    if (!els.chestAlertButton) return;
    const count = state.pendingChests;
    const hidden = count <= 0;
    if (els.chestAlertButton.hidden !== hidden) els.chestAlertButton.hidden = hidden;
    const text = count > 1
      ? 'Presentes-surpresa disponíveis (' + formatNumber(count) + ')! Toque para abrir'
      : 'Presente-surpresa disponível! Toque para abrir';
    setText(els.chestAlertButton, 'chest-alert', text);
  }

  function openChestDialog() {
    if (state.pendingChests <= 0) return;
    els.chestDialogTitle.textContent = 'Presente-surpresa de marco';
    els.chestDialogDesc.textContent = 'Você alcançou um marco da oficina! Toque para abrir o presente e descobrir a recompensa.';
    els.chestRewardText.hidden = true;
    els.chestRewardText.classList.remove('is-rare');
    els.chestRewardText.textContent = '';
    els.chestOpenButton.hidden = false;
    els.chestOpenAllButton.hidden = state.pendingChests <= 1;
    els.chestCloseButton.hidden = true;
    if (typeof els.chestDialog.showModal === 'function') els.chestDialog.showModal();
    else els.chestDialog.setAttribute('open', '');
    els.chestOpenButton.focus();
  }

  function revealChestReward() {
    if (state.pendingChests <= 0) return;
    state.pendingChests -= 1;
    state.chestsOpened += 1;
    const milestoneIndex = state.chestMilestones.shift();
    const reward = rollChestReward(milestoneIndex);
    if (reward.type === 'gifts') state.gifts += reward.amount;
    if (reward.type === 'click') state.seasonClickBonus += reward.amount;
    if (reward.type === 'auto') state.seasonAutoBonus += reward.amount;
    if (reward.type === 'star') {
      state.stars += 1;
      state.starsEarned += 1;
    }
    checkAchievements(false);
    audio.playChestOpen(reward.rare);
    els.chestRewardText.textContent = rewardText(reward);
    els.chestRewardText.classList.toggle('is-rare', reward.rare);
    els.chestRewardText.hidden = false;
    els.chestOpenButton.hidden = true;
    els.chestOpenAllButton.hidden = state.pendingChests <= 1;
    els.chestCloseButton.hidden = false;
    els.chestRewardText.focus();
    announce(rewardText(reward));
    renderAll();
    saveState();
  }

  function openAllChests() {
    if (state.pendingChests <= 1) return;
    const count = Math.min(state.pendingChests, state.chestMilestones.length);
    if (count <= 1) return;
    const totals = { gifts: 0, click: 0, auto: 0, stars: 0 };
    let hasRare = false;
    for (let index = 0; index < count; index += 1) {
      const reward = rollChestReward(state.chestMilestones.shift());
      if (reward.type === 'gifts') totals.gifts += reward.amount;
      if (reward.type === 'click') totals.click += reward.amount;
      if (reward.type === 'auto') totals.auto += reward.amount;
      if (reward.type === 'star') totals.stars += reward.amount;
      hasRare = hasRare || reward.rare;
    }
    state.pendingChests -= count;
    state.chestsOpened += count;
    state.gifts += totals.gifts;
    state.seasonClickBonus += totals.click;
    state.seasonAutoBonus += totals.auto;
    state.stars += totals.stars;
    state.starsEarned += totals.stars;
    checkAchievements(false);
    audio.playChestOpen(hasRare);
    const summary = count + ' presentes-surpresa abertos: +' + formatNumber(totals.gifts) +
      ' presentes, +' + formatNumber(totals.click * 100) + '% clique, +' + formatNumber(totals.auto * 100) +
      '% produção automática, +' + formatNumber(totals.stars) + ' Estrelas.';
    els.chestRewardText.textContent = summary;
    els.chestRewardText.classList.toggle('is-rare', hasRare);
    els.chestRewardText.hidden = false;
    els.chestOpenButton.hidden = true;
    els.chestOpenAllButton.hidden = true;
    els.chestCloseButton.hidden = false;
    els.chestRewardText.focus();
    announce(summary);
    renderAll();
    saveState();
  }

  function onChestDialogClose() {
    renderChestAlert();
    if (state.pendingChests > 0) els.chestAlertButton.focus();
    else els.wrapButton.focus();
  }

  function renderProgress() {
    const next = MILESTONES[state.milestoneIndex];
    if (next === undefined) {
      setText(els.milestoneText, 'milestone', 'Todos os marcos alcançados. Feliz Natal!');
      els.milestoneFill.style.width = '100%';
    } else {
      const previous = state.milestoneIndex > 0 ? MILESTONES[state.milestoneIndex - 1] : 0;
      const percent = Math.min(100, ((state.total - previous) / (next - previous)) * 100);
      setText(els.milestoneText, 'milestone', 'Próximo marco: ' + formatNumber(next) + ' presentes (faltam ' + formatNumber(Math.ceil(next - state.total)) + ')');
      els.milestoneFill.style.width = percent.toFixed(1) + '%';
    }

  }

  function renderToyProduction() {
    const toyRate = getToyRate();
    setText(els.toyProductionVisible, 'toys-production-visible', 'Brinquedos: ' + formatNumber(state.toys) +
      ' (' + formatNumber(toyRate, false, 1) + ' por segundo)');
    setText(els.toyProductionSpoken, 'toys-production-spoken', formatNumber(state.toys, true) + ' brinquedos prontos, produzindo ' +
      quantityText(toyRate, 'brinquedo', 'brinquedos', true, 1) + ' por segundo');
  }

  function renderWorkshopStats() {
    state.bestRate = Math.max(state.bestRate, getRate(false));
    state.bestSeasonTotal = Math.max(state.bestSeasonTotal, state.total);
    setText(els.statsPlayTime, 'stats-play-time', state.playTimeSeconds > 0 ? formatDuration(state.playTimeSeconds) : '0 segundos');
    setText(els.statsTotalClicks, 'stats-total-clicks', formatNumber(state.totalClicks));
    setText(els.statsLifetimeGifts, 'stats-lifetime-gifts', giftsText(state.lifetimeGifts));
    setText(els.statsBestRate, 'stats-best-rate', quantityText(state.bestRate, 'presente', 'presentes', true, 1) + ' por segundo');
    setText(els.statsBestSeasonTotal, 'stats-best-season-total', formatNumber(state.bestSeasonTotal));
    setText(els.statsSnowstormsSeen, 'stats-snowstorms-seen', formatNumber(state.snowstormsSeen));
    setText(els.statsChestsOpened, 'stats-chests-opened', formatNumber(state.chestsOpened));
  }

  function renderPrestige() {
    const info = getPrestigeInfo();
    const newYearInfo = getNewYearInfo();
    const newYearVisible = state.newYearUnlocked;
    syncStarsSubTabs();
    setText(els.starsBalance, 'stars-balance', formatNumber(state.stars));
    setText(els.starsBonus, 'stars-bonus', formatBonus(state.starsEarned));
    setText(els.christmasCount, 'christmas-count', formatNumber(state.christmases));
    els.newYearStatsCard.hidden = !newYearVisible;
    els.newYearCard.hidden = !newYearVisible;
    if (newYearVisible) {
      setText(els.fireworksBalance, 'fireworks-balance', formatNumber(state.fireworks));
      setText(els.fireworkBonus, 'firework-bonus', '+' + formatNumber((getFireworkMultiplier() - 1) * 100) + '%');
      setText(els.newYearCount, 'new-year-count', formatNumber(state.newYears));
      setText(els.newYearGoalText, 'new-year-goal', 'Brinquedos prontos acumulados desde a última Véspera: ' + formatNumber(state.totalToys) + '. Meta para a Véspera de Ano Novo: ' + formatNumber(TF.NEW_YEAR.goal) + '.');
      if (newYearInfo.available) {
        setText(els.newYearGainText, 'new-year-gain', 'Se você celebrar agora, ganha ' + fireworksText(newYearInfo.gain) + '.');
        setText(els.newYearNextText, 'new-year-next', 'Próximo Fogo: faltam ' + formatNumber(newYearInfo.missing) + ' brinquedos prontos.');
      } else {
        setText(els.newYearGainText, 'new-year-gain', 'Ao chegar na meta, você ganha ' + formatNumber(TF.getFireworksForTotal(TF.NEW_YEAR.goal)) + ' Fogo de Artifício.');
        setText(els.newYearNextText, 'new-year-next', 'Faltam ' + formatNumber(newYearInfo.missing) + ' brinquedos prontos para liberar a Véspera de Ano Novo.');
      }
      els.newYearFill.style.width = newYearInfo.progress.toFixed(1) + '%';
      els.newYearButton.setAttribute('aria-disabled', newYearInfo.available ? 'false' : 'true');
    }
    setText(els.prestigeGoalText, 'prestige-goal',
      'Presentes embrulhados nesta temporada: ' + formatNumber(state.total) + '. Meta para a Noite de Natal: ' + formatNumber(PRESTIGE.goal) + '.');
    if (info.available) {
      setText(els.prestigeGainText, 'prestige-gain',
        'Se você entregar agora, ganha ' + starsLabel(info.gain) + '. Seu bônus de produção passa de ' +
        formatBonus(state.starsEarned) + ' para ' + formatBonus(state.starsEarned + info.gain) + '.');
      setText(els.prestigeNextText, 'prestige-next',
        'Para ganhar mais uma Estrela, faltam ' + formatNumber(info.missing) + ' presentes. Esperar mais um pouco rende mais Estrelas.');
    } else {
      setText(els.prestigeGainText, 'prestige-gain',
        'Ao chegar na meta, você ganha ' + starsLabel(TF.getStarsForTotal(PRESTIGE.goal)) + '.');
      setText(els.prestigeNextText, 'prestige-next',
        'Faltam ' + formatNumber(info.missing) + ' presentes para liberar a Noite de Natal.');
    }
    els.prestigeFill.style.width = info.progress.toFixed(1) + '%';
    els.prestigeButton.setAttribute('aria-disabled', info.available ? 'false' : 'true');
    // The shop stays hidden (so its buttons are not focusable or readable) until the first Christmas is celebrated.
    const shopUnlocked = state.christmases >= 1 || state.newYearUnlocked;
    els.starShopLocked.hidden = shopUnlocked;
    els.starList.hidden = !shopUnlocked;
    const anyStarAffordable = shopUnlocked ? updateStarCards() : false;
    const christmasAlert = info.available || anyStarAffordable;
    const newYearAlert = newYearVisible && newYearInfo.available;
    setSubTabAlert(els.starsSubTabChristmas, els.starsSubBadgeChristmas, christmasAlert);
    setSubTabAlert(els.starsSubTabNewYear, els.starsSubBadgeNewYear, newYearAlert);
    els.starsBadge.hidden = !(christmasAlert || newYearAlert);
    els.starsBadgeSr.hidden = !(christmasAlert || newYearAlert);
    els.starsTab.classList.toggle('has-alert', christmasAlert || newYearAlert);
  }

  // Pending surprise gift, sleigh event or daily reward: shown on the Jogo tab so it is not missed on other tabs.
  function renderGameAlerts() {
    const dailyPending = state.dailyRewardPending && state.dailyReward !== null;
    const alert = state.pendingChests > 0 || sleighActive || dailyPending;
    els.gameBadge.hidden = !alert;
    els.gameBadgeSr.hidden = !alert;
    els.gameTab.classList.toggle('has-alert', alert);
    if (els.dailyAlertButton.hidden === dailyPending) els.dailyAlertButton.hidden = !dailyPending;
  }

  function renderAll() {
    renderWorkshopStats();
    setText(els.counter, 'counter', formatNumber(state.gifts));
    const rate = getRate();
    setText(els.rate, 'rate', formatNumber(rate, false, 1));
    setText(els.rateSpoken, 'rate-spoken', quantityText(rate, 'presente', 'presentes', true, 1) + ' por segundo');
    setText(els.upgradesBalance, 'balance', formatNumber(state.gifts));
    setText(els.clickPower, 'click', '+' + formatPower(getClickPower()) + ' por clique');
    renderProgress();
    renderToyProduction();
    renderChestAlert();
    renderSnowstorm();
    renderCombo();
    renderSleighEvent();
    renderGameAlerts();
    updateCards();
    renderPrestige();
    renderAchievements();
  }

  function resetViewCaches() {
    Object.keys(textCache).forEach(function (key) { delete textCache[key]; });
    UPGRADES.forEach(function (upgrade) { cards[upgrade.id].key = ''; });
    TOY_UPGRADES.forEach(function (upgrade) { toyCards[upgrade.id].key = ''; });
    PRESTIGE_UPGRADES.forEach(function (upgrade) { starCards[upgrade.id].key = ''; });
    ACHIEVEMENTS.forEach(function (achievement) { achievementCards[achievement.id].key = ''; });
  }

  /* ---------- Actions ---------- */

  function addGifts(amount) {
    state.gifts += amount;
    state.total += amount;
    state.lifetimeGifts += amount;
    checkProgress(false);
    checkAchievements(false);
  }

  function wrapGift() {
    state.totalClicks += 1;
    registerComboClick();
    addGifts(getClickPower());
    audio.playWrap();
    els.wrapButton.classList.remove('is-wrapping');
    void els.wrapButton.offsetWidth;
    els.wrapButton.classList.add('is-wrapping');
    renderAll();
  }

  function stopHold(source) {
    if (source && activeHoldSource !== source) return;
    if (holdInterval !== null) {
      clearInterval(holdInterval);
      holdInterval = null;
    }
    if (activeHoldSource) suppressWrapClickUntil = performance.now() + 400;
    activeHoldSource = null;
  }

  function getHoldIntervalMs() {
    let interval = HOLD_INTERVAL_MS;
    if (!document.hidden && comboActive) interval -= HOLD_COMBO_REDUCTION_MS;
    if (!document.hidden && snowstormActive) interval -= HOLD_SNOWSTORM_REDUCTION_MS;
    return interval;
  }

  function refreshHoldInterval() {
    if (!activeHoldSource) return;
    if (holdInterval !== null) clearInterval(holdInterval);
    holdInterval = setInterval(wrapGift, getHoldIntervalMs());
  }

  function startHold(source, event) {
    if (activeHoldSource) {
      if (event) event.preventDefault();
      suppressWrapClickUntil = performance.now() + 400;
      return activeHoldSource === source;
    }
    activeHoldSource = source;
    suppressWrapClickUntil = performance.now() + 400;
    if (event) event.preventDefault();
    wrapGift();
    holdInterval = setInterval(wrapGift, getHoldIntervalMs());
    return true;
  }

  function onWrapPointerDown(event) {
    startHold('pointer', event);
  }

  function onWrapPointerRelease() {
    stopHold('pointer');
  }

  function onWrapPointerLeave(event) {
    if (event.pointerType === 'mouse') stopHold('pointer');
  }

  function onWrapClick(event) {
    if (activeHoldSource || performance.now() < suppressWrapClickUntil) return;
    wrapGift();
  }

  function buyUpgrade(id) {
    const upgrade = UPGRADES.find(function (item) { return item.id === id; });
    if (!upgrade) return;
    const plan = getPurchasePlan(upgrade, state.owned[id], state.gifts);
    if (!plan.canBuy) {
      announce('Presentes insuficientes. Faltam ' + formatNumber(Math.ceil(plan.cost - state.gifts), true) + ' para comprar ' + unitsOf(plan.count, upgrade.name) + '.');
      return;
    }
    state.gifts -= plan.cost;
    state.owned[id] += plan.count;
    checkAchievements(false);
    audio.playBuy();
    const effect = upgrade.type === 'click'
      ? 'Agora cada clique rende ' + quantityText(getClickPower(), 'presente', 'presentes', true, 1) + '.'
      : 'Produção agora: ' + quantityText(getRate(), 'presente', 'presentes', true, 1) + ' por segundo.';
    announce(boughtText(plan.count, upgrade.name) + '. Nível ' + state.owned[id] + '. ' + effect);
    renderAll();
    saveState();
  }

  function buyToyUpgrade(id) {
    const upgrade = TOY_UPGRADES.find(function (item) { return item.id === id; });
    if (!upgrade || !state.newYearUnlocked || state.total < upgrade.unlockAt) return;
    const plan = getPurchasePlan(upgrade, state.toyOwned[id], state.gifts);
    if (!plan.canBuy) {
      announce('Presentes insuficientes. Faltam ' + formatNumber(Math.ceil(plan.cost - state.gifts), true) + ' para comprar ' + unitsOf(plan.count, upgrade.name) + '.');
      return;
    }
    state.gifts -= plan.cost;
    state.toyOwned[id] += plan.count;
    audio.playBuy();
    announce(boughtText(plan.count, upgrade.name) + '. Nível ' + state.toyOwned[id] + '. Produção de brinquedos agora: ' +
      quantityText(getToyRate(), 'brinquedo', 'brinquedos', true, 1) + ' por segundo.');
    renderAll();
    saveState();
  }

  /* ---------- Christmas Eve (prestige) ---------- */

  // Wipes the season: gifts, workshop upgrades and milestones. Stars and star upgrades stay.
  function startNewSeason() {
    UPGRADES.forEach(function (upgrade) { state.owned[upgrade.id] = 0; state.unlocked[upgrade.id] = false; });
    TOY_UPGRADES.forEach(function (upgrade) { state.toyOwned[upgrade.id] = 0; toyUnlockAnnounced[upgrade.id] = false; });
    state.gifts = 0;
    state.total = 0;
    state.milestoneIndex = 0;
    state.pendingChests = 0;
    state.chestMilestones = [];
    state.seasonClickBonus = 0;
    state.seasonAutoBonus = 0;
    state.owned[PRESTIGE.startingHelperId] = getEffects().startingHelpers;
    state.gifts = getEffects().startingGifts;
    resetViewCaches();
    checkProgress(true);
  }

  // Opens every pending surprise gift before a season reset. Only Stars survive a Christmas, so only Stars are kept.
  function settlePendingChests() {
    const count = Math.min(state.pendingChests, state.chestMilestones.length);
    let stars = 0;
    for (let index = 0; index < count; index += 1) {
      const reward = rollChestReward(state.chestMilestones.shift());
      if (reward.type === 'star') stars += reward.amount;
    }
    if (stars > 0) {
      state.stars += stars;
      state.starsEarned += stars;
    }
    state.chestsOpened += count;
    state.pendingChests = 0;
    state.chestMilestones = [];
    return { count: count, stars: stars };
  }

  function performPrestige() {
    const gain = TF.getStarsForTotal(state.total);
    if (gain < 1) return;
    const settled = settlePendingChests();
    const settledText = settled.count > 0
      ? ' ' + (settled.count === 1 ? '1 presente-surpresa pendente foi aberto automaticamente.' : formatNumber(settled.count, true) + ' presentes-surpresa pendentes foram abertos automaticamente.') +
        ' Estrelas encontradas neles: ' + formatNumber(settled.stars, true) + '.'
      : '';
    state.stars += gain;
    state.starsEarned += gain;
    state.christmases += 1;
    state.newYearUnlocked = true;
    checkAchievements(false);
    startNewSeason();
    audio.playPrestige();
    renderAll();
    saveState();
    announce('Noite de Natal celebrada. Você ganhou ' + starsLabel(gain, true) + ' e agora tem ' + formatNumber(state.stars, true) +
      ' para gastar. Bônus de produção: ' + spokenBonus(state.starsEarned) + '. Natais celebrados: ' + formatNumber(state.christmases, true) +
      '. A oficina recomeçou do zero.' + settledText + (state.newYears === 0 && state.christmases === 1 ? ' A Loja de Estrelas foi liberada na aba Estrelas de Natal.' : ''));
  }

  function performNewYear() {
    const info = getNewYearInfo();
    if (info.gain < 1) return;
    state.fireworks += info.gain;
    state.fireworksEarned += info.gain;
    state.newYears += 1;
    state.gifts = 0;
    state.total = 0;
    UPGRADES.forEach(function (upgrade) { state.owned[upgrade.id] = 0; state.unlocked[upgrade.id] = false; });
    state.milestoneIndex = 0;
    state.pendingChests = 0;
    state.chestMilestones = [];
    state.seasonClickBonus = 0;
    state.seasonAutoBonus = 0;
    TOY_UPGRADES.forEach(function (upgrade) { state.toyOwned[upgrade.id] = 0; toyUnlockAnnounced[upgrade.id] = false; });
    state.toys = 0;
    state.totalToys = 0;
    state.stars = 0;
    state.starsEarned = 0;
    state.christmases = 0;
    PRESTIGE_UPGRADES.forEach(function (upgrade) { state.prestigeUpgrades[upgrade.id] = 0; });
    resetViewCaches();
    checkProgress(true);
    audio.playPrestige();
    renderAll();
    saveState();
    announce('Véspera de Ano Novo celebrada. Você ganhou ' + fireworksText(info.gain, true) + ' e agora tem ' +
      formatNumber(state.fireworks, true) + '. Seu multiplicador total é ' + formatNumber(getFireworkMultiplier(), true, 2) +
      ' vezes. A jornada natalina recomeçou do zero.');
  }

  function onPrestigeClick() {
    const info = getPrestigeInfo();
    if (!info.available) {
      announce('A Noite de Natal ainda não está disponível. Faltam ' + formatNumber(info.missing, true) + ' presentes nesta temporada.');
      return;
    }
    const dialog = els.prestigeDialog;
    if (typeof dialog.showModal !== 'function') {
      // Very old browsers: the native confirm box is still accessible.
      if (window.confirm('Entregar os presentes e reiniciar a oficina? Você ganha ' + starsLabel(info.gain) +
        '. Presentes, melhorias da oficina e progresso da temporada serão zerados.')) performPrestige();
      return;
    }
    // The amount is a snapshot; on confirm the game uses the current value, which can only be higher.
    els.prestigeDialogGain.textContent = 'Você vai receber ' + starsLabel(info.gain) + '. Seu bônus permanente de produção passa de ' +
      formatBonus(state.starsEarned) + ' para ' + formatBonus(state.starsEarned + info.gain) + '.';
    if (state.pendingChests > 0) {
      els.prestigeDialogChests.textContent = (state.pendingChests === 1 ? '1 presente-surpresa não aberto será aberto' : formatNumber(state.pendingChests) + ' presentes-surpresa não abertos serão abertos') +
        ' automaticamente agora; só as Estrelas de Natal que saírem neles serão mantidas.';
      els.prestigeDialogChests.hidden = false;
    } else {
      els.prestigeDialogChests.hidden = true;
    }
    dialog.returnValue = '';
    dialog.showModal();
    els.prestigeDialogTitle.focus();
  }

  function confirmPrestige() {
    els.prestigeDialog.close('confirm');
    performPrestige();
  }

  // Runs for every way of closing: Cancel, Esc, or confirm. Focus always goes back to the trigger button.
  function onPrestigeDialogClose() {
    els.prestigeButton.focus();
    if (els.prestigeDialog.returnValue !== 'confirm') announce('Cancelado. Nada foi alterado na oficina.');
  }

  function onNewYearClick() {
    const info = getNewYearInfo();
    if (!info.available) {
      announce('A Véspera de Ano Novo ainda não está disponível. Faltam ' + formatNumber(info.missing, true) + ' brinquedos prontos.');
      return;
    }
    const dialog = els.newYearDialog;
    if (typeof dialog.showModal !== 'function') {
      if (window.confirm('Celebrar a Véspera de Ano Novo? Você ganhará ' + fireworksText(info.gain) + ', perderá suas Estrelas de Natal e a Loja de Estrelas, e reiniciará toda a jornada.')) performNewYear();
      return;
    }
    const multiplierNow = getStarMultiplier() * getFireworkMultiplier();
    const multiplierAfter = TF.getFireworkBonus(state.fireworksEarned + info.gain);
    els.newYearDialogGain.textContent = 'Você vai receber ' + fireworksText(info.gain, true) + '. Hoje seu multiplicador total de produção, com Estrelas e Fogos, é ' +
      formatNumber(multiplierNow, true, 2) + ' vezes. Depois da Véspera ele passa a ser ' + formatNumber(multiplierAfter, true, 2) +
      ' vezes, só dos Fogos, porque as Estrelas de Natal e a Loja de Estrelas serão perdidas.' +
      (multiplierAfter < multiplierNow ? ' Atenção: isso reduz a sua produção neste momento.' : '');
    dialog.returnValue = '';
    dialog.showModal();
    els.newYearDialogTitle.focus();
  }

  function confirmNewYear() {
    els.newYearDialog.close('confirm');
    performNewYear();
  }

  function onNewYearDialogClose() {
    els.newYearButton.focus();
    if (els.newYearDialog.returnValue !== 'confirm') announce('Cancelado. Nada foi alterado na jornada.');
  }

  /* ---------- Welcome-back banner ---------- */

  function showOfflineNotice(earned, toyEarned, awaySeconds) {
    const capSeconds = getEffects().offlineCapSeconds;
    const capHours = capSeconds / 3600;
    els.offlineText.textContent = 'Você ficou fora por ' + formatDuration(awaySeconds) + '. Enquanto isso, a fábrica embrulhou ' +
      giftsText(earned) + (toyEarned >= 1 ? ' e produziu ' + formatNumber(toyEarned) + ' brinquedos prontos.' : '.') + (awaySeconds > capSeconds
        ? ' A fábrica trabalha sozinha por no máximo ' + capHours + ' horas.' : '');
    if (!els.offlineDialog.open) {
      if (typeof els.offlineDialog.showModal === 'function') els.offlineDialog.showModal();
      else els.offlineDialog.setAttribute('open', '');
    }
    els.offlineTitle.focus();
  }

  // Credits time away using the same rules as the initial welcome-back calculation.
  // The caller updates lastTick before invoking this function, so the time cannot be credited twice.
  function creditOfflineProduction(awaySeconds, silentAchievements) {
    const cappedSeconds = Math.min(awaySeconds, getEffects().offlineCapSeconds);
    const earned = getRate(false) * cappedSeconds * getEffects().offlineEfficiency;
    const toyEarned = getToyRate(false) * cappedSeconds * getEffects().offlineEfficiency;
    let welcomeMessage = '';
    if (earned >= 1 || toyEarned > 0) {
      if (earned >= 1) {
        state.gifts += earned;
        state.total += earned;
        state.lifetimeGifts += earned;
        checkProgress(true);
        checkAchievements(Boolean(silentAchievements));
      }
      state.toys += toyEarned;
      state.totalToys += toyEarned;
      checkNewYearAvailability(Boolean(silentAchievements));
      if (awaySeconds >= OFFLINE_NOTICE_MIN_SECONDS && (earned >= 1 || toyEarned >= 1)) {
        showOfflineNotice(earned, toyEarned, awaySeconds);
        welcomeMessage = 'Bem-vindo de volta. Enquanto você esteve fora, a fábrica embrulhou ' + giftsText(earned, true) +
          (toyEarned >= 1 ? ' e produziu ' + formatNumber(toyEarned, true) + ' brinquedos prontos.' : '.');
      }
    }
    return welcomeMessage;
  }

  function focusPanelStart(panel) {
    if (!panel) return;
    const target = panel.querySelector('[data-tab-focus], h2');
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus();
  }

  function closeOfflineNotice() {
    if (typeof els.offlineDialog.close === 'function' && els.offlineDialog.open) els.offlineDialog.close('collect');
    else els.offlineDialog.removeAttribute('open');
  }

  /* ---------- Settings ---------- */

  function applyFont() {
    document.documentElement.style.fontSize = (FONT_STEPS[state.fontStep] * 100) + '%';
    document.documentElement.classList.toggle('large-text', state.fontStep >= DEFAULT_FONT_STEP);
    els.fontLabel.textContent = Math.round(FONT_STEPS[state.fontStep] * 100) + '%';
    if (els.welcomeFontLabel) els.welcomeFontLabel.textContent = Math.round(FONT_STEPS[state.fontStep] * 100) + '%';
  }

  function changeFont(delta) {
    const next = Math.min(FONT_STEPS.length - 1, Math.max(0, state.fontStep + delta));
    if (next === state.fontStep) {
      announce(delta > 0 ? 'Tamanho máximo do texto.' : 'Tamanho mínimo do texto.');
      return;
    }
    state.fontStep = next;
    applyFont();
    announce('Tamanho do texto: ' + Math.round(FONT_STEPS[next] * 100) + ' por cento.');
    saveState();
  }

  function openWelcomeDialog() {
    if (state.welcomeSeen || els.welcomeDialog.open) return;
    if (typeof els.welcomeDialog.showModal === 'function') els.welcomeDialog.showModal();
    else els.welcomeDialog.setAttribute('open', '');
    els.welcomeTitle.focus();
  }

  function onWelcomeDialogClose() {
    if (!state.welcomeSeen) {
      state.welcomeSeen = true;
      saveState();
    }
    els.wrapButton.focus();
  }

  function renderMute() {
    els.muteButton.textContent = state.muted ? 'Mudo: sim' : 'Mudo: não';
  }

  function renderVolume() {
    els.volumeLabel.textContent = 'Volume: ' + state.volume + '%';
  }

  function toggleMute() {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    renderMute();
    announce(state.muted ? 'Som desativado.' : 'Som ativado.');
    saveState();
  }

  function changeVolume(delta) {
    const next = Math.min(100, Math.max(0, state.volume + delta));
    if (next === state.volume) {
      announce(delta > 0 ? 'Volume máximo.' : 'Volume mínimo.');
      return;
    }
    state.volume = next;
    audio.setVolume(state.volume / 100);
    renderVolume();
    announce('Volume: ' + state.volume + ' por cento.');
    saveState();
  }

  function changeBuyMode(mode) {
    if (mode !== '1' && mode !== '10' && mode !== 'max') return;
    if (buyMode === mode) return;
    buyMode = mode;
    els.buyModeButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', button.dataset.buyMode === buyMode ? 'true' : 'false');
    });
    Object.keys(cards).forEach(function (id) { cards[id].key = ''; });
    Object.keys(toyCards).forEach(function (id) { toyCards[id].key = ''; });
    renderAll();
    announce(mode === 'max' ? 'Modo de compra: máximo possível.' : 'Modo de compra: ' + mode + ' por vez.');
  }

  function resetProgress() {
    const keep = { muted: state.muted, volume: state.volume, fontStep: state.fontStep };
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(LEGACY_BACKUP_KEY);
      localStorage.removeItem(UNREADABLE_BACKUP_KEY);
    } catch (error) { /* ignore */ }
    state = createDefaultState();
    toyUnlockAnnounced = {};
    state.muted = keep.muted;
    state.volume = keep.volume;
    state.fontStep = keep.fontStep;
    state.welcomeSeen = true;
    state.lastDailyDate = getLocalDateKey();
    resetViewCaches();
    checkProgress(true);
    if (els.offlineDialog.open) els.offlineDialog.close('reset');
    if (els.dailyRewardDialog.open) els.dailyRewardDialog.close('reset');
    els.resetConfirm.hidden = true;
    renderAll();
    saveState();
    els.resetButton.focus();
    announce('Progresso reiniciado.');
  }

  /* ---------- Tabs ---------- */

  let activeTab = 'game';
  // Só em memória (sem localStorage): posição de rolagem de cada aba nesta sessão.
  const tabScrollPositions = { game: 0, upgrades: 0, stars: 0, settings: 0, achievements: 0, info: 0 };
  let activeUpgradeSubTab = 'click';
  let activeStarsSubTab = 'christmas';
  const upgradeSubTabScrollPositions = { click: 0, auto: 0, toys: 0 };
  const starsSubTabScrollPositions = { christmas: 0, 'new-year': 0 };

  function selectTab(name, moveFocus) {
    // Guarda a rolagem da aba atual antes de trocar.
    const changed = activeTab !== name;
    tabScrollPositions[activeTab] = window.scrollY;
    activeTab = name;
    els.tabs.forEach(function (tab) {
      const active = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
      if (active && moveFocus) tab.focus();
    });
    // Restaura a rolagem da nova aba (0 na primeira visita).
    window.scrollTo(0, tabScrollPositions[name] || 0);
    if (!moveFocus) focusPanelStart(document.getElementById('panel-' + name));
    if (name === 'achievements') markAchievementsSeen();
    if (changed) audio.playTab();
  }

  function onTabKeydown(event) {
    const keys = { ArrowRight: 1, ArrowLeft: -1 };
    const index = els.tabs.indexOf(document.activeElement);
    if (index < 0) return;
    let target = -1;
    if (keys[event.key]) target = (index + keys[event.key] + els.tabs.length) % els.tabs.length;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = els.tabs.length - 1;
    if (target < 0) return;
    event.preventDefault();
    selectTab(els.tabs[target].dataset.tab, true);
  }

  function syncUpgradeSubTabs() {
    if (!state.newYearUnlocked && activeUpgradeSubTab === 'toys') activeUpgradeSubTab = 'click';
    els.upgradeSubTabs.forEach(function (tab) {
      const active = tab.dataset.upgradeSubTab === activeUpgradeSubTab;
      tab.hidden = tab.dataset.upgradeSubTab === 'toys' && !state.newYearUnlocked;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active && !tab.hidden ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active || tab.hidden;
    });
  }

  function selectUpgradeSubTab(name, moveFocus) {
    if ((name === 'toys' && !state.newYearUnlocked) || !['click', 'auto', 'toys'].includes(name)) name = 'click';
    const changed = activeUpgradeSubTab !== name;
    upgradeSubTabScrollPositions[activeUpgradeSubTab] = window.scrollY;
    activeUpgradeSubTab = name;
    syncUpgradeSubTabs();
    const button = els.upgradeSubTabs.find(function (tab) { return tab.dataset.upgradeSubTab === name; });
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    window.scrollTo(0, upgradeSubTabScrollPositions[name] || 0);
    if (moveFocus) button.focus();
    else focusPanelStart(panel);
    if (changed) audio.playTab();
  }

  function onUpgradeSubTabKeydown(event) {
    const visibleTabs = els.upgradeSubTabs.filter(function (tab) { return !tab.hidden; });
    const index = visibleTabs.indexOf(event.currentTarget);
    if (index < 0) return;
    const offsets = { ArrowRight: 1, ArrowLeft: -1 };
    let target = -1;
    if (offsets[event.key]) target = (index + offsets[event.key] + visibleTabs.length) % visibleTabs.length;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = visibleTabs.length - 1;
    if (target < 0) return;
    event.preventDefault();
    selectUpgradeSubTab(visibleTabs[target].dataset.upgradeSubTab, true);
  }

  function syncStarsSubTabs() {
    if (!state.newYearUnlocked && activeStarsSubTab === 'new-year') activeStarsSubTab = 'christmas';
    els.starsSubTabs.forEach(function (tab) {
      const active = tab.dataset.starsSubTab === activeStarsSubTab;
      tab.hidden = tab.dataset.starsSubTab === 'new-year' && !state.newYearUnlocked;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active && !tab.hidden ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active || tab.hidden;
    });
  }

  function selectStarsSubTab(name, moveFocus) {
    if ((name === 'new-year' && !state.newYearUnlocked) || !['christmas', 'new-year'].includes(name)) name = 'christmas';
    const changed = activeStarsSubTab !== name;
    starsSubTabScrollPositions[activeStarsSubTab] = window.scrollY;
    activeStarsSubTab = name;
    syncStarsSubTabs();
    const button = els.starsSubTabs.find(function (tab) { return tab.dataset.starsSubTab === name; });
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    window.scrollTo(0, starsSubTabScrollPositions[name] || 0);
    if (moveFocus) button.focus();
    else focusPanelStart(panel);
    if (changed) audio.playTab();
  }

  function onStarsSubTabKeydown(event) {
    const visibleTabs = els.starsSubTabs.filter(function (tab) { return !tab.hidden; });
    const index = visibleTabs.indexOf(event.currentTarget);
    if (index < 0) return;
    const offsets = { ArrowRight: 1, ArrowLeft: -1 };
    let target = -1;
    if (offsets[event.key]) target = (index + offsets[event.key] + visibleTabs.length) % visibleTabs.length;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = visibleTabs.length - 1;
    if (target < 0) return;
    event.preventDefault();
    selectStarsSubTab(visibleTabs[target].dataset.starsSubTab, true);
  }

  function observeTabBar() {
    if (!els.tabBar) return;
    const updateHeight = function () {
      document.documentElement.style.setProperty('--tab-bar-height', els.tabBar.getBoundingClientRect().height + 'px');
    };
    updateHeight();
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(els.tabBar);
    }
  }

  /* ---------- Setup ---------- */

  function cacheElements() {
    const byId = function (id) { return document.getElementById(id); };
    Object.assign(els, {
      counter: byId('gift-counter'), rate: byId('rate-value'), rateSpoken: byId('rate-spoken'), clickPower: byId('click-power'),
      wrapButton: byId('wrap-gift-button'), liveRegion: byId('live-region'),
      clickList: byId('click-upgrade-list'), autoList: byId('auto-upgrade-list'),
      toyUpgradesSection: byId('toy-upgrades-section'), toyProductionLine: byId('toys-production-line'), toyProductionVisible: byId('toys-production-visible'), toyProductionSpoken: byId('toys-production-spoken'), toyUpgradeList: byId('toy-upgrade-list'),
      statsPlayTime: byId('stats-play-time'), statsTotalClicks: byId('stats-total-clicks'), statsLifetimeGifts: byId('stats-lifetime-gifts'),
      statsBestRate: byId('stats-best-rate'), statsBestSeasonTotal: byId('stats-best-season-total'), statsSnowstormsSeen: byId('stats-snowstorms-seen'),
      statsChestsOpened: byId('stats-chests-opened'),
      milestoneText: byId('milestone-text'), milestoneFill: byId('milestone-fill'),
      fontLabel: byId('font-scale-label'), fontDown: byId('font-down-button'), fontUp: byId('font-up-button'),
      muteButton: byId('mute-button'), volumeLabel: byId('volume-label'), volumeDown: byId('volume-down-button'),
      volumeUp: byId('volume-up-button'), statusButton: byId('status-button'),
      resetButton: byId('reset-button'), resetConfirm: byId('reset-confirm'),
      resetYes: byId('reset-confirm-button'), resetNo: byId('reset-cancel-button'),
      tabs: Array.from(document.querySelectorAll('.tab-bar [role="tab"]')),
      tabBar: document.querySelector('.tab-bar'),
      upgradeTab: byId('tab-upgrades'), upgradesBalance: byId('upgrades-balance'), upgradeBadge: byId('upgrade-badge'),
      upgradeBadgeSr: byId('upgrade-badge-sr'),
      upgradeSubTabs: Array.from(document.querySelectorAll('[data-upgrade-sub-tab]')),
      upgradeSubTabClick: byId('upgrade-sub-tab-click'), upgradeSubTabAuto: byId('upgrade-sub-tab-auto'), upgradeSubTabToys: byId('upgrade-sub-tab-toys'),
      upgradeSubBadgeClick: byId('upgrade-sub-badge-click'), upgradeSubBadgeAuto: byId('upgrade-sub-badge-auto'), upgradeSubBadgeToys: byId('upgrade-sub-badge-toys'),
      buyModeButtons: Array.from(document.querySelectorAll('[data-buy-mode]')),
      achievementTab: byId('tab-achievements'), achievementBadge: byId('achievement-badge'),
      achievementBadgeSr: byId('achievement-badge-sr'), achievementsCount: byId('achievements-count'),
      achievementList: byId('achievement-list'),
      starsTab: byId('tab-stars'), starsBadge: byId('stars-badge'), starsBalance: byId('stars-balance'), starsBonus: byId('stars-bonus'),
      christmasCount: byId('christmas-count'), bonusPerStar: byId('bonus-per-star'),
      newYearStatsCard: byId('new-year-stats-card'), newYearStats: byId('new-year-stats'), fireworkBonusStats: byId('firework-bonus-stats'), newYearCountStats: byId('new-year-count-stats'),
      fireworksBalance: byId('fireworks-balance'), fireworkBonus: byId('firework-bonus'), newYearCount: byId('new-year-count'),
      prestigeGoalText: byId('prestige-goal-text'), prestigeGainText: byId('prestige-gain-text'),
      prestigeNextText: byId('prestige-next-text'), prestigeFill: byId('prestige-fill'),
      prestigeButton: byId('prestige-button'), starList: byId('star-upgrade-list'), starShopLocked: byId('star-shop-locked'),
      prestigeDialog: byId('prestige-dialog'), prestigeDialogTitle: byId('prestige-dialog-title'), prestigeDialogGain: byId('prestige-dialog-gain'),
      prestigeCancel: byId('prestige-cancel-button'), prestigeConfirm: byId('prestige-confirm-button'),
      newYearCard: byId('new-year-card'), newYearGoalText: byId('new-year-goal-text'), newYearGainText: byId('new-year-gain-text'),
      newYearNextText: byId('new-year-next-text'), newYearFill: byId('new-year-fill'), newYearButton: byId('new-year-button'),
      newYearDialog: byId('new-year-dialog'), newYearDialogTitle: byId('new-year-dialog-title'), newYearDialogGain: byId('new-year-dialog-gain'),
      newYearCancel: byId('new-year-cancel-button'), newYearConfirm: byId('new-year-confirm-button'),
      starsSubTabs: Array.from(document.querySelectorAll('[data-stars-sub-tab]')),
      starsSubTabChristmas: byId('stars-sub-tab-christmas'), starsSubTabNewYear: byId('stars-sub-tab-new-year'),
      starsSubBadgeChristmas: byId('stars-sub-badge-christmas'), starsSubBadgeNewYear: byId('stars-sub-badge-new-year'),
      offlineDialog: byId('offline-dialog'), offlineTitle: byId('offline-title'), offlineText: byId('offline-text'), offlineCollect: byId('offline-collect-button'),
      dailyRewardDialog: byId('daily-reward-dialog'), dailyRewardTitle: byId('daily-reward-title'), dailyRewardText: byId('daily-reward-text'), dailyRewardClaim: byId('daily-reward-claim-button'),
      welcomeDialog: byId('welcome-dialog'), welcomeTitle: byId('welcome-title'), welcomeFontDown: byId('welcome-font-down-button'), welcomeFontLabel: byId('welcome-font-scale-label'), welcomeFontUp: byId('welcome-font-up-button'), welcomeStart: byId('welcome-start-button'),
      snowstormStatus: byId('snowstorm-status'), comboStatus: byId('combo-status'), sleighEventButton: byId('sleigh-event-button'),
      chestAlertButton: byId('chest-alert-button'), chestDialog: byId('chest-dialog'),
      chestDialogTitle: byId('chest-dialog-title'), chestDialogDesc: byId('chest-dialog-desc'),
      chestRewardText: byId('chest-reward-text'), chestOpenButton: byId('chest-open-button'),
      chestOpenAllButton: byId('chest-open-all-button'), chestCloseButton: byId('chest-close-button'),
      gameTab: byId('tab-game'), gameBadge: byId('game-badge'), gameBadgeSr: byId('game-badge-sr'), starsBadgeSr: byId('stars-badge-sr'),
      dailyAlertButton: byId('daily-alert-button'), prestigeDialogChests: byId('prestige-dialog-chests')
    });
  }

  function bindEvents() {
    window.addEventListener('pointerup', onWrapPointerRelease);
    window.addEventListener('pointercancel', onWrapPointerRelease);
    els.wrapButton.addEventListener('pointerdown', onWrapPointerDown);
    els.wrapButton.addEventListener('pointerup', onWrapPointerRelease);
    els.wrapButton.addEventListener('pointercancel', onWrapPointerRelease);
    els.wrapButton.addEventListener('pointerleave', onWrapPointerLeave);
    els.wrapButton.addEventListener('contextmenu', function (event) { event.preventDefault(); });
    els.wrapButton.addEventListener('click', onWrapClick);
    els.wrapButton.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') startHold(event.key, event);
    });
    els.sleighEventButton.addEventListener('click', claimSleighEvent);
    els.tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { selectTab(tab.dataset.tab, false); });
      tab.addEventListener('keydown', onTabKeydown);
    });
    els.upgradeSubTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { selectUpgradeSubTab(tab.dataset.upgradeSubTab, false); });
      tab.addEventListener('keydown', onUpgradeSubTabKeydown);
    });
    els.starsSubTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { selectStarsSubTab(tab.dataset.starsSubTab, false); });
      tab.addEventListener('keydown', onStarsSubTabKeydown);
    });
    [els.clickList, els.autoList].forEach(function (list) {
      list.addEventListener('click', function (event) {
        const button = event.target.closest('.upgrade-buy');
        if (button) buyUpgrade(button.dataset.upgradeId);
      });
    });
    els.toyUpgradeList.addEventListener('click', function (event) {
      const button = event.target.closest('.upgrade-buy');
      if (button) buyToyUpgrade(button.dataset.toyUpgradeId);
    });
    els.starList.addEventListener('click', function (event) {
      const button = event.target.closest('.upgrade-buy');
      if (button) buyStarUpgrade(button.dataset.starUpgradeId);
    });
    els.prestigeButton.addEventListener('click', onPrestigeClick);
    els.prestigeCancel.addEventListener('click', function () { els.prestigeDialog.close('cancel'); });
    els.prestigeConfirm.addEventListener('click', confirmPrestige);
    els.prestigeDialog.addEventListener('close', onPrestigeDialogClose);
    els.newYearButton.addEventListener('click', onNewYearClick);
    els.newYearCancel.addEventListener('click', function () { els.newYearDialog.close('cancel'); });
    els.newYearConfirm.addEventListener('click', confirmNewYear);
    els.newYearDialog.addEventListener('close', onNewYearDialogClose);
    els.chestAlertButton.addEventListener('click', openChestDialog);
    els.chestOpenButton.addEventListener('click', revealChestReward);
    els.chestOpenAllButton.addEventListener('click', openAllChests);
    els.chestCloseButton.addEventListener('click', function () { els.chestDialog.close('continue'); });
    els.chestDialog.addEventListener('close', onChestDialogClose);
    els.offlineCollect.addEventListener('click', closeOfflineNotice);
    els.offlineDialog.addEventListener('close', function () {
      if (state.dailyRewardPending && !dailyDismissed) {
        openDailyRewardDialog();
        return;
      }
      if (activeTab === 'game') els.wrapButton.focus();
      else focusPanelStart(document.getElementById('panel-' + activeTab));
    });
    els.dailyRewardClaim.addEventListener('click', claimDailyReward);
    els.dailyRewardDialog.addEventListener('close', function () {
      if (!state.dailyRewardPending) return;
      dailyDismissed = true;
      announce('Recompensa diária guardada. Use o botão Recompensa diária disponível, na aba Jogo, para reivindicar.');
      renderAll();
    });
    els.dailyAlertButton.addEventListener('click', function () {
      dailyDismissed = false;
      openDailyRewardDialog();
    });
    els.welcomeFontDown.addEventListener('click', function () { changeFont(-1); });
    els.welcomeFontUp.addEventListener('click', function () { changeFont(1); });
    els.welcomeStart.addEventListener('click', function () {
      if (typeof els.welcomeDialog.close === 'function' && els.welcomeDialog.open) els.welcomeDialog.close('start');
      else {
        els.welcomeDialog.removeAttribute('open');
        onWelcomeDialogClose();
      }
    });
    els.welcomeDialog.addEventListener('close', onWelcomeDialogClose);
    els.fontDown.addEventListener('click', function () { changeFont(-1); });
    els.fontUp.addEventListener('click', function () { changeFont(1); });
    els.muteButton.addEventListener('click', toggleMute);
    els.volumeDown.addEventListener('click', function () { changeVolume(-25); });
    els.volumeUp.addEventListener('click', function () { changeVolume(25); });
    els.buyModeButtons.forEach(function (button) {
      button.addEventListener('click', function () { changeBuyMode(button.dataset.buyMode); });
    });
    els.statusButton.addEventListener('click', announceStatus);
    els.resetButton.addEventListener('click', function () { els.resetConfirm.hidden = false; els.resetNo.focus(); });
    els.resetNo.addEventListener('click', function () { els.resetConfirm.hidden = true; els.resetButton.focus(); });
    els.resetYes.addEventListener('click', resetProgress);

    document.addEventListener('keydown', function (event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (els.prestigeDialog.open || els.newYearDialog.open) return;
      const tag = event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 's' || event.key === 'S') {
        event.preventDefault();
        announceStatus();
      } else if ((event.key === 't' || event.key === 'T') && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        if (sleighActive) claimSleighEvent();
        else announce('Nenhum Trenó de Passagem no momento.');
      } else if ((event.key === 'b' || event.key === 'B') && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        if (state.pendingChests > 0) openChestDialog();
        else announce('Nenhum presente-surpresa para abrir.');
      } else if ((event.key === ' ' || event.key === 'Enter') && event.target === document.body && activeTab === 'game') {
        startHold(event.key, event);
      }
    });
    document.addEventListener('keyup', function (event) {
      if (event.key === 'Enter' || event.key === ' ') stopHold(event.key);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopHold();
        saveState();
        return;
      }
      const now = performance.now();
      const nowWall = Date.now();
      const awaySeconds = Math.max((now - lastTick) / 1000, (nowWall - lastTickWall) / 1000);
      updateCombo(awaySeconds);
      if (sleighActive) {
        sleighActive = false;
        sleighRemaining = 0;
        scheduleSleigh();
      }
      if (awaySeconds > OFFLINE_TICK_THRESHOLD_SECONDS) {
        lastTick = now;
        lastTickWall = nowWall;
        const welcomeMessage = creditOfflineProduction(awaySeconds);
        if (welcomeMessage) announce(welcomeMessage);
        claimDailyChest();
        renderAll();
        saveState();
      } else {
        const dailyClaimed = claimDailyChest();
        if (dailyClaimed) {
          renderAll();
          saveState();
        }
      }
    });
    window.addEventListener('blur', function () { stopHold(); });
    window.addEventListener('pagehide', saveState);
  }

  function init() {
    cacheElements();
    observeTabBar();
    loadState();
    scheduleSnowstorm();
    scheduleSleigh();
    audio.setMuted(state.muted);
    audio.setVolume(state.volume / 100);
    buildUpgradeCards();
    buildToyUpgradeCards();
    buildStarCards();
    buildAchievementCards();
    checkProgress(true);
    checkNewYearAvailability(true);
    checkAchievements(true);
    applyFont();
    renderMute();
    renderVolume();
    els.bonusPerStar.textContent = Math.round(PRESTIGE.bonusPerStar * 100) + '%';

    // Offline production: always credited; the notice only appears for a real absence.
    const awaySeconds = Math.max(0, (Date.now() - state.savedAt) / 1000);
    const welcomeMessage = creditOfflineProduction(awaySeconds, true);
    const dailyClaimed = claimDailyChest();
    if (dailyClaimed) saveState();
    // One combined announcement. It also covers saves that were already past the prestige goal.
    setTimeout(function () {
      if (welcomeMessage) announce(welcomeMessage);
      introDone = true;
      checkPrestigeUnlock();
    }, 800);

    renderAll();
    bindEvents();
    if (!state.welcomeSeen) openWelcomeDialog();
    lastTick = performance.now();
    lastTickWall = Date.now();
    setInterval(function () {
      const now = performance.now();
      const nowWall = Date.now();
      const seconds = Math.max((now - lastTick) / 1000, (nowWall - lastTickWall) / 1000);
      lastTick = now;
      lastTickWall = nowWall;
      if (!document.hidden) state.playTimeSeconds += seconds;
      updateSnowstorm(seconds);
      updateCombo(seconds);
      updateSleighEvent(seconds);
      if (seconds > OFFLINE_TICK_THRESHOLD_SECONDS) {
        const welcomeMessage = creditOfflineProduction(seconds);
        if (welcomeMessage) announce(welcomeMessage);
        claimDailyChest();
        saveState();
      } else {
        const rate = getRate();
        const toyRate = getToyRate();
        if (rate > 0) addGifts(rate * seconds);
        if (toyRate > 0) {
          state.toys += toyRate * seconds;
          state.totalToys += toyRate * seconds;
          checkNewYearAvailability(false);
        }
        if (claimDailyChest()) saveState();
      }
      renderAll();
    }, 100);
    setInterval(saveState, 5000);
  }

  init();
})();
