import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildResumen, serializar, FICHERO } from '../scripts/resumen.js';

test('src/data/resumen.json está al día (si falla: npm run resumen)', () => {
  assert.equal(readFileSync(FICHERO, 'utf8'), serializar(buildResumen()));
});

test('el resumen cuenta todas las preguntas oficiales', () => {
  const { preguntas, rutas } = buildResumen();
  assert.ok(preguntas > 600, `solo ${preguntas} preguntas: ¿ha cambiado data/exams/index.js?`);
  assert.ok(rutas.some((r) => r.lecciones.length));
});
