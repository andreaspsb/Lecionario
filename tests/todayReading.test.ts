import * as assert from 'node:assert/strict';
import fs from 'node:fs';
import { getTodayReading } from '../src/lib/todayReading';
import { parseSumarioLinks } from '../src/lib/sumarioParser';
import { toIsoDate } from '../src/lib/localDate';

const links = parseSumarioLinks();
const beforeMidnight = getTodayReading(links, new Date('2026-12-08T02:59:59Z'));
const atMidnight = getTodayReading(links, new Date('2026-12-08T03:00:00Z'));
const morning = getTodayReading(links, new Date('2026-12-08T11:00:00Z'));
assert.equal(beforeMidnight?.slug, 'ano-b/advento/semana-2-segunda');
assert.equal(atMidnight?.slug, 'ano-b/advento/semana-2-terca');
assert.equal(morning?.slug, atMidnight?.slug);
assert.equal(toIsoDate(morning!.date), '2026-12-08');
assert.equal(getTodayReading([], new Date('2026-12-08T11:00:00Z')), null);

for (const page of ['hoje', 'lecionario']) {
  const source = fs.readFileSync(`src/pages/${page}.astro`, 'utf8');
  const frontmatter = source.split('---')[1];
  assert.ok(!frontmatter.includes('getTodayInAppTimeZone()'), `${page}: today must not be frozen at build time`);
  assert.ok(source.includes('getTodayReading('), `${page}: resolve today in the browser`);
  assert.ok(!source.includes('http-equiv="refresh"'), `${page}: no build-time redirect`);
}

console.log('today reading tests passed');
