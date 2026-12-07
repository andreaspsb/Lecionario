import * as assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'yaml';
import { xml2js } from 'xml-js';
import { parseSumarioLinks } from '../src/lib/sumarioParser';
import { buildIntegrationReadings, buildDailySnapshot, buildSyndication, buildCalendarIcs, getIntegrationYears, type IntegrationEntry } from '../src/lib/integrations';

const links = parseSumarioLinks();
const entries: IntegrationEntry[] = links.map((link) => {
  const markdown = fs.readFileSync(`${link.slug}.md`, 'utf-8');
  const data = parse(markdown.split(/^---\s*$/m)[1]);
  return { slug: link.slug, title: data.titulo ?? data.nome ?? link.nome, ano: data.ano, estacao: data.estacao, tipo: data.tipo };
});
const baseUrl = 'https://example.test/Lecionario';
const start = new Date(2026, 4, 21);
const readings = buildIntegrationReadings(entries, links, start, 15, baseUrl);
assert.equal(start.getDate(), 21);
assert.equal(readings.length, 15);
assert.equal(readings[0].date, '2026-05-21');
assert.equal(readings[0].slug, 'ano-a/pascoa/semana-8-quinta');
assert.equal(readings[0].celebration, false);
assert.equal(readings.find((reading) => reading.date === '2026-05-24')?.celebration, true);
assert.ok(readings.every((reading) => reading.url.startsWith(`${baseUrl}/leitura/`)));
assert.equal(new Set(readings.map((reading) => reading.date)).size, 15);
assert.deepEqual(buildIntegrationReadings([], links, start, 7, baseUrl), []);
const leap = buildIntegrationReadings(entries, links, new Date(2024, 1, 28), 3, baseUrl);
assert.deepEqual(leap.map((reading) => reading.date), ['2024-02-28', '2024-02-29', '2024-03-01']);
assert.equal(buildIntegrationReadings(entries, links, new Date(2028, 1, 28), 2, baseUrl).length, 2);
for (const year of [2025, 2026, 2027, 2028]) {
  const count = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000;
  assert.equal(buildIntegrationReadings(entries, links, new Date(year, 0, 1), count, baseUrl).length, count);
}

const now = new Date('2026-05-22T01:30:00Z');
const snapshot = buildDailySnapshot(readings, now);
assert.equal(snapshot.timeZone, 'America/Sao_Paulo');
assert.equal(snapshot.referenceDate, '2026-05-21');
assert.equal(snapshot.today?.date, '2026-05-21');
assert.equal(snapshot.upcoming.length, 14);
assert.equal(snapshot.validUntil, '2026-05-22T03:00:00.000Z');
assert.equal(buildDailySnapshot([], now).today, null);
assert.equal(buildDailySnapshot([], now).unavailableDates.length, 15);
assert.deepEqual(snapshot.unavailableDates, []);
assert.deepEqual(getIntegrationYears(now), [2025, 2026, 2027]);
assert.deepEqual(getIntegrationYears(new Date('2027-01-01T01:00:00Z')), [2025, 2026, 2027]);

const special = readings.map((reading, index) => index === 0 ? { ...reading, title: 'Graça & paz <hoje>' } : reading);
const atom = buildSyndication(special, { baseUrl, generatedAt: now, format: 'atom' });
const parsedAtom = xml2js(atom, { compact: true }) as any;
assert.equal(parsedAtom.feed._attributes.xmlns, 'http://www.w3.org/2005/Atom');
assert.equal(parsedAtom.feed.entry.title._text ?? parsedAtom.feed.entry.title._cdata, '2026-05-21 — Graça & paz <hoje>');
assert.equal(parsedAtom.feed.entry.published._text, '2026-05-21T03:00:00.000Z');
assert.equal(atom.includes('2026-05-22 —'), false);
const rss = xml2js(buildSyndication(readings, { baseUrl, generatedAt: now, format: 'rss' }), { compact: true }) as any;
assert.equal(rss.rss._attributes.version, '2.0');
assert.ok(rss.rss.channel.item.link._text.startsWith(`${baseUrl}/leitura/`));

const ics = buildCalendarIcs(readings, { baseUrl, generatedAt: now });
assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
assert.ok(ics.includes('DTSTART;VALUE=DATE:20260524\r\n'));
assert.ok(ics.includes('DTEND;VALUE=DATE:20260525\r\n'));
assert.equal(ics.includes('DTSTART;VALUE=DATE:20260521'), false);
assert.ok(ics.includes('SUMMARY:Pentecostes'));
assert.equal((ics.match(/BEGIN:VEVENT/g) ?? []).length, readings.filter((reading) => reading.celebration).length);
const newer = buildCalendarIcs(readings, { baseUrl, generatedAt: new Date('2026-05-23T05:00:00Z') });
assert.deepEqual(ics.match(/^UID:.+$/gm), newer.match(/^UID:.+$/gm));
const workflow = parse(fs.readFileSync('.github/workflows/deploy.yml', 'utf-8'));
assert.ok(workflow.on.schedule.some((item: { cron: string }) => item.cron === '17 3 * * *'));

console.log('integration feeds tests passed');
