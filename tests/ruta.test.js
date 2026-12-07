import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rutaRecomendada, FICHAS, SUPUESTOS, META } from '../src/engine/ruta.js';
import { TEMAS } from '../src/data/temario/index.js';
import { TRACKS } from '../src/lessons/index.js';

const RESUMEN = JSON.parse(readFileSync(new URL('../src/data/resumen.json', import.meta.url), 'utf8'));
const BASE = { rutas: RESUMEN.rutas, jugables: RESUMEN.jugables, lessons: {}, answers: {}, cards: {}, attempts: [], settings: {}, guia: {} };
const ruta = (extra = {}) => rutaRecomendada({ ...BASE, ...extra });
const paso = (r, id) => r.etapas.flatMap((e) => e.steps).find((s) => s.id === id);
const rutasDe = (r, etapa) => r.etapas.find((e) => e.id === etapa).steps.filter((s) => s.id.startsWith('ruta-')).map((s) => s.id.slice(5));
const todasLasRutas = (r) => r.etapas.flatMap((e) => e.steps).filter((s) => s.id.startsWith('ruta-')).map((s) => s.id.slice(5));
const hechas = (ids) => Object.fromEntries(ids.map((id) => [id, { done: true }]));

test('las fichas de la ruta son las 34 del temario', () => {
  assert.deepEqual(FICHAS, TEMAS.map((t) => t.id));
});

// Legislación entra por sus propios pasos: las tarjetas y los cuatro tests.
test('la ruta pasa por todas las rutas de Aprende una sola vez, elija el supuesto que elija', () => {
  const ids = TRACKS.map((t) => t.id).filter((id) => id !== 'legislacion').sort();
  for (const supuesto of [undefined, 'desarrollo', 'sistemas']) {
    const r = ruta({ guia: { supuesto } });
    assert.deepEqual([...todasLasRutas(r)].sort(), ids, `supuesto ${supuesto}`);
  }
});

test('las lecciones y los tests de legislación de la ruta existen', () => {
  const legislacion = TRACKS.find((t) => t.id === 'legislacion').lessons.map((l) => l.id);
  const r = ruta({ lessons: hechas(legislacion) });
  assert.equal(paso(r, 'tests-legislacion').done, true);
  assert.equal(paso(r, 'lecciones-b1').done, true);
  assert.deepEqual(paso(ruta(), 'lecciones-b1').link, { path: 'aprende/legislacion/lg-constitucion' });
});

test('quien llega empieza por entender el examen; la fecha no atasca el siguiente paso', () => {
  const r = ruta();
  assert.equal(r.hechos, 0);
  assert.equal(r.siguiente.id, 'examen');
  const leida = ruta({ guia: { examen: true } });
  assert.equal(leida.siguiente.id, 'ruta-fundamentos');
  assert.deepEqual(leida.siguiente.link, { path: 'aprende/fundamentos/f-ordenador' });
  assert.equal(paso(leida, 'fecha').done, false);
  assert.equal(ruta({ guia: { examen: true }, settings: { examDate: '2027-05-22' } }).hechos, 2);
});

test('un paso de ruta enlaza con la primera lección que falta', () => {
  const r = ruta({ lessons: hechas(['f-ordenador', 'f-numeracion']) });
  const p = paso(r, 'ruta-fundamentos');
  assert.deepEqual(p.progress, { n: 2, total: 11 });
  assert.equal(p.action, 'Seguir');
  assert.deepEqual(p.link, { path: 'aprende/fundamentos/f-arquitectura' });
});

test('al elegir supuesto, sus rutas van antes y las del otro pasan al resto', () => {
  const sin = ruta();
  assert.deepEqual(rutasDe(sin, 'resto'), ['ia']);
  const dev = ruta({ guia: { supuesto: 'desarrollo' } });
  assert.deepEqual(rutasDe(dev, 'supuesto'), SUPUESTOS.desarrollo.rutas);
  assert.deepEqual(rutasDe(dev, 'resto'), ['seguridad', 'windows', 'docker', 'ia']);
  const sis = ruta({ guia: { supuesto: 'sistemas' } });
  assert.deepEqual(rutasDe(sis, 'resto'), ['web', 'jakarta', 'git', 'ia']);
  assert.equal(paso(sis, 'elegir').done, true);
});

test('probar los supuestos cuenta las preguntas de cada tipo, sin las propias', () => {
  const answers = {
    ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`tai2024A-S1-${i + 1}`, { last: i < 7 ? 'ok' : 'ko' }])),
    ...Object.fromEntries(Array.from({ length: 4 }, (_, i) => [`tai2025A-S2-${i + 1}`, { last: 'ok' }])),
    'tp-B1T01-1': { last: 'ok' },
  };
  const r = ruta({ answers });
  assert.deepEqual(paso(r, 'probar').progress, { n: META.probarSupuesto + 4, total: META.probarSupuesto * 2 });
  assert.deepEqual(paso(r, 'elegir').stats, { desarrollo: { n: 12, ok: 7 }, sistemas: { n: 4, ok: 4 } });
  assert.deepEqual(paso(r, 'preguntas').progress, { n: 16, total: RESUMEN.jugables });
});

test('los supuestos contra el reloj cuentan solo los del tipo elegido y una vez cada uno', () => {
  const sup = (title) => ({ kind: 'supuesto', title });
  const attempts = [
    sup('TAI 2024 · Supuesto I'),
    sup('TAI 2024 · Supuesto I'),
    sup('TAI 2025 · Supuesto I'),
    sup('TAI 2024 · Supuesto II'),
    { kind: 'simulacro', title: 'Simulacro · mezclado' },
  ];
  assert.equal(paso(ruta({ attempts, guia: { supuesto: 'desarrollo' } }), 'supuestos-reloj').progress.n, 2);
  assert.equal(paso(ruta({ attempts, guia: { supuesto: 'sistemas' } }), 'supuestos-reloj').progress.n, 1);
  assert.equal(paso(ruta({ attempts }), 'supuestos-reloj').progress.n, 3);
  assert.equal(paso(ruta({ attempts }), 'simulacros').progress.n, 1);
});

test('con todo hecho no queda siguiente paso', () => {
  const lessons = hechas([...TRACKS.flatMap((t) => t.lessons.map((l) => l.id)), ...FICHAS]);
  const answers = Object.fromEntries(Array.from({ length: RESUMEN.jugables }, (_, i) => [`x-${i}-S1-${i}-S2-`, { last: 'ok' }]));
  const cards = Object.fromEntries(Array.from({ length: META.tarjetas }, (_, i) => [`k${i}`, {}]));
  const attempts = [
    ...Array.from({ length: META.supuestos }, (_, i) => ({ kind: 'supuesto', title: `E${i} · Supuesto II` })),
    ...Array.from({ length: META.simulacros }, () => ({ kind: 'simulacro', title: 's' })),
  ];
  const r = ruta({ lessons, answers, cards, attempts, settings: { examDate: '2027-05-22' }, guia: { examen: true, supuesto: 'sistemas' } });
  assert.equal(r.siguiente, null);
  assert.equal(r.hechos, r.total);
  assert.ok(r.etapas.every((e) => e.done));
});
