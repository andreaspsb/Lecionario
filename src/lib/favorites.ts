import { isReadingSlug, parseReadingSlugs, getLocalReadingStorage, type LocalReadingStorage } from './readingStorage';

export const FAVORITES_KEY = 'lecionario.favorites.v1';
export type FavoriteStorage = LocalReadingStorage;
export const parseFavorites = parseReadingSlugs;
export const getFavoritesStorage = getLocalReadingStorage;

export function loadFavorites(storage: FavoriteStorage | null): { slugs: string[]; available: boolean } {
  if (!storage) return { slugs: [], available: false };
  try { return { slugs: parseFavorites(storage.getItem(FAVORITES_KEY)), available: true }; }
  catch { return { slugs: [], available: false }; }
}

export function setFavorite(storage: FavoriteStorage | null, slug: string, marked: boolean): { slugs: string[]; saved: boolean } {
  const current = loadFavorites(storage);
  if (!storage || !current.available || !isReadingSlug(slug)) return { slugs: current.slugs, saved: false };
  const slugs = marked ? [...new Set([...current.slugs, slug])] : current.slugs.filter((item) => item !== slug);
  try {
    storage.setItem(FAVORITES_KEY, JSON.stringify(slugs));
    return { slugs, saved: true };
  } catch { return { slugs: current.slugs, saved: false }; }
}

export function filterFavoriteEntries<T extends { slug: string; title: string; ano: string; estacao: string }>(
  entries: T[], slugs: string[], filters: { ano?: string; query?: string } = {},
): T[] {
  const favorites = new Set(slugs);
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const query = normalize(filters.query?.trim() ?? '');
  return entries.filter((entry) => favorites.has(entry.slug)
    && (!filters.ano || filters.ano === 'all' || filters.ano === entry.ano)
    && normalize(`${entry.title} ${entry.estacao}`).includes(query));
}
