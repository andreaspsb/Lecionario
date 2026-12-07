import * as assert from 'node:assert/strict';
import { getPrintSection, canPrintSections } from '../src/lib/readingPrint';

assert.equal(getPrintSection('H1', 'Título', 'intro'), 'intro');
assert.equal(getPrintSection('H2', 'Leituras', 'intro'), 'readings');
assert.equal(getPrintSection('TABLE', '', 'readings'), 'readings');
assert.equal(getPrintSection('H2', 'Reflexão', 'readings'), 'reflection');
assert.equal(getPrintSection('H3', 'Oração Final', 'reflection'), 'reflection');
assert.equal(getPrintSection('BLOCKQUOTE', 'Amém.', 'reflection'), 'reflection');
assert.equal(getPrintSection('H2', 'Outra seção', 'reflection'), 'intro');
assert.equal(canPrintSections(true, false), true);
assert.equal(canPrintSections(false, true), true);
assert.equal(canPrintSections(false, false), false);

console.log('reading print tests passed');
