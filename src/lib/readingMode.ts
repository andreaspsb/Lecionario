export interface ReadingPreferences {
  enabled: boolean;
  theme: 'dark' | 'light';
  fontSize: number;
}

export const READING_PREFERENCES_KEY = 'lecionario.reading-preferences.v1';
export const DEFAULT_READING_PREFERENCES: ReadingPreferences = {
  enabled: false, theme: 'dark', fontSize: 20,
};

type PreferenceStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function parseReadingPreferences(raw: string | null): ReadingPreferences {
  try {
    const value: unknown = JSON.parse(raw ?? 'null');
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return { ...DEFAULT_READING_PREFERENCES };
    }
    const saved = value as Record<string, unknown>;
    return {
      enabled: saved.enabled === true,
      theme: saved.theme === 'light' ? 'light' : 'dark',
      fontSize: typeof saved.fontSize === 'number' && [18, 20, 22, 24].includes(saved.fontSize)
        ? saved.fontSize : DEFAULT_READING_PREFERENCES.fontSize,
    };
  } catch {
    return { ...DEFAULT_READING_PREFERENCES };
  }
}

export function loadReadingPreferences(storage: PreferenceStorage | null): ReadingPreferences {
  try {
    return parseReadingPreferences(storage?.getItem(READING_PREFERENCES_KEY) ?? null);
  } catch {
    return { ...DEFAULT_READING_PREFERENCES };
  }
}

export function saveReadingPreferences(storage: PreferenceStorage | null, preferences: ReadingPreferences): void {
  try {
    storage?.setItem(READING_PREFERENCES_KEY, JSON.stringify(preferences));
  } catch {
    // Reading controls remain usable when browser storage is unavailable.
  }
}
