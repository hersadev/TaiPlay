// TaiPlay · servidor de códigos y progreso (Google Apps Script).
//
// Vive dentro de una hoja de cálculo de Google Drive y se publica como
// aplicación web. La hoja es la lista de códigos de acceso: una fila por
// persona, con el código en claro (la hoja es privada). El progreso de cada
// una se guarda en un fichero JSON de una carpeta de Drive, porque no cabe en
// una celda (máximo 50.000 caracteres).
//
// Puesta en marcha:
//   1. Crea una hoja de cálculo en Drive y pega los códigos que ya tengas a
//      partir de la celda A2 (código, nombre y fecha de alta).
//   2. Extensiones → Apps Script, borra lo que haya, pega este fichero y
//      guarda. Elige la función «preparar» arriba y pulsa Ejecutar: pide
//      permiso (hoja, Drive y avisos) y deja la cabecera, las casillas y la
//      carpeta del progreso.
//   3. Implementar → Nueva implementación → Aplicación web, ejecutar como
//      «Yo» y acceso para «Cualquier usuario». Copia la URL que termina en
//      /exec y ponla en src/data/servidor.js.
//   Si cambias este código: Implementar → Gestionar implementaciones → editar
//   la que hay → Versión nueva. Así la URL no cambia.
//
// En la hoja, menú TaiPlay → «Nuevo código…» da de alta a alguien. Para
// quitarle el acceso, desmarca su casilla «Activo»: la próxima vez que la app
// hable con el servidor se le volverá a pedir el código.
//
// La app manda peticiones POST con un JSON en texto plano (así el navegador
// no hace la consulta previa de CORS, que Apps Script no contesta):
//   { accion: 'entrar', codigo, dispositivo, local } → { ok: true }
//   { accion: 'leer', codigo }                       → { ok: true, datos: texto JSON | null }
//   { accion: 'guardar', codigo, datos, dispositivo } → { ok: true }
// Si el código no existe o no está activo: { ok: false, error: 'codigo' }.

var HOJA = 'Códigos';
var CABECERA = ['Código', 'Nombre', 'Alta', 'Activo', 'Último acceso', 'Último dispositivo', 'Última sincronización', 'Fichero'];
var COL = { codigo: 1, nombre: 2, alta: 3, activo: 4, acceso: 5, dispositivo: 6, sincronizado: 7, fichero: 8 };
var CARPETA = 'TaiPlay · progreso';
// Canal de ntfy.sh al que llega un aviso cada vez que un código se activa en
// un dispositivo. Suscríbete a él en la app ntfy para recibirlos.
var CANAL_AVISOS = 'taiplay-f3b413787739d6f5';
// Letras y cifras sin las que se confunden al copiarlas (0/O, 1/I/L).
var ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
var MAX_DATOS = 5 * 1024 * 1024;

function onOpen() {
  SpreadsheetApp.getUi().createMenu('TaiPlay').addItem('Nuevo código…', 'nuevoCodigo').addItem('Preparar la hoja', 'preparar').addToUi();
}

// Abrir la URL en el navegador sirve para comprobar que está publicada.
function doGet() {
  return ContentService.createTextOutput('TaiPlay: el servidor funciona.');
}

function doPost(e) {
  var p;
  try {
    p = JSON.parse(e.postData.contents);
  } catch (_) {
    return json_({ ok: false, error: 'peticion' });
  }
  var cerrojo = LockService.getScriptLock();
  try {
    cerrojo.waitLock(20000);
    var fila = buscar_(p.codigo);
    if (!fila || !fila.activo) return json_({ ok: false, error: 'codigo' });
    if (p.accion === 'entrar') return json_(entrar_(fila, p));
    if (p.accion === 'leer') return json_(leer_(fila));
    if (p.accion === 'guardar') return json_(guardar_(fila, p));
    return json_({ ok: false, error: 'peticion' });
  } catch (err) {
    return json_({ ok: false, error: 'servidor', mensaje: String((err && err.message) || err) });
  } finally {
    cerrojo.releaseLock();
  }
}

function entrar_(fila, p) {
  var dispositivo = texto_(p.dispositivo, 60);
  poner_(fila.n, COL.acceso, new Date());
  poner_(fila.n, COL.dispositivo, dispositivo);
  avisar_(fila.nombre || fila.codigo, dispositivo, p.local === true);
  return { ok: true };
}

function leer_(fila) {
  if (!fila.fichero) return { ok: true, datos: null };
  try {
    return { ok: true, datos: DriveApp.getFileById(fila.fichero).getBlob().getDataAsString('UTF-8') };
  } catch (_) {
    // El fichero se ha borrado a mano: como si no hubiera progreso guardado.
    return { ok: true, datos: null };
  }
}

function guardar_(fila, p) {
  var datos = p.datos;
  if (typeof datos !== 'string' || datos.length > MAX_DATOS) return { ok: false, error: 'datos' };
  try {
    if (JSON.parse(datos).app !== 'taiplay') return { ok: false, error: 'datos' };
  } catch (_) {
    return { ok: false, error: 'datos' };
  }
  var fichero = null;
  if (fila.fichero) {
    try {
      fichero = DriveApp.getFileById(fila.fichero);
      if (fichero.isTrashed()) fichero = null;
    } catch (_) {
      fichero = null;
    }
  }
  if (fichero) {
    fichero.setContent(datos);
  } else {
    fichero = carpeta_().createFile(fila.codigo + (fila.nombre ? ' · ' + fila.nombre : '') + '.json', datos, 'application/json');
    poner_(fila.n, COL.fichero, fichero.getId());
  }
  poner_(fila.n, COL.sincronizado, new Date());
  if (p.dispositivo) poner_(fila.n, COL.dispositivo, texto_(p.dispositivo, 60));
  return { ok: true };
}

// «tai-abcd efgh» → «TAIABCDEFGH».
function normalizar_(codigo) {
  return String(codigo == null ? '' : codigo)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

function hoja_() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  return libro.getSheetByName(HOJA) || libro.getSheets()[0];
}

// La fila del código, o null. La casilla «Activo» vacía cuenta como activa
// (filas añadidas a mano); solo la desmarcada, «no» o «falso» la desactivan.
function buscar_(codigo) {
  var buscado = normalizar_(codigo);
  if (!/^TAI[A-Z0-9]{8}$/.test(buscado)) return null;
  var filas = hoja_().getDataRange().getValues();
  for (var i = 1; i < filas.length; i++) {
    var f = filas[i];
    if (normalizar_(f[COL.codigo - 1]) !== buscado) continue;
    var activo = f[COL.activo - 1];
    return {
      n: i + 1,
      codigo: String(f[COL.codigo - 1]).trim(),
      nombre: String(f[COL.nombre - 1] || '').trim(),
      activo: activo !== false && !/^(no|false|falso)$/i.test(String(activo).trim()),
      fichero: String(f[COL.fichero - 1] || '').trim(),
    };
  }
  return null;
}

function poner_(fila, columna, valor) {
  hoja_().getRange(fila, columna).setValue(valor);
}

function texto_(valor, largo) {
  return String(valor == null ? '' : valor).slice(0, largo);
}

function carpeta_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('CARPETA');
  if (id) {
    try {
      var c = DriveApp.getFolderById(id);
      if (!c.isTrashed()) return c;
    } catch (_) {}
  }
  var nueva = DriveApp.createFolder(CARPETA);
  props.setProperty('CARPETA', nueva.getId());
  return nueva;
}

function avisar_(nombre, dispositivo, local) {
  try {
    UrlFetchApp.fetch('https://ntfy.sh/', {
      method: 'post',
      contentType: 'application/json',
      muteHttpExceptions: true,
      payload: JSON.stringify({
        topic: CANAL_AVISOS,
        title: 'TaiPlay: dispositivo nuevo',
        message: nombre + ' ha entrado desde ' + dispositivo + (local ? ' · pruebas en local' : ''),
        tags: ['key'],
      }),
    });
  } catch (_) {
    // Sin aviso, pero se entra igual.
  }
}

function json_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

// Cabecera, casillas «Activo» en las filas con código y la carpeta del
// progreso. Se puede ejecutar las veces que haga falta.
function preparar() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName(HOJA) || libro.getSheets()[0].setName(HOJA);
  var a1 = String(hoja.getRange(1, 1).getValue()).trim();
  if (a1 && a1 !== CABECERA[0]) hoja.insertRowBefore(1);
  hoja.getRange(1, 1, 1, CABECERA.length).setValues([CABECERA]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  var n = hoja.getLastRow() - 1;
  if (n > 0) {
    var codigos = hoja.getRange(2, COL.codigo, n, 1).getValues();
    var casillas = hoja.getRange(2, COL.activo, n, 1);
    var antes = casillas.getValues();
    for (var i = 0; i < n; i++) {
      if (!String(codigos[i][0]).trim()) continue;
      var celda = hoja.getRange(i + 2, COL.activo);
      celda.insertCheckboxes();
      var v = antes[i][0];
      celda.setValue(!(v === false || /^(no|false|falso)$/i.test(String(v).trim())));
    }
  }
  hoja.getRange(2, COL.alta, Math.max(hoja.getMaxRows() - 1, 1), 1).setNumberFormat('yyyy-mm-dd');
  hoja.getRange(2, COL.acceso, Math.max(hoja.getMaxRows() - 1, 1), 1).setNumberFormat('yyyy-mm-dd hh:mm');
  hoja.getRange(2, COL.sincronizado, Math.max(hoja.getMaxRows() - 1, 1), 1).setNumberFormat('yyyy-mm-dd hh:mm');
  hoja.autoResizeColumns(1, CABECERA.length);
  carpeta_();
  libro.toast('Hoja preparada. Ya puedes publicarla como aplicación web.', 'TaiPlay');
}

function nuevoCodigo() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Nuevo código', '¿Para quién es?', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var nombre = r.getResponseText().trim();
  if (!nombre) return;
  var hoja = hoja_();
  var usados = {};
  hoja
    .getDataRange()
    .getValues()
    .forEach(function (f) {
      usados[normalizar_(f[0])] = true;
    });
  var codigo;
  do codigo = generarCodigo_();
  while (usados[normalizar_(codigo)]);
  hoja.appendRow([codigo, nombre, new Date()]);
  hoja.getRange(hoja.getLastRow(), COL.activo).insertCheckboxes().setValue(true);
  ui.alert('Código para ' + nombre, codigo, ui.ButtonSet.OK);
}

// «TAI-XXXX-XXXX» con el azar de dos UUID v4 pasados por SHA-256, para que
// todos los bytes sean aleatorios (Math.random no es seguro).
function generarCodigo_() {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid());
  var letras = '';
  for (var i = 0; i < 8; i++) letras += ALFABETO[(bytes[i] & 255) % ALFABETO.length];
  return 'TAI-' + letras.slice(0, 4) + '-' + letras.slice(4);
}
