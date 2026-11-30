import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIGLAS, partirSiglas } from '../src/data/siglas.js';

const siglas = (t) => partirSiglas(t).filter((x) => typeof x !== 'string').map((x) => x.sigla);

test('cada sigla tiene nombre y explicación', () => {
  for (const [k, v] of Object.entries(SIGLAS)) {
    assert.ok(Array.isArray(v) && v.length === 2, k);
    assert.ok(v[0].trim() && v[1].trim(), k);
    assert.match(v[1], /[.)…]$/, `${k}: la explicación acaba en punto`);
  }
});

test('el texto se reconstruye entero', () => {
  const t = 'Un HDD de 7200 rpm, la IP 10.0.0.1 y TCP/IP (ver la CE).';
  assert.equal(partirSiglas(t).map((x) => (typeof x === 'string' ? x : x.sigla)).join(''), t);
});

test('distingue mayúsculas y minúsculas', () => {
  assert.deepEqual(siglas('un disco de 7200 rpm'), ['rpm']);
  assert.deepEqual(siglas('paquetes RPM'), ['RPM']);
  assert.deepEqual(siglas('el fichero .rpm'), [], 'la extensión no cuenta');
});

test('no salta dentro de otras palabras', () => {
  assert.deepEqual(siglas('IPv6 e IP'), ['IPv6', 'IP']);
  assert.deepEqual(siglas('un ZIP, la ESO, IPsec'), []);
  assert.deepEqual(siglas('RD203'), []);
});

test('las siglas largas ganan a las cortas', () => {
  assert.deepEqual(siglas('HTTPS y HTTP'), ['HTTPS', 'HTTP']);
  assert.deepEqual(siglas('CSMA/CD y CSMA/CA'), ['CSMA/CD', 'CSMA/CA']);
  assert.deepEqual(siglas('CCN-CERT y CERT'), ['CCN-CERT', 'CERT']);
  assert.deepEqual(siglas('POP3S y POP3'), ['POP3S', 'POP3']);
  assert.deepEqual(siglas('AD DS'), ['AD DS']);
});

test('expresiones que no son la sigla corta', () => {
  assert.deepEqual(siglas('el marcado CE y la CE'), ['marcado CE', 'CE']);
  assert.deepEqual(siglas('de EE. UU. y Jakarta EE'), ['EE. UU.', 'EE']);
});

test('siglas seguidas y con tildes alrededor', () => {
  assert.deepEqual(siglas('TCP UDP'), ['TCP', 'UDP']);
  assert.deepEqual(siglas('la DEHú y DNIe'), ['DEHú', 'DNIe']);
  assert.deepEqual(siglas('ÁRAM'), [], 'pegada a una letra con tilde');
});
