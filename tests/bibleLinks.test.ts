import * as assert from 'node:assert/strict';
import { buildNaaLinks, extractReadingReferences } from '../src/lib/bibleLinks';

assert.deepEqual(buildNaaLinks('Lucas 1:1-4'), [
  { label: 'Lucas 1:1-4', url: 'https://www.bible.com/pt/bible/1840/LUK.1.1-4.NAA' },
]);
assert.deepEqual(buildNaaLinks('Salmo 31:1-4,15-16').map(x => x.url), [
  'https://www.bible.com/pt/bible/1840/PSA.31.1-4.NAA',
  'https://www.bible.com/pt/bible/1840/PSA.31.15-16.NAA',
]);
assert.deepEqual(buildNaaLinks('Isaías 52:13-53:12').map(x => x.label), [
  'Isaías 52 (capítulo completo)', 'Isaías 53 (capítulo completo)',
]);
assert.equal(buildNaaLinks('1 Coríntios 13:1-13')[0].url.includes('1CO.13.1-13'), true);
assert.deepEqual(buildNaaLinks('Gn 1:1-2:4a; 7:1-5,11-18;8:6-18; Êx 14:10-31;15:20-21').map(x => x.url.split('/').at(-1)), [
  'GEN.1.NAA', 'GEN.2.NAA', 'GEN.7.1-5.NAA', 'GEN.7.11-18.NAA', 'GEN.8.6-18.NAA', 'EXO.14.10-31.NAA', 'EXO.15.20-21.NAA',
]);
assert.deepEqual(buildNaaLinks('Baruc 3:9-15'), []);
assert.deepEqual(buildNaaLinks('João 11:55-12:1, 12:9-11').map(x => x.url.split('/').at(-1)), [
  'JHN.11.NAA', 'JHN.12.NAA', 'JHN.12.9-11.NAA',
]);
assert.deepEqual(buildNaaLinks('Texto desconhecido'), []);
assert.deepEqual(buildNaaLinks('Atos 10:34-43 ou Isaías 25:6-9').map(x => x.url.split('/').at(-1)), ['ACT.10.34-43.NAA', 'ISA.25.6-9.NAA']);
assert.deepEqual(buildNaaLinks('Salmo 2 ou 99').map(x => x.url.split('/').at(-1)), ['PSA.2.NAA', 'PSA.99.NAA']);
assert.equal(buildNaaLinks('Filêmon 1-25')[0]?.url.split('/').at(-1), 'PHM.1.1-25.NAA');
assert.equal(buildNaaLinks('Provérbios: 19:24-29')[0]?.url.split('/').at(-1), 'PRO.19.24-29.NAA');
assert.equal(buildNaaLinks('1John 2:1-6')[0]?.url.split('/').at(-1), '1JN.2.1-6.NAA');
assert.deepEqual(buildNaaLinks('Salmo 42 and 43').map(x => x.url.split('/').at(-1)), ['PSA.42.NAA', 'PSA.43.NAA']);
assert.deepEqual(extractReadingReferences('## Leituras\n| **Evangelho** | Mateus 24:36-44 |\n## Reflexão\n| João 1:1 |'), ['Mateus 24:36-44']);
assert.deepEqual(extractReadingReferences('## Leituras\n| Salmo | Primeira Leitura | Segunda Leitura |\n| Salmo 72 | Isaías 6:1-5 | Atos 7:44-53 |'), ['Salmo 72', 'Isaías 6:1-5', 'Atos 7:44-53']);
console.log('Bible link tests passed');
