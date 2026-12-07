# Backlog de funcionalidades

Este documento consolida sugestões de funcionalidades já levantadas durante a evolução do projeto e que ainda não foram implementadas. Itens já publicados, como `/data`, `/calendario`, `/calendario-anual`, `/estacao`, `/semana`, exportação/compartilhamento de leituras e `/devocionais`, ficam fora deste backlog.

## Prioridade sugerida

### 1. Indicadores editoriais fora de `/devocionais`

Mostrar o status da reflexão/devocional também nas superfícies públicas ou semipúblicas de navegação, sem obrigar o uso da página interna `/devocionais`.

Possíveis pontos:
- página de leitura: indicar se a reflexão está preenchida ou ainda é placeholder;
- `/navegar`: filtro ou badge para leituras com reflexão preenchida/pendente;
- `/estacao`, `/semana` e `/calendario`: marcador discreto de status devocional;
- home: pequeno resumo editorial apenas se isso não poluir a experiência principal.

Valor: ajuda a acompanhar progresso editorial no fluxo real de leitura e navegação.

Cuidados:
- não expor linguagem administrativa demais na experiência pública;
- reaproveitar `src/lib/devotionalStatus.ts`;
- manter a proteção contra sobrescrita de devocionais preenchidos.

### 8. Busca avançada por metadados

Melhorar a busca além do full-text atual do Pagefind.

Possíveis filtros:
- ano litúrgico;
- estação;
- tipo: dominical/festivo/ferial;
- referência bíblica;
- status da reflexão/devocional.

Valor: torna a busca mais útil para pesquisa litúrgica e preparação de material.

Cuidados:
- avaliar o que o Pagefind já oferece antes de criar lógica paralela;
- preservar simplicidade e build estático.

### 9. Índices por livro bíblico ou referência

Criar páginas de navegação a partir das referências bíblicas.

Exemplos:
- `/referencias`;
- índice por livro bíblico;
- busca por texto como `Romanos 8`, `Salmo 23`, `João 20`.

Valor: ajuda quem começa pela passagem bíblica, não pela data litúrgica.

Cuidados:
- depende da consistência dos campos de leituras no frontmatter;
- pode exigir normalização de abreviações e nomes bíblicos.

### 10. Comparação entre anos A/B/C

Permitir comparar uma mesma estação, domingo ou festa entre anos litúrgicos.

Exemplos:
- comparar Advento 1 nos anos A, B e C;
- ver Evangelho principal por ciclo;
- listar padrões recorrentes por estação.

Valor: útil para estudo, planejamento e compreensão do ciclo trienal.

Cuidados:
- começar pequeno, talvez apenas domingos/festas;
- usar `sumario.md` como ordem canônica.

### 11. Pacotes por estação

Gerar uma visão exportável por estação litúrgica.

Possíveis formatos:
- página por estação e ano com todas as leituras;
- download Markdown/HTML simples da estação;
- pacote focado em domingos/festas ou incluindo feriais.

Valor: apoia planejamento de Advento, Quaresma, Páscoa e Tempo Comum.

Cuidados:
- pode gerar arquivos grandes;
- definir bem se inclui reflexões preenchidas e placeholders.

### 12. Geração dos devocionais faltantes pelo Codex

Usar o Codex para redigir os devocionais ainda não preenchidos, com base nas leituras bíblicas e no contexto litúrgico de cada dia.

#### Origem e referências já preenchidas

No levantamento de 2026-12-07, foram encontrados cinco devocionais preenchidos, todos na estação da Páscoa do Ano A:

- [Quarta-feira da 7ª semana](../ano-a/pascoa/semana-7-quarta.md);
- [Quinta-feira da 8ª semana](../ano-a/pascoa/semana-8-quinta.md);
- [Sexta-feira da 8ª semana](../ano-a/pascoa/semana-8-sexta.md);
- [Sábado da 8ª semana](../ano-a/pascoa/semana-8-sabado.md);
- [Pentecostes](../ano-a/pascoa/pentecostes.md).

Conforme informado pelo responsável editorial, esses textos foram gerados com seu Gemini pessoal. O Gemini os personalizou com base em questões de sua vida, incluindo habilidades sociais, solidão, autismo, trabalho com programação e outros aspectos pessoais. Este registro documenta a origem dos textos, não uma orientação para reproduzir essa personalização.

O responsável editorial gostou muito dessas reflexões e deseja preservar sua estrutura e seu tom nas novas produções. Os cinco textos devem servir como referências de estilo, sem serem alterados por esta iniciativa.

#### Diretrizes para os novos devocionais

- Gerar reflexões impessoais, destinadas ao público geral, sem presumir a biografia, profissão, condição de saúde ou situação social do leitor.
- Não reutilizar informações pessoais do responsável editorial nem transformar sua experiência em perfil do público. Aplicações sobre trabalho, sofrimento, convivência ou solidão podem aparecer quando pertinentes às leituras, sem direcionamento biográfico.
- Manter o tom pastoral, acolhedor, reverente, consolador e desenvolvido dos exemplos, com explicação bíblica acessível e aplicações práticas; impessoalidade não significa linguagem fria ou apenas acadêmica.
- Preservar a estrutura predominante: saudação e contextualização das leituras, título temático do devocional, oração inicial, meditação organizada por passagens, tópicos de reflexão e aplicação prática, oração final e bênção. Usar títulos `###`, subtópicos `####` e orações/bênção em bloco de citação, conforme os exemplos.
- Manter a orientação do luteranismo conservador indicada pelo responsável editorial: centralidade de Cristo e das Escrituras, distinção entre Lei e Evangelho, justificação pela graça mediante a fé, Palavra e Sacramentos como meios da graça e vocação como serviço ao próximo.
- Manter a profundidade dos exemplos sem reproduzir saudações de conversa com a IA, comentários sobre preferências pessoais ou analogias de programação dirigidas ao autor.
- Usar as leituras efetivamente indicadas no arquivo alvo e evitar datas civis fixas, pois os textos são reutilizados no ciclo litúrgico. As referências existentes são modelos de estilo, não garantia de exatidão bíblica, litúrgica ou doutrinária; os novos textos continuam sujeitos à revisão editorial.

Fluxo proposto:
- usar as diretrizes acima como base e confirmar com o responsável editorial eventuais detalhes de extensão ou critérios doutrinários ainda não definidos;
- produzir um pequeno lote piloto para avaliação antes de ampliar a geração;
- trabalhar em lotes por ano e estação, acompanhando as pendências pelo relatório de devocionais;
- submeter os textos à revisão editorial antes da publicação;
- inserir os textos aprovados pelo fluxo de `docs/inserir-reflexao-codex.md`.

Valor: avançar no preenchimento das reflexões de forma consistente e supervisionada.

Cuidados:
- preencher somente arquivos com o placeholder `<!-- Texto devocional aqui -->`;
- preservar integralmente os devocionais já preenchidos;
- não inventar citações bíblicas, fontes ou atribuições;
- distinguir textos gerados, revisados e aprovados, sem tratar geração como aprovação editorial;
- manter frontmatter, leituras e demais seções dos arquivos inalterados.

## Itens já implementados

Estes itens foram sugeridos anteriormente e já fazem parte do projeto:
- consulta por data em `/data`;
- leitura de hoje com feriais em `/hoje`;
- calendário mensal em `/calendario`;
- página da estação atual em `/estacao`;
- exportação e compartilhamento em páginas de leitura;
- relatório de status dos devocionais em `/devocionais`;
- visualização da semana litúrgica quinta-quarta em `/semana`;
- bloco de semana litúrgica em `/estacao`;
- calendário anual em `/calendario-anual`;
- correção de fuso horário para `America/Sao_Paulo`;
- proteção de devocionais preenchidos contra sobrescrita nos geradores.
- modo de impressão e boletim nas páginas de leitura: seleção de referências e reflexão, destaque opcional da reflexão e layout de impressão sem navegação, com título, identificação litúrgica e fonte.
- modo leitura/devocional na própria página: texto ampliado entre 18 e 24 px, largura confortável, temas claro/escuro, navegação secundária oculta e exportação/impressão recolhidas, mas acessíveis. Preferências são salvas no navegador, quando disponível, e mantidas entre leituras; a impressão conserva seu layout próprio.
- preparação semanal em `/preparar`: data de referência calculada no navegador no fuso `America/Sao_Paulo`, leitura da data, sequência quinta–quarta, domingo/festa de referência, status das reflexões, cópia/download Markdown de cada leitura e roteiro resumido com títulos, status e links. Inclui navegação por semanas e próximos domingos/festas da mesma estação e ano, reutilizando a resolução de datas e a ordem de `sumario.md`.
- favoritos locais: estrela nas páginas de leitura, disponível também no modo leitura, e lista `/favoritos` com busca, filtro por ano e remoção individual. Apenas os identificadores são salvos em `localStorage`, sem login ou sincronização entre dispositivos. A lista segue `sumario.md`, atualiza entre abas e trata dados inválidos e armazenamento indisponível sem anunciar salvamentos que falharam.
- histórico local em `/recentes`: até 20 leituras distintas, ordenadas pelo acesso mais recente, com reaberturas movendo a leitura para o início. Guarda apenas identificadores, sem horários, em `localStorage`; não registra cópias/exportações em segundo plano. Permite pausar o registro sem apagar a lista e limpar o histórico com confirmação, preservando favoritos e a preferência de registro. Funciona sem login ou backend, atualiza entre abas e trata armazenamento indisponível.
- feeds e integração externa em `/integracoes`: snapshot JSON da data e próximos dias, RSS/Atom das últimas 14 datas e iCalendar de domingos/festas, além de JSONs e `.ics` por ano civil. Geração estática no fuso `America/Sao_Paulo`, com build diário agendado, validade explícita e lacunas da fonte identificadas. Não inclui textos devocionais. Contratos e limitações em [`integracoes.md`](integracoes.md).

## Pendências identificadas nas integrações

- As lacunas de janeiro, Transfiguração e próprios após Pentecostes foram corrigidas, com regressões em todas as datas de 2025–2028. O histórico e os limites da validação estão em [`integracoes.md`](integracoes.md). A revisão de conteúdo ferial, festas fixas e variantes não é substituída pela verificação de destinos válidos.
- Tratar as vulnerabilidades preexistentes das dependências, incluindo a classificação crítica reportada para a versão atual do Astro. A instalação dos geradores não atualizou a stack existente; não foi executado `npm audit fix` automático.
