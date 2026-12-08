# Harmonia comentada dos Evangelhos

## Escopo aprovado

O mesmo site terá duas seções distintas: Lecionário e Harmonia dos Evangelhos. A harmonia usa a ordem e as passagens paralelas das seis notas `000`–`000e` da coleção Bíblia/Evangelhos do Zotero, sem depender da numeração original. A ordem é editorial, não uma afirmação de cronologia histórica demonstrada.

O texto será acessível, com aprofundamentos técnicos em notas, comparando tradições e preservando a voz de cada evangelista. Distinguir contexto original do AT, recepção no judaísmo do período de Jesus e uso pelos evangelistas. Apresentar argumentos e limites das interpretações e identificar conciliações hipotéticas.

As passagens serão acessadas por links para a NAA no YouVersion/Bible.com. Não importar nem republicar os corpos das notas ou o texto bíblico. Fontes: documentos antigos, pesquisa acadêmica e história da interpretação, conforme pertinência e acesso efetivo. Não inventar consultas, páginas ou citações.

## Primeira implementação

- Entrada geral com acesso às duas seções; home própria do Lecionário em `/lecionario`, mantendo as rotas antigas das leituras e ferramentas.
- `/harmonia`: índice das seções em ordem de origem.
- `/harmonia/001` e seguintes: referências, links NAA, navegação anterior/próxima e status do comentário.
- `/harmonia/metodo`: orientação editorial e bibliográfica.
- Arquivo local do índice com proveniência por nota e cabeçalho para auditoria. Builds independem do Zotero.
- Comentários em Markdown separados dos metadados importados; conteúdo pendente nunca apresentado como comentário concluído.
- Links NAA nas páginas individuais do lecionário, preservando referências e reflexões existentes.

## Premissas operacionais

Manter Astro estático, GitHub Pages e base `/Lecionario`. Sem contas, banco, serviço externo em tempo de leitura ou novas dependências. Usar layout responsivo e navegação por teclado. O mantenedor revisará os comentários antes de publicá-los. O índice importado é ponto de partida sujeito a revisão editorial.

## Critérios de aceite

1. As duas seções têm identidade e navegação próprias, com alternância entre elas.
2. Todos os cabeçalhos numerados das seis notas são importados uma vez, na ordem das notas, com referências preservadas e sem texto bíblico.
3. Toda seção possui URL própria, links NAA por passagem e navegação sequencial sem lacunas.
4. Passagens com múltiplos intervalos geram links separados; referências que atravessam capítulos abrem os capítulos identificados explicitamente. Livros ausentes da NAA ficam sinalizados, sem link falso.
5. As leituras e reflexões do lecionário permanecem intactas.
6. Testes, typecheck e build completo passam; checar HTML gerado e links internos.

## Modelo editorial de cada comentário

Introdução e delimitação; contexto histórico e literário de cada relato; leitura de cada evangelista; comparação dos paralelos; AT e recepção antiga; interpretações em debate e seus argumentos; síntese de teologia bíblica; notas e referências consultadas. Aplicações contemporâneas, quando presentes, devem ser identificadas e distinguidas da análise histórica.

## Decisões

Reutilizar Astro reduz manutenção e preserva os endereços existentes. Separar índice e comentários permite reimportar metadados sem substituir a redação. Usar links externos resolve o acesso à NAA sem incorporar o texto no site. Esta etapa entrega a estrutura; a produção dos comentários exige pesquisa própria por seção.

## Verificação da primeira implementação — 2026-12-07

- `npm.cmd run validate`: passou (testes da raiz e scripts, typechecks e build Astro/Pagefind).
- Build: 1.334 páginas HTML; Pagefind mantém as 1.097 leituras indexadas. Páginas de comentários pendentes e rascunhos não são indexadas.
- Inspeção automatizada de 1.321 páginas (portal, homes, método, 220 seções e 1.097 leituras): nenhum link interno quebrado e 5.439 links NAA com abertura em outra aba e `noopener`.
- Índice: 220 entradas únicas, provenientes das seis notas, com primeiro/último item e navegação sequencial verificados por testes.
- Conferência dos 1.097 arquivos de leitura: todos têm referências extraídas; a única referência integralmente sem link é Sabedoria 4:7-15, sinalizada por não estar nesta edição. Referências alternativas mantêm os links dos livros disponíveis.
- Nenhuma alteração nos arquivos `ano-a/`, `ano-b/`, `ano-c/`, em `package.json` ou no lockfile.
- Não houve teste visual em navegador; Playwright não está instalado no projeto.
- `npm.cmd audit --audit-level=high`: falhou por 13 alertas preexistentes (2 moderados, 10 altos e 1 crítico), incluindo Astro. Esta implementação não atualizou dependências. A aprovação funcional não equivale a uma auditoria de segurança aprovada.
- Sem commit, push ou publicação nesta etapa.
