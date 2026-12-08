import * as assert from 'node:assert/strict';
import { harmonySections, getHarmonyNeighbors } from '../src/lib/harmony';
import { buildNaaLinks } from '../src/lib/bibleLinks';

assert.equal(harmonySections.length, 220);
assert.equal(new Set(harmonySections.map(s => s.id)).size, 220);
assert.equal(new Set(harmonySections.map(s => s.sourceHeading)).size, 220);
assert.equal(new Set(harmonySections.map(s => s.sourceNote)).size, 6);
assert.deepEqual(harmonySections[0].references, ['Lucas 1:1-4']);
assert.deepEqual(harmonySections[2].references, ['Mateus 1:1-17', 'Lucas 3:23-38']);
assert.deepEqual(harmonySections.at(-1)?.references, ['Marcos 16:19-20', 'Lucas 24:50-53', 'Atos 1:9-12']);
assert.equal(getHarmonyNeighbors('001').previous, null);
assert.equal(getHarmonyNeighbors('001').next?.id, '002');
assert.equal(getHarmonyNeighbors('220').next, null);
assert.equal(getHarmonyNeighbors('220').previous?.id, '219');
assert.deepEqual(getHarmonyNeighbors('unknown'), { previous: null, next: null });
for (const section of harmonySections) {
  assert.ok(section.title.trim());
  for (const reference of section.references) {
    assert.ok(buildNaaLinks(reference).length, `No NAA links for ${reference} in ${section.id}`);
  }
}
console.log('Harmony index tests passed');
