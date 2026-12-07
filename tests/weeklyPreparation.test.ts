import * as assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'yaml';
import { parseSumarioLinks } from '../src/lib/sumarioParser';
import { buildWeeklyPreparation, buildPreparationSummary, type PreparationEntry } from '../src/lib/weeklyPreparation';

const links = parseSumarioLinks();
const entries: PreparationEntry[] = links.map((link) => {
  const markdown = fs.readFileSync(`${link.slug}.md`, 'utf-8');
  const metadata = parse(markdown.split(/^---\s*$/m)[1]);
  return {
    slug: link.slug, title: link.nome, ano: metadata.ano, estacao: metadata.estacao, tipo: metadata.tipo,
    status: markdown.includes('<!-- Texto devocional aqui -->') ? 'placeholder' : 'filled',
  };
});
const plan = buildWeeklyPreparation(entries, links, new Date(2026, 4, 22));
assert.equal(plan.reading?.slug, 'ano-a/pascoa/semana-8-sexta');
assert.equal(plan.week?.anchor.slug, 'ano-a/pascoa/pentecostes');
assert.equal(plan.week?.days[0].slug, 'ano-a/pascoa/semana-8-quinta');
assert.equal(plan.week?.days.some((day) => day.entry.status === 'filled'), true);
assert.equal(plan.upcoming.every((entry) => entry.ano === 'A' && entry.estacao === plan.week?.estacao), true);

const thursday = buildWeeklyPreparation(entries, links, new Date(2026, 5, 11));
const wednesday = buildWeeklyPreparation(entries, links, new Date(2026, 5, 17));
assert.equal(thursday.week?.anchor.slug, wednesday.week?.anchor.slug);
assert.equal(thursday.week?.days.length, 7);
assert.ok(thursday.upcoming.length > 0);
assert.ok(thursday.upcoming.length <= 4);
assert.equal(thursday.upcoming.some((entry) => entry.slug === thursday.week?.anchor.slug), false);
assert.equal(new Set(thursday.week?.days.map((day) => day.slug)).size, thursday.week?.days.length);
assert.equal(buildWeeklyPreparation([], [], new Date(2026, 5, 11)).week, null);
const advent = buildWeeklyPreparation(entries, links, new Date(2026, 11, 7));
assert.equal(advent.week?.anchor.slug, 'ano-b/advento/02-domingo');
assert.equal(advent.week?.days.length, 7);
assert.equal(advent.current?.status, 'placeholder');
assert.equal(advent.upcoming.length, 2);
assert.equal(advent.upcoming.every((entry) => entry.ano === 'B' && entry.estacao === 'Advento'), true);
assert.deepEqual(plan.upcoming, []);

const summary = buildPreparationSummary(plan, 'https://example.test/Lecionario');
assert.ok(summary.includes('Pentecostes'));
assert.ok(summary.includes('https://example.test/Lecionario/leitura/ano-a/pascoa/semana-8-sexta'));
assert.ok(summary.includes('Reflexão preenchida'));
assert.equal(summary.includes('tipo:'), false);
assert.equal(buildPreparationSummary(buildWeeklyPreparation([], [], new Date(2026, 5, 11)), 'https://example.test'), '');

console.log('weekly preparation tests passed');
