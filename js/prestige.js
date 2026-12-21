'use strict';

(function () {
  const TF = (window.ToyFactory = window.ToyFactory || {});

  // Season total needed to unlock the Christmas Eve reset, and the bonus each star gives.
  const GOAL = 5000;
  const BONUS_PER_STAR = 0.1;

  TF.PRESTIGE = {
    goal: GOAL,
    bonusPerStar: BONUS_PER_STAR,
    startingHelperId: 'elf-helper'
  };

  // Stars for one season: floor(cbrt(seasonTotal / goal)).
  // 5.000 gifts = 1 star, 40.000 = 2, 135.000 = 3 ... (goal * stars cubed).
  TF.getStarsForTotal = function (seasonTotal) {
    if (!Number.isFinite(seasonTotal) || seasonTotal < GOAL) return 0;
    return Math.floor(Math.cbrt(seasonTotal / GOAL));
  };

  // Smallest season total that gives at least `stars` stars.
  TF.getTotalForStars = function (stars) {
    return GOAL * stars * stars * stars;
  };

  // Permanent production multiplier. Based on stars EARNED, so spending stars never lowers it.
  TF.getStarBonus = function (starsEarned) {
    return 1 + BONUS_PER_STAR * starsEarned;
  };

  TF.NEW_YEAR = { goal: 20000, bonusPerFirework: 0.5, keepRatio: 0.7 };

  // Loja de Fogos: permanente, sobrevive à Véspera. Custo do nível n: baseCost + n * costStep.
  TF.FIREWORK_UPGRADES = [
    { id: 'star-memory', name: 'Memória do Natal', description: 'Você conserva mais Estrelas e níveis da Loja de Estrelas na Véspera.', baseCost: 2, costStep: 2, maxLevel: 2,
      describe: function (level) { return (70 + 10 * level) + '% conservados na Véspera.'; } },
    { id: 'bright-fireworks', name: 'Fogos mais Brilhantes', description: 'Cada Fogo de Artifício já ganho vale mais.', baseCost: 2, costStep: 1, maxLevel: 5,
      describe: function (level) { return '+' + (50 + 5 * level) + '% de produção por Fogo ganho.'; } },
    { id: 'family-tradition', name: 'Tradição de Família', description: 'As melhorias da Loja de Estrelas começam com um nível mínimo, já agora e após cada Véspera.', baseCost: 3, costStep: 3, maxLevel: 2,
      describe: function (level) { return level === 0 ? 'sem nível mínimo.' : 'nível mínimo ' + level + ' na Loja de Estrelas.'; } },
    { id: 'long-night', name: 'Noite Longa', description: 'A fábrica trabalha sozinha por mais tempo.', baseCost: 1, costStep: 1, maxLevel: 3,
      describe: function (level) { return '+' + (2 * level) + ' horas de produção offline.'; } }
  ];

  TF.getFireworkUpgradeCost = function (upgrade, level) {
    return upgrade.baseCost + level * upgrade.costStep;
  };

  function levelOf(levels, id) {
    const upgrade = TF.FIREWORK_UPGRADES.find(function (item) { return item.id === id; });
    const raw = levels && levels[id];
    return Number.isFinite(raw) && raw > 0 ? Math.min(Math.floor(raw), upgrade.maxLevel) : 0;
  }

  // What survives a New Year's Eve. Never returns more Stars than before, so it cannot be farmed.
  TF.getNewYearKeep = function (stars, starsEarned, starLevels, fireworkLevels) {
    const percentKept = Math.round(TF.NEW_YEAR.keepRatio * 100) + 10 * levelOf(fireworkLevels, 'star-memory');
    const minimum = levelOf(fireworkLevels, 'family-tradition');
    const levels = {};
    TF.PRESTIGE_UPGRADES.forEach(function (upgrade) {
      levels[upgrade.id] = Math.max(minimum, Math.round((starLevels[upgrade.id] || 0) * percentKept / 100));
    });
    return { percent: percentKept, stars: Math.floor(stars * percentKept / 100), starsEarned: Math.floor(starsEarned * percentKept / 100), levels: levels };
  };

  // Fogos de Artifício: floor(cbrt(totalToys / goal)); o custo inverso cresce com o cubo.
  TF.getFireworksForTotal = function (totalToys) {
    if (!Number.isFinite(totalToys) || totalToys < TF.NEW_YEAR.goal) return 0;
    return Math.floor(Math.cbrt(totalToys / TF.NEW_YEAR.goal));
  };

  TF.getTotalForFireworks = function (fireworks) {
    return TF.NEW_YEAR.goal * fireworks * fireworks * fireworks;
  };

  TF.getFireworkBonus = function (fireworksEarned, fireworkLevels) {
    return 1 + (TF.NEW_YEAR.bonusPerFirework + 0.05 * levelOf(fireworkLevels, 'bright-fireworks')) * fireworksEarned;
  };

  function percent(value) { return Math.round(value * 100); }

  // effectKey: which field of getPrestigeEffects() the upgrade changes (each level adds perLevel).
  TF.PRESTIGE_UPGRADES = [
    {
      id: 'workshop-discount', name: 'Contratos de Inverno',
      description: 'Fornecedores do Polo Norte fazem desconto em toda melhoria da oficina.',
      effectKey: 'costMultiplier', perLevel: -0.05, baseCost: 2, costGrowth: 1.8, maxLevel: 8,
      describe: function (level) {
        return level === 0 ? 'nenhum desconto.' : percent(0.05 * level) + '% de desconto nas melhorias da oficina.';
      }
    },
    {
      id: 'velvet-gloves', name: 'Luvas de Veludo',
      description: 'Embrulhar fica mais fácil e cada clique rende mais.',
      effectKey: 'clickMultiplier', perLevel: 0.25, baseCost: 1, costGrowth: 1.7, maxLevel: 10,
      describe: function (level) {
        return level === 0 ? 'nenhum bônus de clique.' : '+' + percent(0.25 * level) + '% de presentes por clique.';
      }
    },
    {
      id: 'turbo-sleigh', name: 'Trenó Turbinado',
      description: 'Toda a produção automática da fábrica fica mais rápida.',
      effectKey: 'autoMultiplier', perLevel: 0.15, baseCost: 3, costGrowth: 1.75, maxLevel: 10,
      describe: function (level) {
        return level === 0 ? 'nenhum bônus de produção automática.' : '+' + percent(0.15 * level) + '% de produção automática.';
      }
    },
    {
      id: 'warm-fireplace', name: 'Lareira Acesa',
      description: 'A fábrica trabalha melhor enquanto você está fora do jogo.',
      effectKey: 'offlineEfficiency', perLevel: 0.2, baseCost: 2, costGrowth: 1.8, maxLevel: 5,
      describe: function (level) {
        return 'a fábrica produz ' + percent(1 + 0.2 * level) + '% do normal enquanto você está fora e trabalha sozinha por até ' + (2 + level) + ' horas (sem contar a Noite Longa).';
      }
    },
    {
      id: 'apprentice-elves', name: 'Duendes Aprendizes',
      description: 'Cada temporada já começa com ajudantes e bancadas prontos. Ao comprar, os novos chegam na hora.',
      effectKey: 'startingHelpers', perLevel: 5, baseCost: 1, costGrowth: 1.6, maxLevel: 6,
      describe: function (level) {
        return level === 0 ? 'nenhum ajudante inicial.' : 'cada temporada começa com ' + (5 * level) + ' Ajudantes Duende, ' + (2 * level) + ' Mesas de Embrulho e ' + level + (level === 1 ? ' Esteira de Fitas.' : ' Esteiras de Fitas.');
      }
    },
    {
      id: 'chest-luck', name: 'Sorte de Natal',
      description: 'A sorte natalina aumenta a chance de encontrar uma Estrela rara nos presentes-surpresa.',
      effectKey: 'chestLuck', perLevel: 0.02, baseCost: 2, costGrowth: 1.8, maxLevel: 5,
      describe: function (level) {
        return level === 0 ? 'nenhum bônus de sorte nos presentes-surpresa.' : '+' + percent(0.02 * level) + '% de chance de Estrela rara nos presentes-surpresa.';
      }
    },
    {
      id: 'bigger-surprises', name: 'Presentes Recheados',
      description: 'Pacotes de Presentes mais generosos chegam dentro dos presentes-surpresa.',
      effectKey: 'chestGiftMultiplier', perLevel: 0.2, baseCost: 2, costGrowth: 1.7, maxLevel: 5,
      describe: function (level) {
        return level === 0 ? 'nenhum bônus nos Pacotes de Presentes.' : '+' + percent(0.2 * level) + '% de presentes nos Pacotes de Presentes.';
      }
    },
    {
      id: 'quick-start', name: 'Começo Rápido',
      description: 'A próxima temporada começa com presentes guardados, que crescem junto com o seu melhor total de temporada.',
      effectKey: 'startingGifts', perLevel: 1000, baseCost: 3, costGrowth: 1.9, maxLevel: 5,
      describe: function (level) {
        return level === 0 ? 'nenhum presente inicial.' : 'cada nova temporada começa com ' + (1000 * level).toLocaleString('pt-BR') + ' presentes ou ' + (2 * level / 10).toLocaleString('pt-BR') + '% do seu melhor total de temporada, o que for maior.';
      }
    }
  ];

  TF.getPrestigeUpgradeCost = function (upgrade, level) {
    return Math.ceil(upgrade.baseCost * Math.pow(upgrade.costGrowth, level));
  };

  // Combines the levels of every permanent upgrade into plain numbers the game can use.
  TF.getPrestigeEffects = function (levels, fireworkLevels) {
    const effects = {
      costMultiplier: 1, clickMultiplier: 1, autoMultiplier: 1, offlineEfficiency: 1,
      offlineCapSeconds: 7200, startingHelpers: 0, chestLuck: 0, chestGiftMultiplier: 1, startingGifts: 0,
      startingGiftsShare: 0, startingUnits: {}
    };
    TF.PRESTIGE_UPGRADES.forEach(function (upgrade) {
      const raw = levels && levels[upgrade.id];
      const level = Number.isFinite(raw) && raw > 0 ? Math.min(Math.floor(raw), upgrade.maxLevel) : 0;
      effects[upgrade.effectKey] += upgrade.perLevel * level;
      if (upgrade.id === 'warm-fireplace') effects.offlineCapSeconds += 3600 * level;
      if (upgrade.id === 'quick-start') effects.startingGiftsShare = 0.002 * level;
      if (upgrade.id === 'apprentice-elves') {
        effects.startingUnits = { 'elf-helper': 5 * level, 'wrapping-table': 2 * level, 'ribbon-conveyor': level };
      }
    });
    effects.offlineCapSeconds += 7200 * levelOf(fireworkLevels, 'long-night');
    return effects;
  };
})();
