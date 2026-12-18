import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fusionar, iguales, estable, empaquetar, desempaquetar } from '../src/utils/sincronizacion.js';
import { BACKUP_KEYS } from '../src/utils/backup.js';

const vacio = () => ({
  lessons: {},
  answers: {},
  attempts: [],
  settings: { penalty: 1 / 3, simulacroMin: 120, supuestoMin: 30, examDate: null, nombre: '' },
  badges: {},
  streak: { current: 0, best: 0 },
  days: [],
  cards: {},
  road: { cleared: 0, fails: {} },
  roadLoco: { cleared: 0, fails: {} },
  welcomed: false,
  nombrePedido: false,
  guia: {},
  sesion: null,
});
const copia = (state, cambio = 0, extra = {}, reinicio = 0) => ({ state: { ...vacio(), ...state }, extra, cambio, reinicio });

test('fusionar no pierde lo hecho en ninguno de los dos dispositivos', () => {
  const movil = copia(
    {
      lessons: { a: { done: true, at: 10 }, c: { objectives: [true, false, false] } },
      answers: { p1: { ok: 1, ko: 0, last: 'ok', at: 100 }, p2: { ok: 0, ko: 1, last: 'ko', at: 50 } },
      attempts: [{ at: 300, kind: 'simulacro', net: 40 }],
      badges: { primera: 10 },
      streak: { current: 3, best: 3 },
      days: ['2026-12-01', '2026-12-03'],
      cards: { t1: { box: 2, due: '2026-12-05', ok: 2, ko: 0 } },
      road: { cleared: 2, fails: {} },
      guia: { examen: true, supuesto: null },
      welcomed: true,
    },
    1000,
  );
  const ordenador = copia(
    {
      lessons: { b: { done: true, at: 20 }, c: { objectives: [false, false, true] } },
      answers: { p2: { ok: 1, ko: 1, last: 'ok', at: 200 }, p3: { ok: 1, ko: 0, last: 'ok', at: 60 } },
      attempts: [{ at: 200, kind: 'supuesto', net: 15 }],
      badges: { primera: 5, racha: 30 },
      streak: { current: 1, best: 7 },
      days: ['2026-12-02', '2026-12-03'],
      cards: { t1: { box: 1, due: '2026-12-04', ok: 1, ko: 0 } },
      road: { cleared: 1, fails: { x: 2 } },
      guia: { supuesto: 'sistemas' },
      settings: { penalty: 1 / 3, simulacroMin: 120, supuestoMin: 30, examDate: '2027-05-01', nombre: 'Ana' },
    },
    2000,
  );
  const f = fusionar(movil, ordenador);
  assert.deepEqual(Object.keys(f.state).sort(), [...BACKUP_KEYS].sort());
  assert.deepEqual(Object.keys(f.state.lessons).sort(), ['a', 'b', 'c']);
  assert.deepEqual(f.state.lessons.c.objectives, [true, false, true]);
  assert.equal(f.state.answers.p2.at, 200, 'la respuesta más reciente');
  assert.deepEqual(Object.keys(f.state.answers).sort(), ['p1', 'p2', 'p3']);
  assert.deepEqual(
    f.state.attempts.map((x) => x.at),
    [300, 200],
  );
  assert.deepEqual(f.state.badges, { primera: 5, racha: 30 });
  assert.deepEqual(f.state.streak, { current: 1, best: 7 }, 'la racha actual del más reciente, la mejor de los dos');
  assert.deepEqual(f.state.days, ['2026-12-01', '2026-12-02', '2026-12-03']);
  assert.equal(f.state.cards.t1.box, 2, 'la tarjeta más repasada');
  assert.equal(f.state.road.cleared, 2);
  // Una vuelta más pesa más que ir más adelantado en la vuelta actual.
  const otraVuelta = copia({ road: { cleared: 0, fails: {}, vueltas: 1 } }, 3000);
  assert.deepEqual(fusionar(movil, otraVuelta).state.road, { cleared: 0, fails: {}, vueltas: 1 });
  assert.deepEqual(fusionar(otraVuelta, movil).state.road, { cleared: 0, fails: {}, vueltas: 1 });
  assert.deepEqual(f.state.guia, { examen: true, supuesto: 'sistemas' });
  assert.equal(f.state.settings.nombre, 'Ana');
  assert.equal(f.state.welcomed, true);
  assert.equal(f.cambio, 2000);
});

test('fusionar da lo mismo en cualquier orden y es estable', () => {
  const a = copia({ answers: { p: { ok: 1, ko: 0, at: 1 } }, days: ['2026-12-01'] }, 5, { 'taiplay:editor': 'a' });
  const b = copia({ answers: { q: { ok: 0, ko: 1, at: 2 } }, days: ['2026-12-02'] }, 9, { 'taiplay:editor': 'b' });
  const ab = fusionar(a, b);
  assert.ok(iguales(ab, fusionar(b, a)));
  assert.ok(iguales(fusionar(ab, ab), ab), 'fusionar con lo ya fusionado no cambia nada');
  assert.ok(iguales(fusionar(ab, a), ab));
  assert.equal(ab.extra['taiplay:editor'], 'b', 'los extras, del más reciente');
});

test('el borrado más reciente gana entero', () => {
  const borrado = copia({}, 50, {}, 50);
  const viejo = copia({ answers: { p: { ok: 1, ko: 0, at: 40 } }, days: ['2026-12-01'] }, 40);
  assert.deepEqual(fusionar(viejo, borrado), borrado);
  assert.deepEqual(fusionar(borrado, viejo), borrado);
  // Lo estudiado después del borrado, con el mismo reinicio, se fusiona.
  const despues = copia({ answers: { q: { ok: 1, ko: 0, at: 60 } } }, 60, {}, 50);
  assert.deepEqual(Object.keys(fusionar(borrado, despues).state.answers), ['q']);
});

test('iguales no depende del orden de las claves', () => {
  assert.equal(estable({ b: 1, a: [{ y: 2, x: 1 }] }), estable({ a: [{ x: 1, y: 2 }], b: 1 }));
  assert.ok(iguales(copia({ answers: { p: { ok: 1, at: 1 } } }, 1), copia({ answers: { p: { at: 1, ok: 1 } } }, 999)));
  assert.ok(!iguales(copia({}, 1, {}, 0), copia({}, 1, {}, 5)));
});

test('lo que se guarda en el servidor es una copia de seguridad importable', () => {
  const c = copia({ answers: { p: { ok: 1, ko: 0, at: 1 } } }, 123, { 'taiplay:editor': 'x' }, 45);
  const texto = empaquetar(c, 4, new Date('2026-12-03T10:00:00Z'));
  const d = desempaquetar(texto);
  assert.equal(JSON.parse(texto).app, 'taiplay');
  assert.equal(d.version, 4);
  assert.deepEqual(d.state.answers, c.state.answers);
  assert.deepEqual(d.extra, c.extra);
  assert.equal(d.cambio, 123);
  assert.equal(d.reinicio, 45);
  assert.throws(() => desempaquetar('{"app":"otra"}'));
});
