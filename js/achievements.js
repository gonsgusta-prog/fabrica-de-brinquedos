'use strict';

(function () {
  const TF = (window.ToyFactory = window.ToyFactory || {});

  // Declarative achievement catalog. Metrics are lifetime values unless noted by the game state.
  TF.ACHIEVEMENTS = [
    { id: 'first-wrapped-gift', metric: 'lifetimeGifts', target: 100, name: 'Primeiro Pacote', description: 'Embrulhe 100 presentes ao longo da sua jornada.' },
    { id: 'gift-workshop', metric: 'lifetimeGifts', target: 1000, name: 'Oficina Cheia', description: 'Embrulhe 1.000 presentes no total.' },
    { id: 'gift-mountain', metric: 'lifetimeGifts', target: 10000, name: 'Montanha de Presentes', description: 'Embrulhe 10.000 presentes no total.' },
    { id: 'million-gifts', metric: 'lifetimeGifts', target: 1000000, name: 'Milhão de Presentes', description: 'Embrulhe 1 milhão de presentes no total.' },
    { id: 'billion-gifts', metric: 'lifetimeGifts', target: 1000000000, name: 'Império dos Presentes', description: 'Embrulhe 1 bilhão de presentes no total.' },
    { id: 'trillion-gifts', metric: 'lifetimeGifts', target: 1000000000000, name: 'Lenda da Embalagem', description: 'Embrulhe 1 trilhão de presentes no total.' },
    { id: 'first-click', metric: 'totalClicks', target: 1, name: 'Mãos à Obra', description: 'Dê seu primeiro clique para embrulhar um presente.' },
    { id: 'hundred-clicks', metric: 'totalClicks', target: 100, name: 'Ritmo de Embrulho', description: 'Dê 100 cliques de embrulho.' },
    { id: 'thousand-clicks', metric: 'totalClicks', target: 1000, name: 'Clique Incansável', description: 'Dê 1.000 cliques de embrulho.' },
    { id: 'ten-thousand-clicks', metric: 'totalClicks', target: 10000, name: 'Dedos de Ouro', description: 'Dê 10.000 cliques de embrulho.' },
    { id: 'first-upgrade', metric: 'upgradesBought', target: 1, name: 'Primeira Melhoria', description: 'Compre sua primeira melhoria da oficina.' },
    { id: 'ten-upgrades', metric: 'upgradesBought', target: 10, name: 'Oficina Aprimorada', description: 'Compre 10 melhorias da oficina.' },
    { id: 'fifty-upgrades', metric: 'upgradesBought', target: 50, name: 'Mestre das Melhorias', description: 'Compre 50 melhorias da oficina.' },
    { id: 'first-surprise', metric: 'chestsOpened', target: 1, name: 'Surpresa!', description: 'Abra seu primeiro presente-surpresa.' },
    { id: 'five-surprises', metric: 'chestsOpened', target: 5, name: 'Caçador de Presentes', description: 'Abra 5 presentes-surpresa.' },
    { id: 'ten-surprises', metric: 'chestsOpened', target: 10, name: 'Baús Desvendados', description: 'Abra 10 presentes-surpresa.' },
    { id: 'first-christmas', metric: 'christmases', target: 1, name: 'Noite de Natal', description: 'Celebre seu primeiro Natal na oficina.' },
    { id: 'three-christmases', metric: 'christmases', target: 3, name: 'Tradição Natalina', description: 'Celebre 3 Natais na oficina.' },
    { id: 'first-star', metric: 'starsEarned', target: 1, name: 'Estrela Guia', description: 'Ganhe sua primeira Estrela de Natal.' },
    { id: 'five-stars', metric: 'starsEarned', target: 5, name: 'Constelação de Natal', description: 'Ganhe 5 Estrelas de Natal ao longo das temporadas.' },
    { id: 'first-new-year', metric: 'newYears', target: 1, name: 'Feliz Ano Novo', description: 'Celebre sua primeira Véspera de Ano Novo.' },
    { id: 'three-new-years', metric: 'newYears', target: 3, name: 'Virada de Tradição', description: 'Celebre 3 Vésperas de Ano Novo.' },
    { id: 'first-firework', metric: 'fireworksEarned', target: 1, name: 'Primeiro Fogo', description: 'Ganhe seu primeiro Fogo de Artifício.' },
    { id: 'ten-fireworks', metric: 'fireworksEarned', target: 10, name: 'Show de Fogos', description: 'Ganhe 10 Fogos de Artifício ao longo da jornada.' },
    { id: 'hundred-upgrades', metric: 'upgradesBought', target: 100, name: 'Fábrica Completa', description: 'Compre 100 melhorias na oficina.' }
  ];
})();
