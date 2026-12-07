# Feeds e calendários

A página `/integracoes` reúne os endereços públicos. Todos os arquivos são gerados no build e publicados no GitHub Pages; não há backend ou resposta dinâmica por requisição.

## Endereços

Os caminhos abaixo são relativos à base `/Lecionario` do site publicado.

| Caminho | Conteúdo |
| --- | --- |
| `/feeds/hoje.json` | Referência do build, leitura da data e até 14 próximos dias |
| `/feeds/leituras.atom` | Atom das últimas 14 datas, incluindo a referência do build |
| `/feeds/leituras.rss` | RSS 2.0 com a mesma janela do Atom |
| `/feeds/calendario.ics` | Domingos e festas do ano civil atual e do próximo; URL estável para assinatura |
| `/feeds/calendario-AAAA.json` | Leituras diárias resolvidas de um ano civil |
| `/feeds/calendario-AAAA.ics` | Domingos e festas resolvidos de um ano civil |

Os arquivos anuais cobrem uma janela móvel: ano civil anterior, atual e seguinte, conforme a data do build em `America/Sao_Paulo`. Arquivos fora dessa janela não são mantidos como arquivo histórico permanente. Um ano civil pode conter mais de um ciclo litúrgico A/B/C.

## Conteúdo e datas

- JSON e feeds incluem metadados e links, sem transcrever textos bíblicos ou reflexões/devocionais.
- A resolução reutiliza `dateNavigationCore.ts`, `liturgicalCalendar.ts` e os links de `sumario.md`. Apenas leituras existentes são publicadas.
- `date` identifica a data solicitada; `sourceDate` e `resolution` deixam explícita a eventual referência ao domingo mais recente.
- No JSON diário, `referenceDate` é a data considerada no build, `generatedAt` é o instante de geração e `validUntil` é a próxima meia-noite em São Paulo. Consumidores devem verificar esses campos em vez de presumir que o arquivo sempre representa o dia atual.
- O JSON diário retorna `today: null` quando a leitura da referência não está disponível. `unavailableDates` identifica as lacunas da janela diária ou do ano exportado.
- Os feeds publicam apenas datas até a referência do build, em ordem decrescente. Cada entrada tem um identificador estável que inclui a data, mesmo quando a leitura de referência se repete.
- O iCalendar usa eventos de dia inteiro, término exclusivo no dia seguinte e identificadores estáveis por data e site. Não há lembretes nem bloqueio de disponibilidade na agenda.
- O `.ics` inclui os domingos e dias especiais reconhecidos pelo calendário existente. Não exporta feriais nem todas as variantes litúrgicas alternativas de uma mesma celebração.

## Atualização

O workflow de deploy continua respondendo a push em `main` e acionamento manual, e passa a ter um agendamento diário às `03:17 UTC` (atualmente `00:17` em São Paulo).

Agendamentos do GitHub Actions podem atrasar ou deixar de executar; também podem ser desativados por inatividade do repositório, conforme a [documentação do evento schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). A atualização diária não constitui garantia de disponibilidade ou pontualidade. Uma falha de build mantém os arquivos do último deploy. A página de integrações sinaliza quando a referência diária já não corresponde à data atual.

Os JSONs anuais permitem consultar uma data dentro do período publicado mesmo quando o snapshot diário ficou desatualizado. Requisições com query string não alteram o conteúdo dos endpoints estáticos.

## Lacunas corrigidas

O levantamento inicial de 2026-12-07 encontrou as seguintes datas sem leitura resolvida:

| Ano | Datas indisponíveis |
| --- | --- |
| 2025 | 5–11 de janeiro; 2–4 de março; 22–25 de junho |
| 2026 | 4–7 de janeiro; 15–17 de fevereiro |
| 2027 | 3–6 de janeiro; 7–9 de fevereiro; 21–24 de novembro |

As causas foram corrigidas em `liturgicalCalendar.ts` e `dateNavigationCore.ts`:

- os domingos natalinos de janeiro passam a considerar o Natal anterior, sem contar o próprio 25 de dezembro como primeiro domingo após o Natal;
- a Epifania é resolvida em 6 de janeiro e o Batismo no domingo estritamente seguinte;
- a Transfiguração é identificada no domingo anterior à Quarta-feira de Cinzas;
- os próprios após Pentecostes seguem as faixas do calendário civil, em vez de um deslocamento fixo desde Pentecostes;
- o Advento começa corretamente quando o Natal cai num domingo;
- a resolução por data só retorna destinos presentes em `sumario.md`, incluindo no fallback dominical.

Os testes cobrem todas as 1.461 datas de 2025 a 2028, sem destinos ausentes, e verificam o próprio esperado de todos os domingos após a Trindade nesse período. Isso corrige também os 49 domingos de 2025 e 2027 cujo próprio era calculado incorretamente, dos quais 47 apontavam para arquivos existentes e escapavam da simples verificação de links.

Os arquivos de leituras e devocionais não foram regenerados nem alterados. A cobertura por destino válido não equivale à validação de cada texto ferial, de todas as festas fixas ou de todas as variantes litúrgicas; o fallback ao domingo mais recente continua explícito. A garantia testada não se estende automaticamente a todos os anos civis. `unavailableDates` e a indicação de cobertura permanecem para sinalizar futuras lacunas.

## Implementação e validação

- `integrations.ts`: geração de dados e serialização com `feed`, `ical-generator` e `@date-fns/tz`.
- `integrationSource.ts`: fonte compartilhada do build, cobertura anual e arquivos publicados.
- `src/pages/feeds/[arquivo].ts`: endpoints estáticos.
- `tests/integrations.test.ts`: datas, fuso, ano bissexto, lacunas, XML, eventos de dia inteiro, IDs estáveis e agendamento.
- `tests/calendarResolution.test.ts`: regressões das regras calendáricas, destinos válidos em 2025–2028 e próprios corretos após Pentecostes.

Referências dos formatos: [Atom (RFC 4287)](https://www.rfc-editor.org/rfc/rfc4287) e [iCalendar (RFC 5545)](https://www.rfc-editor.org/rfc/rfc5545). Bibliotecas: [feed](https://github.com/jpmonette/feed), [ical-generator](https://github.com/sebbo2002/ical-generator) e [date-fns/tz](https://github.com/date-fns/tz).
