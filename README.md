# Lecionário Comum Revisado (RCL) em Português

Site estático com as leituras do **Lecionário Comum Revisado** (*Revised Common Lectionary*) em português, organizado em três anos litúrgicos (A, B, C). Inclui leituras dominicais, festivas e feriais com busca full-text integrada.

O site também reúne a **Harmonia dos Evangelhos**, com navegação e identidade próprias. A entrada `/` oferece as duas seções; a home litúrgica fica em `/lecionario`, e as rotas existentes das leituras e ferramentas são preservadas. `/harmonia` apresenta 220 seções importadas das seis notas de trabalho do Zotero, com passagens paralelas, links para a NAA no YouVersion e navegação sequencial. Os comentários ainda estão em preparação.

As páginas individuais do lecionário também oferecem links para a NAA, sem reproduzir o texto bíblico. Intervalos descontínuos são separados; passagens entre capítulos abrem capítulos completos com indicação explícita.

Consulte [escopo e critérios](docs/harmonia.md), [modelo de comentário](docs/harmonia-comentario-modelo.md) e `/harmonia/metodo`. Para reimportar somente títulos e referências, com Zotero aberto e sua API local habilitada: `python scripts/import-harmony.py`. O build utiliza o índice local versionado e não depende do Zotero. Revisar mudanças de ordem antes de reimportar se já houver comentários associados aos IDs.

🔗 **[andreaspsb.github.io/Lecionario](https://andreaspsb.github.io/Lecionario)**

## Funcionalidades

- **Página inicial** — exibe a leitura litúrgica corrente ou o domingo mais recente
- **Próximos 7 dias** — atalhos na home para leituras próximas por data
- **Hoje** — redireciona para a leitura da data atual, incluindo feriais quando houver. `/hoje` e os destaques/próximos dias de `/lecionario` resolvem a data no navegador em `America/Sao_Paulo`, sem depender da data do último deploy. A home revalida a data ao recuperar o foco e a cada minuto, inclusive após a meia-noite; essas áreas exigem JavaScript. Isso não altera os snapshots dos feeds, que continuam vinculados ao build.
- **Data** — seletor de data para localizar a leitura correspondente, com fallback para o domingo recente
- **Calendário** — visualização mensal com a leitura resolvida para cada dia
- **Calendário anual** — visão do ano litúrgico A/B/C com domingos e festas por estação
- **Semana litúrgica** — visualização quinta–quarta da semana vinculada ao domingo de referência
- **Preparação semanal** — `/preparar` reúne leituras por data, status das reflexões, cópia/download das leituras, roteiro semanal resumido e próximos domingos/festas da estação
- **Estação atual** — sequência da estação litúrgica com recentes, próximos dias e próximos domingos/festas
- **Navegar** — índice completo por ano e estação, com filtros por ano, estação e tipo
- **Buscar** — busca full-text em todos os 1097 arquivos de leituras (Pagefind)
- **Exportar leitura** — copiar texto, baixar Markdown/HTML e compartilhar link resumido nas páginas de leitura
- **Impressão e boletim** — imprimir referências e/ou reflexão, com destaque opcional da reflexão e layout limpo para papel ou PDF
- **Modo leitura/devocional** — texto ampliado, temas claro/escuro e menos distrações, com preferências locais mantidas entre leituras
- **Favoritos** — marcar leituras e consultar `/favoritos`, com busca e filtro por ano; salvos apenas no navegador, sem conta ou sincronização
- **Leituras recentes** — `/recentes` mostra as últimas 20 leituras distintas deste navegador, com opção de pausar o registro e limpar o histórico sem alterar favoritos
- **Feeds e calendários** — `/integracoes` reúne JSON, RSS/Atom e iCalendar gerados no build, com atualização diária agendada e cobertura da fonte explícita; [contratos e limitações](docs/integracoes.md)
- **Devocionais** — relatório interno em `/devocionais` com status das reflexões e filtros por ano, estação e preenchimento
- **Tema dark** com cores litúrgicas por estação (roxo, branco, vermelho, verde)
- **Deploy automático** para GitHub Pages via GitHub Actions

Sugestões de funcionalidades ainda não implementadas estão consolidadas em [`docs/backlog-funcionalidades.md`](docs/backlog-funcionalidades.md).

## Conteúdo

| Tipo | Arquivos | Descrição |
|------|----------|-----------|
| Leituras dominicais e festivas | 222 | AT, Salmo, NT e Evangelho por domingo/festa |
| Leituras feriais (seg–sáb) | 875 | Tempo Comum com vias Semicontínua e Complementar |

**3 anos litúrgicos completos:**

| Ano | Evangelho | Ciclos |
|-----|-----------|--------|
| A | Mateus | 2025-26, 2028-29, 2031-32 |
| B | Marcos | 2026-27, 2029-30, 2032-33 |
| C | Lucas | 2027-28, 2030-31, 2033-34 |

## Estrutura do Repositório

```
ano-a/ ano-b/ ano-c/     # Arquivos .md das leituras (Astro content collection)
  advento/
  natal/
  epifania/
  quaresma/
  semana-santa/
  pascoa/
  tempo-comum/
sumario.md               # Índice completo (fonte de verdade da ordenação)
src/                     # Interface web (Astro + Tailwind)
  pages/
    index.astro          # Home — dia litúrgico atual
    hoje.astro           # Redirecionamento para a leitura de hoje
    data.astro           # Consulta por data
    calendario.astro     # Calendário mensal de leituras
    calendario-anual.astro # Domingos e festas do ano litúrgico
    semana.astro         # Semana litúrgica atual (quinta a quarta)
    preparar.astro       # Preparação semanal por data, exportação e status das reflexões
    favoritos.astro      # Leituras marcadas neste navegador, com busca e filtro por ano
    recentes.astro       # Histórico local, pausa de registro e limpeza com confirmação
    integracoes.astro    # Endereços de feeds, calendários e cobertura da fonte
    feeds/[arquivo].ts   # JSON, RSS, Atom e iCalendar estáticos
    devocionais.astro    # Relatório interno de reflexões/devocionais
    estacao.astro        # Sequência da estação litúrgica atual
    navegar.astro        # Índice por ano/estação com filtros
    buscar.astro         # Busca full-text (Pagefind)
    leitura/[...slug]    # Página individual de leitura
  lib/
    liturgicalCalendar.ts  # Cálculo de Páscoa, ano litúrgico, dia atual
    annualCalendar.ts      # Calendário anual por domingos/festas e estação
    liturgicalWeek.ts      # Montagem da semana litúrgica quinta–quarta
    weeklyPreparation.ts   # Preparação semanal e roteiro resumido
    favorites.ts           # Favoritos locais e filtragem das leituras marcadas
    recentReadings.ts      # Histórico local limitado às últimas 20 leituras
    readingStorage.ts      # Validação de identificadores e acesso seguro ao armazenamento local
    integrations.ts        # Dados externos, RSS/Atom e iCalendar
    integrationSource.ts   # Fonte compartilhada e cobertura dos arquivos gerados no build
    readingActions.ts      # Cópia, download e carregamento das exportações existentes
    dateNavigation.ts      # Consulta por data, feriais e próximos dias
    calendarMonth.ts       # Montagem de calendário mensal
    currentSeason.ts       # Recorte da estação litúrgica atual
    devotionalStatus.ts    # Status editorial das seções ## Reflexão
    navigationFilters.ts   # Normalização e filtros do índice
    readingExport.ts       # Exportação de leitura em Markdown/HTML e texto compartilhável
    sumarioParser.ts       # Parse do sumario.md para navegação anterior/próximo
scripts/                 # Gerador de conteúdo (Node + TypeScript)
  src/
    generate.ts          # Gera 222 arquivos dominicais
    generate-daily.ts    # Gera 875 arquivos feriais (API Vanderbilt)
    fix-reflexao.ts      # Adiciona seção ## Reflexão (idempotente)
    format-reflexao.ts   # Insere/reformata texto devocional
```

## Stack Técnica

- **[Astro](https://astro.build/)** — SSG (Static Site Generation)
- **[Tailwind CSS](https://tailwindcss.com/)** 4 via `@tailwindcss/vite` + `@tailwindcss/typography`
- **[Pagefind](https://pagefind.app/)** — busca full-text em build time, zero servidor
- **GitHub Pages** — deploy via GitHub Actions

## Desenvolvimento

```bash
# Interface web
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # build + indexação Pagefind
npm run preview  # preview do build

# Scripts de conteúdo (executar a partir de scripts/)
cd scripts
npm install
npm run generate        # gera 222 arquivos dominicais
npm run generate-daily  # gera 875 arquivos feriais (lento — chama API Vanderbilt)
npm run fix-reflexao    # adiciona ## Reflexão nos arquivos que não têm (idempotente)
```

> No PowerShell, se `npm` for bloqueado pela política de execução de scripts, use `npm.cmd` nos mesmos comandos.

## Proteção de Devocionais

Os scripts de geração preservam arquivos que já tiveram o placeholder `<!-- Texto devocional aqui -->` substituído por conteúdo real. Nesses casos, a regeneração não sobrescreve o arquivo, evitando perda de reflexões já preenchidas.

Para inserir ou reformatar uma reflexão individual, use `npm run format-reflexao` a partir de `scripts/`. No Codex, siga o fluxo documentado em [`docs/inserir-reflexao-codex.md`](docs/inserir-reflexao-codex.md).

## Validação

```bash
npm.cmd run validate
```

`npm.cmd run validate` executa testes e typecheck da raiz, testes e typecheck de `scripts/`, build Astro e indexação Pagefind.

`npm.cmd test` na raiz valida regras de calendário litúrgico, navegação por data com resolução ferial pelo `sumario.md`, calendário mensal, calendário anual, semana litúrgica quinta–quarta, preparação semanal, estação atual, status de devocionais, exportação de leituras, seleção de seções para impressão, preferências do modo leitura, favoritos locais (incluindo armazenamento indisponível, dados inválidos e filtros), histórico recente (limite, ordem, pausa e limpeza sem afetar favoritos), filtros do índice, parsing do `sumario.md` e integridade dos 1097 arquivos de leitura. O teste em `scripts/` valida a proteção contra sobrescrita de devocionais preenchidos.

O build gera o site estático em `dist/` e indexa as páginas com Pagefind. Em 2026-06-30, a validação local gerou 1104 páginas HTML e indexou 1097 páginas de leituras.

## Fonte

Leituras seguem o *Revised Common Lectionary* publicado pela
[Consultation on Common Texts](https://www.commontexts.org/), com referências
adaptadas para o português. Dados feriais obtidos da
[Vanderbilt Divinity Library — RCL API](https://lectionary.library.vanderbilt.edu/).
