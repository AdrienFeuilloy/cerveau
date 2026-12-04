// Test du rythme perso du récap : node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const code = src.slice(src.indexOf("const SEM2 ="), src.indexOf('// « Récap du jour »'));
const { travailDuJour, joursAvantBain } = new Function(`${code}; return { travailDuJour, joursAvantBain };`)();

test('semaine 2 (du 30/11) : mardi 8h45, mercredi off, vendredi 9h-12h15', () => {
  assert.deepEqual(travailDuJour('2026-12-01'), ['8h45', '12h15']);
  assert.deepEqual(travailDuJour('2026-12-02'), { off: true });
  assert.deepEqual(travailDuJour('2026-12-04'), ['9h', '12h15']);
});
test('semaine 1 (du 07/12) : mercredi 9h-12h15, vendredi 9h-12h ; semaine 2 revient le 14/12', () => {
  assert.deepEqual(travailDuJour('2026-12-09'), ['9h', '12h15']);
  assert.deepEqual(travailDuJour('2026-12-11'), ['9h', '12h']);
  assert.deepEqual(travailDuJour('2026-12-16'), { off: true });
  assert.deepEqual(travailDuJour('2026-11-25'), ['9h', '12h15']); // avant la date de référence : semaine 1
});
test('week-end : pas de travail', () => {
  assert.equal(travailDuJour('2026-12-05'), null);
  assert.equal(travailDuJour('2026-12-06'), null);
});
test('bain tous les 3 jours : dernier le 03/12, prochain le 06/12', () => {
  assert.equal(joursAvantBain('2026-12-03'), 0);
  assert.equal(joursAvantBain('2026-12-04'), 2);
  assert.equal(joursAvantBain('2026-12-05'), 1);
  assert.equal(joursAvantBain('2026-12-06'), 0);
  assert.equal(joursAvantBain('2026-12-09'), 0);
  assert.equal(joursAvantBain('2026-12-01'), 2); // avant la référence : prochain bain le 03/12
});
