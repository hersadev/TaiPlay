import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toItems, fromItems, secondsLeft } from '../src/engine/enCurso.js';
import { makeBackup, readBackup, extraEntries, backupSummary, PROGRESS_KEY } from '../src/utils/backup.js';

test('tiempo restante: sale del reloj, no de los ticks', () => {
  const start = 1_000_000;
  assert.equal(secondsLeft(start, 120, start), 7200);
  assert.equal(secondsLeft(start, 120, start + 999), 7200); // redondea hacia arriba
  assert.equal(secondsLeft(start, 120, start + 1000), 7199);
  // Móvil bloqueado 45 minutos: al volver quedan 75, aunque no haya habido ticks.
  assert.equal(secondsLeft(start, 120, start + 45 * 60000), 75 * 60);
  assert.equal(secondsLeft(start, 120, start + 3 * 3600000), 0);
});

test('intento en curso: se guarda el orden, las reservas y la numeración del simulacro', () => {
  const bank = new Map([
    ['x', { id: 'x', text: 'X', reserve: false, n: 7 }],
    ['y', { id: 'y', text: 'Y', reserve: false, n: 3 }],
  ]);
  const questions = [
    { ...bank.get('y'), seq: 1 },
    { ...bank.get('x'), reserve: true, seq: 1 },
    { id: 'borrada', reserve: false },
  ];
  const items = toItems(questions);
  assert.deepEqual(items[1], { id: 'x', reserve: true, seq: 1 });
  const back = fromItems(JSON.parse(JSON.stringify(items)), (id) => bank.get(id));
  assert.deepEqual(back.map((q) => [q.id, q.reserve, q.seq, q.text]), [
    ['y', false, 1, 'Y'],
    ['x', true, 1, 'X'],
  ]);
  // Sin numeración propia conserva la del banco (no pone seq).
  assert.equal(fromItems([{ id: 'x', reserve: false, seq: null }], (id) => bank.get(id))[0].seq, undefined);
});

const STATE = {
  answers: { q1: { ok: 1, ko: 0, last: 'ok' } },
  lessons: { l1: { done: true }, l2: { objectives: [true] } },
  attempts: [{ kind: 'simulacro', net: 40 }],
  days: ['2026-11-26', '2026-11-27'],
  settings: { penalty: 1 / 3, examDate: '2027-05-22' },
  enCurso: { kind: 'simulacro' },
  reviewCard: () => {},
};

test('copia: exporta solo el progreso y vuelve a leerse igual', () => {
  const backup = makeBackup(STATE, 4, { 'taiplay:editor': 'console.log(1)' }, new Date('2026-11-27T10:00:00Z'));
  assert.equal(backup.app, 'taiplay');
  assert.equal(backup.exportedAt, '2026-11-27T10:00:00.000Z');
  assert.ok(!('enCurso' in backup.state) && !('reviewCard' in backup.state));
  const read = readBackup(JSON.stringify(backup));
  assert.equal(read.version, 4);
  assert.deepEqual(read.state.answers, STATE.answers);
  assert.equal(read.state.settings.examDate, '2027-05-22');
  assert.deepEqual(read.extra, { 'taiplay:editor': 'console.log(1)' });
  assert.deepEqual(backupSummary(read.state), { preguntas: 1, lecciones: 1, simulacros: 1, dias: 2 });
});

test('copia: rechaza ficheros que no son una copia válida', () => {
  assert.throws(() => readBackup('no es json'), /JSON válido/);
  assert.throws(() => readBackup('{"foo":1}'), /no es una copia/);
  assert.throws(() => readBackup(JSON.stringify({ app: 'taiplay', state: { answers: [] } })), /answers/);
  assert.throws(() => readBackup(JSON.stringify({ app: 'taiplay', state: { days: 'hoy' } })), /days/);
});

test('copia: descarta claves desconocidas y extras ajenos', () => {
  const text = JSON.stringify({
    app: 'taiplay',
    version: 4,
    state: { answers: {}, hack: 1 },
    extra: { 'taiplay:reto:a:0': 'x', [PROGRESS_KEY]: '{}', 'taiplay-acceso': 'h', otro: 'y', 'taiplay:num': 3 },
  });
  const read = readBackup(text);
  assert.deepEqual(Object.keys(read.state), ['answers']);
  assert.deepEqual(read.extra, { 'taiplay:reto:a:0': 'x' });
});

test('copia: los extras salen del almacenamiento sin el progreso ni el código de acceso', () => {
  const data = { [PROGRESS_KEY]: '{}', 'taiplay:editor': 'a', 'taiplay-acceso': 'h', otra: 'z' };
  const keys = Object.keys(data);
  const storage = { length: keys.length, key: (i) => keys[i], getItem: (k) => data[k] };
  assert.deepEqual(extraEntries(storage), { 'taiplay:editor': 'a' });
});
