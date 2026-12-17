import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMixedExam } from '../src/engine/simulacro.js';
import { seeded } from '../src/engine/drills/random.js';

// Calidad de las preguntas oficiales: explicación suficiente, motivo en las
// anuladas y aviso de vigencia bien formado.

const EXAMS = ['tai2025A', 'tai2025X', 'tai2024A', 'tai2022', 'tai2019'].map((id) =>
  JSON.parse(readFileSync(new URL(`../src/data/exams/${id}.json`, import.meta.url))),
);
const ALL = EXAMS.flatMap((e) =>
  e.parts.flatMap((p) => p.questions.map((q) => ({ ...q, examId: e.id, examTitle: e.title, partId: p.id, partTitle: p.title }))),
);

test('toda pregunta oficial tiene una explicación que explica (al menos 90 caracteres)', () => {
  const cortas = ALL.filter((q) => (q.explanation ?? '').trim().length < 90).map((q) => q.id);
  assert.deepEqual(cortas, []);
});

test('las anuladas explican por qué', () => {
  for (const q of ALL.filter((x) => x.annulled)) assert.match(q.explanation, /anul/i, q.id);
});

test('vigencia: forma del aviso de norma cambiada', () => {
  const con = ALL.filter((q) => q.vigencia);
  assert.ok(con.length > 0);
  for (const q of con) {
    assert.deepEqual(Object.keys(q.vigencia).sort(), ['cambia', 'texto'], q.id);
    assert.equal(typeof q.vigencia.cambia, 'boolean', q.id);
    assert.ok(q.vigencia.texto.length >= 60, `${q.id}: el aviso explica qué ha cambiado`);
  }
});

test('el simulacro mezclado no pone preguntas cuya respuesta ya no vale', () => {
  const fuera = new Set(ALL.filter((q) => q.vigencia?.cambia).map((q) => q.id));
  assert.ok(fuera.size > 0);
  const rng = seeded(11);
  for (let i = 0; i < 30; i++) {
    const { questions } = buildMixedExam(ALL, EXAMS, { rng });
    assert.ok(questions.every((q) => !fuera.has(q.id)));
  }
});
