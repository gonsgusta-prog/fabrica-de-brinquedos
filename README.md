# Fábrica de Brinquedos

Um jogo incremental acessível e responsivo sobre administrar uma oficina de presentes. Embrulhe presentes, contrate ajudantes, automatize a produção e evolua sua fábrica até conquistar a próxima Noite de Natal.

> Projeto web independente, sem frameworks e sem dependências externas: basta abrir no navegador.

## Visão geral

**Fábrica de Brinquedos** combina interação rápida com progressão de longo prazo. Cada clique embrulha presentes; as melhorias transformam a oficina em uma linha de produção automática; e o sistema de prestígio permite recomeçar cada temporada em troca de bônus permanentes.

O jogo foi projetado para funcionar bem em telas pequenas e grandes, com foco em leitura confortável, navegação por teclado e suporte a leitores de tela.

## Recursos

- Jogabilidade incremental com ganho manual e produção automática.
- Melhorias de clique e de linha de produção com custos e desbloqueios progressivos.
- Sistema de marcos para acompanhar a evolução da oficina.
- Prestígio por meio das **Estrelas de Natal**, com bônus permanentes entre temporadas.
- Loja de melhorias permanentes, incluindo descontos, bônus de clique, produção automática, eficiência offline e ajudantes iniciais.
- Produção offline limitada, com aviso de retorno ao jogo.
- Salvamento automático no `localStorage` do navegador.
- Efeitos sonoros sintetizados pela Web Audio API, com controle de mudo.
- Tamanho do texto ajustável.
- Atalhos de teclado e anúncios de status para tecnologias assistivas.
- Respeito à preferência `prefers-reduced-motion` para reduzir animações.
- Interface responsiva, com navegação por abas e áreas de toque confortáveis.

## Como jogar

1. Abra o jogo no navegador.
2. Clique ou toque em **Embrulhar Presente** para começar.
3. Use a aba **Melhorias** para aumentar o ganho por clique e a produção automática.
4. Alcance os marcos da temporada para desbloquear novos recursos.
5. Na aba **Estrelas de Natal**, entregue os presentes quando estiver pronto para reiniciar a oficina e receber bônus permanentes.
6. Use a **Loja de Estrelas** para fortalecer as próximas temporadas.

### Controles

- **Clique/toque:** embrulhar um presente.
- **Espaço ou Enter:** embrulhar um presente.
- **S:** anunciar o status atual por texto e, quando disponível, por áudio.
- **Configurações:** ajustar texto, som e progresso salvo.

## Executar localmente

Como o projeto é estático, não é necessário instalar nada.

### Opção 1: abrir diretamente

Abra `index.html` no navegador.

### Opção 2: servidor local recomendado

Servir os arquivos por HTTP evita diferenças entre navegadores ao testar recursos locais:

```bash
python3 -m http.server 8000
```

Depois, acesse [http://localhost:8000](http://localhost:8000).

## Estrutura do projeto

```text
.
├── index.html          # Estrutura da interface
├── styles.css          # Layout, tema e responsividade
├── js/
│   ├── audio.js        # Efeitos sonoros com Web Audio API
│   ├── game.js         # Estado, interação, salvamento e atualização da UI
│   ├── prestige.js     # Estrelas de Natal e melhorias permanentes
│   └── upgrades.js     # Melhorias, custos e marcos da oficina
└── README.md
```

## Privacidade e dados

O jogo não precisa de servidor, conta ou serviço externo para funcionar. O progresso é armazenado localmente no navegador por meio de `localStorage`. Limpar os dados do site ou usar outro navegador/aparelho pode apagar ou separar o progresso salvo.

## Compatibilidade

Funciona nos navegadores modernos com suporte a:

- JavaScript moderno;
- `localStorage`;
- Web Audio API para os efeitos sonoros;
- elemento HTML `<dialog>` para a confirmação de prestígio.

O jogo continua funcional sem áudio quando a Web Audio API não está disponível.

## Desenvolvimento

O projeto usa JavaScript vanilla e não possui etapa de build. Para contribuir:

1. Faça um fork do repositório.
2. Crie uma branch para sua alteração.
3. Teste o jogo em um navegador desktop e em uma tela pequena.
4. Verifique navegação por teclado, foco visível, tamanho de texto e anúncios de status.
5. Abra um pull request descrevendo a mudança e como ela foi validada.

## Licença

Nenhuma licença foi definida neste momento. Todos os direitos sobre o conteúdo permanecem com o autor até que uma licença seja adicionada ao projeto.
