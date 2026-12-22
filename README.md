# Fábrica de Brinquedos

<p align="center">
  <img src="assets/og-cover.jpg" alt="Ilustração da oficina natalina do jogo Fábrica de Brinquedos" width="900">
</p>

<p align="center">
  <strong>Construa uma fábrica de presentes, automatize a produção e prepare a próxima temporada de Natal.</strong>
</p>

<p align="center">
  <a href="https://fabrica-de-brinquedos-taupe.vercel.app/"><strong>Jogar agora no navegador</strong></a>
  ·
  <a href="https://github.com/gonsgusta-prog/fabrica-de-brinquedos">Ver código-fonte</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-online-2ea44f?style=flat-square" alt="Status online">
  <img src="https://img.shields.io/badge/JavaScript-vanilla-f7df1e?style=flat-square&logo=javascript&logoColor=111111" alt="JavaScript vanilla">
  <img src="https://img.shields.io/badge/acessibilidade-alto%20contraste-6ee7b7?style=flat-square" alt="Acessibilidade com alto contraste">
  <img src="https://img.shields.io/badge/licença-a%20definir-lightgrey?style=flat-square" alt="Licença ainda não definida">
</p>

## Sobre o jogo

**Fábrica de Brinquedos** é um jogo incremental web, gratuito e acessível, ambientado em uma oficina natalina. Comece embrulhando presentes manualmente, invista em melhorias, contrate produção automática e transforme uma pequena oficina em uma fábrica completa.

A progressão combina decisões de curto prazo, eventos rápidos e temporadas de longo prazo. Ao celebrar a **Noite de Natal**, você reinicia a temporada em troca de Estrelas de Natal e melhorias permanentes. Depois, a produção de brinquedos e a **Véspera de Ano Novo** ampliam a jornada com uma segunda camada de progressão.

## Jogar online

Não é necessário baixar o repositório ou instalar qualquer dependência para testar o jogo:

> **[Abrir Fábrica de Brinquedos no navegador](https://fabrica-de-brinquedos-taupe.vercel.app/)**

O jogo funciona diretamente no navegador e salva o progresso no próprio aparelho.

## Recursos

### Progressão e produção

- Ganho manual de presentes e produção automática.
- Melhorias de clique e de linha de produção com custos progressivos.
- Segunda moeda de produção: **Brinquedos prontos**.
- Marcos até 1 sextilhão de presentes, 6 melhorias avançadas (3 de clique e 3 automáticas) e 37 conquistas.
- Melhorias específicas para aumentar a produção de brinquedos.
- Marcos de temporada e presentes-surpresa com recompensas variadas.
- Presente-surpresa diário, concedido uma vez por data local.
- Estatísticas da oficina, recordes e contadores vitalícios.
- Conquistas sem impacto no balanceamento do jogo.

### Temporadas e eventos

- **Noite de Natal:** prestígio que concede Estrelas de Natal.
- **Loja de Estrelas:** melhorias permanentes para as próximas temporadas. Começo Rápido dá o maior valor entre 1.000 presentes e 0,2% do melhor total de temporada, por nível, e já mostra as linhas que esses presentes alcançam. Duendes Aprendizes dão 5 Ajudantes Duende, 2 Mesas de Embrulho e 1 Esteira de Fitas por nível. Trenó Turbinado custa 1.079 Estrelas no total (+150%).
- **Véspera de Ano Novo:** troca de brinquedos prontos por Fogos de Artifício permanentes (+50% de produção cada). Conserva 70% das Estrelas e dos níveis da Loja de Estrelas. A Loja de Fogos tem Memória do Natal (até 90% conservados), Fogos mais Brilhantes, Tradição de Família e Noite Longa. Campo de save: `fireworkUpgrades` (níveis 0 por padrão).
- **Ritmo da Oficina:** combo de cliques que aumenta temporariamente a produção.
- **Nevasca:** evento temporário que dobra a produção automática e o valor dos cliques.
- **Embrulho automático:** em Configurações, um botão de alternância (aria-pressed, desligado por padrão) faz o jogo embrulhar sozinho a 3, 5 ou 7 por segundo, para quem não consegue segurar o botão. Usa a mesma função de embrulhar: conta nos cliques totais, no combo e nas conquistas. A velocidade 7 equivale a segurar o botão (inclusive os bônus de Combo e Nevasca) e é o máximo. Pausa com a página oculta, com qualquer diálogo aberto e enquanto o botão está sendo segurado. O leitor de tela só é avisado ao ligar, desligar e trocar a velocidade. Campos de save: `autoWrapEnabled` (false) e `autoWrapRate` (5); saves antigos carregam com esses padrões, e reiniciar o progresso preserva a escolha.
- **Aparência:** em Configurações, o card "Aparência" oferece três temas exclusivos (grupo de botões com aria-pressed): "Escuro (padrão)", "Claro" e "Alto contraste" (preto puro, texto branco, amarelo `#FFFF00` e bordas grossas). O tema vai no atributo `data-theme` do `html` e nas variáveis CSS de `styles.css`; `js/theme.js` roda no `<head>` e aplica o tema antes do primeiro desenho, atualizando também `<meta name="theme-color">` e `color-scheme`. Contraste mínimo AA (4,5:1) nos temas Escuro e Claro e AAA (7:1) no Alto contraste. Campos de save: `theme` ("dark", "light" ou "high-contrast"; padrão "dark") e `themeAuto` (true enquanto não houve escolha). Sem escolha salva, o jogo segue `prefers-contrast: more` do sistema; uma escolha feita nunca é sobrescrita. Saves antigos carregam sem erro e reiniciar o progresso preserva a escolha. As regras `forced-colors: active` continuam valendo.
- **Trenó de Passagem:** evento com recompensa proporcional ao desempenho atual, disponível por 45 segundos (contados só com a página visível). Pode ser resgatado automaticamente pela opção em Configurações, desligada por padrão, com som curto ao ligar (notas subindo) e ao desligar (notas descendo).
- Produção offline com teto, eficiência configurável e coleta acessível ao retornar.

### Acessibilidade

A acessibilidade faz parte da experiência principal, não é um recurso separado:

- Alto contraste e tipografia ajustável de 100% a 200%.
- Navegação por teclado, toque, ponteiro e leitores de tela.
- Foco direcionado para títulos, informações de recompensa e conteúdo importante dos diálogos.
- Anúncios por região ao vivo para mudanças relevantes no jogo.
- Texto falado completo para taxas, presentes e brinquedos por segundo, sem depender de abreviações como `mi`, `bi` ou `tri`.
- Controle de volume, opção de mudo e efeitos sonoros de feedback.
- Respeito à preferência `prefers-reduced-motion`.
- Áreas de toque amplas e navegação por abas compatível com telas pequenas.
- Barra de abas inferior em 3 colunas e no máximo 2 linhas em celulares, com rótulos que quebram sem cortar palavras, mesmo com texto em 200%.

## Como jogar

1. Abra o [jogo online](https://fabrica-de-brinquedos-taupe.vercel.app/).
2. Na aba **Jogo**, toque ou clique em **Embrulhar Presente** para começar.
3. Acompanhe a taxa de produção e compre melhorias na aba **Melhorias**.
4. Alcance os marcos para liberar presentes-surpresa e novas possibilidades.
5. Aproveite combos e eventos temporários quando aparecerem.
6. Quando a meta for atingida, abra **Estrelas de Natal** e celebre a Noite de Natal.
7. Use a Loja de Estrelas para fortalecer as temporadas seguintes.
8. Depois de liberar a produção de brinquedos, avance até a Véspera de Ano Novo.

### Controles principais

| Ação | Como usar |
| --- | --- |
| Embrulhar presente | Clique, toque ou pressione Espaço/Enter na aba Jogo |
| Embrulhar sem parar | Segure o botão, ou segure Espaço/Enter |
| Embrulhar sem segurar | Opção "Embrulhar automaticamente" em Configurações, a 3, 5 ou 7 por segundo |
| Anunciar status | Botão **Anunciar status** ou tecla `S` |
| Resgatar o Trenó de Passagem | Botão na aba Jogo, tecla `T` ou resgate automático em Configurações |
| Abrir presente-surpresa | Botão na aba Jogo ou tecla `B` |
| Trocar de aba | Clique, toque ou use setas esquerda/direita, Home e End |
| Ajustar texto | Aba Configurações, controles de tamanho do texto |
| Trocar a aparência | Aba Configurações, card Aparência (Escuro, Claro ou Alto contraste) |
| Ajustar áudio | Aba Configurações, controles de volume e mudo |
| Reiniciar progresso | Aba Configurações, com confirmação explícita |

## Rodar localmente

O projeto é estático, usa JavaScript vanilla e não possui etapa de build nem dependências obrigatórias.

### Abrir diretamente

Abra o arquivo `index.html` no navegador.

### Servidor local recomendado

Servir os arquivos por HTTP reproduz melhor o ambiente de produção:

```bash
python3 -m http.server 8000
```

Depois, acesse <http://localhost:8000>.

## Estrutura do projeto

```text
.
├── assets/
│   ├── favicon.svg         # Ícone da aba do navegador
│   └── og-cover.jpg        # Capa usada na pré-visualização social
├── index.html              # Estrutura da interface e diálogos
├── styles.css              # Tema, layout, contraste e responsividade
├── js/
│   ├── achievements.js     # Conquistas declarativas
│   ├── audio.js            # Sons sintetizados com Web Audio API
│   ├── game.js             # Estado, regras, foco, save e atualização da UI
│   ├── prestige.js         # Estrelas, Fogos e progressão permanente
│   ├── theme.js            # Tema de cores aplicado antes do primeiro desenho
│   └── upgrades.js          # Melhorias, custos, marcos e produção
└── README.md
```

## Privacidade e salvamento

O jogo não exige conta, servidor de jogo ou serviço externo para funcionar. O progresso é salvo no próprio aparelho (`localStorage`).

Isso significa que:

- limpar os dados do site pode apagar o progresso, e alguns navegadores (como o Safari) apagam dados de sites sem uso por muito tempo;
- outro navegador ou aparelho terá um salvamento separado, até você importar o seu arquivo nele;
- o jogo pode continuar produzindo durante uma ausência, respeitando o teto offline;
- os sons são gerados localmente pela Web Audio API.

### Exportar e importar progresso

Em **Configurações**, no card **Progresso**:

- **Exportar progresso** salva o arquivo `fabrica-de-brinquedos-AAAA-MM-DD.txt`. Onde o navegador permite, abre o gerenciador de arquivos para escolher a pasta; em celulares e tablets abre a janela de compartilhar (com "Salvar em Arquivos" ou Drive); nos demais, o arquivo vai para os downloads. No aplicativo, se nada disso estiver disponível, o jogo mostra o código do progresso para copiar, e "Importar colando o código" recupera o progresso.
- **Importar progresso** abre o seletor de arquivos. O jogo valida o arquivo, pede confirmação e recarrega com o progresso importado. Se o arquivo for inválido, nada muda.

A importação não conta produção offline pelo tempo em que o arquivo ficou guardado. Antes de substituir, o save atual é copiado para a chave `toy-factory-save-v1-backup-before-import` do `localStorage` (guarda só o último; não há botão para restaurar). O arquivo não é criptografado, e nada é enviado pela internet.

## Compatibilidade

O projeto foi desenvolvido para navegadores modernos com suporte a:

- JavaScript moderno;
- `localStorage`;
- Web Audio API;
- elemento HTML `<dialog>`;
- Pointer Events;
- `ResizeObserver`, quando disponível.

O jogo continua funcional sem áudio quando a Web Audio API não está disponível.

## Desenvolvimento e contribuição

Para contribuir:

1. Faça um fork do repositório.
2. Crie uma branch para sua alteração.
3. Teste em um navegador desktop e em uma tela pequena.
4. Verifique teclado, foco visível, leitores de tela, texto em 200%, alto contraste e redução de movimento.
5. Confirme que saves antigos continuam carregando.
6. Abra um pull request descrevendo a mudança e como ela foi validada.

Validações rápidas usadas no projeto:

```bash
node --check js/game.js
node --check js/prestige.js
node --check js/theme.js
git diff --check
```

## Créditos

Projeto criado e desenvolvido por **Gustavo Gonsalves Branco**.

Áudio sintetizado localmente com a Web Audio API, sem arquivos externos de áudio.

## Licença

Nenhuma licença foi definida neste momento. Todos os direitos sobre o conteúdo permanecem com o autor até que uma licença seja adicionada ao projeto.

## Várias abas

Só uma aba grava o progresso. Ao abrir o jogo em outra aba ou janela, a anterior salva, pausa e mostra o botão "Continuar aqui", que passa o controle de volta. Código em `js/tabs.js`.

## Anúncios recompensados (só no aplicativo)

Com a ponte `AndroidAPI` do HTML to APK Builder, o jogador pode, se quiser, assistir a um anúncio para dobrar a produção offline, receber de novo o prêmio do Trenó dobrar a recompensa do presente-surpresa de marco, dobrar a recompensa diária ou ganhar o Impulso de 5 vezes (produção e cliques por 60 segundos; o botão aparece na aba Jogo e volta 30 minutos depois de usado). Os botões ficam escondidos ou desativados enquanto o anúncio não estiver carregado. O prêmio só é dado no evento `rewardEarned`. Na versão web os botões não aparecem. No conversor, deixe Banner e Intersticial desligados e ligue Recompensado.

## Feedback visual e sonoro

`js/juice.js` e `juice.css` cuidam de números flutuantes, confetes, neve, combo, Trenó, prestígios e pulsos. Com "Movimento reduzido" no sistema, as animações são desativadas. Os sons continuam sintetizados e respeitam mudo e volume.
