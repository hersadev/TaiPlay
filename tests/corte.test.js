import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CORTES, evaluarCortes, partesDe, transformada } from '../src/engine/corte.js';
import { scoreExam } from '../src/utils/scoring.js';

const por = (id) => (e) => e.corte.id === id;

test('la fórmula de transformación del INAP: el mínimo vale la mitad, el máximo todo', () => {
  assert.equal(transformada(24, 24, 80, 50), 25);
  assert.equal(transformada(80, 24, 80, 50), 50);
  assert.equal(transformada(12, 24, 80, 50), 12.5);
  assert.equal(transformada(-3, 24, 80, 50), 0);
  assert.equal(transformada(52, 24, 80, 50), 37.5); // 25 × (1 + 28/56)
});

test('convocatoria 2025: hay que superar las dos partes por separado', () => {
  const ok = evaluarCortes({ primera: { net: 47, total: 80 }, segunda: { net: 10, total: 20 } }).find(por('2025'));
  assert.equal(ok.aprueba, true);
  assert.equal(ok.max, 100);
  const falla = evaluarCortes({ primera: { net: 70, total: 80 }, segunda: { net: 9, total: 20 } }).find(por('2025'));
  assert.equal(falla.aprueba, false, 'un supuesto por debajo de 9,67 suspende aunque la primera parte sea muy buena');
  assert.ok(falla.nota > 50, 'la calificación suma las dos partes');
});

test('2023 y 2024: un mínimo conjunto, con el supuesto a 4 puntos por pregunta', () => {
  // 20 + 7 × 4 = 48: justo el mínimo, aunque la primera parte sola no llegaría.
  const e = evaluarCortes({ primera: { net: 20, total: 80 }, segunda: { net: 7, total: 20 } });
  assert.equal(e.find(por('2024')).aprueba, true);
  assert.equal(e.find(por('2024')).nota, 50);
  assert.equal(e.find(por('2025')).aprueba, false);
});

test('un supuesto suelto solo se compara con los modelos de partes separadas', () => {
  const e = evaluarCortes({ segunda: { net: 9, total: 20 } });
  assert.deepEqual(e.map((x) => x.corte.id), ['2025', '2019']);
  assert.deepEqual(e.map((x) => x.aprueba), [false, true]);
  assert.equal(e[0].max, 50);
});

test('partesDe toma la primera parte y el supuesto de scoreExam', () => {
  const qs = [
    ...Array.from({ length: 80 }, (_, i) => ({ id: `p${i}`, partId: 'primera', answer: 'a', topic: 'so' })),
    ...Array.from({ length: 20 }, (_, i) => ({ id: `s${i}`, partId: 'supuesto2', answer: 'a', topic: 'redes' })),
  ];
  const answers = Object.fromEntries(qs.map((q, i) => [q.id, i % 4 === 0 ? 'b' : 'a']));
  const p = partesDe(scoreExam(qs, answers, 1 / 3));
  assert.deepEqual(Object.keys(p), ['primera', 'segunda']);
  assert.equal(p.primera.total, 80);
  assert.equal(p.segunda.total, 20);
  assert.equal(p.primera.net, 60 - 20 / 3);
});

test('los cortes van del más reciente al más antiguo y tienen fuente', () => {
  assert.deepEqual(CORTES.map((c) => c.id), ['2025', '2024', '2023', '2019']);
  for (const c of CORTES) assert.match(c.fuente, /^https:\/\/sede\.inap\.gob\.es\//);
});

test('plaza: además de aprobar, llegar a la nota del último que entró', () => {
  // 2025: el último con plaza sacó 52,38. 40/80 y 12/20 aprueban, pero la
  // calificación (25 × (1 + 16/56) + 25 × (1 + 2,33/10,33) ≈ 62,8) da plaza.
  const buena = evaluarCortes({ primera: { net: 40, total: 80 }, segunda: { net: 12, total: 20 } }).find(por('2025'));
  assert.equal(buena.aprueba, true);
  assert.equal(buena.plaza, true);
  // Justo en el mínimo de las dos partes: 50 de 100, aprobado sin plaza.
  const justa = evaluarCortes({ primera: { net: 24, total: 80 }, segunda: { net: 9.67, total: 20 } }).find(por('2025'));
  assert.equal(justa.aprueba, true);
  assert.equal(justa.plaza, false);
  // En 2023 y 2024 entraron todos los aprobados: plaza = aprobar.
  for (const id of ['2024', '2023']) assert.equal(evaluarCortes({ primera: { net: 20, total: 80 }, segunda: { net: 7, total: 20 } }).find(por(id)).plaza, true);
  // Sin aprobar no hay plaza aunque la suma llegue.
  const descompensada = evaluarCortes({ primera: { net: 80, total: 80 }, segunda: { net: 9, total: 20 } }).find(por('2025'));
  assert.equal(descompensada.aprueba, false);
  assert.equal(descompensada.plaza, false);
  // Un supuesto suelto no tiene nota de 0 a 100 con la que compararse.
  assert.ok(evaluarCortes({ segunda: { net: 15, total: 20 } }).every((e) => e.plaza === null));
});

test('las notas de plaza no bajan del aprobado y tienen fuente oficial', () => {
  for (const c of CORTES) {
    assert.ok(c.plaza.nota >= 50 && c.plaza.nota <= 100, c.id);
    assert.match(c.plaza.fuente, /^https:\/\/(www\.boe\.es|sede\.inap\.gob\.es)\//);
  }
});
