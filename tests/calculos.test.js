import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DRILL_KINDS } from '../src/engine/drills/index.js';
import { seeded } from '../src/engine/drills/random.js';
import { TEMAS_CALCULO, parseTemas, registrar, siguienteKind, temaDeKind } from '../src/engine/drills/calculos.js';

test('cálculos: cada tipo existe y está en un solo tema', () => {
  const vistos = new Set();
  for (const t of TEMAS_CALCULO) {
    assert.ok(t.kinds.length, t.id);
    for (const k of t.kinds) {
      assert.ok(DRILL_KINDS[k], `${t.id}: no existe el tipo ${k}`);
      assert.ok(!vistos.has(k), `${k} repetido`);
      vistos.add(k);
      assert.equal(temaDeKind(k), t);
    }
  }
});

test('cálculos: parseTemas', () => {
  assert.deepEqual(parseTemas('raid,bases').map((t) => t.id), ['bases', 'raid']);
  assert.equal(parseTemas('todo').length, TEMAS_CALCULO.length);
  assert.equal(parseTemas('nada').length, TEMAS_CALCULO.length);
  assert.equal(parseTemas('raid,nada').length, 1);
});

test('cálculos: registrar suma 2 por fallo y resta 1 por acierto, sin bajar de 0', () => {
  let p = registrar({}, 'raid', false);
  assert.equal(p.raid, 2);
  p = registrar(p, 'raid', true);
  assert.equal(p.raid, 1);
  p = registrar(registrar(p, 'raid', true), 'raid', true);
  assert.equal(p.raid, 0);
});

test('cálculos: no repite tipo y solo elige de los temas dados', () => {
  const rng = seeded(7);
  const temas = parseTemas('bases,raid');
  let ultimo = null;
  for (let i = 0; i < 500; i++) {
    const k = siguienteKind(temas, {}, ultimo, rng);
    assert.notEqual(k, ultimo);
    assert.ok(['bases', 'raid'].includes(temaDeKind(k).id));
    ultimo = k;
  }
  // Con un único tipo no hay alternativa: se repite.
  assert.equal(siguienteKind(parseTemas('raid'), {}, 'raid', rng), 'raid');
});

test('cálculos: los temas pesan igual y lo fallado sale más', () => {
  const rng = seeded(3);
  const cuenta = (pendiente) => {
    const n = {};
    for (let i = 0; i < 20000; i++) {
      const k = siguienteKind(TEMAS_CALCULO, pendiente, null, rng);
      n[k] = (n[k] ?? 0) + 1;
    }
    return n;
  };
  const base = cuenta({});
  const subredes = TEMAS_CALCULO.find((t) => t.id === 'subredes').kinds.reduce((s, k) => s + (base[k] ?? 0), 0);
  // Ocho temas: cada uno ronda 1/8 aunque subredes tenga siete tipos.
  assert.ok(Math.abs(subredes / 20000 - 1 / 8) < 0.02, `subredes: ${subredes}`);
  assert.ok(Math.abs(base.raid / 20000 - 1 / 8) < 0.02, `raid: ${base.raid}`);
  const fallado = cuenta({ raid: 4 });
  assert.ok(fallado.raid > base.raid * 2.5, `raid fallado: ${fallado.raid} frente a ${base.raid}`);
});
