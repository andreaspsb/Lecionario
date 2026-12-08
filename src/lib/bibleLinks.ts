export interface BibleLink { label: string; url: string }

const books = [
  ['GEN', 'Gênesis', 'Gn'], ['EXO', 'Êxodo', 'Êx'], ['LEV', 'Levítico', 'Lv'],
  ['NUM', 'Números', 'Nm'], ['DEU', 'Deuteronômio', 'Dt'], ['JOS', 'Josué', 'Js'],
  ['JDG', 'Juízes', 'Jz'], ['RUT', 'Rute', 'Rt'], ['1SA', '1 Samuel', '1Sm'],
  ['2SA', '2 Samuel', '2Sm'], ['1KI', '1 Reis', '1Rs'], ['2KI', '2 Reis', '2Rs'],
  ['1CH', '1 Crônicas', '1Cr'], ['2CH', '2 Crônicas', '2Cr'], ['EZR', 'Esdras', 'Ed'],
  ['NEH', 'Neemias', 'Ne'], ['EST', 'Ester', 'Et'], ['JOB', 'Jó', 'Jó'],
  ['PSA', 'Salmo', 'Sl', 'Salmos'], ['PRO', 'Provérbios', 'Pv'],
  ['ECC', 'Eclesiastes', 'Ec'], ['SNG', 'Cântico dos Cânticos', 'Ct', 'Cantares'],
  ['ISA', 'Isaías', 'Is'], ['JER', 'Jeremias', 'Jr'], ['LAM', 'Lamentações', 'Lm'],
  ['EZK', 'Ezequiel', 'Ez'], ['DAN', 'Daniel', 'Dn'], ['HOS', 'Oseias', 'Os'],
  ['JOL', 'Joel', 'Jl'], ['AMO', 'Amós', 'Am'], ['OBA', 'Obadias', 'Ob'],
  ['JON', 'Jonas', 'Jn'], ['MIC', 'Miqueias', 'Mq'], ['NAM', 'Naum', 'Na'],
  ['HAB', 'Habacuque', 'Hc'], ['ZEP', 'Sofonias', 'Sf'], ['HAG', 'Ageu', 'Ag'],
  ['ZEC', 'Zacarias', 'Zc'], ['MAL', 'Malaquias', 'Ml'], ['MAT', 'Mateus', 'Mt'],
  ['MRK', 'Marcos', 'Mc'], ['LUK', 'Lucas', 'Lc'], ['JHN', 'João', 'Jo'],
  ['ACT', 'Atos', 'At'], ['ROM', 'Romanos', 'Rm'], ['1CO', '1 Coríntios', '1Co'],
  ['2CO', '2 Coríntios', '2Co'], ['GAL', 'Gálatas', 'Gl'], ['EPH', 'Efésios', 'Ef'],
  ['PHP', 'Filipenses', 'Fp'], ['COL', 'Colossenses', 'Cl'],
  ['1TH', '1 Tessalonicenses', '1Ts'], ['2TH', '2 Tessalonicenses', '2Ts'],
  ['1TI', '1 Timóteo', '1Tm'], ['2TI', '2 Timóteo', '2Tm'], ['TIT', 'Tito', 'Tt'],
  ['PHM', 'Filemom', 'Fm', 'Filêmon'], ['HEB', 'Hebreus', 'Hb'], ['JAS', 'Tiago', 'Tg'],
  ['1PE', '1 Pedro', '1Pe'], ['2PE', '2 Pedro', '2Pe'], ['1JN', '1 João', '1Jo', '1John'],
  ['2JN', '2 João', '2Jo'], ['3JN', '3 João', '3Jo'], ['JUD', 'Judas', 'Jd'],
  ['REV', 'Apocalipse', 'Ap'],
];
const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '');
const aliases = new Map(books.flatMap(([code, name, ...short]) =>
  [name, ...short].map(alias => [normalize(alias), { code, name }] as const)));

export function buildNaaLinks(reference: string): BibleLink[] {
  const links: BibleLink[] = [];
  let book: { code: string; name: string } | undefined;
  for (const clause of reference.replace(/\s+(?:ou|and)\s+/gi, ';').split(';')) {
    const clean = clause.trim().replace(/[–—]/g, '-').replace(/^([^\d]+):\s*(?=\d)/, '$1 ');
    const match = clean.match(/^((?:[1-3]\s*)?[^\d]+?)\s*(\d.*)$/);
    if (match) book = aliases.get(normalize(match[1]));
    let location = (match ? match[2] : clean).replace(/[()]/g, '').replace(/(\d)[a-d]\b/gi, '$1').replace(/\s/g, '');
    if (book && ['PHM', 'JUD', '2JN', '3JN'].includes(book.code) && !location.includes(':')) location = `1:${location}`;
    if (!book || !/^\d+(?::\d+)?(?:-\d+(?::\d+)?)?(?:,\d+(?::\d+)?(?:-\d+(?::\d+)?)?)*$/.test(location)) continue;
    const url = (passage: string) => `https://www.bible.com/pt/bible/1840/${book!.code}.${passage}.NAA`;
    let inheritedChapter: string | undefined;
    for (const part of location.split(',')) {
      const current = part.includes(':') || !inheritedChapter ? part : `${inheritedChapter}:${part}`;
      const cross = current.match(/^(\d+):(\d+)-(\d+):(\d+)$/);
      const chapters = current.match(/^(\d+)-(\d+)$/);
      if (current.includes(':')) inheritedChapter = cross ? cross[3] : current.split(':')[0];
      if (cross || chapters) {
        const first = Number((cross ?? chapters)![1]);
        const last = Number(cross ? cross[3] : chapters![2]);
        if (last < first || last - first > 150) continue;
        for (let chapter = first; chapter <= last; chapter++) {
          links.push({ label: `${book.name} ${chapter} (capítulo completo)`, url: url(String(chapter)) });
        }
      } else {
        const [chapter, verses] = current.split(':');
        for (const range of verses?.split(',') ?? [undefined]) {
          links.push({ label: `${book.name} ${chapter}${range ? `:${range}` : ''}`, url: url(`${chapter}${range ? `.${range}` : ''}`) });
        }
      }
    }
  }
  return links;
}

export function extractReadingReferences(markdown: string): string[] {
  const section = markdown.match(/^## Leituras\s*\r?\n([\s\S]*?)(?=^## |$(?![\s\S]))/m)?.[1] ?? '';
  return [...new Set(section.split(/\r?\n/).filter(line => line.trim().startsWith('|'))
    .flatMap(line => line.split('|').map(cell => cell.replace(/\*\*/g, '').trim()))
    .filter(cell => /^(?:[1-3]\s*)?[^\d|]+\s+\d/.test(cell)))];
}
