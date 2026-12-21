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

O jogo funciona diretamente no navegador e salva o progresso localmente no dispositivo.

## Recursos

### Progressão e produção

- Ganho manual de presentes e produção automática.
- Melhorias de clique e de linha de produção com custos progressivos.
- Segunda moeda de produção: **Brinquedos prontos**.
- Melhorias específicas para aumentar a produção de brinquedos.
- Marcos de temporada e presentes-surpresa com recompensas variadas.
- Presente-surpresa diário, concedido uma vez por data local.
- Estatísticas da oficina, recordes e contadores vitalícios.
- Conquistas sem impacto no balanceamento do jogo.

### Temporadas e eventos

- **Noite de Natal:** prestígio que concede Estrelas de Natal.
- **Loja de Estrelas:** melhorias permanentes para as próximas temporadas.
- **Véspera de Ano Novo:** troca de brinquedos prontos por Fogos de Artifício permanentes.
- **Ritmo da Oficina:** combo de cliques que aumenta temporariamente a produção.
- **Nevasca:** evento temporário que dobra a produção automática e o valor dos cliques.
- **Trenó de Passagem:** evento rápido com recompensa proporcional ao desempenho atual.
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
| Anunciar status | Botão **Anunciar status** ou tecla `S` |
| Resgatar o Trenó de Passagem | Botão na aba Jogo ou tecla `T` |
| Abrir presente-surpresa | Botão na aba Jogo ou tecla `B` |
| Trocar de aba | Clique, toque ou use setas esquerda/direita, Home e End |
| Ajustar texto | Aba Configurações, controles de tamanho do texto |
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
│   └── upgrades.js          # Melhorias, custos, marcos e produção
└── README.md
```

## Privacidade e salvamento

O jogo não exige conta, servidor de jogo ou serviço externo para funcionar. O progresso é salvo no `localStorage` do navegador, no próprio dispositivo.

Isso significa que:

- limpar os dados do site pode apagar o progresso;
- outro navegador ou aparelho terá um salvamento separado;
- o jogo pode continuar produzindo durante uma ausência, respeitando o teto offline;
- os sons são gerados localmente pela Web Audio API.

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
git diff --check
```

## Créditos

Projeto criado e desenvolvido por **Gustavo Gonsalves Branco**.

Áudio sintetizado localmente com a Web Audio API, sem arquivos externos de áudio.

## Licença

Nenhuma licença foi definida neste momento. Todos os direitos sobre o conteúdo permanecem com o autor até que uma licença seja adicionada ao projeto.
