import * as assert from 'node:assert/strict';
import {
  RECENT_READINGS_KEY, RECENT_RECORDING_KEY, RECENT_READINGS_LIMIT,
  parseRecentReadings, loadRecentReadings, recordRecentReading,
  setRecentRecording, clearRecentReadings, getRecentEntries,
} from '../src/lib/recentReadings';
import { FAVORITES_KEY } from '../src/lib/favorites';
import { parseSumarioLinks } from '../src/lib/sumarioParser';

const first = 'ano-a/advento/01-domingo';
const second = 'ano-b/advento/02-domingo';
for (const raw of [null, '', 'broken', 'null', '{}']) assert.deepEqual(parseRecentReadings(raw), []);
assert.deepEqual(parseRecentReadings(JSON.stringify([first, first, null, '../private', 12, second])), [first, second]);
const slugs = parseSumarioLinks().map((link) => link.slug);
assert.deepEqual(parseRecentReadings(JSON.stringify(slugs)), slugs.slice(0, RECENT_READINGS_LIMIT));
const values = new Map<string, string>();
const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
assert.deepEqual(loadRecentReadings(storage), { slugs: [], enabled: true, available: true });
assert.equal(recordRecentReading(storage, first).saved, true);
recordRecentReading(storage, second);
recordRecentReading(storage, first);
assert.deepEqual(loadRecentReadings(storage).slugs, [first, second]);
assert.equal(recordRecentReading(storage, '../invalid').saved, false);
assert.deepEqual(loadRecentReadings(storage).slugs, [first, second]);
for (const slug of slugs.slice(0, 30)) recordRecentReading(storage, slug);
assert.deepEqual(loadRecentReadings(storage).slugs, slugs.slice(10, 30).reverse());
assert.equal(setRecentRecording(storage, false), true);
const before = storage.getItem(RECENT_READINGS_KEY);
recordRecentReading(storage, second);
assert.equal(storage.getItem(RECENT_READINGS_KEY), before);
assert.equal(storage.getItem(RECENT_RECORDING_KEY), 'false');
assert.equal(setRecentRecording(storage, true), true);
recordRecentReading(storage, second);
assert.equal(loadRecentReadings(storage).slugs[0], second);
storage.setItem(FAVORITES_KEY, JSON.stringify([first]));
setRecentRecording(storage, false);
assert.equal(clearRecentReadings(storage).saved, true);
assert.deepEqual(loadRecentReadings(storage), { slugs: [], enabled: false, available: true });
assert.equal(storage.getItem(FAVORITES_KEY), JSON.stringify([first]));

const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
assert.equal(loadRecentReadings(blocked).available, false);
assert.equal(loadRecentReadings(null).available, false);
assert.equal(recordRecentReading(blocked, first).saved, false);
assert.equal(setRecentRecording(blocked, false), false);
assert.equal(clearRecentReadings(blocked).saved, false);
const full = { getItem: (key: string) => key === RECENT_READINGS_KEY ? JSON.stringify([first]) : null, setItem: () => { throw new Error('quota'); } };
assert.deepEqual(recordRecentReading(full, second), { slugs: [first], saved: false });
assert.equal(clearRecentReadings(full).saved, false);
assert.equal(setRecentRecording(full, false), false);

const entries = [{ slug: first, title: 'Primeiro' }, { slug: second, title: 'Segundo' }];
assert.deepEqual(getRecentEntries(entries, [second, first]).map((entry) => entry.slug), [second, first]);
assert.deepEqual(getRecentEntries(entries, ['ano-a/advento/removido', first]), [entries[0]]);
assert.deepEqual(getRecentEntries(entries, []), []);

console.log('recent readings tests passed');
