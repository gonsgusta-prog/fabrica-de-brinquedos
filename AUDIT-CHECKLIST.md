# Checklist manual — auditoria da camada nova

Use um save de teste separado ou faça backup do save antes de iniciar.

## Fluxos completos

- [ ] Celebrar a Noite de Natal pela primeira vez: a seção **Brinquedos prontos** e o cartão **Véspera de Ano Novo** aparecem, a Loja de Estrelas é liberada e o anúncio não se repete ao recarregar.
- [ ] Comprar linhas de brinquedos, produzir pelo menos 20.000 brinquedos e celebrar a Véspera: confirmar o ganho de Fogos, o bônus permanente e o reset de presentes, melhorias, marcos, baús, brinquedos, Estrelas e Loja de Estrelas.
- [ ] Completar novamente o ciclo Natal → Véspera → Natal: confirmar que Fogos e `fireworksEarned` continuam, que `newYears` aumenta, que não há anúncios duplicados e que o aviso de desbloqueio da Noite de Natal não se repete após o reset.

## Saves, diálogos e reset

- [ ] Carregar um save v3 antigo com `christmases >= 1` e sem os campos da camada nova: confirmar que o save carrega sem erro, que a Loja de Estrelas, as linhas e o cartão aparecem, e que os campos ausentes usam padrões seguros.
- [ ] Abrir o diálogo da Véspera, cancelar com o botão, pressionar Esc e fechar de outras formas: confirmar que nada muda, o foco volta ao botão de origem e há anúncio de cancelamento.
- [ ] Abrir o diálogo da Véspera e recarregar a página antes de confirmar: confirmar que nenhum reset ou ganho de Fogos ocorre e que o jogo volta ao estado salvo.
- [ ] Usar **Reiniciar progresso** depois de alcançar a camada nova: confirmar que `toyOwned`, `toys`, `totalToys`, `fireworks`, `fireworksEarned`, `newYears`, `newYearUnlocked`, `newYearAnnounced` e demais dados novos voltam aos padrões.

## Offline, Nevasca e baús

- [ ] Com linhas de brinquedos compradas, deixar a página ausente por mais que o teto offline: confirmar que presentes e brinquedos são creditados uma única vez, limitados pelo mesmo teto e eficiência, e que o aviso só menciona brinquedos quando pelo menos 1 foi produzido.
- [ ] Voltar à página e observar o próximo tick: confirmar que a ausência não é creditada novamente.
- [ ] Ativar uma Nevasca, celebrar a Véspera durante ela e observar a nova temporada: confirmar que o estado runtime da Nevasca mantém o comportamento existente, sem bônus offline nem persistência indevida.
- [ ] Alcançar marcos, receber o presente diário e celebrar a Véspera com baús pendentes: confirmar que `pendingChests <= chestMilestones.length`, que a lista é zerada no reset correto e que o presente diário continua coerente.

## Acessibilidade e renderização

- [ ] Navegar com TalkBack/leitor de tela: confirmar foco no cartão/diálogo correto, `aria-describedby` funcional, anúncios únicos e retorno de foco após cancelamento.
- [ ] Observar a interface durante vários ticks: confirmar que textos de brinquedos, status da Véspera, alerta de baú e anúncios não são reescritos desnecessariamente a cada 100 ms.
