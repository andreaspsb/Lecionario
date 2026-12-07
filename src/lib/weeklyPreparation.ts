import { getReadingForDateWithLinks, type DateReading, type SumarioLinkLike } from './dateNavigationCore';
import { buildLiturgicalWeeks, findLiturgicalWeekForSlug, type LiturgicalWeek, type LiturgicalWeekEntry } from './liturgicalWeek';
import type { DevotionalStatus } from './devotionalStatus';

export interface PreparationEntry extends LiturgicalWeekEntry {
  status: DevotionalStatus;
}

export interface WeeklyPreparation {
  reading: DateReading | null;
  current: PreparationEntry | null;
  week: LiturgicalWeek<PreparationEntry> | null;
  upcoming: PreparationEntry[];
}

export const preparationStatusLabels: Record<DevotionalStatus, string> = {
  filled: 'Reflexão preenchida',
  placeholder: 'Reflexão pendente',
  'missing-section': 'Sem seção de reflexão',
};

export function buildWeeklyPreparation(entries: PreparationEntry[], links: SumarioLinkLike[], date: Date): WeeklyPreparation {
  const reading = getReadingForDateWithLinks(date, links);
  const current = entries.find((entry) => entry.slug === reading?.slug) ?? null;
  const weeks = buildLiturgicalWeeks(entries, links.map((link) => link.slug));
  const week = current ? findLiturgicalWeekForSlug(weeks, current.slug) : null;
  const index = weeks.findIndex((candidate) => candidate.anchor.slug === week?.anchor.slug);
  const upcoming = week ? weeks.slice(index + 1)
    .filter((candidate) => candidate.ano === week.ano && candidate.seasonKey === week.seasonKey)
    .slice(0, 4).map((candidate) => candidate.anchor) : [];
  return { reading, current, week, upcoming };
}

export function buildPreparationSummary(plan: WeeklyPreparation, baseUrl: string): string {
  if (!plan.week) return '';
  const base = baseUrl.replace(/\/$/, '');
  return [
    `# Preparação semanal: ${plan.week.anchor.title}`,
    `Ano ${plan.week.ano} · ${plan.week.estacao}`,
    ...plan.week.days.map(({ entry }) => [
      `## ${entry.title}`,
      preparationStatusLabels[entry.status],
      `${base}/leitura/${entry.slug}`,
    ].join('\n\n')),
  ].join('\n\n');
}
