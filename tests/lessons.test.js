import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createShell } from '../src/engine/terminal/shell.js';
import { cargarTodas } from '../src/lessons/index.js';
import initSqlJs from 'sql.js';
import { createSqlDb } from '../src/engine/sql/db.js';
import { createSwitch } from '../src/engine/ios/ios.js';
import { createPowerShell } from '../src/engine/powershell/ps.js';
import { makeExercise } from '../src/engine/drills/index.js';
import { seeded } from '../src/engine/drills/random.js';
import { TERMINAL, SQL as SQL_SOLUTIONS, IOS, POWERSHELL } from './soluciones.js';

// Las lecciones completas (el catálogo de lessons/index.js solo trae títulos).
const ALL_LESSONS = await cargarTodas();

for (const lesson of ALL_LESSONS.filter((l) => l.type === 'terminal')) {
  test(`lección ${lesson.id} se puede completar`, async () => {
    const sh = createShell(lesson.setup);
    assert.ok(
      lesson.objectives.every((o) => !o.check(sh)),
      'ningún objetivo debería cumplirse antes de empezar',
    );
    const sol = TERMINAL[lesson.id];
    assert.ok(sol, 'falta la solución de referencia en tests/soluciones.js');
    const run = (line) => {
      sh.run(line);
      return sh.log.at(-1).out;
    };
    // Como en la interfaz: los objetivos se evalúan tras cada orden y, una
    // vez conseguidos, se quedan conseguidos.
    const done = lesson.objectives.map(() => false);
    for (const line of typeof sol === 'function' ? await sol(run) : sol) {
      sh.run(line);
      lesson.objectives.forEach((o, i) => (done[i] ||= o.check(sh)));
    }
    const failing = lesson.objectives.filter((_, i) => !done[i]).map((o) => o.label);
    assert.deepEqual(failing, [], sh.screen.map((s) => s.text).join('\n'));
  });
}

for (const lesson of ALL_LESSONS.filter((l) => l.type === 'ios')) {
  test(`lección ${lesson.id} se puede completar`, () => {
    const sw = createSwitch(lesson.setup);
    assert.ok(lesson.objectives.every((o) => !o.check(sw)), 'ningún objetivo debería cumplirse antes de empezar');
    const sol = IOS[lesson.id];
    assert.ok(sol, 'falta la solución de referencia en tests/soluciones.js');
    const done = lesson.objectives.map(() => false);
    for (const line of sol) {
      const r = sw.run(line);
      assert.ok(r.ok, `${line}\n${sw.screen.map((x) => x.text).join('\n')}`);
      lesson.objectives.forEach((o, i) => (done[i] ||= o.check(sw)));
    }
    const failing = lesson.objectives.filter((_, i) => !done[i]).map((o) => o.label);
    assert.deepEqual(failing, []);
  });
}

for (const lesson of ALL_LESSONS.filter((l) => l.type === 'powershell')) {
  test(`lección ${lesson.id} se puede completar`, () => {
    const ps = createPowerShell(lesson.setup);
    assert.ok(lesson.objectives.every((o) => !o.check(ps)), 'ningún objetivo debería cumplirse antes de empezar');
    const sol = POWERSHELL[lesson.id];
    assert.ok(sol, 'falta la solución de referencia en tests/soluciones.js');
    const done = lesson.objectives.map(() => false);
    for (const raw of sol) {
      const mustFail = raw.startsWith('!');
      const r = ps.run(mustFail ? raw.slice(1) : raw);
      assert.equal(r.ok && !r.code, !mustFail, `${raw}\n${ps.screen.map((x) => x.text).join('\n')}`);
      lesson.objectives.forEach((o, i) => (done[i] ||= o.check(ps)));
    }
    const failing = lesson.objectives.filter((_, i) => !done[i]).map((o) => o.label);
    assert.deepEqual(failing, [], ps.screen.map((x) => x.text).join('\n'));
  });
}

// Las lecciones de ejercicios se completan acertando los que piden, y sus
// tipos existen y generan ejercicios con solución.
for (const lesson of ALL_LESSONS.filter((l) => l.type === 'drill')) {
  test(`lección ${lesson.id} se puede completar`, () => {
    const counts = {};
    assert.ok(lesson.objectives.every((o) => !o.check(counts)));
    const rng = seeded(3);
    for (const o of lesson.objectives) {
      for (let i = 0; i < o.need; i++) {
        const ex = makeExercise(o.drill, rng);
        assert.ok(ex.fields.every((f) => f.answer !== undefined && f.answer !== null), o.drill);
        counts[o.drill] = (counts[o.drill] ?? 0) + 1;
      }
    }
    assert.ok(lesson.objectives.every((o) => o.check(counts)));
  });
}

test('lecciones de emparejar: parejas completas y sin repetir', () => {
  for (const l of ALL_LESSONS.filter((x) => x.type === 'match')) {
    assert.ok(l.pairs.length >= 4, l.id);
    assert.equal(new Set(l.pairs.map((p) => p.left)).size, l.pairs.length, l.id);
    assert.equal(new Set(l.pairs.map((p) => p.right)).size, l.pairs.length, l.id);
  }
});

const SQL = await initSqlJs();

for (const lesson of ALL_LESSONS.filter((l) => l.type === 'sql')) {
  test(`lección ${lesson.id} se puede completar`, () => {
    const db = createSqlDb(SQL, lesson.seed);
    assert.ok(lesson.objectives.every((o) => !o.check(db)), 'ningún objetivo debería cumplirse antes de empezar');
    const sol = SQL_SOLUTIONS[lesson.id];
    assert.ok(sol, 'falta la solución de referencia en tests/soluciones.js');
    const done = lesson.objectives.map(() => false);
    for (const stmt of sol) {
      db.run(stmt);
      lesson.objectives.forEach((o, i) => (done[i] ||= o.check(db)));
    }
    const failing = lesson.objectives.filter((_, i) => !done[i]).map((o) => o.label);
    assert.deepEqual(failing, [], db.log.filter((e) => !e.ok).map((e) => `${e.sql} → ${e.error}`).join('\n'));
  });
}

test('lecciones de lectura: el test tiene respuestas válidas', () => {
  for (const l of ALL_LESSONS.filter((x) => x.type === 'concept')) {
    for (const q of l.quiz) assert.ok(q.answer >= 0 && q.answer < q.options.length, `${l.id}: ${q.q}`);
  }
});

test('enlaces entre lecciones y preguntas existen', () => {
  const exams = ['tai2019', 'tai2022', 'tai2024A', 'tai2025A', 'tai2025X'].map((id) => JSON.parse(readFileSync(new URL(`../src/data/exams/${id}.json`, import.meta.url))));
  const qids = new Set(exams.flatMap((e) => e.parts.flatMap((p) => p.questions.map((q) => q.id))));
  const lessonIds = new Set(ALL_LESSONS.map((l) => l.id));
  for (const l of ALL_LESSONS) for (const id of l.exam ?? []) assert.ok(qids.has(id), `${l.id} → ${id}`);
  for (const e of exams)
    for (const p of e.parts)
      for (const q of p.questions) {
        if (q.learn) assert.ok(lessonIds.has(q.learn), `${q.id} → ${q.learn}`);
        assert.equal(q.options.length, 4, q.id);
        assert.ok(q.annulled ? q.answer === null : 'abcd'.includes(q.answer), q.id);
      }
});
