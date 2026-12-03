import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizar, esCodigo, formatear, describirDispositivo, pedir } from '../src/utils/acceso.js';
import { SERVIDOR } from '../src/data/servidor.js';

test('el código vale escrito de cualquier forma', () => {
  assert.equal(normalizar(' tai-abcd efgh '), 'TAIABCDEFGH');
  assert.equal(formatear('tai abcd-efgh'), 'TAI-ABCD-EFGH');
  assert.ok(esCodigo('tai abcd efgh'));
  assert.ok(!esCodigo('TAI-ABCD-EFG'));
  assert.ok(!esCodigo('XYZ-ABCD-EFGH'));
  assert.ok(!esCodigo(null));
});

test('el aviso describe el dispositivo sin datos personales', () => {
  assert.equal(describirDispositivo('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148'), 'iOS (móvil)');
  assert.equal(describirDispositivo('Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36'), 'Android (móvil)');
  assert.equal(describirDispositivo('Mozilla/5.0 (Linux; Android 13; SM-X200) Safari/537.36'), 'Android (tablet)');
  assert.equal(describirDispositivo('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15'), 'macOS (ordenador)');
  assert.equal(describirDispositivo('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0'), 'Windows (ordenador)');
  assert.equal(describirDispositivo(''), 'sistema desconocido (ordenador)');
});

test('las peticiones van como texto plano, sin consulta previa de CORS', async () => {
  let visto;
  const falso = async (url, opciones) => {
    visto = { url, opciones };
    return { ok: true, json: async () => ({ ok: true }) };
  };
  assert.deepEqual(await pedir('https://x/exec', { accion: 'leer', codigo: 'TAI-ABCD-EFGH' }, falso), { ok: true });
  assert.equal(visto.opciones.method, 'POST');
  assert.equal(visto.opciones.headers, undefined, 'sin cabeceras: Content-Type text/plain');
  assert.equal(typeof visto.opciones.body, 'string');
  await assert.rejects(pedir('https://x/exec', {}, async () => ({ ok: false, status: 500 })));
});

test('la URL del servidor, si está, es la de una aplicación web de Apps Script', () => {
  if (SERVIDOR) assert.match(SERVIDOR, /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/);
});
