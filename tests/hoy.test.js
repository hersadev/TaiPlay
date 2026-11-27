import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSession, sessionSteps, temasFlojos, SESSION } from '../src/engine/sesion.js';
import { examPlan, daysBetween, RECTA_FINAL } from '../src/engine/plan.js';
import { optionIndex, ignoreKey } from '../src/utils/keys.js';
import { seeded } from '../src/engine/drills/random.js';

const DAY = '2026-11-27';
const TEMAS = [{ id: 'T1' }, { id: 'T2' }, { id: 'T3' }];
const q = (id, tema, extra = {}) => ({ id, tema, answer: 'a', partId: 'primera', ...extra });
const QUESTIONS = [
  ...Array.from({ length: 20 }, (_, i) => q(`a${i}`, 'T1')),
  ...Array.from({ length: 20 }, (_, i) => q(`b${i}`, 'T2')),
  ...Array.from({ length: 4 }, (_, i) => q(`c${i}`, 'T3')),
  q('anulada', 'T3', { annulled: true }),
  q('sup', 'T2', { partId: 'supuesto1' }),
];
const TARJETAS = Array.from({ length: 30 }, (_, i) => ({ id: `k${i}` }));
const ok = { ok: 1, ko: 0, last: 'ok' };
const ko = { ok: 0, ko: 1, last: 'ko', box: 1, due: DAY };

test('teclas: 1-4 y A-D eligen opción; lo demás no', () => {
  assert.deepEqual(['1', '4', 'a', 'D', 'b'].map(optionIndex), [0, 3, 0, 3, 1]);
  assert.deepEqual(['5', 'e', 'arrowleft', '', 'ab'].map(optionIndex), [-1, -1, -1, -1, -1]);
});

test('teclas: no se roban al escribir, con Ctrl/Cmd ni Intro sobre un botón', () => {
  const ev = (key, target = { tagName: 'BODY' }, mods = {}) => ({ key, target, ...mods });
  assert.equal(ignoreKey(ev('1')), false);
  assert.equal(ignoreKey(ev('1', { tagName: 'INPUT' })), true);
  assert.equal(ignoreKey(ev('a', { tagName: 'DIV', isContentEditable: true })), true);
  assert.equal(ignoreKey(ev('c', undefined, { metaKey: true })), true);
  assert.equal(ignoreKey(ev('Enter', { tagName: 'BUTTON' })), true);
  assert.equal(ignoreKey(ev('ArrowRight', { tagName: 'BUTTON' })), false);
});

test('tema más flojo: primero el que se falla, el no visto a mitad y el dominado al final', () => {
  const answers = {
    a0: ok, a1: ok, a2: ok, a3: ok, // T1: 4/4
    b0: ko, b1: ko, b2: ok, // T2: 1/3
  };
  assert.deepEqual(temasFlojos(QUESTIONS, answers, TEMAS).map((r) => r.tema.id), ['T2', 'T3', 'T1']);
});

test('tema sin preguntas nuevas no entra en el ranking', () => {
  const answers = Object.fromEntries(['c0', 'c1', 'c2', 'c3'].map((id) => [id, ko]));
  assert.ok(!temasFlojos(QUESTIONS, answers, TEMAS).some((r) => r.tema.id === 'T3'));
});

test('sesión: falladas que tocan, tarjetas y nuevas del tema más flojo', () => {
  const answers = {};
  for (let i = 0; i < 12; i++) answers[`a${i}`] = ko; // T1 muy flojo y 12 falladas para hoy
  answers.b0 = { ...ko, due: '2026-12-10' }; // fallada que aún no toca
  const s = buildSession({ questions: QUESTIONS, answers, temas: TEMAS, tarjetas: TARJETAS, cards: {}, day: DAY, rng: seeded(1) });
  assert.equal(s.falladas.length, SESSION.falladas);
  assert.ok(!s.falladas.some((x) => x.id === 'b0'));
  assert.equal(s.tarjetas.length, SESSION.tarjetas);
  assert.equal(s.nuevas.length, SESSION.nuevas);
  assert.ok(s.nuevas.every((x) => x.tema === 'T1' && !answers[x.id]));
  assert.deepEqual(s.temas.map((t) => t.id), ['T1']);
  assert.equal(sessionSteps(s).length, s.total);
  assert.deepEqual([...new Set(sessionSteps(s).map((x) => x.kind))], ['fallada', 'tarjeta', 'nueva']);
});

test('sesión: sin falladas el hueco se llena con nuevas, que pasan al siguiente tema al acabarse', () => {
  const answers = { c0: { ...ko, due: '2026-12-01' }, c1: { ...ko, due: '2026-12-01' } }; // T3 el más flojo, sin nada para hoy
  const s = buildSession({ questions: QUESTIONS, answers, temas: TEMAS, tarjetas: TARJETAS, cards: {}, day: DAY, rng: seeded(2) });
  assert.equal(s.falladas.length, 0);
  assert.equal(s.nuevas.length, SESSION.falladas + SESSION.nuevas);
  assert.deepEqual(s.nuevas.slice(0, 2).map((x) => x.tema), ['T3', 'T3']);
  assert.equal(s.temas[0].id, 'T3');
  assert.ok(!s.nuevas.some((x) => x.annulled));
  // Las de supuesto van detrás de las de teoría del mismo tema.
  const t2 = s.nuevas.filter((x) => x.tema === 'T2');
  if (t2.some((x) => x.id === 'sup')) assert.equal(t2.at(-1).id, 'sup');
});

test('sesión: tarjetas pendientes antes que las nuevas', () => {
  const cards = { k29: { box: 2, due: '2026-11-20' } };
  const s = buildSession({ questions: QUESTIONS, answers: {}, temas: TEMAS, tarjetas: TARJETAS, cards, day: DAY, nuevas: 8 });
  assert.equal(s.tarjetas[0].id, 'k29');
  assert.equal(s.nuevas.length, 15);
});

test('plan: días, recta final y fases', () => {
  assert.equal(daysBetween('2026-11-27', '2026-11-28'), 1);
  assert.equal(daysBetween('2026-11-27', '2027-03-29'), 122); // cruza el cambio de hora
  const base = { day: DAY, questions: QUESTIONS, answers: {}, temas: TEMAS, lessons: {}, tarjetas: TARJETAS, cards: {}, attempts: [] };
  assert.equal(examPlan({ ...base, examDate: null }), null);
  assert.equal(examPlan({ ...base, examDate: '2026-11-01' }).phase, 'pasado');
  assert.equal(examPlan({ ...base, examDate: DAY }).phase, 'hoy');
  assert.equal(examPlan({ ...base, examDate: '2026-12-04' }).phase, 'final'); // 7 días
  assert.equal(examPlan({ ...base, examDate: '2026-12-05' }).phase, 'estudio'); // 8 días: queda 1 de estudio
});

test('plan: ritmo diario repartido en los días de estudio', () => {
  const now = new Date(2026, 10, 27, 10).getTime();
  const answers = { a0: { ok: 1, ko: 0, at: now }, a1: { ok: 2, ko: 0, at: now }, a2: { ok: 1, ko: 0, at: now - 5 * 86400000 } };
  const base = { day: DAY, questions: QUESTIONS, answers, temas: TEMAS, lessons: { T1: { done: true } }, tarjetas: TARJETAS, cards: { k0: { box: 1 } } };
  const attempts = [{ kind: 'simulacro', at: now }, { kind: 'supuesto', at: now }, { kind: 'simulacro', at: now - 30 * 86400000 }];
  const p = examPlan({ ...base, attempts, examDate: '2026-12-27' }); // 30 días: 7 de recta final, 23 de estudio
  assert.equal(p.daysLeft, 30);
  assert.equal(p.reserve, 7);
  assert.equal(p.studyDays, 23);
  assert.equal(p.pending.preguntas, 42); // 45 jugables menos 3 respondidas
  assert.equal(p.hoy.preguntas, 1); // a0 (a1 ya se había respondido antes; a2 fue otro día)
  assert.equal(p.perDay.preguntas, Math.ceil(43 / 23));
  assert.equal(p.perDay.tarjetas, Math.ceil(29 / 23));
  assert.equal(p.pending.fichas, 2);
  assert.equal(p.perWeek.fichas, 1);
  assert.equal(p.simulacros.semana, 1);
});

test('plan: la recta final empieza siempre el mismo día', () => {
  const base = { questions: QUESTIONS, answers: {}, temas: TEMAS, lessons: {}, tarjetas: TARJETAS, cards: {}, attempts: [] };
  const examDate = '2027-01-31';
  const starts = ['2026-11-27', '2026-12-20', '2027-01-20'].map((day) => {
    const p = examPlan({ ...base, day, examDate });
    return daysBetween(day, examDate) - p.studyDays;
  });
  assert.deepEqual(starts, [RECTA_FINAL, RECTA_FINAL, RECTA_FINAL]);
  const fin = examPlan({ ...base, day: '2027-01-25', examDate });
  assert.equal(fin.phase, 'final');
  assert.deepEqual(fin.perDay, { preguntas: 0, tarjetas: 0 });
});
