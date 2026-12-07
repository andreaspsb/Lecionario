import * as assert from 'node:assert/strict';
import { getDiaLiturgico, calcularInicioAdvento, calcularPascoa } from '../src/lib/liturgicalCalendar';
import { getReadingForDateWithLinks } from '../src/lib/dateNavigationCore';
import { parseSumarioLinks } from '../src/lib/sumarioParser';

const links = parseSumarioLinks();
const known = new Set(links.map((link) => link.slug));
assert.deepEqual(
  [calcularInicioAdvento(2022).getMonth(), calcularInicioAdvento(2022).getDate()],
  [10, 27],
);
const cases: [number, number, number, string][] = [
  [2025, 1, 5, 'ano-c/natal/02-domingo'],
  [2026, 1, 4, 'ano-a/natal/02-domingo'],
  [2027, 1, 3, 'ano-b/natal/02-domingo'],
  [2022, 12, 25, 'ano-a/natal/00c-natividade-proprio3'],
  [2023, 1, 1, 'ano-a/natal/01-domingo'],
  [2026, 1, 6, 'ano-a/epifania/00-epifania'],
  [2019, 1, 6, 'ano-c/epifania/00-epifania'],
  [2019, 1, 13, 'ano-c/epifania/01-domingo'],
  [2025, 3, 2, 'ano-c/epifania/transfiguracao'],
  [2026, 2, 15, 'ano-a/epifania/transfiguracao'],
  [2027, 2, 7, 'ano-b/epifania/transfiguracao'],
  [2028, 2, 27, 'ano-c/epifania/transfiguracao'],
  [2025, 6, 22, 'ano-c/tempo-comum/prop07-domingo'],
  [2025, 11, 23, 'ano-c/tempo-comum/prop29-domingo'],
  [2026, 6, 14, 'ano-a/tempo-comum/prop06-domingo'],
  [2027, 5, 30, 'ano-b/tempo-comum/prop04-domingo'],
  [2027, 11, 21, 'ano-b/tempo-comum/prop29-domingo'],
];
for (const [year, month, day, expected] of cases) {
  const date = new Date(year, month - 1, day);
  assert.equal(getDiaLiturgico(date)?.arquivo, `${expected}.md`, `${year}-${month}-${day}`);
  assert.equal(known.has(expected), true, expected);
  assert.equal(getReadingForDateWithLinks(date, links)?.slug, expected);
}

let total = 0;
for (let year = 2025; year <= 2028; year++) {
  const lastSunday = calcularInicioAdvento(year);
  lastSunday.setDate(lastSunday.getDate() - 7);
  const trinity = calcularPascoa(year);
  trinity.setDate(trinity.getDate() + 56);
  for (const date = new Date(year, 0, 1); date.getFullYear() === year; date.setDate(date.getDate() + 1)) {
    const reading = getReadingForDateWithLinks(date, links);
    assert.ok(reading && known.has(reading.slug), `Missing reading: ${year}-${date.getMonth() + 1}-${date.getDate()}`);
    if (date.getDay() === 0 && date > trinity && date <= lastSunday) {
      const weeksBeforeLast = (Date.UTC(year, lastSunday.getMonth(), lastSunday.getDate()) - Date.UTC(year, date.getMonth(), date.getDate())) / 604800000;
      const expected = `prop${String(29 - weeksBeforeLast).padStart(2, '0')}-domingo`;
      assert.ok(reading.slug.endsWith(`/${expected}`), `Wrong proper: ${year}-${date.getMonth() + 1}-${date.getDate()}`);
    }
    total++;
  }
}
assert.equal(total, 1461);
assert.equal(getReadingForDateWithLinks(new Date(2026, 4, 24), []), null);

console.log('calendar resolution tests passed (1461 civil dates)');
