import * as assert from 'node:assert/strict';
import { parseFavorites, loadFavorites, setFavorite, filterFavoriteEntries, FAVORITES_KEY } from '../src/lib/favorites';
import { parseSumarioLinks } from '../src/lib/sumarioParser';

const first = 'ano-a/advento/01-domingo';
const second = 'ano-b/pascoa/pentecostes';
for (const value of [null, '', '{}', 'null', 'broken']) assert.deepEqual(parseFavorites(value), []);
assert.deepEqual(parseFavorites(JSON.stringify([first, first, 42, null, '../secret', 'https://example.test', 'ano-a/advento/../../x', second])), [first, second]);
assert.deepEqual(parseFavorites(JSON.stringify(parseSumarioLinks().map((link) => link.slug))), parseSumarioLinks().map((link) => link.slug));

const data = new Map<string, string>();
const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
assert.deepEqual(loadFavorites(storage), { slugs: [], available: true });
assert.equal(setFavorite(storage, first, true).saved, true);
assert.deepEqual(loadFavorites(storage).slugs, [first]);
setFavorite(storage, first, true);
setFavorite(storage, second, true);
assert.deepEqual(loadFavorites(storage).slugs, [first, second]);
setFavorite(storage, first, false);
assert.deepEqual(loadFavorites(storage).slugs, [second]);
assert.equal(setFavorite(storage, '../invalid', true).saved, false);
assert.deepEqual(loadFavorites(storage).slugs, [second]);
assert.equal(data.size, 1);
assert.ok(data.has(FAVORITES_KEY));
storage.setItem('another-feature', 'preserve');
storage.setItem(FAVORITES_KEY, JSON.stringify([first]));
setFavorite(storage, second, true);
assert.deepEqual(loadFavorites(storage).slugs, [first, second]);
assert.equal(storage.getItem('another-feature'), 'preserve');

const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
assert.deepEqual(loadFavorites(blocked), { slugs: [], available: false });
assert.equal(setFavorite(blocked, first, true).saved, false);
assert.equal(setFavorite(null, first, true).saved, false);
const full = { getItem: () => JSON.stringify([first]), setItem: () => { throw new Error('QuotaExceeded'); } };
assert.deepEqual(setFavorite(full, second, true), { slugs: [first], saved: false });

const entries = [
  { slug: first, title: 'Primeiro Domingo', ano: 'A', estacao: 'Advento' },
  { slug: second, title: 'Pentecostes', ano: 'B', estacao: 'Páscoa' },
];
assert.deepEqual(filterFavoriteEntries(entries, [second, first]).map((item) => item.slug), [first, second]);
assert.deepEqual(filterFavoriteEntries(entries, [first, second], { ano: 'B' }).map((item) => item.slug), [second]);
assert.deepEqual(filterFavoriteEntries(entries, [first, second], { query: 'pascoa' }).map((item) => item.slug), [second]);
assert.deepEqual(filterFavoriteEntries(entries, [first], { query: 'inexistente' }), []);
assert.deepEqual(filterFavoriteEntries(entries, ['ano-c/advento/removido']), []);

console.log('favorites tests passed');
