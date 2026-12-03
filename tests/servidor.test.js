// El servidor de Apps Script (servidor/taiplay.gs) con una hoja, Drive y los
// demás servicios de Google de mentira, para probar sus respuestas sin
// publicarlo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const CODIGO = readFileSync(new URL('../servidor/taiplay.gs', import.meta.url), 'utf8');

function servidor(filas) {
  const celdas = filas.map((f) => [...f]);
  const ficheros = new Map();
  const avisos = [];
  let ids = 0;
  const hoja = {
    getDataRange: () => ({ getValues: () => celdas.map((f) => Array.from({ length: 8 }, (_, i) => f[i] ?? '')) }),
    getRange: (fila, col) => ({
      setValue: (v) => {
        celdas[fila - 1] ??= [];
        celdas[fila - 1][col - 1] = v;
      },
    }),
  };
  const fichero = (id) => ({
    getId: () => id,
    isTrashed: () => false,
    setContent: (t) => ficheros.set(id, t),
    getBlob: () => ({ getDataAsString: () => ficheros.get(id) }),
  });
  const contexto = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => hoja, getSheets: () => [hoja] }) },
    DriveApp: {
      getFileById: (id) => {
        if (!ficheros.has(id)) throw new Error('no existe');
        return fichero(id);
      },
      getFolderById: () => ({ isTrashed: () => false, createFile: crear }),
      createFolder: () => ({ getId: () => 'carpeta', createFile: crear }),
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty: () => {} }) },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    UrlFetchApp: { fetch: (_url, o) => avisos.push(JSON.parse(o.payload)) },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (texto) => ({ setMimeType: () => ({ texto }) }),
    },
  };
  function crear(_nombre, datos) {
    const id = `f${++ids}`;
    ficheros.set(id, datos);
    return fichero(id);
  }
  vm.createContext(contexto);
  vm.runInContext(CODIGO, contexto);
  const pedir = (cuerpo) => JSON.parse(contexto.doPost({ postData: { contents: JSON.stringify(cuerpo) } }).texto);
  return { pedir, celdas, ficheros, avisos };
}

const CABECERA = ['Código', 'Nombre', 'Alta', 'Activo'];

test('solo entran los códigos de la hoja que están activos', () => {
  const s = servidor([CABECERA, ['TAI-ABCD-EFGH', 'Ana', '', true], ['TAI-BAJA-0000', 'Luis', '', false], ['TAI-MANO-2222', 'Eva']]);
  assert.deepEqual(s.pedir({ accion: 'entrar', codigo: 'tai abcd efgh', dispositivo: 'iOS (móvil)' }), { ok: true });
  assert.equal(s.avisos[0].message, 'Ana ha entrado desde iOS (móvil)');
  assert.equal(s.celdas[1][5], 'iOS (móvil)');
  assert.equal(Object.prototype.toString.call(s.celdas[1][4]), '[object Date]');
  assert.deepEqual(s.pedir({ accion: 'entrar', codigo: 'TAI-BAJA-0000' }), { ok: false, error: 'codigo' });
  assert.deepEqual(s.pedir({ accion: 'entrar', codigo: 'TAI-MANO-2222' }), { ok: true }, 'sin casilla cuenta como activo');
  assert.deepEqual(s.pedir({ accion: 'leer', codigo: 'TAI-NOES-TAAA' }), { ok: false, error: 'codigo' });
  assert.deepEqual(s.pedir({ accion: 'leer', codigo: 'Código' }), { ok: false, error: 'codigo' }, 'la cabecera no es un código');
});

test('guarda y devuelve el progreso de cada código por separado', () => {
  const s = servidor([CABECERA, ['TAI-ABCD-EFGH', 'Ana', '', true], ['TAI-OTRO-2345', 'Eva', '', true]]);
  assert.deepEqual(s.pedir({ accion: 'leer', codigo: 'TAI-ABCD-EFGH' }), { ok: true, datos: null });
  const datos = JSON.stringify({ app: 'taiplay', version: 4, state: {} });
  assert.deepEqual(s.pedir({ accion: 'guardar', codigo: 'TAI-ABCD-EFGH', datos }), { ok: true });
  assert.equal(s.ficheros.size, 1);
  assert.deepEqual(s.pedir({ accion: 'leer', codigo: 'TAI-ABCD-EFGH' }), { ok: true, datos });
  assert.deepEqual(s.pedir({ accion: 'leer', codigo: 'TAI-OTRO-2345' }), { ok: true, datos: null });
  // Guardar otra vez sobrescribe el mismo fichero.
  const nuevos = JSON.stringify({ app: 'taiplay', version: 4, state: { days: ['2026-12-03'] } });
  s.pedir({ accion: 'guardar', codigo: 'TAI-ABCD-EFGH', datos: nuevos });
  assert.equal(s.ficheros.size, 1);
  assert.deepEqual(s.pedir({ accion: 'leer', codigo: 'TAI-ABCD-EFGH' }), { ok: true, datos: nuevos });
});

test('rechaza lo que no es una copia de TaiPlay o una petición mal formada', () => {
  const s = servidor([CABECERA, ['TAI-ABCD-EFGH', 'Ana', '', true]]);
  assert.deepEqual(s.pedir({ accion: 'guardar', codigo: 'TAI-ABCD-EFGH', datos: '{"app":"otra"}' }), { ok: false, error: 'datos' });
  assert.deepEqual(s.pedir({ accion: 'guardar', codigo: 'TAI-ABCD-EFGH', datos: 'no es json' }), { ok: false, error: 'datos' });
  assert.deepEqual(s.pedir({ accion: 'borrar', codigo: 'TAI-ABCD-EFGH' }), { ok: false, error: 'peticion' });
  assert.equal(s.ficheros.size, 0);
});
