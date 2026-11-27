import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMixedExam, REPARTO, RESERVAS, PRIMERA, DIRIGIDAS, statsFromAttempts, statsFromAnswers, topicsDebiles } from '../src/engine/simulacro.js';
import { scoreExam } from '../src/utils/scoring.js';
import { seeded } from '../src/engine/drills/random.js';

const EXAMS = ['tai2025A', 'tai2025X', 'tai2024A', 'tai2022', 'tai2019'].map((id) =>
  JSON.parse(readFileSync(new URL(`../src/data/exams/${id}.json`, import.meta.url))),
);
const ALL = EXAMS.flatMap((e) =>
  e.parts.flatMap((p) => p.questions.map((q) => ({ ...q, examId: e.id, examTitle: e.title, partId: p.id, partTitle: p.title }))),
);

test('el reparto por bloques suma 80 preguntas', () => {
  assert.equal(Object.values(REPARTO).reduce((a, b) => a + b, 0), 80);
});

for (const supuesto of ['supuesto1', 'supuesto2']) {
  test(`simulacro mezclado con ${supuesto}`, () => {
    const rng = seeded(supuesto.length);
    const seen = new Set();
    for (let i = 0; i < 50; i++) {
      const { title, questions } = buildMixedExam(ALL, EXAMS, { supuesto, rng });
      const first = questions.filter((q) => q.partId === 'primera');
      const main = first.filter((q) => !q.reserve);
      const reserves = first.filter((q) => q.reserve);
      assert.equal(main.length, 80);
      assert.equal(reserves.length, RESERVAS);
      for (const [b, n] of Object.entries(REPARTO)) assert.equal(main.filter((q) => q.tema.startsWith(`B${b}`)).length, n);
      assert.equal(new Set(questions.map((q) => q.id)).size, questions.length, 'sin repetidas');
      assert.ok(first.every((q) => q.answer && !q.annulled), 'sin anuladas en la primera parte');
      assert.deepEqual(main.map((q) => q.seq), Array.from({ length: 80 }, (_, k) => k + 1));
      const second = questions.filter((q) => q.partId !== 'primera');
      assert.ok(second.length >= 20 && second.every((q) => q.partId === supuesto && q.examId === second[0].examId));
      assert.match(title, new RegExp(EXAMS.find((e) => e.id === second[0].examId).title));
      // Se corrige igual que un examen real: 80 + las preguntas del supuesto.
      const r = scoreExam(questions, Object.fromEntries(questions.map((q) => [q.id, q.answer])), 1 / 3);
      assert.equal(r.parts.primera.total, 80);
      seen.add(main.map((q) => q.id).join());
    }
    assert.equal(seen.size, 50, 'cada simulacro es distinto');
  });
}

test('priorizar preguntas nuevas: primero las no respondidas y el supuesto menos visto', async () => {
  const { seenBefore } = await import('../src/engine/simulacro.js');
  const rng = seeded(21);
  const first = ALL.filter((q) => q.partId === 'primera' && q.answer && !q.annulled);
  // Respondidas todas menos 10 por bloque.
  const answers = {};
  for (const b of [1, 2, 3, 4]) first.filter((q) => q.tema.startsWith(`B${b}`)).slice(10).forEach((q) => (answers[q.id] = { last: 'ok' }));
  // Y todos los Supuesto II menos el de 2022.
  ALL.filter((q) => q.partId === 'supuesto2' && q.examId !== 'tai2022').forEach((q) => (answers[q.id] = { last: 'ok' }));
  const { questions } = buildMixedExam(ALL, EXAMS, { supuesto: 'supuesto2', rng, answers, soloNuevas: true });
  const main = questions.filter((q) => q.partId === 'primera' && !q.reserve);
  assert.equal(main.filter((q) => !answers[q.id]).length, 40, 'entran las 10 nuevas de cada bloque');
  assert.equal(main.length, 80, 'y se completa con las ya vistas');
  assert.ok(questions.filter((q) => q.partId === 'supuesto2').every((q) => q.examId === 'tai2022'));
  const s = seenBefore(questions, answers);
  assert.equal(s.seen, 40);
  assert.equal(s.total, questions.filter((q) => !q.reserve && !q.annulled).length);
});

test('simulacro dirigido: la mitad de la primera parte sale de los temas de foco', () => {
  const rng = seeded(7);
  for (const foco of [['redes', 'seguridad', 'bbdd'], ['proteccion-datos', 'accesibilidad'], ['redes']]) {
    const { title, questions } = buildMixedExam(ALL, EXAMS, { supuesto: 'supuesto2', rng, foco });
    const main = questions.filter((q) => q.partId === 'primera' && !q.reserve);
    assert.equal(main.length, PRIMERA);
    assert.equal(new Set(questions.map((q) => q.id)).size, questions.length, 'sin repetidas');
    const enFoco = main.filter((q) => foco.includes(q.topic)).length;
    const hay = ALL.filter((q) => q.partId === 'primera' && q.answer && !q.annulled && foco.includes(q.topic)).length;
    assert.ok(enFoco >= Math.min(DIRIGIDAS, hay), `${foco}: solo ${enFoco} de los temas de foco`);
    assert.match(title, /^Simulacro dirigido/);
    // Reparto a partes iguales: ningún tema de foco con muchas preguntas se
    // come el cupo de los demás.
    if (foco.length === 3) for (const t of foco) assert.ok(main.filter((q) => q.topic === t).length >= 13, t);
  }
  // Protección de datos y accesibilidad solo tienen 9 + 9 en la primera
  // parte: se usan todas y el resto sale de los demás temas.
  const { questions } = buildMixedExam(ALL, EXAMS, { rng, foco: ['proteccion-datos', 'accesibilidad'] });
  const disponibles = ALL.filter((q) => q.partId === 'primera' && q.answer && !q.annulled && ['proteccion-datos', 'accesibilidad'].includes(q.topic));
  const main = questions.filter((q) => q.partId === 'primera' && !q.reserve);
  assert.equal(main.filter((q) => ['proteccion-datos', 'accesibilidad'].includes(q.topic)).length, disponibles.length);
});

test('temas flojos a partir del desglose por tema de scoreExam', () => {
  const qs = ALL.filter((q) => q.examId === 'tai2024A' && q.partId === 'primera');
  // Acierta todo menos redes, que falla entera.
  const answers = Object.fromEntries(qs.map((q) => [q.id, q.topic === 'redes' ? (q.answer === 'a' ? 'b' : 'a') : q.answer]));
  const r = scoreExam(qs, answers, 1 / 3);
  const attempts = [{ topics: r.topics }, { at: 1 }]; // el segundo, de antes del desglose
  const { stats, n } = statsFromAttempts(attempts);
  assert.equal(n, 1);
  const flojos = topicsDebiles(stats);
  assert.equal(flojos[0].id, 'redes');
  assert.equal(flojos[0].pct, 0);
  assert.ok(flojos.length <= 3);
  // Los temas con menos de 5 preguntas no cuentan.
  assert.ok(topicsDebiles({ so: { correct: 0, wrong: 4, total: 4 } }).length === 0);
  // Sin simulacros, salen de las respuestas guardadas (último intento).
  const desdeRespuestas = statsFromAnswers(qs, Object.fromEntries(qs.map((q) => [q.id, { last: q.topic === 'bbdd' ? 'ko' : 'ok' }])));
  assert.equal(topicsDebiles(desdeRespuestas)[0].id, 'bbdd');
  // Se suman varios intentos.
  assert.equal(statsFromAttempts([{ topics: { so: { correct: 1, wrong: 2, total: 4 } } }, { topics: { so: { correct: 3, wrong: 0, total: 4 } } }]).stats.so.correct, 4);
});
