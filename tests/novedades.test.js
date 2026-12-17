import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOVEDADES, REVISADO, AMBITOS } from '../src/data/novedades.js';
import { findTema } from '../src/data/temario/index.js';

const ISO = /^\d{4}-\d{2}-\d{2}$/;

test('novedades: cada entrada está completa y enlaza a fichas que existen', () => {
  assert.match(REVISADO, ISO);
  const ambitos = new Set(AMBITOS.map(([id]) => id));
  const titulos = new Set();
  for (const n of NOVEDADES) {
    assert.match(n.fecha, ISO, n.titulo);
    assert.ok(n.fecha <= REVISADO, `${n.titulo}: posterior a la revisión`);
    assert.ok(ambitos.has(n.ambito), n.titulo);
    assert.ok(!titulos.has(n.titulo), `${n.titulo}: repetida`);
    titulos.add(n.titulo);
    assert.match(n.url, /^https:\/\//, n.titulo);
    assert.ok(n.norma.length > 10 && n.que.length >= 100 && n.examen.length >= 30, n.titulo);
    assert.ok(n.temas.length && n.temas.every((t) => findTema(t)), `${n.titulo}: tema inexistente`);
  }
});
