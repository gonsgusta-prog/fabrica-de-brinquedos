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

## Correções da revisão geral

- [ ] Clicar em cada sub-aba (Cliques, Produção, Brinquedos, Noite de Natal, Véspera) mantém o painel visível; Home, End e setas na barra de abas principal funcionam.
- [ ] Prestígio com presentes-surpresa pendentes: o diálogo avisa, os baús são abertos automaticamente e as Estrelas encontradas somam ao total.
- [ ] Diálogo da Véspera compara o multiplicador atual (Estrelas e Fogos) com o multiplicador depois da Véspera.
- [ ] Recompensa diária: fechar o diálogo com Esc não o reabre; o botão na aba Jogo reabre; uma recompensa não reivindicada é coletada automaticamente no dia seguinte.
- [ ] Abas Jogo e Estrelas de Natal mostram indicador visual e texto para leitor de tela; teclas T (trenó) e B (presente-surpresa) funcionam.
- [ ] Tocar rápido, sem segurar, até ativar o Ritmo da Oficina: ao soltar, o jogo não pode continuar embrulhando sozinho (o contador de cliques totais fica parado).
- [ ] Em Configurações, "Embrulho automático": botão com aria-pressed, desligado por padrão, com escolha de 3, 5 ou 7 por segundo (padrão 5, máximo 7). Ligado, os presentes sobem na taxa escolhida e `totalClicks` acompanha; desligado, para. Pausa com a aba oculta e com qualquer diálogo aberto, e retoma sozinho depois. Não anuncia a cada embrulho; só ao ligar, desligar e trocar a velocidade. Trocar a velocidade toca o mesmo som da troca de abas (mudo respeita). Escolha lembrada após recarregar e após reiniciar o progresso. Save antigo sem `autoWrapEnabled` e `autoWrapRate` carrega desligado, a 5 por segundo.
- [ ] Trenó de Passagem dura 45 segundos e só conta tempo com a página visível. Em Configurações, "Resgatar o Trenó automaticamente" é botão com aria-pressed, começa desligado, é lembrado após recarregar e, ligado, resgata o Trenó sozinho com o mesmo anúncio e a mesma recompensa. Ligar e desligar toca um som curto diferente para cada estado (mudo respeita). Save antigo sem o campo carrega com a opção desligada.
- [ ] Botões de compra: texto visível e nome acessível começam iguais; "1 unidade" no singular.
- [ ] Texto selecionável e menu de contexto disponíveis fora do botão de embrulhar; zoom de pinça funciona no botão.
- [ ] Barra de abas inferior em 320, 375 e 430 px com fonte em 150% e 200%: ocupa no máximo 2 linhas, mostra as 6 abas, nenhum rótulo é cortado no meio da palavra e o indicador de alerta continua visível.
- [ ] Botão Embrulhar Presente em 320 px com fonte em 200%: as palavras "Embrulhar" e "Presente" não são cortadas no meio.
- [ ] Modo de alto contraste do sistema: aba selecionada, barras de progresso e botão de quantidade continuam distinguíveis.
- [ ] Voltar à página depois de suspender o aparelho credita a ausência corretamente.
- [ ] Em Configurações, card "Aparência": três botões com aria-pressed (Escuro (padrão), Claro, Alto contraste), só um pressionado por vez. Trocar o tema muda `data-theme` no `html`, `<meta name="theme-color">` e `color-scheme`, anuncia uma vez pela região polite e mantém o foco no botão. Em cada tema, percorrer as 6 abas, as sub-abas, os diálogos (baú, Véspera, boas-vindas, produção offline) e conferir foco visível, aba selecionada, botão de quantidade e de velocidade selecionados, alerta de aba, barras de progresso e botão Embrulhar Presente.
- [ ] Tema lembrado após recarregar, sem piscar o tema escuro antes do tema salvo, e preservado após reiniciar o progresso. Save antigo sem `theme` carrega em Escuro (ou em Alto contraste se o sistema pede `prefers-contrast: more`); uma escolha salva nunca é sobrescrita por `prefers-contrast`.
- [ ] Contraste: texto AA (4,5:1) em Escuro e Claro e AAA (7:1) em Alto contraste; bordas de controles com pelo menos 3:1. Modo `forced-colors` continua funcionando.

## Loja de Fogos

- [ ] A Véspera conserva 70% das Estrelas e dos níveis (80% ou 90% com Memória do Natal) e o diálogo mostra o multiplicador antes e depois.
- [ ] Comprar as quatro melhorias: um anúncio por compra, foco no mesmo botão, níveis mantidos após Véspera e recarga.
- [ ] Save antigo carrega com `fireworkUpgrades` zerado; reiniciar o progresso zera a Loja de Fogos.

## Loja de Estrelas

- [ ] Save com níveis comprados carrega com os mesmos níveis; Trenó Turbinado mostra o novo custo do próximo nível, sem alterar o saldo de Estrelas.
- [ ] Após a Noite de Natal e a Véspera, Começo Rápido dá o maior valor entre 1.000 presentes e 0,2% do melhor total, por nível, e as linhas alcançadas já aparecem.
- [ ] Duendes Aprendizes começam a temporada com Duendes, Mesas e Esteiras; comprar um nível soma só a diferença e um único anúncio é lido.

## Marcos e conquistas avançados

- [ ] Carregar um save antigo: as 6 melhorias novas em nível 0, sem erros, e o total de 37 conquistas.
- [ ] Passar de 1e16 presentes: o leitor de tela anuncia o marco uma vez e o presente-surpresa abre.

## Várias abas

- [ ] Abrir duas abas: a mais antiga pausa e o leitor de tela lê o aviso uma vez.
- [ ] Escape não fecha o aviso.
- [ ] "Continuar aqui" inverte os papéis e o foco vai para o botão de embrulhar.
- [ ] O progresso nunca volta para trás.

## Exportar e importar progresso

- [ ] Exportar: abre a escolha de pasta onde há suporte (ou "Salvar em Arquivos" no iOS); nos demais, baixa o arquivo. O resultado é anunciado e nenhum código aparece na tela.
- [ ] Importar: abre o seletor de arquivos; arquivo válido mostra "Isto substitui o progresso deste aparelho"; Cancelar e Escape devolvem o foco ao botão.
- [ ] Confirmar: o jogo recarrega em Configurações, anuncia "Progresso importado" e mostra o progresso do arquivo.
- [ ] Arquivo vazio, cortado ou com número negativo: mensagem de erro e nada muda.
- [ ] Zoom 200% e texto grande: botões sem rolagem horizontal.

## Anúncios recompensados

- [ ] No app, os botões de anúncio só aparecem com o anúncio carregado.
- [ ] Fechar o anúncio antes do fim não dá prêmio.
- [ ] Assistir até o fim dá o prêmio uma única vez.
- [ ] Na versão web, nenhum botão de anúncio aparece.

## Efeitos visuais e sonoros

- [ ] Clicar, segurar e usar o embrulho automático sem lag.
- [ ] Nevasca, combo e Trenó nos 3 temas.
- [ ] Comprar nas 4 lojas e abrir presente comum e raro.
- [ ] Movimento reduzido: sem partículas nem animações.
- [ ] Leitor de tela: foco não muda e não há anúncios novos.
