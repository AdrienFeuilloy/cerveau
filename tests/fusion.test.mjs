// Test de la fusion de deux versions d'une note : node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const code = src.slice(src.indexOf('function merge3('), src.indexOf('async function pull('));
const merge3 = new Function(`${code}; return merge3;`)();

const base = '# Projet\n- [ ] confiture\n- [ ] insta\n\n## Notes\n- ancienne note';

test('une tâche cochée ici et une note changée ailleurs : les deux sont gardées', () => {
  const mine = base.replace('- [ ] confiture', '- [x] confiture ✅ 2026-11-29');
  const theirs = base.replace('- ancienne note', '- nouvelle note');
  assert.equal(merge3(base, mine, theirs), '# Projet\n- [x] confiture ✅ 2026-11-29\n- [ ] insta\n\n## Notes\n- nouvelle note');
});

test('deux lignes voisines changées chacune de son côté', () => {
  const mine = base.replace('- [ ] confiture', '- [x] confiture');
  const theirs = base.replace('- [ ] insta', '- [x] insta');
  assert.equal(merge3(base, mine, theirs), base.replace(/\[ \]/g, '[x]'));
});

test('ajouts à des endroits différents et même changement des deux côtés', () => {
  const mine = base.replace('# Projet', '# Projet\nintro') + '\n- ajout ici';
  const theirs = base.replace('- [ ] insta', '- [ ] insta\n- [ ] tri');
  assert.equal(merge3(base, mine, theirs), '# Projet\nintro\n- [ ] confiture\n- [ ] insta\n- [ ] tri\n\n## Notes\n- ancienne note\n- ajout ici');
  assert.equal(merge3(base, mine, mine), mine);
});

test('la même ligne changée différemment : pas de fusion', () => {
  assert.equal(merge3(base, base.replace('confiture', 'confiture de pomme'), base.replace('confiture', 'confiture de poire')), null);
  assert.equal(merge3(base, base + '\n- a', base + '\n- b'), null);
});
