import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { sha256, normalizar, generarCodigo, hashCodigo, ALFABETO, describirDispositivo, mensajeAviso } from '../src/utils/acceso.js';
import { CODIGOS, CANAL_AVISOS } from '../src/data/codigos.js';

test('sha256 coincide con el de Node', () => {
  for (const s of ['', 'abc', 'ñandú €', 'x'.repeat(55), 'y'.repeat(56), 'z'.repeat(64), 'w'.repeat(1000)]) {
    assert.equal(sha256(s), createHash('sha256').update(s).digest('hex'), `falla con longitud ${s.length}`);
  }
});

test('el código vale escrito de cualquier forma', () => {
  assert.equal(normalizar(' tai-abcd efgh '), 'TAIABCDEFGH');
  assert.equal(hashCodigo('tai abcd-efgh'), hashCodigo('TAI-ABCD-EFGH'));
  assert.notEqual(hashCodigo('TAI-ABCD-EFGH'), hashCodigo('TAI-ABCD-EFGJ'));
});

test('los códigos generados tienen el formato esperado', () => {
  let i = 0;
  const codigo = generarCodigo((n) => i++ % n);
  assert.match(codigo, new RegExp(`^TAI-[${ALFABETO}]{4}-[${ALFABETO}]{4}$`));
});

test('el aviso describe el dispositivo sin datos personales', () => {
  assert.equal(describirDispositivo('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148'), 'iOS (móvil)');
  assert.equal(describirDispositivo('Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36'), 'Android (móvil)');
  assert.equal(describirDispositivo('Mozilla/5.0 (Linux; Android 13; SM-X200) Safari/537.36'), 'Android (tablet)');
  assert.equal(describirDispositivo('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15'), 'macOS (ordenador)');
  assert.equal(describirDispositivo('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0'), 'Windows (ordenador)');
  assert.equal(describirDispositivo(''), 'sistema desconocido (ordenador)');
  const m = mensajeAviso(CANAL_AVISOS, 'reserva-01', 'iOS (móvil)');
  assert.equal(m.topic, CANAL_AVISOS);
  assert.equal(m.message, 'reserva-01 ha entrado desde iOS (móvil)');
  assert.match(CANAL_AVISOS, /^[A-Za-z0-9_-]{1,64}$/);
});

test('la lista de códigos es válida y sin repetidos', () => {
  for (const c of CODIGOS) {
    assert.match(c.hash, /^[0-9a-f]{64}$/);
    assert.ok(c.nota?.trim(), 'cada código lleva su nota');
  }
  assert.equal(new Set(CODIGOS.map((c) => c.hash)).size, CODIGOS.length);
});
