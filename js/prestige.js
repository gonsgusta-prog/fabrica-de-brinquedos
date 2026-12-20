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

  TF.CHALLENGES = [
    { id: 'none', name: 'Temporada Normal', description: 'Sem restrições extras.', bonusMultiplier: 1 },
    { id: 'harsh-winter', name: 'Inverno Rigoroso', description: 'Melhorias da oficina custam 50% mais caro. Recompensa: +50% de bônus permanente enquanto ativo.', costMultiplier: 1.5, bonusMultiplier: 1.5 },
    { id: 'hands-off', name: 'Oficina Autônoma', description: 'Cliques e melhorias de clique ficam desativados. A produção automática começa ativa e ganha +75%.', clickDisabled: true, autoBonusMultiplier: 1.75 }
  ];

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

  TF.NEW_YEAR = { goal: 20000, bonusPerFirework: 0.25 };

  // Fogos de Artifício: floor(cbrt(totalToys / goal)); o custo inverso cresce com o cubo.
  TF.getFireworksForTotal = function (totalToys) {
    if (!Number.isFinite(totalToys) || totalToys < TF.NEW_YEAR.goal) return 0;
    return Math.floor(Math.cbrt(totalToys / TF.NEW_YEAR.goal));
  };

  TF.getTotalForFireworks = function (fireworks) {
    return TF.NEW_YEAR.goal * fireworks * fireworks * fireworks;
  };

  TF.getFireworkBonus = function (fireworksEarned) {
    return 1 + TF.NEW_YEAR.bonusPerFirework * fireworksEarned;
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
      effectKey: 'autoMultiplier', perLevel: 0.15, baseCost: 3, costGrowth: 1.9, maxLevel: 10,
      describe: function (level) {
        return level === 0 ? 'nenhum bônus de produção automática.' : '+' + percent(0.15 * level) + '% de produção automática.';
      }
    },
    {
      id: 'warm-fireplace', name: 'Lareira Acesa',
      description: 'A fábrica trabalha melhor enquanto você está fora do jogo.',
      effectKey: 'offlineEfficiency', perLevel: 0.2, baseCost: 2, costGrowth: 1.8, maxLevel: 5,
      describe: function (level) {
        return 'a fábrica produz ' + percent(1 + 0.2 * level) + '% do normal enquanto você está fora e trabalha sozinha por até ' + (2 + level) + ' horas.';
      }
    },
    {
      id: 'apprentice-elves', name: 'Duendes Aprendizes',
      description: 'Cada temporada já começa com Ajudantes Duende contratados. Ao comprar, os novos ajudantes chegam na hora.',
      effectKey: 'startingHelpers', perLevel: 5, baseCost: 1, costGrowth: 1.6, maxLevel: 6,
      describe: function (level) {
        return level === 0 ? 'nenhum ajudante inicial.' : 'cada temporada começa com ' + (5 * level) + ' Ajudantes Duende.';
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
      description: 'A próxima temporada começa com presentes guardados para acelerar a retomada.',
      effectKey: 'startingGifts', perLevel: 1000, baseCost: 3, costGrowth: 1.9, maxLevel: 5,
      describe: function (level) {
        return level === 0 ? 'nenhum presente inicial.' : 'cada nova temporada começa com ' + (1000 * level) + ' presentes.';
      }
    }
  ];

  TF.getPrestigeUpgradeCost = function (upgrade, level) {
    return Math.ceil(upgrade.baseCost * Math.pow(upgrade.costGrowth, level));
  };

  // Combines the levels of every permanent upgrade into plain numbers the game can use.
  TF.getPrestigeEffects = function (levels) {
    const effects = {
      costMultiplier: 1, clickMultiplier: 1, autoMultiplier: 1, offlineEfficiency: 1,
      offlineCapSeconds: 7200, startingHelpers: 0, chestLuck: 0, chestGiftMultiplier: 1, startingGifts: 0
    };
    TF.PRESTIGE_UPGRADES.forEach(function (upgrade) {
      const raw = levels && levels[upgrade.id];
      const level = Number.isFinite(raw) && raw > 0 ? Math.min(Math.floor(raw), upgrade.maxLevel) : 0;
      effects[upgrade.effectKey] += upgrade.perLevel * level;
      if (upgrade.id === 'warm-fireplace') effects.offlineCapSeconds += 3600 * level;
    });
    return effects;
  };
})();
