import { getCollection } from 'astro:content';
import { parseSumarioLinks } from './sumarioParser';
import { getTodayInAppTimeZone, APP_TIME_ZONE, toIsoDate } from './localDate';
import { buildIntegrationReadings, buildDailySnapshot, buildSyndication, buildCalendarIcs, getIntegrationYears } from './integrations';

async function buildIntegrationSource() {
  if (!import.meta.env.SITE) throw new Error('Astro site is required for integration URLs');
  const baseUrl = new URL(import.meta.env.BASE_URL, import.meta.env.SITE).toString().replace(/\/$/, '');
  const generatedAt = new Date();
  const today = getTodayInAppTimeZone(generatedAt);
  const entries = (await getCollection('leituras')).map((entry) => ({
    slug: entry.id, title: entry.data.titulo ?? entry.data.nome ?? 'Leitura',
    ano: entry.data.ano, estacao: entry.data.estacao, tipo: entry.data.tipo,
  }));
  const links = parseSumarioLinks();
  const years = getIntegrationYears(generatedAt);
  const annual = years.map((year) => {
    const start = new Date(year, 0, 1);
    const count = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000;
    const readings = buildIntegrationReadings(entries, links, start, count, baseUrl);
    const resolved = new Set(readings.map((reading) => reading.date));
    const unavailableDates = Array.from({ length: count }, (_, index) => toIsoDate(new Date(year, 0, 1 + index)))
      .filter((date) => !resolved.has(date));
    return { year, readings, unavailableDates };
  });
  const firstFeedDate = new Date(today);
  firstFeedDate.setDate(firstFeedDate.getDate() - 13);
  const recent = buildIntegrationReadings(entries, links, firstFeedDate, 14, baseUrl);
  const future = buildIntegrationReadings(entries, links, today, 15, baseUrl);
  const snapshot = buildDailySnapshot(future, generatedAt);
  const options = { baseUrl, generatedAt };
  const files = [
    { filename: 'hoje.json', type: 'application/json', body: JSON.stringify(snapshot, null, 2) },
    { filename: 'leituras.atom', type: 'application/atom+xml', body: buildSyndication(recent, { ...options, format: 'atom' }) },
    { filename: 'leituras.rss', type: 'application/rss+xml', body: buildSyndication(recent, { ...options, format: 'rss' }) },
    { filename: 'calendario.ics', type: 'text/calendar', body: buildCalendarIcs(annual.filter((item) => item.year >= today.getFullYear()).flatMap((item) => item.readings), options) },
    ...annual.flatMap((item) => [
      { filename: `calendario-${item.year}.json`, type: 'application/json', body: JSON.stringify({ version: 1, year: item.year, timeZone: APP_TIME_ZONE, generatedAt: generatedAt.toISOString(), readings: item.readings, unavailableDates: item.unavailableDates }, null, 2) },
      { filename: `calendario-${item.year}.ics`, type: 'text/calendar', body: buildCalendarIcs(item.readings, options) },
    ]),
  ];
  const coverage = annual.map((item) => ({ year: item.year, resolved: item.readings.length, unavailableDates: item.unavailableDates }));
  return { baseUrl, generatedAt, snapshot, years, files, coverage };
}

let source: ReturnType<typeof buildIntegrationSource> | undefined;
export function getIntegrationSource() {
  return source ??= buildIntegrationSource();
}
