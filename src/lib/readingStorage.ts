export type LocalReadingStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function isReadingSlug(value: unknown): value is string {
  return typeof value === 'string' && /^ano-[abc]\/[a-z0-9-]+\/[a-z0-9-]+$/.test(value);
}

export function parseReadingSlugs(raw: string | null): string[] {
  try {
    const values: unknown = JSON.parse(raw ?? 'null');
    return Array.isArray(values) ? [...new Set(values.filter(isReadingSlug))] : [];
  } catch { return []; }
}

export function getLocalReadingStorage(): LocalReadingStorage | null {
  try { return window.localStorage; } catch { return null; }
}
