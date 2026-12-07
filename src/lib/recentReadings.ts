import { isReadingSlug, parseReadingSlugs, type LocalReadingStorage } from './readingStorage';

export const RECENT_READINGS_KEY = 'lecionario.recent-readings.v1';
export const RECENT_RECORDING_KEY = 'lecionario.recent-recording.v1';
export const RECENT_READINGS_LIMIT = 20;

export function parseRecentReadings(raw: string | null): string[] {
  return parseReadingSlugs(raw).slice(0, RECENT_READINGS_LIMIT);
}

export function loadRecentReadings(storage: LocalReadingStorage | null): { slugs: string[]; enabled: boolean; available: boolean } {
  if (!storage) return { slugs: [], enabled: true, available: false };
  try {
    return {
      slugs: parseRecentReadings(storage.getItem(RECENT_READINGS_KEY)),
      enabled: storage.getItem(RECENT_RECORDING_KEY) !== 'false',
      available: true,
    };
  } catch { return { slugs: [], enabled: true, available: false }; }
}

export function recordRecentReading(storage: LocalReadingStorage | null, slug: string): { slugs: string[]; saved: boolean } {
  const state = loadRecentReadings(storage);
  if (!storage || !state.available || !state.enabled || !isReadingSlug(slug)) return { slugs: state.slugs, saved: false };
  if (state.slugs[0] === slug) return { slugs: state.slugs, saved: true };
  const slugs = [slug, ...state.slugs.filter((item) => item !== slug)].slice(0, RECENT_READINGS_LIMIT);
  try {
    storage.setItem(RECENT_READINGS_KEY, JSON.stringify(slugs));
    return { slugs, saved: true };
  } catch { return { slugs: state.slugs, saved: false }; }
}

export function setRecentRecording(storage: LocalReadingStorage | null, enabled: boolean): boolean {
  if (!storage || !loadRecentReadings(storage).available) return false;
  try { storage.setItem(RECENT_RECORDING_KEY, String(enabled)); return true; }
  catch { return false; }
}

export function clearRecentReadings(storage: LocalReadingStorage | null): { slugs: string[]; saved: boolean } {
  const state = loadRecentReadings(storage);
  if (!storage || !state.available) return { slugs: state.slugs, saved: false };
  try { storage.setItem(RECENT_READINGS_KEY, '[]'); return { slugs: [], saved: true }; }
  catch { return { slugs: state.slugs, saved: false }; }
}

export function getRecentEntries<T extends { slug: string }>(entries: T[], slugs: string[]): T[] {
  const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
  return slugs.flatMap((slug) => { const entry = bySlug.get(slug); return entry ? [entry] : []; });
}
