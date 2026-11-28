import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearIndice, buscar, resaltar, palabras, trozo, limpiar } from '../src/engine/buscar.js';
import { TEMAS } from '../src/data/temario/index.js';
import { cargarTodas } from '../src/lessons/index.js';

// Las lecciones completas (el catálogo de lessons/index.js solo trae títulos).
const ALL_LESSONS = await cargarTodas();

const doc = (id, title, body = '', kind = 'ficha') => ({ kind, id, title, fields: [[body, 1]] });

test('sin tildes ni mayúsculas, y con todas las palabras', () => {
  const idx = crearIndice([doc('a', 'Protección de datos', 'El RGPD y la LOPDGDD.'), doc('b', 'Redes', 'Protección perimetral con cortafuegos.')]);
  assert.deepEqual(buscar(idx, 'PROTECCION').map((r) => r.doc.id), ['a', 'b'], 'el título pesa más que el cuerpo');
  assert.deepEqual(buscar(idx, 'proteccion datos').map((r) => r.doc.id), ['a']);
  assert.deepEqual(buscar(idx, 'lopdgdd').map((r) => r.doc.id), ['a']);
  assert.deepEqual(buscar(idx, 'kubernetes'), []);
  assert.deepEqual(buscar(idx, '   '), []);
});

test('una palabra entera puntúa más que un trozo de otra', () => {
  const idx = crearIndice([doc('trozo', 'Redistribución'), doc('entera', 'Red local')]);
  assert.equal(buscar(idx, 'red')[0].doc.id, 'entera');
});

test('el trozo muestra dónde aparece y sin Markdown', () => {
  const largo = `${'relleno '.repeat(40)}el comando **chmod 755** da permisos ${'más texto '.repeat(40)}`;
  const [r] = buscar(crearIndice([doc('x', 'Permisos', largo)]), 'chmod');
  assert.match(r.snippet, /chmod 755/);
  assert.ok(!r.snippet.includes('**'));
  assert.ok(r.snippet.startsWith('…') && r.snippet.endsWith('…'));
  assert.ok(r.snippet.length < 200);
  assert.equal(trozo('corto', 0), 'corto');
  assert.equal(limpiar('## Título\n- **uno** y `dos`'), 'Título - uno y dos');
});

test('resalta las palabras buscadas respetando las tildes del original', () => {
  const partes = resaltar('La Enseñanza pública', 'ensenanza');
  assert.deepEqual(partes, [
    { text: 'La ', hit: false },
    { text: 'Enseñanza', hit: true },
    { text: ' pública', hit: false },
  ]);
  assert.deepEqual(palabras('¿Qué es IPv6? a /26'), ['ipv6', '26']);
  assert.deepEqual(palabras('protección de datos'), ['proteccion', 'datos'], 'sin palabras vacías');
  assert.deepEqual(palabras('de la'), ['de', 'la'], 'salvo que no haya otras');
});

test('encuentra fichas y lecciones reales', () => {
  const idx = crearIndice([
    ...TEMAS.map((t) => ({ kind: 'ficha', id: t.id, title: t.short, fields: [[t.title, 2], [t.body, 1]] })),
    ...ALL_LESSONS.map((l) => ({ kind: 'leccion', id: l.id, title: l.title, fields: [[l.summary, 2], [l.body, 1]] })),
  ]);
  const ids = (q) => buscar(idx, q).map((r) => r.doc.id);
  assert.ok(ids('constitucion').includes('B1T01'));
  assert.ok(ids('subnetting').some((id) => id.startsWith('rd-')), 'alguna lección de redes');
  const t0 = performance.now();
  for (const q of ['a', 'red', 'protección de datos', 'chmod 755', 'esquema nacional seguridad']) buscar(idx, q);
  assert.ok(performance.now() - t0 < 500, 'rápido para buscar en cada pulsación');
});
