'use strict';

(function () {
  const TF = (window.ToyFactory = window.ToyFactory || {});

  // type "click": power = extra gifts per click per level.
  // type "auto": power = gifts per second per unit.
  TF.UPGRADES = [
    { id: 'magic-ribbon', type: 'click', name: 'Fita Mágica', description: 'Fitas que se amarram quase sozinhas.', baseCost: 50, costGrowth: 1.6, power: 1, unlockAt: 20 },
    { id: 'golden-scissors', type: 'click', name: 'Tesoura Dourada', description: 'Corta o papel num único movimento.', baseCost: 600, costGrowth: 1.75, power: 6, unlockAt: 300 },
    { id: 'enchanted-tissue-paper', type: 'click', name: 'Papel de Seda Encantado', description: 'Envolve cada presente com um toque leve e sem rasgar.', baseCost: 6500, costGrowth: 1.75, power: 35, unlockAt: 3000 },
    { id: 'spinning-bow-table', type: 'click', name: 'Mesa Giratória de Laços', description: 'Gira sozinha e entrega o laço certo a cada clique.', baseCost: 70000, costGrowth: 1.8, power: 200, unlockAt: 35000 },
    { id: 'star-stamp', type: 'click', name: 'Carimbo de Estrela', description: 'Uma estrela brilhante marca cada pacote como pronto.', baseCost: 750000, costGrowth: 1.85, power: 1100, unlockAt: 380000 },
    { id: 'north-pole-magic-glue', type: 'click', name: 'Cola Mágica do Polo Norte', description: 'Fecha qualquer embalagem na hora, sem sujeira.', baseCost: 9000000, costGrowth: 1.9, power: 6500, unlockAt: 4500000 },
    { id: 'santa-gloves', type: 'click', name: 'Luvas do Papai Noel', description: 'Feitas pelo próprio Papai Noel, embrulham com a mão cheia.', baseCost: 110000000, costGrowth: 1.95, power: 38000, unlockAt: 55000000 },
    { id: 'elf-helper', type: 'auto', name: 'Ajudante Duende', description: 'Um duende animado embrulha por você.', baseCost: 15, costGrowth: 1.15, power: 0.1, unlockAt: 0 },
    { id: 'wrapping-table', type: 'auto', name: 'Mesa de Embrulho', description: 'Uma bancada com papel e fita sempre à mão.', baseCost: 100, costGrowth: 1.15, power: 1, unlockAt: 60 },
    { id: 'ribbon-conveyor', type: 'auto', name: 'Esteira de Fitas', description: 'Laços prontos descem direto para os pacotes.', baseCost: 1100, costGrowth: 1.15, power: 8, unlockAt: 600 },
    { id: 'toy-printer', type: 'auto', name: 'Impressora de Brinquedos', description: 'Imprime bonecas, bolas e blocos de montar.', baseCost: 12000, costGrowth: 1.15, power: 47, unlockAt: 6000 },
    { id: 'train-workshop', type: 'auto', name: 'Oficina de Trens', description: 'Trens de madeira saem prontos e embalados.', baseCost: 130000, costGrowth: 1.15, power: 260, unlockAt: 65000 },
    { id: 'cargo-sleigh', type: 'auto', name: 'Trenó de Carga', description: 'Entrega e traz mais material para a oficina.', baseCost: 1400000, costGrowth: 1.15, power: 1400, unlockAt: 700000 },
    { id: 'north-pole-factory', type: 'auto', name: 'Fábrica do Polo Norte', description: 'Um galpão inteiro de embrulhos sem parar.', baseCost: 20000000, costGrowth: 1.15, power: 7800, unlockAt: 10000000 },
    { id: 'aurora-ribbon', type: 'click', name: 'Fita de Aurora Boreal', description: 'Uma fita luminosa dança sobre cada pacote como o céu do Norte.', baseCost: 1400000000, costGrowth: 2.0, power: 220000, unlockAt: 700000000 },
    { id: 'eternal-ice-scissors', type: 'click', name: 'Tesoura de Gelo Eterno', description: 'Corta qualquer papel com a precisão gelada do inverno eterno.', baseCost: 18000000000, costGrowth: 2.05, power: 1300000, unlockAt: 9000000000 },
    { id: 'christmas-spirit-touch', type: 'click', name: 'Toque do Espírito Natalino', description: 'Um toque cheio de magia deixa cada embrulho pronto para o Natal.', baseCost: 240000000000, costGrowth: 2.1, power: 7500000, unlockAt: 120000000000 },
    { id: 'elf-village', type: 'auto', name: 'Aldeia dos Duendes', description: 'Uma aldeia inteira trabalha em harmonia para embrulhar presentes.', baseCost: 300000000, costGrowth: 1.15, power: 44000, unlockAt: 150000000 },
    { id: 'express-reindeer', type: 'auto', name: 'Renas Mensageiras Expressas', description: 'Renas velozes levam materiais e trazem embrulhos sem parar.', baseCost: 4500000000, costGrowth: 1.15, power: 260000, unlockAt: 2200000000 },
    { id: 'orbital-christmas-factory', type: 'auto', name: 'Fábrica Orbital de Natal', description: 'Uma estação no céu produz presentes para toda a Terra.', baseCost: 70000000000, costGrowth: 1.15, power: 1500000, unlockAt: 35000000000 },
    { id: 'reindeer-bell-bow', type: 'click', name: 'Laço com Guizos das Renas', description: 'Os guizos tocam e o laço se fecha a cada clique.', baseCost: 3200000000000, costGrowth: 2.15, power: 43000000, unlockAt: 1600000000000 },
    { id: 'snow-crystal-seal', type: 'click', name: 'Selo de Cristal de Neve', description: 'Um floco de neve único sela cada presente.', baseCost: 43000000000000, costGrowth: 2.2, power: 250000000, unlockAt: 21500000000000 },
    { id: 'bethlehem-star-wand', type: 'click', name: 'Varinha da Estrela de Belém', description: 'Um aceno de luz embrulha montes de presentes de uma vez.', baseCost: 580000000000000, costGrowth: 2.25, power: 1450000000, unlockAt: 290000000000000 },
    { id: 'gingerbread-city', type: 'auto', name: 'Cidade de Biscoito de Gengibre', description: 'Confeiteiros e duendes embrulham em todas as casinhas.', baseCost: 1100000000000, costGrowth: 1.15, power: 8700000, unlockAt: 550000000000 },
    { id: 'aurora-express-train', type: 'auto', name: 'Expresso da Aurora', description: 'Um trem de luz recolhe presentes prontos sem parar.', baseCost: 17000000000000, costGrowth: 1.15, power: 50000000, unlockAt: 8500000000000 },
    { id: 'christmas-planet', type: 'auto', name: 'Planeta do Natal', description: 'Um mundo inteiro dedicado a embrulhar, dia e noite.', baseCost: 270000000000000, costGrowth: 1.15, power: 290000000, unlockAt: 135000000000000 }
  ];

  TF.MILESTONES = [
    100, 500, 1000, 5000, 25000, 100000, 500000, 1000000,
    5000000, 25000000, 100000000, 500000000, 1000000000, 10000000000, 100000000000, 1000000000000,
    1e13, 1e14, 1e15,
    1e16, 1e17, 1e18, 1e19, 1e20, 1e21
  ];

  // costMultiplier comes from permanent upgrades (for example 0.85 = 15% discount).
  TF.getUpgradeCost = function (upgrade, owned, costMultiplier) {
    const multiplier = Number.isFinite(costMultiplier) && costMultiplier > 0 ? costMultiplier : 1;
    return Math.max(1, Math.ceil(upgrade.baseCost * Math.pow(upgrade.costGrowth, owned) * multiplier));
  };

  TF.TOY_UPGRADES = [
    { id: 'paint-bench', name: 'Bancada de Pintura', description: 'Pinta cada brinquedo com as cores alegres do Natal.', baseCost: 25000, costGrowth: 1.25, power: 1, unlockAt: 10000 },
    { id: 'assembly-line', name: 'Linha de Montagem', description: 'Monta brinquedos em série com precisão de duende.', baseCost: 800000, costGrowth: 1.25, power: 15, unlockAt: 400000 },
    { id: 'test-warehouse', name: 'Galpão de Testes', description: 'Testa cada brinquedo antes de enviá-lo para a grande noite.', baseCost: 25000000, costGrowth: 1.25, power: 180, unlockAt: 12000000 },
    { id: 'robot-lab', name: 'Laboratório de Robôs', description: 'Monta brinquedos eletrônicos em alta velocidade.', baseCost: 850000000, costGrowth: 1.28, power: 2200, unlockAt: 400000000 },
    { id: 'magic-forge', name: 'Forja Mágica do Ártico', description: 'Cria brinquedos raros com o brilho do gelo eterno.', baseCost: 30000000000, costGrowth: 1.30, power: 28000, unlockAt: 15000000000 },
    { id: 'cosmic-workshop', name: 'Oficina Cósmica', description: 'Envia brinquedos prontos para todos os cantos do planeta.', baseCost: 1200000000000, costGrowth: 1.32, power: 360000, unlockAt: 600000000000 }
  ];

  TF.getBulkUpgradeCost = function (upgrade, owned, count, costMultiplier) {
    const units = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
    let total = 0;
    for (let index = 0; index < units; index += 1) {
      const cost = TF.getUpgradeCost(upgrade, owned + index, costMultiplier);
      total += cost;
      if (!Number.isFinite(total)) return Number.POSITIVE_INFINITY;
    }
    return total;
  };

  TF.getMaxAffordable = function (upgrade, owned, budget, costMultiplier) {
    const available = Number.isFinite(budget) && budget > 0 ? budget : 0;
    let count = 0;
    let cost = 0;
    while (count < 1000) {
      const nextCost = TF.getUpgradeCost(upgrade, owned + count, costMultiplier);
      if (!Number.isFinite(nextCost) || cost + nextCost > available) break;
      cost += nextCost;
      count += 1;
    }
    return { count: count, cost: cost };
  };
})();
