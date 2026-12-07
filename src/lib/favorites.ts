export const FAVORITES_KEY = 'lecionario.favorites.v1';
export type FavoriteStorage = Pick<Storage, 'getItem' | 'setItem'>;

const VALID_SLUG = /^ano-[abc]\/[a-z0-9-]+\/[a-z0-9-]+$/;

export function parseFavorites(raw: string | null): string[] {
  try {
    const values: unknown = JSON.parse(raw ?? 'null');
    if (!Array.isArray(values)) return [];
    return [...new Set(values.filter((value): value is string => typeof value === 'string' && VALID_SLUG.test(value)))];
  } catch { return []; }
}

export function getFavoritesStorage(): FavoriteStorage | null {
  try { return window.localStorage; } catch { return null; }
}

export function loadFavorites(storage: FavoriteStorage | null): { slugs: string[]; available: boolean } {
  if (!storage) return { slugs: [], available: false };
  try { return { slugs: parseFavorites(storage.getItem(FAVORITES_KEY)), available: true }; }
  catch { return { slugs: [], available: false }; }
}

export function setFavorite(storage: FavoriteStorage | null, slug: string, marked: boolean): { slugs: string[]; saved: boolean } {
  const current = loadFavorites(storage);
  if (!storage || !current.available || !VALID_SLUG.test(slug)) return { slugs: current.slugs, saved: false };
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
