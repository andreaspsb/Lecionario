import { Feed } from 'feed';
import ical, { ICalEventTransparency } from 'ical-generator';
import { TZDate } from '@date-fns/tz';
import { getReadingForDateWithLinks, type SumarioLinkLike } from './dateNavigationCore';
import { getDiaLiturgico } from './liturgicalCalendar';
import { APP_TIME_ZONE, getTodayInAppTimeZone, toIsoDate } from './localDate';

export interface IntegrationEntry {
  slug: string;
  title: string;
  ano: string;
  estacao: string;
  tipo: string;
}

export interface IntegrationReading extends IntegrationEntry {
  date: string;
  sourceDate: string;
  resolution: 'Leitura da data' | 'Domingo mais recente';
  url: string;
  celebration: boolean;
}

function zonedDate(value: string): TZDate {
  const [year, month, day] = value.split('-').map(Number);
  return new TZDate(year, month - 1, day, APP_TIME_ZONE);
}

export function getIntegrationYears(now: Date): number[] {
  const year = getTodayInAppTimeZone(now).getFullYear();
  return [year - 1, year, year + 1];
}

export function buildIntegrationReadings(entries: IntegrationEntry[], links: SumarioLinkLike[], start: Date, count: number, baseUrl: string): IntegrationReading[] {
  if (!Number.isInteger(count) || count < 0 || count > 1098 || Number.isNaN(start.getTime())) throw new RangeError('Invalid integration date range');
  const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
  const date = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const result: IntegrationReading[] = [];
  for (let index = 0; index < count; index++, date.setDate(date.getDate() + 1)) {
    const reading = getReadingForDateWithLinks(date, links);
    const entry = reading ? bySlug.get(reading.slug) : null;
    if (!reading || !entry) continue;
    result.push({
      ...entry, date: toIsoDate(date), sourceDate: toIsoDate(reading.sourceDate),
      resolution: reading.label, url: `${baseUrl.replace(/\/$/, '')}/leitura/${entry.slug}`,
      celebration: getDiaLiturgico(date) !== null,
    });
  }
  return result;
}

export function buildDailySnapshot(readings: IntegrationReading[], generatedAt: Date) {
  const referenceDate = toIsoDate(getTodayInAppTimeZone(generatedAt));
  const nextDay = zonedDate(referenceDate);
  nextDay.setDate(nextDay.getDate() + 1);
  const known = new Set(readings.map((reading) => reading.date));
  const unavailableDates = Array.from({ length: 15 }, (_, index) => {
    const date = zonedDate(referenceDate);
    date.setDate(date.getDate() + index);
    return toIsoDate(date);
  }).filter((date) => !known.has(date));
  return {
    version: 1, generatedAt: generatedAt.toISOString(), timeZone: APP_TIME_ZONE,
    referenceDate, validUntil: new Date(nextDay.getTime()).toISOString(),
    today: readings.find((reading) => reading.date === referenceDate) ?? null,
    upcoming: readings.filter((reading) => reading.date > referenceDate).slice(0, 14),
    unavailableDates,
  };
}

function description(reading: IntegrationReading): string {
  return [`Ano ${reading.ano} · ${reading.estacao} · ${reading.tipo}`, `${reading.resolution} · Referência: ${reading.sourceDate}`].join('\n');
}

export function buildSyndication(readings: IntegrationReading[], options: { baseUrl: string; generatedAt: Date; format: 'atom' | 'rss' }): string {
  const base = options.baseUrl.replace(/\/$/, '');
  const referenceDate = toIsoDate(getTodayInAppTimeZone(options.generatedAt));
  const feed = new Feed({
    title: 'Lecionário Comum Revisado — leituras diárias',
    id: `${base}/feeds/leituras`, link: base, language: 'pt-BR',
    description: 'Leituras diárias, domingos e festas do Lecionário Comum Revisado em português.',
    updated: options.generatedAt, author: { name: 'Lecionário Comum Revisado' },
    feedLinks: { atom: `${base}/feeds/leituras.atom`, rss: `${base}/feeds/leituras.rss` },
  });
  for (const reading of readings.filter((item) => item.date <= referenceDate).sort((a, b) => b.date.localeCompare(a.date))) {
    const date = new Date(zonedDate(reading.date).getTime());
    feed.addItem({
      title: `${reading.date} — ${reading.title}`, id: `${reading.url}#data=${reading.date}`,
      link: reading.url, date, published: date, description: description(reading),
    });
  }
  return options.format === 'atom' ? feed.atom1() : feed.rss2();
}

export function buildCalendarIcs(readings: IntegrationReading[], options: { baseUrl: string; generatedAt: Date }): string {
  const calendar = ical({ name: 'Lecionário Comum Revisado — domingos e festas', timezone: APP_TIME_ZONE, prodId: '-//Lecionario//Calendario liturgico//PT-BR' });
  for (const reading of readings.filter((item) => item.celebration)) {
    const start = zonedDate(reading.date);
    const end = zonedDate(reading.date);
    end.setDate(end.getDate() + 1);
    calendar.createEvent({
      id: `${options.baseUrl.replace(/\/$/, '')}/feeds/eventos/${reading.date}`,
      start, end, allDay: true, stamp: options.generatedAt,
      summary: reading.title, description: description(reading), url: reading.url,
      transparency: ICalEventTransparency.TRANSPARENT,
    });
  }
  return calendar.toString();
}
