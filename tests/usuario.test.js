import { test } from 'node:test';
import assert from 'node:assert/strict';
import { usuario, limpiarNombre, MAX_NOMBRE } from '../src/utils/usuario.js';

test('sin nombre se usa «alumno»', () => {
  assert.equal(usuario(undefined), 'alumno');
  assert.equal(usuario(''), 'alumno');
  assert.equal(usuario('   '), 'alumno');
  assert.equal(usuario('¡¿?!'), 'alumno');
});

test('el nombre se convierte en un usuario de Unix', () => {
  assert.equal(usuario('Juanjo'), 'juanjo');
  assert.equal(usuario('  José María  '), 'jose.maria');
  assert.equal(usuario('Núñez'), 'nunez');
  assert.equal(usuario('ana_2026'), 'ana_2026');
  assert.equal(usuario('-.Lucía.-'), 'lucia');
});

test('el nombre guardado no pasa del máximo', () => {
  assert.equal(limpiarNombre('x'.repeat(50)).length, MAX_NOMBRE);
  assert.equal(limpiarNombre(null), '');
});
