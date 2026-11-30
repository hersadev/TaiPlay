import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { estaEmpezando, primerosPasos, PRIMEROS_PASOS, BLOQUEADAS } from '../src/engine/desbloqueo.js';

const RESUMEN = JSON.parse(readFileSync(new URL('../src/data/resumen.json', import.meta.url), 'utf8'));
const LECCIONES = RESUMEN.rutas.flatMap((t) => t.lecciones.map((l) => l.id));
const vacio = { lessons: {}, answers: {} };
const hechas = (ids) => Object.fromEntries(ids.map((id) => [id, { done: true }]));
const respuestas = (n, prefijo = 'q') => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${prefijo}${i}`, { ok: 1, ko: 0, last: 'ok' }]));

test('quien llega sin progreso está empezando', () => {
  assert.equal(estaEmpezando(vacio, RESUMEN), true);
  assert.deepEqual(primerosPasos(vacio, RESUMEN), { lecciones: 0, preguntas: 0 });
});

test('se desbloquea al completar las lecciones del primer paso', () => {
  const casi = { ...vacio, lessons: hechas(LECCIONES.slice(0, PRIMEROS_PASOS.lecciones - 1)) };
  assert.equal(estaEmpezando(casi, RESUMEN), true);
  const ya = { ...vacio, lessons: hechas(LECCIONES.slice(0, PRIMEROS_PASOS.lecciones)) };
  assert.equal(estaEmpezando(ya, RESUMEN), false);
});

test('se desbloquea al responder las preguntas del primer paso', () => {
  assert.equal(estaEmpezando({ ...vacio, answers: respuestas(PRIMEROS_PASOS.preguntas - 1) }, RESUMEN), true);
  assert.equal(estaEmpezando({ ...vacio, answers: respuestas(PRIMEROS_PASOS.preguntas) }, RESUMEN), false);
});

test('no cuentan las fichas del temario, las lecciones a medias ni las preguntas propias', () => {
  const progreso = {
    lessons: { B1T01: { done: true }, B2T03: { done: true }, [LECCIONES[0]]: { done: false, objectives: [true] } },
    answers: respuestas(50, 'tp-'),
  };
  assert.equal(estaEmpezando(progreso, RESUMEN), true);
});

test('los apartados con candado existen en el menú', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  for (const s of BLOQUEADAS) assert.match(app, new RegExp(`\\['${s}',`), s);
});
