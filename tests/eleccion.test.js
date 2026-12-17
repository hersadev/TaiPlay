import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMixedExam, SUPUESTOS } from '../src/engine/simulacro.js';
import { corregirEleccion, supuestosDe, sumarTiempo, analizarDudas, esperanzaAzar } from '../src/engine/eleccion.js';
import { scoreExam } from '../src/utils/scoring.js';
import { evaluarCortes, partesDe } from '../src/engine/corte.js';
import { toItems, fromItems } from '../src/engine/enCurso.js';
import { seeded } from '../src/engine/drills/random.js';

const EXAMS = ['tai2025A', 'tai2025X', 'tai2024A', 'tai2022', 'tai2019'].map((id) =>
  JSON.parse(readFileSync(new URL(`../src/data/exams/${id}.json`, import.meta.url))),
);
const ALL = EXAMS.flatMap((e) =>
  e.parts.flatMap((p) => p.questions.map((q) => ({ ...q, examId: e.id, examTitle: e.title, partId: p.id, partTitle: p.title }))),
);
const perfecto = (qs) => Object.fromEntries(qs.map((q) => [q.id, q.answer]));

test('el simulacro mezclado trae por defecto los dos supuestos, completos', () => {
  const rng = seeded(3);
  for (let i = 0; i < 20; i++) {
    const { title, questions } = buildMixedExam(ALL, EXAMS, { rng });
    assert.deepEqual(supuestosDe(questions), SUPUESTOS);
    for (const id of SUPUESTOS) {
      const qs = questions.filter((q) => q.partId === id);
      assert.equal(new Set(qs.map((q) => q.examId)).size, 1, `${id} de un solo año`);
      assert.equal(qs.length, ALL.filter((q) => q.partId === id && q.examId === qs[0].examId).length, `${id} completo`);
    }
    assert.match(title, /Supuesto I de .* y Supuesto II de /);
    assert.equal(new Set(questions.map((q) => q.id)).size, questions.length, 'sin repetidas');
  }
});

test('con los dos supuestos solo se corrige el marcado', () => {
  const { questions } = buildMixedExam(ALL, EXAMS, { rng: seeded(5) });
  const answers = perfecto(questions);
  for (const id of SUPUESTOS) {
    const c = corregirEleccion(questions, answers, { [id]: true });
    assert.equal(c.estado, 'ok');
    assert.equal(c.elegido, id);
    assert.deepEqual(supuestosDe(c.questions), [id]);
    const r = scoreExam(c.questions, c.answers, 1 / 3);
    assert.deepEqual(Object.keys(r.parts).sort(), ['primera', id].sort());
    assert.equal(r.parts[id].total, 20);
    assert.equal(r.parts[id].net, 20);
    // Con todo bien, se aprueba con los cortes de cualquier convocatoria.
    assert.ok(evaluarCortes(partesDe(r)).every((e) => e.aprueba));
  }
});

test('sin marcar o marcando los dos, la segunda parte cuenta en blanco y se suspende', () => {
  const { questions } = buildMixedExam(ALL, EXAMS, { rng: seeded(8) });
  const answers = perfecto(questions);
  for (const [eleccion, estado] of [
    [{}, 'ninguno'],
    [{ supuesto1: true, supuesto2: true }, 'ambos'],
    [{ supuesto1: false }, 'ninguno'],
  ]) {
    const c = corregirEleccion(questions, answers, eleccion);
    assert.equal(c.estado, estado);
    assert.equal(c.elegido, null);
    assert.equal(supuestosDe(c.questions).length, 1);
    const r = scoreExam(c.questions, c.answers, 1 / 3);
    const s = Object.entries(r.parts).find(([k]) => k !== 'primera')[1];
    assert.equal(s.total, 20);
    assert.equal(s.blank, 20);
    assert.equal(s.net, 0);
    assert.equal(r.parts.primera.net, 80, 'la primera parte se corrige igual');
    // Con mínimo por parte (2019, 2025) se suspende; con el mínimo conjunto
    // de 2023 y 2024, 80 netos en la primera bastaban.
    const porPartes = evaluarCortes(partesDe(r)).filter((e) => e.corte.modelo === 'partes');
    assert.ok(porPartes.length && porPartes.every((e) => !e.aprueba), 'se suspende donde hay mínimo por parte');
    // Las respuestas de verdad no se tocan.
    assert.equal(Object.keys(answers).length, questions.length);
  }
});

test('con un solo supuesto no hay nada que elegir', () => {
  const qs = ALL.filter((q) => q.examId === 'tai2024A' && (q.partId === 'primera' || q.partId === 'supuesto2'));
  const c = corregirEleccion(qs, {}, {});
  assert.equal(c.estado, 'unico');
  assert.equal(c.questions, qs);
  const { questions } = buildMixedExam(ALL, EXAMS, { rng: seeded(1), supuesto: 'supuesto1' });
  assert.deepEqual(supuestosDe(questions), ['supuesto1']);
});

test('el intento en curso se retoma con los dos supuestos', () => {
  const { questions } = buildMixedExam(ALL, EXAMS, { rng: seeded(9) });
  const byId = new Map(ALL.map((q) => [q.id, q]));
  const back = fromItems(toItems(questions), (id) => byId.get(id));
  assert.deepEqual(back.map((q) => q.id), questions.map((q) => q.id));
  assert.deepEqual(supuestosDe(back), SUPUESTOS);
});

test('tiempo por parte', () => {
  let t = {};
  t = sumarTiempo(t, 'primera', 1000);
  t = sumarTiempo(t, 'primera', 500);
  t = sumarTiempo(t, 'supuesto2', 200);
  const igual = sumarTiempo(t, 'supuesto1', 0);
  assert.equal(igual, t, 'sin tiempo no cambia');
  assert.deepEqual(t, { primera: 1500, supuesto2: 200 });
});

test('análisis de las dudas y esperanza de responder al azar', () => {
  const qs = ALL.filter((q) => q.examId === 'tai2024A' && q.partId === 'primera').slice(0, 6);
  const mal = (q) => (q.answer === 'a' ? 'b' : 'a');
  const answers = { [qs[0].id]: qs[0].answer, [qs[1].id]: qs[1].answer, [qs[2].id]: mal(qs[2]), [qs[4].id]: mal(qs[4]) };
  const flags = { [qs[0].id]: true, [qs[1].id]: true, [qs[2].id]: true, [qs[3].id]: true };
  const r = scoreExam(qs, answers, 1 / 3);
  const d = analizarDudas(qs, answers, flags, r.countedIds, 1 / 3);
  assert.deepEqual({ ...d, net: Math.round(d.net * 1000) / 1000 }, { total: 4, correct: 2, wrong: 1, blank: 1, net: 1.667 });
  assert.ok(Math.abs(esperanzaAzar(1 / 3)) < 1e-12, 'a ciegas con −1/3 sale a cero');
  assert.ok(Math.abs(esperanzaAzar(1 / 3, 4, 1) - 1 / 9) < 1e-12);
  assert.equal(esperanzaAzar(0), 0.25);
});
