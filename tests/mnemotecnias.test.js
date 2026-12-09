import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MNEMOTECNIAS, FICHAS, LECCIONES, TARJETAS as REGLAS_TARJETAS, mnemotecnia } from '../src/data/mnemotecnias/index.js';
import { PROPIAS } from '../src/data/propias/preguntas.js';
import { TEMAS } from '../src/data/temario/index.js';
import { TARJETAS } from '../src/data/legislacion/tarjetas.js';
import { INLINE } from '../src/utils/richtext.js';

// Todas las preguntas de test tienen su regla mnemotécnica para cuando se
// fallan: las del banco (oficiales y propias), las de los tests de las
// fichas y de las lecciones y las tarjetas que salen en los tests por tema.

const EXAMENES = ['tai2025A', 'tai2025X', 'tai2024A', 'tai2022', 'tai2019'].flatMap((id) => {
  const e = JSON.parse(readFileSync(new URL(`../src/data/exams/${id}.json`, import.meta.url)));
  return e.parts.flatMap((p) => p.questions);
});
const RUTAS = ['fundamentos', 'linux', 'windows', 'docker', 'redes', 'bbdd', 'programacion', 'jakarta', 'web', 'servicios', 'ia', 'git', 'seguridad', 'legislacion'];
const LESSONS = (await Promise.all(RUTAS.map((r) => import(`../src/lessons/${r}.js`).then((m) => m[r])))).flat();

const revisar = (donde, texto) => {
  assert.equal(typeof texto, 'string', `${donde}: sin regla`);
  assert.ok(texto.length >= 30 && texto.length <= 400, `${donde}: ${texto.length} caracteres`);
  // Sin asteriscos sueltos: toda la negrita y la cursiva se cierran.
  assert.ok(!texto.replace(INLINE, '').includes('*'), `${donde}: asterisco sin cerrar`);
};

test('cada pregunta del banco con respuesta tiene su regla, y no sobra ninguna', () => {
  const banco = [...EXAMENES, ...PROPIAS].filter((q) => q.answer && !q.annulled);
  const sinRegla = banco.filter((q) => !MNEMOTECNIAS[q.id]).map((q) => q.id);
  assert.deepEqual(sinRegla, [], 'preguntas del banco sin regla');
  const ids = new Set(banco.map((q) => q.id));
  assert.deepEqual(Object.keys(MNEMOTECNIAS).filter((id) => !ids.has(id)), [], 'reglas de preguntas que no existen');
  for (const [id, texto] of Object.entries(MNEMOTECNIAS)) revisar(id, texto);
});

test('cada pregunta del test de una ficha tiene su regla, en el mismo orden', () => {
  assert.deepEqual(Object.keys(FICHAS).sort(), TEMAS.filter((t) => t.quiz?.length).map((t) => t.id).sort());
  for (const t of TEMAS) {
    const reglas = FICHAS[t.id] ?? [];
    assert.equal(reglas.length, t.quiz?.length ?? 0, `${t.id}: ${reglas.length} reglas para ${t.quiz?.length ?? 0} preguntas`);
    reglas.forEach((r, i) => revisar(`ficha ${t.id} #${i}`, r));
  }
  assert.equal(mnemotecnia('ficha:B1T01:0'), FICHAS.B1T01[0]);
});

test('cada pregunta del test de una lección tiene su regla, en el mismo orden', () => {
  const conTest = LESSONS.filter((l) => l.quiz?.length);
  assert.deepEqual(Object.keys(LECCIONES).sort(), conTest.map((l) => l.id).sort());
  for (const l of conTest) {
    // Las oficiales metidas en un test usan la regla de su id.
    assert.ok(l.quiz.every((q) => !q.oficial), `${l.id}: pregunta oficial dentro del test`);
    assert.equal(LECCIONES[l.id].length, l.quiz.length, `${l.id}: ${LECCIONES[l.id].length} reglas para ${l.quiz.length} preguntas`);
    LECCIONES[l.id].forEach((r, i) => revisar(`lección ${l.id} #${i}`, r));
  }
});

test('cada tarjeta de Legislación tiene su regla para los tests por tema', () => {
  assert.deepEqual(Object.keys(REGLAS_TARJETAS).sort(), TARJETAS.map((c) => c.id).sort());
  for (const [id, texto] of Object.entries(REGLAS_TARJETAS)) revisar(`tarjeta ${id}`, texto);
  assert.equal(mnemotecnia(`tarjeta:${TARJETAS[0].id}`), REGLAS_TARJETAS[TARJETAS[0].id]);
});
