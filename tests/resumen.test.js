import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildResumen, serializar, FICHERO, buildCatalogo, serializarCatalogo, FICHERO_CATALOGO } from '../scripts/resumen.js';
import { ALL_LESSONS, cargarTodas } from '../src/lessons/index.js';

test('src/data/resumen.json está al día (si falla: npm run resumen)', () => {
  assert.equal(readFileSync(FICHERO, 'utf8'), serializar(buildResumen()));
});

test('src/lessons/catalogo.js está al día (si falla: npm run resumen)', () => {
  assert.equal(readFileSync(FICHERO_CATALOGO, 'utf8'), serializarCatalogo(buildCatalogo()));
});

test('el catálogo y las lecciones completas coinciden', async () => {
  const completas = await cargarTodas();
  assert.deepEqual(
    ALL_LESSONS.map((l) => [l.trackId, l.id, l.title, l.type]),
    completas.map((l) => [l.trackId, l.id, l.title, l.type]),
  );
});

test('el resumen cuenta todas las preguntas oficiales', () => {
  const { preguntas, rutas } = buildResumen();
  assert.ok(preguntas > 600, `solo ${preguntas} preguntas: ¿ha cambiado data/exams/index.js?`);
  assert.ok(rutas.some((r) => r.lecciones.length));
});
