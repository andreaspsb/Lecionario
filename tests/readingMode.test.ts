import * as assert from 'node:assert/strict';
import {
  DEFAULT_READING_PREFERENCES, READING_PREFERENCES_KEY,
  parseReadingPreferences, loadReadingPreferences, saveReadingPreferences,
} from '../src/lib/readingMode';

for (const value of [null, '', 'invalid', 'null', '[]', 'false']) {
  assert.deepEqual(parseReadingPreferences(value), DEFAULT_READING_PREFERENCES);
}
const preferences = { enabled: true, theme: 'light' as const, fontSize: 22 };
assert.deepEqual(parseReadingPreferences(JSON.stringify(preferences)), preferences);
assert.deepEqual(parseReadingPreferences('{"enabled":"true","theme":"sepia","fontSize":100}'), DEFAULT_READING_PREFERENCES);
assert.equal(parseReadingPreferences('{"fontSize":19}').fontSize, 20);
assert.equal(parseReadingPreferences('{"fontSize":24}').fontSize, 24);

const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => { values.set(key, value); },
};
assert.deepEqual(loadReadingPreferences(storage), DEFAULT_READING_PREFERENCES);
saveReadingPreferences(storage, preferences);
assert.equal(values.has(READING_PREFERENCES_KEY), true);
assert.deepEqual(loadReadingPreferences(storage), preferences);
const blockedStorage = {
  getItem: () => { throw new Error('Storage blocked'); },
  setItem: () => { throw new Error('Storage blocked'); },
};
assert.deepEqual(loadReadingPreferences(blockedStorage), DEFAULT_READING_PREFERENCES);
assert.doesNotThrow(() => saveReadingPreferences(blockedStorage, preferences));
assert.deepEqual(loadReadingPreferences(null), DEFAULT_READING_PREFERENCES);

console.log('reading mode tests passed');
