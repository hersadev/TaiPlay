// Prueba de extremo a extremo en un Chrome de verdad, sin dependencias: lo
// maneja por el protocolo de DevTools (CDP) con el WebSocket de Node.
//
// Sirve lo compilado en dist/ con `vite preview` y, en cada combinación de
// modo (noche, día) y pantalla (escritorio, móvil), con el navegador limpio:
//   - la pantalla de acceso, la bienvenida y el botón de modo día;
//   - abre todas las páginas: generales, cada ficha del temario, cada
//     supuesto y cada lección de cada ruta;
//   - completa cada lección: las prácticas (terminal, PowerShell, IOS, SQL
//     y web) tecleando las soluciones de referencia de tests/soluciones.js;
//     los tests de lectura, emparejar, el código y los retos con lo que
//     trae la propia lección; las tarjetas pasándolas todas; el test por
//     temas reconociendo cada pregunta; y los ejercicios al azar
//     reproduciendo en Node el mismo ejercicio (con los números que ha
//     sacado Math.random en la página) para escribir su solución;
//   - responde el test de cada ficha del temario y comprueba que entonces
//     se baja su esquema en PDF (y el del bloque al acabar sus temas);
//   - y en cada página comprueba que no haya errores en la consola, que
//     nada se salga a lo ancho y que el texto se lea (contraste mínimo).
//
// Uso:
//   npm run e2e                           compila y lo prueba todo
//   node scripts/e2e.mjs                  prueba lo que ya hay en dist/
//   node scripts/e2e.mjs --rutas web,ia   solo las lecciones de esas rutas
//   node scripts/e2e.mjs --modos dia --pantallas movil
//   node scripts/e2e.mjs --url http://localhost:5173/   contra otro servidor
// Más opciones: --ver (Chrome a la vista), --contraste 4.5 (más estricto;
// por defecto 3). Chrome se busca en las rutas habituales o en $CHROME.
// Sale con código 1 si algo falla.

import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { TRACKS, cargarTodas } from '../src/lessons/index.js';
import { SERVIDOR } from '../src/data/servidor.js';
import { TEMAS } from '../src/data/temario/index.js';
import { PROPIAS } from '../src/data/propias/preguntas.js';
import { DRILL_KINDS, makeExercise } from '../src/engine/drills/index.js';
import { buildPool } from '../src/engine/repaso/pool.js';
import { BLOQUEADAS } from '../src/engine/desbloqueo.js';
import * as SOLUCIONES from '../tests/soluciones.js';
import { OFICIALES } from '../tests/oficiales.js';
import { testFicha } from '../src/engine/testFicha.js';

const { values: opciones } = parseArgs({
  options: {
    rutas: { type: 'string' },
    modos: { type: 'string', default: 'noche,dia' },
    pantallas: { type: 'string', default: 'escritorio,movil' },
    url: { type: 'string' },
    ver: { type: 'boolean', default: false },
    contraste: { type: 'string', default: '3' },
    ayuda: { type: 'boolean', short: 'h', default: false },
  },
});
if (opciones.ayuda) {
  console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n\n')[0].replace(/^\/\/ ?/gm, ''));
  process.exit(0);
}

const lista = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const MODOS = lista(opciones.modos);
const PANTALLAS = lista(opciones.pantallas);
const RUTAS = opciones.rutas ? lista(opciones.rutas) : null;
const MIN_CONTRASTE = Number(opciones.contraste);
for (const m of MODOS) if (!['noche', 'dia'].includes(m)) salir(`Modo desconocido: ${m} (noche o dia)`);
for (const p of PANTALLAS) if (!['escritorio', 'movil'].includes(p)) salir(`Pantalla desconocida: ${p} (escritorio o movil)`);
for (const r of RUTAS ?? []) if (!TRACKS.some((t) => t.id === r)) salir(`Ruta desconocida: ${r} (${TRACKS.map((t) => t.id).join(', ')})`);

// Un móvil corriente (390 × 844, como un iPhone 13/14) y un portátil.
const PANTALLA = {
  escritorio: { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false },
  movil: { width: 390, height: 844, deviceScaleFactor: 3, mobile: true },
};

// Cada tipo de práctica, con sus soluciones (tests/soluciones.js).
const PRACTICAS = {
  terminal: SOLUCIONES.TERMINAL,
  powershell: SOLUCIONES.POWERSHELL,
  ios: SOLUCIONES.IOS,
  sql: SOLUCIONES.SQL,
  web: SOLUCIONES.WEB,
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Las lecciones completas (el catálogo de TRACKS solo trae los títulos), las
// fichas y el banco de preguntas, para saber qué responder.
const LECCIONES = new Map((await cargarTodas()).map((l) => [l.id, l]));
const FICHAS = new Map(TEMAS.map((t) => [t.id, t]));
const EXAMENES = new URL('../src/data/exams/', import.meta.url);
const BANCO = [
  ...readdirSync(EXAMENES)
    .filter((f) => f.endsWith('.json'))
    .flatMap((f) => JSON.parse(readFileSync(new URL(f, EXAMENES))).parts.flatMap((part) => part.questions)),
  ...PROPIAS,
];
const TIPO_DE_EJERCICIO = new Map(Object.entries(DRILL_KINDS).map(([kind, d]) => [d.label, kind]));

// Para comparar textos de la página con los de los datos sin que importe
// el formato (negritas, código, saltos de línea…).
const normalizar = (s) => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

// Se inyecta en cada página antes de que cargue: apunta los números que
// devuelve Math.random (sin cambiarlos) para reproducir los ejercicios al azar.
// El servidor de los códigos y el progreso (servidor/taiplay.gs), de
// mentira: acepta un solo código y guarda en memoria, para no tocar la hoja
// de verdad.
const CODIGO_PRUEBA = 'TAI-PRUE-BA22';
const SERVIDOR_FALSO = `(() => {
  const url = ${JSON.stringify(SERVIDOR)};
  if (!url) return;
  let datos = null;
  window.__datosServidor = () => datos;
  const real = window.fetch;
  window.fetch = async (destino, opciones) => {
    if (String(destino) !== url) return real(destino, opciones);
    const p = JSON.parse(opciones.body);
    let r = { ok: false, error: 'codigo' };
    if (p.codigo === ${JSON.stringify(CODIGO_PRUEBA)}) {
      if (p.accion === 'leer') r = { ok: true, datos };
      else if (p.accion === 'guardar') (datos = p.datos), (r = { ok: true });
      else r = { ok: true };
    }
    return new Response(JSON.stringify(r), { headers: { 'Content-Type': 'application/json' } });
  };
})();`;

const APUNTAR_AZAR = `(() => {
  const azar = Math.random;
  const vistos = [];
  Object.defineProperty(window, '__azar', { value: vistos });
  Math.random = () => {
    const v = azar();
    vistos.push(v);
    return v;
  };
})()`;

function salir(mensaje) {
  console.error(mensaje);
  process.exit(2);
}

// ── Servidor y navegador ────────────────────────────────────────────────

const RAIZ = new URL('..', import.meta.url).pathname;

function avisarSiDistViejo() {
  const dist = join(RAIZ, 'dist/index.html');
  if (!existsSync(dist)) salir('No hay nada compilado en dist/: ejecuta npm run e2e (compila y prueba) o npm run build.');
  const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [statSync(join(d, f)).mtimeMs]));
  if (Math.max(...walk(join(RAIZ, 'src'))) > statSync(dist).mtimeMs) {
    console.log('Aviso: hay cambios en src/ posteriores a dist/. Se prueba lo compilado; para lo último, npm run e2e.\n');
  }
}

async function servir() {
  if (opciones.url) return { base: opciones.url.replace(/\/?$/, '/'), cerrar: () => {} };
  avisarSiDistViejo();
  const { preview } = await import('vite');
  const server = await preview({ root: RAIZ, logLevel: 'silent', preview: { host: '127.0.0.1', port: 4173 } });
  return { base: server.resolvedUrls.local[0], cerrar: () => server.httpServer.close() };
}

function buscarChrome() {
  const candidatos = [
    process.env.CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);
  return candidatos.find((c) => existsSync(c)) ?? salir('No encuentro Chrome: indica su ruta en la variable CHROME.');
}

async function lanzarChrome() {
  const perfil = mkdtempSync(join(tmpdir(), 'taiplay-e2e-'));
  const args = [
    ...(opciones.ver ? [] : ['--headless=new']),
    '--remote-debugging-port=0',
    `--user-data-dir=${perfil}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-sync',
    '--mute-audio',
    ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []),
    'about:blank',
  ];
  const proceso = spawn(buscarChrome(), args, { stdio: 'ignore' });
  const cerrar = async () => {
    if (proceso.exitCode === null) {
      proceso.kill();
      await once(proceso, 'exit');
    }
    rmSync(perfil, { recursive: true, force: true, maxRetries: 5 });
  };
  // Chrome escribe el puerto que ha elegido en el perfil.
  const fichero = join(perfil, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !existsSync(fichero); i++) await sleep(100);
  if (!existsSync(fichero)) {
    await cerrar();
    salir('Chrome no ha arrancado.');
  }
  await sleep(50);
  const [puerto, ruta] = readFileSync(fichero, 'utf8').trim().split('\n');
  return { ws: `ws://127.0.0.1:${puerto}${ruta}`, cerrar };
}

// Cliente CDP mínimo: un WebSocket al navegador y una sesión por pestaña.
function conectar(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const pendientes = new Map();
  const oyentes = new Map();
  ws.addEventListener('message', ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const p = pendientes.get(m.id);
      pendientes.delete(m.id);
      if (m.error) p.reject(new Error(`${p.method}: ${m.error.message}`));
      else p.resolve(m.result);
    } else oyentes.get(m.sessionId)?.(m);
  });
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const i = ++id;
      pendientes.set(i, { resolve, reject, method });
      ws.send(JSON.stringify({ id: i, method, params, sessionId }));
    });
  return new Promise((resolve, reject) => {
    ws.addEventListener('open', () => resolve({ send, oyentes, cerrar: () => ws.close() }));
    ws.addEventListener('error', () => reject(new Error('No se pudo conectar con Chrome.')));
  });
}

// Una pestaña en un contexto propio (como una ventana de incógnito): sin
// progreso, tema ni acceso guardados de otras pasadas.
async function abrirPestana(cdp, pantalla) {
  const { browserContextId } = await cdp.send('Target.createBrowserContext', { disposeOnDetach: true });
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => cdp.send(method, params, sessionId);
  const errores = [];
  const esperando = [];
  cdp.oyentes.set(sessionId, ({ method, params }) => {
    if (method === 'Runtime.exceptionThrown') {
      const d = params.exceptionDetails;
      errores.push(d.exception?.description ?? d.text);
    } else if (method === 'Runtime.consoleAPICalled' && (params.type === 'error' || params.type === 'assert')) {
      errores.push(`console.${params.type}: ${params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
    } else if (method === 'Log.entryAdded' && params.entry.level === 'error') {
      errores.push(`${params.entry.text}${params.entry.url ? ` (${params.entry.url})` : ''}`);
    }
    for (const e of esperando.filter((x) => x.method === method)) {
      esperando.splice(esperando.indexOf(e), 1);
      e.resolve(params);
    }
  });
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: APUNTAR_AZAR });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: SERVIDOR_FALSO });
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', PANTALLA[pantalla]);
  await send('Emulation.setTouchEmulationEnabled', { enabled: pantalla === 'movil', maxTouchPoints: 5 });

  const evaluar = async (expresion) => {
    const r = await send('Runtime.evaluate', { expression: expresion, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const evento = (method) => new Promise((resolve) => esperando.push({ method, resolve }));
  return {
    send,
    errores,
    evaluar,
    // Ejecuta fn(...args) dentro de la página.
    llamar: (fn, ...args) => evaluar(`(${fn})(...${JSON.stringify(args)})`),
    cargar: async (url) => {
      const cargada = evento('Page.loadEventFired');
      await send('Page.navigate', { url });
      await cargada;
    },
    recargar: async () => {
      const cargada = evento('Page.loadEventFired');
      await send('Page.reload');
      await cargada;
    },
    cerrar: () => cdp.send('Target.disposeBrowserContext', { browserContextId }),
  };
}

// ── Dentro de la página ─────────────────────────────────────────────────
// Estas funciones se serializan y se ejecutan en Chrome: no pueden usar
// nada de fuera salvo sus argumentos.

// Espera a que <main> haya pintado algo que no sea «Cargando…» y, si se
// pide, a que el título sea el esperado. Devuelve el h1 que haya.
function listo(titulo) {
  return new Promise((resolve) => {
    const inicio = performance.now();
    const mirar = () => {
      const main = document.querySelector('main');
      const cargando = [...(main?.querySelectorAll('p') ?? [])].some((p) => p.textContent === 'Cargando…');
      const h1 = main?.querySelector('h1')?.textContent.trim() ?? '';
      const ok = main && main.innerText.trim() && !cargando && (!titulo || h1 === titulo);
      if (ok || performance.now() - inicio > 8000) requestAnimationFrame(() => requestAnimationFrame(() => resolve({ ok: Boolean(ok), h1 })));
      else setTimeout(mirar, 50);
    };
    mirar();
  });
}

// Lo que se ve mal: algo que se sale a lo ancho y textos con poco contraste
// (color del texto frente al fondo que tiene detrás, con transparencias).
// ancho es el de la pantalla: en el móvil, innerWidth no sirve, porque
// Chrome ensancha el viewport (y aleja la vista) para que quepa lo que se sale.
function inspeccionar(minimo, ancho) {
  const W = ancho;
  const describir = (el) => {
    const clases = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 6).join('.') : '';
    const texto = (el.innerText ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 50);
    return `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${clases ? `.${clases}` : ''}>${texto ? ` «${texto}»` : ''}`;
  };

  const desborde = document.documentElement.scrollWidth - W;
  const anchos = [];
  if (desborde > 1) {
    const recorta = (el) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true;
      return false;
    };
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      const padre = el.parentElement.getBoundingClientRect();
      // Lo fijo (los avisos) se estira con el viewport: no es la causa.
      if (r.width && r.right > W + 1 && padre.right <= W + 1 && !recorta(el) && getComputedStyle(el).position !== 'fixed') anchos.push(describir(el));
      if (anchos.length >= 3) break;
    }
  }

  const rgba = (c) => {
    const m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return [r, g, b, a];
  };
  const mezclar = ([r, g, b, a], [r2, g2, b2]) => [r * a + r2 * (1 - a), g * a + g2 * (1 - a), b * a + b2 * (1 - a)];
  const lum = (rgb) => {
    const [r, g, b] = rgb.map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  // El fondo efectivo: las capas de fondo desde <html> hasta el elemento.
  // Con imágenes o degradados no se puede saber: se salta.
  const fondo = (el) => {
    const capas = [];
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none') return null;
      const c = rgba(s.backgroundColor);
      if (c && c[3] > 0) capas.push(c);
      if (c && c[3] === 1) break;
    }
    return capas.reverse().reduce((base, capa) => mezclar(capa, base), [255, 255, 255]);
  };
  const opacidad = (el) => {
    let o = 1;
    for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
    return o;
  };

  // Lo que está en plena animación (un aviso que aparece) aún no tiene sus
  // colores de verdad.
  const animados = document.getAnimations().map((a) => a.effect?.target).filter(Boolean);
  const bajos = [];
  const vistos = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || vistos.has(el) || !n.textContent.trim()) continue;
    vistos.add(el);
    if (el.closest('svg, option, [aria-hidden="true"], [disabled], [aria-disabled="true"]')) continue;
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || animados.some((a) => a.contains(el))) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const s = getComputedStyle(el);
    const bg = fondo(el);
    const color = rgba(s.color);
    if (!bg || !color) continue;
    const texto = mezclar([color[0], color[1], color[2], color[3] * opacidad(el)], bg);
    const [a, b] = [lum(texto), lum(bg)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    const grande = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
    if (ratio < (grande ? Math.min(3, minimo) : minimo)) {
      const hex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
      bajos.push({ desc: describir(el), clave: `${typeof el.className === 'string' ? el.className : ''}|${hex(texto)}|${hex(bg)}`, ratio: ratio.toFixed(2), texto: hex(texto), fondo: hex(bg) });
    }
  }
  return { desborde, anchos, bajos, tema: document.documentElement.dataset.theme === 'light' ? 'dia' : 'noche' };
}

// Pulsa el botón (o pestaña, o enlace) cuyo texto o aria-label case.
function pulsar(patron, dentro = 'body') {
  const re = new RegExp(patron);
  const el = [...document.querySelector(dentro).querySelectorAll('button, [role="tab"], a')].find(
    (b) => b.checkVisibility() && (re.test(b.textContent.trim()) || re.test(b.getAttribute('aria-label') ?? '')),
  );
  if (!el) return false;
  el.click();
  return true;
}

// Los objetivos de la práctica que siguen sin marcar.
function pendientes() {
  const caja = [...document.querySelectorAll('main h2')].find((h) => h.textContent === 'Objetivos')?.closest('section');
  if (!caja) return ['(no encuentro la caja de objetivos)'];
  return [...caja.querySelectorAll('li')].filter((li) => li.firstElementChild?.textContent !== '✓').map((li) => li.lastElementChild.textContent);
}

// Lo que ha escrito la última orden en la terminal de la práctica.
function salida() {
  const filas = [...document.querySelector('main [role="log"]').children];
  const i = filas.findLastIndex((f) => f.classList.contains('break-all'));
  return filas
    .slice(i + 1)
    .filter((f) => !f.querySelector('input'))
    .map((f) => f.innerText)
    .join('\n');
}

// Enfoca un campo (por selector, o el input dentro de la etiqueta cuyo
// texto case con el patrón) y selecciona lo que tenga, para escribir encima.
// Con indice, el campo se busca dentro del elemento número indice de los
// que casen con dentro (p. ej. el tercer <article>).
function enfocar(selector, etiqueta, dentro, indice) {
  const raiz = dentro ? document.querySelectorAll(dentro)[indice] : document;
  const el = etiqueta
    ? [...raiz.querySelectorAll('main label')].find((l) => new RegExp(etiqueta).test(l.textContent))?.querySelector('input')
    : raiz?.querySelectorAll(selector)[0];
  if (!el) return false;
  el.focus();
  el.select?.();
  return true;
}

const valorDe = (selector) => document.querySelector(selector)?.value ?? null;

// Pulsa, dentro del elemento número indice de los que casen con dentro, el
// botón cuyo texto sea exactamente texto (o cuyo texto o aria-label case
// con el patrón).
function pulsarEn(dentro, indice, { texto, patron }) {
  const raiz = document.querySelectorAll(dentro)[indice];
  const b = [...(raiz?.querySelectorAll('button') ?? [])].find((x) =>
    texto != null ? x.textContent.trim() === String(texto).trim() : new RegExp(patron).test(x.getAttribute('aria-label') ?? '') || new RegExp(patron).test(x.textContent.trim()),
  );
  if (!b) return false;
  b.click();
  return true;
}

// Si la lección (o ficha) ya consta como completada en el progreso guardado.
function completada(id) {
  try {
    return Boolean(JSON.parse(localStorage.getItem('taiplay:progress')).state.lessons[id]?.done);
  } catch {
    return false;
  }
}

// Test de comprobación (lecciones de lectura y fichas): pulsa en cada
// pregunta la opción con el texto de la correcta.
async function responderQuiz(correctas) {
  const tic = () => new Promise((r) => setTimeout(r, 0));
  const caja = [...document.querySelectorAll('main h2')].find((h) => h.textContent === 'Comprueba que lo has entendido')?.closest('section');
  if (!caja) return 'no encuentro el test';
  const preguntas = caja.querySelectorAll('ol > li');
  if (preguntas.length !== correctas.length) return `el test tiene ${preguntas.length} preguntas y la lección ${correctas.length}`;
  for (const [i, texto] of correctas.entries()) {
    const b = [...preguntas[i].querySelectorAll('button')].find((x) => x.textContent === texto);
    if (!b) return `no encuentro la opción «${texto}»`;
    b.click();
    await tic();
  }
  return null;
}

// Road: responde la primera opción de cada pregunta hasta fallar una y
// comprueba que entonces sale su regla mnemotécnica.
async function fallarRoad() {
  const espera = () => new Promise((r) => setTimeout(r, 50));
  for (let i = 0; i < 10; i++) {
    await espera();
    const opcion = document.querySelector('main article ol button');
    if (!opcion) return `no encuentro la pregunta ${i + 1} del tramo`;
    opcion.click();
    await espera();
    if (document.body.textContent.includes('Tirada perdida')) {
      const regla = document.querySelector('main aside[aria-label="Regla para recordarlo"]');
      return regla?.textContent.trim().length > 40 ? null : 'al fallar no sale la regla mnemotécnica';
    }
    const siguiente = [...document.querySelectorAll('main button')].find((b) => /^(Siguiente pregunta|Terminar el tramo)/.test(b.textContent));
    if (!siguiente) return 'no sale el botón para seguir';
    siguiente.click();
  }
  return null; // Las diez a la primera opción: muy raro, no hay fallo que mirar.
}

// Pulsa un botón de descarga del esquema sin bajar nada de verdad:
// intercepta el clic del enlace y comprueba que lo que iba a descargar es un
// PDF.
async function descargarEsquema(patron) {
  const b = [...document.querySelectorAll('main button')].find((x) => new RegExp(patron).test(x.textContent));
  if (!b) return `no encuentro el botón «${patron}»`;
  const original = HTMLAnchorElement.prototype.click;
  let enlace = null;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download) enlace = { nombre: this.download, href: this.href };
    else original.call(this);
  };
  try {
    b.click();
    for (let i = 0; i < 100 && !enlace; i++) await new Promise((r) => setTimeout(r, 50));
  } finally {
    HTMLAnchorElement.prototype.click = original;
  }
  if (!enlace) return 'no se descarga nada';
  const bytes = new Uint8Array(await (await fetch(enlace.href)).arrayBuffer());
  if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-' || bytes.length < 2000) return `${enlace.nombre} no es un PDF (${bytes.length} bytes)`;
  return null;
}

// Emparejar: cada nombre de la izquierda con su función de la derecha.
async function emparejar(parejas) {
  const tic = () => new Promise((r) => setTimeout(r, 0));
  const caja = [...document.querySelectorAll('main h2')].find((h) => h.textContent.startsWith('Empareja'))?.closest('section');
  if (!caja) return 'no encuentro el juego';
  const [izq, der] = [...caja.querySelectorAll('h3')].map((h) => h.nextElementSibling);
  for (const { left, right } of parejas) {
    const a = [...izq.querySelectorAll('button')].find((b) => b.textContent === left);
    const b = [...der.querySelectorAll('button')].find((x) => x.textContent === right);
    if (!a || !b) return `no encuentro la pareja «${left}»`;
    a.click();
    await tic();
    b.click();
    await tic();
  }
  return null;
}

// Tarjetas: las muestra y las da por sabidas hasta haberlas visto todas.
async function repasarTarjetas(id) {
  const tic = () => new Promise((r) => setTimeout(r, 0));
  const hecha = () => JSON.parse(localStorage.getItem('taiplay:progress') ?? '{}').state?.lessons?.[id]?.done;
  for (let n = 0; n < 3000 && !hecha(); n++) {
    const b = [...document.querySelectorAll('main button')].find((x) => /^(Mostrar la respuesta|✓ La sabía|Empezar el repaso|Quiero \d+ nuevas más)/.test(x.textContent.trim()));
    if (!b) return 'se queda sin tarjetas antes de completarla';
    b.click();
    await tic();
  }
  return hecha() ? null : 'no se completa';
}

// Test por temas: reconoce cada pregunta por su texto (correctas: texto
// normalizado → textos normalizados de las respuestas buenas) y la acierta.
async function hacerTest(id, correctas) {
  const tic = () => new Promise((r) => setTimeout(r, 0));
  const norm = (s) => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const botones = () => [...document.querySelectorAll('main button')];
  const hecha = () => JSON.parse(localStorage.getItem('taiplay:progress') ?? '{}').state?.lessons?.[id]?.done;
  const desconocidas = [];
  for (let ronda = 0; ronda < 3 && !hecha(); ronda++) {
    for (let n = 0; n < 40; n++) {
      const seguir = botones().find((b) => /^(Siguiente →|Ver el resultado)$/.test(b.textContent.trim()));
      if (seguir) {
        seguir.click();
        await tic();
        continue;
      }
      const caja = [...document.querySelectorAll('main section')].find((s) => /^Pregunta \d+ de \d+/.test(s.firstElementChild?.textContent ?? ''));
      if (!caja) break;
      const texto = caja.children[1].innerText;
      const opciones = [...caja.children[2].querySelectorAll('button')];
      const buenas = correctas[norm(texto)] ?? [];
      const j = opciones.findIndex((b) => buenas.includes(norm(b.lastElementChild.textContent)));
      if (j < 0) desconocidas.push(texto.slice(0, 60));
      opciones[Math.max(j, 0)].click();
      await tic();
    }
    if (!hecha()) botones().find((b) => b.textContent.trim() === 'Otra ronda')?.click();
    await tic();
  }
  return hecha() ? null : `no lo supera${desconocidas.length ? `; no reconozco: ${desconocidas.map((t) => `«${t}…»`).join(', ')}` : ''}`;
}

// El ejercicio al azar que hay en pantalla: tipo (la pestaña activa),
// enunciado y los números que ha sacado Math.random desde la última vez.
function leerEjercicio() {
  const tab = document.querySelector('main [aria-label="Tipo de ejercicio"] [aria-selected="true"]')?.textContent ?? '';
  const enunciado = document.querySelector('main form > div')?.innerText ?? '';
  const azar = [...window.__azar];
  window.__azar.length = 0;
  return { tipo: tab.replace(/^✓ /, '').slice(0, tab.replace(/^✓ /, '').lastIndexOf(' · ')), enunciado, azar };
}

// ── La prueba ───────────────────────────────────────────────────────────

const total = { paginas: 0, lecciones: 0, fichas: 0, esquemas: 0, fallos: 0 };

async function pasada(cdp, base, modo, pantalla) {
  console.log(`\n▸ ${modo === 'dia' ? 'modo día' : 'modo noche'} · ${pantalla === 'movil' ? 'móvil' : 'escritorio'}`);
  const p = await abrirPestana(cdp, pantalla);
  const contraste = new Map();
  let fallos = 0;
  // Hasta pulsar el botón de modo día, todo se ve de noche.
  let tema = 'noche';
  const fallo = (donde, mensaje) => {
    fallos++;
    console.log(`  ✗ ${donde}: ${mensaje}`);
  };

  // Errores de consola, desborde y contraste de lo que haya en pantalla.
  const revisar = async (donde) => {
    total.paginas++;
    if (p.errores.length) fallo(donde, `errores en la consola:\n      ${p.errores.splice(0).join('\n      ')}`);
    const r = await p.llamar(inspeccionar, MIN_CONTRASTE, PANTALLA[pantalla].width);
    if (r.tema !== tema) fallo(donde, `se ve en modo ${r.tema === 'dia' ? 'día' : 'noche'}`);
    if (r.desborde > 1) fallo(donde, `se sale ${r.desborde}px a lo ancho por ${r.anchos.join(', ') || '(no sé qué elemento)'}`);
    for (const b of r.bajos) {
      const c = contraste.get(b.clave) ?? { ...b, donde, veces: 0 };
      c.veces++;
      contraste.set(b.clave, c);
    }
  };
  const ir = async (ruta, titulo) => {
    await p.evaluar(`window.__azar.length = 0; location.hash = ${JSON.stringify(`#/${ruta}`)}`);
    const r = await p.llamar(listo, titulo ?? null);
    if (!r.ok) fallo(ruta || 'inicio', titulo ? `no sale la página «${titulo}» (h1: «${r.h1}»)` : 'la página no termina de cargar');
    return r.ok;
  };

  // Acceso: sin código guardado solo se ve la pantalla para escribirlo. Se
  // entra guardando el código, como tras escribirlo. Sin servidor
  // configurado (src/data/servidor.js) no se pide código.
  await p.cargar(base);
  if (SERVIDOR) {
    if (!(await p.evaluar(`Boolean(document.querySelector('#codigo'))`))) fallo('acceso', 'no sale la pantalla del código');
    await revisar('acceso');
    await p.evaluar(`localStorage.setItem('taiplay-codigo', ${JSON.stringify(CODIGO_PRUEBA)})`);
  }
  await p.recargar();
  await p.llamar(listo, null);
  // La bienvenida se descarga aparte (lazy): se le dan unos segundos.
  const hayBienvenida = await p.evaluar(`new Promise((ok) => {
    const t = Date.now();
    const mirar = () => {
      const hay = Boolean(document.querySelector('[role="dialog"]'));
      if (hay || Date.now() - t > 5000) ok(hay);
      else setTimeout(mirar, 50);
    };
    mirar();
  })`);
  if (!hayBienvenida) fallo('bienvenida', 'no sale el panel de bienvenida la primera vez');
  await revisar('bienvenida');
  await p.llamar(pulsar, '^Cerrar$', '[role="dialog"]');
  // Al entrar con código, el progreso se sube al servidor (el falso), y lo
  // que cambia después (la bienvenida cerrada), unos segundos más tarde.
  if (SERVIDOR) {
    let subido = null;
    for (let i = 0; i < 100 && !subido?.state?.welcomed; i++) {
      await sleep(100);
      subido = JSON.parse((await p.evaluar(`window.__datosServidor()`)) ?? 'null');
    }
    if (subido?.app !== 'taiplay') fallo('sincronización', 'el progreso no llega al servidor');
    else if (!subido.state.welcomed) fallo('sincronización', 'no se sube lo que cambia (la bienvenida cerrada)');
  }

  // Con fecha de examen, la cabecera lleva además la cuenta atrás: se pone
  // una a más de 100 días (tres cifras), lo más ancho, para ver que cabe.
  await p.evaluar(`(() => {
    const d = new Date(Date.now() + 200 * 864e5);
    const guardado = JSON.parse(localStorage.getItem('taiplay:progress'));
    guardado.state.settings = { ...guardado.state.settings, examDate: d.toISOString().slice(0, 10) };
    localStorage.setItem('taiplay:progress', JSON.stringify(guardado));
  })()`);
  await p.recargar();
  await p.llamar(listo, null);
  if (!(await p.evaluar(`Boolean(document.querySelector('header a[title^="Quedan"]'))`))) fallo('cabecera', 'no sale la cuenta atrás del examen');

  // El modo día se pone con su botón: en el escritorio, el de la cabecera;
  // en el móvil, dentro del menú. Y tiene que seguir puesto al recargar.
  if (modo === 'dia') {
    if (pantalla === 'movil') {
      await p.llamar(pulsar, '^Abrir el menú$');
      await sleep(50);
      await revisar('menú del móvil');
      await p.llamar(pulsar, 'Cambiar a modo día', '#menu-movil');
    } else {
      await p.llamar(pulsar, '^Cambiar a modo día$', 'header');
    }
    tema = 'dia';
    await revisar('modo día recién puesto');
    await p.recargar();
    await p.llamar(listo, null);
  } else if (pantalla === 'movil') {
    await p.llamar(pulsar, '^Abrir el menú$');
    await sleep(50);
    await revisar('menú del móvil');
    await p.llamar(pulsar, '^Cerrar el menú$');
  }

  // Abre cada página que enlaza la sección (fichas o supuestos) y, en las
  // fichas, responde su test.
  const recorrer = async (seccion, prefijo) => {
    await ir(seccion);
    const enlaces = await p.evaluar(`[...new Set([...document.querySelectorAll('main a[href^="${prefijo}"]')].map((a) => a.getAttribute('href').slice(2)))]`);
    if (!enlaces.length) fallo(seccion, 'no enlaza nada');
    for (const ruta of enlaces) {
      if (!(await ir(ruta))) continue;
      await revisar(ruta);
      const ficha = FICHAS.get(ruta.split('/')[1]);
      if (seccion !== 'temario' || !ficha) continue;
      const error = await p.llamar(responderQuiz, testFicha(ficha, OFICIALES).map((q) => q.options[q.answer]));
      if (error || !(await esperar(p, ficha.id))) {
        fallo(ruta, `el test de la ficha no se completa${error ? `: ${error}` : ''}`);
        continue;
      }
      total.fichas++;
      // Aprobado el test, se puede bajar el esquema del tema y, con el
      // último tema del bloque, el del bloque.
      await sleep(50);
      await revisar(`${ruta} (aprobada)`);
      const pdf = await p.llamar(descargarEsquema, '^Descargar esquema del tema');
      if (pdf) fallo(ruta, `esquema del tema: ${pdf}`);
      else total.esquemas++;
      if (await p.evaluar(`[...document.querySelectorAll('main button')].some((b) => b.textContent.startsWith('Esquema del Bloque'))`)) {
        const deBloque = await p.llamar(descargarEsquema, '^Esquema del Bloque');
        if (deBloque) fallo(ruta, `esquema del bloque: ${deBloque}`);
        else total.esquemas++;
      }
    }
    if (seccion === 'temario' && (await ir('temario'))) {
      const bloques = new Set(TEMAS.map((t) => t.bloque)).size;
      const botones = await p.evaluar(`[...document.querySelectorAll('main button')].filter((b) => b.textContent.startsWith('Esquema del bloque')).length`);
      if (botones !== bloques) fallo('temario', `con todas las fichas aprobadas salen ${botones} de ${bloques} esquemas de bloque`);
    }
    console.log(`  ${seccion}: ${enlaces.length} páginas`);
  };

  // Páginas generales y las fichas que enlaza el temario. Road, Supuestos…
  // salen aún con candado: abiertos se revisan al desbloquearlos.
  if (!RUTAS) {
    const generales = ['', 'aprende', 'temario', 'preguntas', 'road', 'supuestos', 'simulacro', 'editor', 'progreso', 'logros', 'sesion', 'buscar', 'buscar?q=docker', 'examen', 'ruta', 'calculos', 'calculos?temas=todo', 'calculos?temas=raid', 'novedades'];
    for (const ruta of generales) if (await ir(ruta)) await revisar(ruta || 'inicio');
    await recorrer('temario', '#/temario/');
  }

  // Las rutas de Aprende, lección a lección.
  for (const track of TRACKS.filter((t) => !RUTAS || RUTAS.includes(t.id))) {
    if (await ir(`aprende/${track.id}`, track.title)) await revisar(`aprende/${track.id}`);
    let hechas = 0;
    for (const lesson of track.lessons) {
      const ruta = `aprende/${track.id}/${lesson.id}`;
      if (!(await ir(ruta, lesson.title))) continue;
      await revisar(ruta);
      try {
        const error = await completar(p, LECCIONES.get(lesson.id), pantalla);
        if (error) fallo(ruta, error);
        else hechas++;
      } catch (e) {
        fallo(ruta, `se ha atascado: ${e.message}`);
        continue;
      }
      await revisar(`${ruta} (hecha)`);
      // Al completar las primeras lecciones se desbloquea todo y sale el
      // cartel; se revisa, se cierra y se abren los apartados que tenían candado.
      if (await p.evaluar(`Boolean(document.querySelector('#desbloqueo-titulo'))`)) {
        await revisar(`${ruta} (desbloqueo)`);
        await p.llamar(pulsar, '^Seguir aquí$', '[role="dialog"]');
        for (const r of BLOQUEADAS) if (await ir(r)) await revisar(`${r} (desbloqueado)`);
        // Al fallar en el Road sale la regla mnemotécnica de la pregunta.
        if (!RUTAS && (await ir('road'))) {
          const error = (await p.llamar(pulsar, '^Empezar el tramo')) ? await p.llamar(fallarRoad) : 'no se puede empezar el tramo';
          if (error) fallo('road', error);
          else await revisar('road (tirada perdida)');
          // Con el camino completado se puede empezar otra vuelta.
          await p.evaluar(`(() => {
            const guardado = JSON.parse(localStorage.getItem('taiplay:progress'));
            guardado.state.road = { cleared: 99, fails: {} };
            localStorage.setItem('taiplay:progress', JSON.stringify(guardado));
          })()`);
          await p.recargar();
          if (await ir('road')) {
            await revisar('road (completado)');
            await p.evaluar(`window.confirm = () => true`);
            if (!(await p.llamar(pulsar, 'Empezar otra vuelta'))) fallo('road', 'al completarlo no sale el botón de otra vuelta');
            else {
              await new Promise((r) => setTimeout(r, 100));
              const r = await p.evaluar(`(() => {
                const road = JSON.parse(localStorage.getItem('taiplay:progress')).state.road;
                return road.cleared === 0 && road.vueltas === 1 && document.body.textContent.includes('Vuelta 2');
              })()`);
              if (!r) fallo('road', 'otra vuelta no vuelve al primer tramo ni apunta la vuelta');
              else await revisar('road (segunda vuelta)');
            }
          }
        }
        if (!RUTAS) await recorrer('supuestos', '#/supuestos/');
      }
    }
    total.lecciones += hechas;
    console.log(`  ${track.id}: ${hechas}/${track.lessons.length} lecciones completadas`);
  }

  for (const c of contraste.values()) {
    fallo(c.donde, `poco contraste (${c.ratio}:1, texto ${c.texto} sobre ${c.fondo}) en ${c.desc}${c.veces > 1 ? ` y en ${c.veces - 1} sitio(s) más` : ''}`);
  }
  if (!fallos) console.log('  ✓ todo bien');
  total.fallos += fallos;
  await p.cerrar();
}

// Completa la lección como lo haría el alumno. Devuelve qué ha fallado, o
// null si ha quedado completada.
async function completar(p, lesson, pantalla) {
  const sol = PRACTICAS[lesson.type];
  if (sol) {
    if (!sol[lesson.id]) return 'práctica sin solución de referencia en tests/soluciones.js';
    await practicar(p, lesson, sol[lesson.id], pantalla);
    const faltan = await esperarCompletada(p);
    return faltan.length ? `práctica sin completar; faltan: ${faltan.map((f) => `«${f}»`).join(', ')}` : null;
  }
  let error = null;
  if (lesson.type === 'drill') error = await ejercicios(p, lesson, pantalla);
  else if (lesson.type === 'match') error = await p.llamar(emparejar, lesson.pairs);
  else if (lesson.type === 'code') error = await codigo(p, lesson);
  else if (lesson.type === 'flashcards') error = await p.llamar(repasarTarjetas, lesson.id);
  else if (lesson.type === 'test') error = await p.llamar(hacerTest, lesson.id, respuestasDelTest(lesson.temas));
  else error = await p.llamar(responderQuiz, lesson.quiz.map((q) => q.options[q.answer]));
  if (error) return error;
  return (await esperar(p, lesson.id)) ? null : 'no queda completada';
}

// Espera (hasta 5 s: los retos de JavaScript corren en un Worker) a que la
// lección o ficha conste como completada.
async function esperar(p, id) {
  for (let i = 0; i < 50; i++) {
    if (await p.llamar(completada, id)) return true;
    await sleep(100);
  }
  return false;
}

// Para el test por temas: el texto de cada pregunta posible (de examen, de
// las fichas y de las tarjetas) y el de sus respuestas buenas.
function respuestasDelTest(temas) {
  const pool = buildPool(temas, { questions: BANCO, temas: TEMAS });
  const correctas = {};
  for (const q of [...pool.exam, ...pool.ficha, ...pool.cards]) (correctas[normalizar(q.text)] ??= []).push(normalizar(q.options[q.answer]));
  return correctas;
}

// Ejercicios al azar: el mismo ejercicio que la página se genera en Node con
// los números que ha sacado allí Math.random. Por si algo más los ha usado
// antes, se prueba a empezar en cada uno hasta que el enunciado coincide.
function reproducir(kind, azar, enunciado) {
  for (let k = 0; k < azar.length; k++) {
    let i = k;
    const rng = () => {
      if (i >= azar.length) throw new Error('sin números');
      return azar[i++];
    };
    try {
      const ex = makeExercise(kind, rng);
      // Las vallas de código (```xml) no se ven en la página.
      if (normalizar(ex.prompt.replace(/```\w*/g, '')) === normalizar(enunciado)) return ex;
    } catch {
      // Con este comienzo no salen números suficientes: el siguiente.
    }
  }
  return null;
}

async function ejercicios(p, lesson, pantalla) {
  if (pantalla === 'movil' && !(await p.llamar(pulsar, '^Práctica$', 'main'))) return 'no encuentro la pestaña «Práctica»';
  const necesarios = lesson.objectives.reduce((n, o) => n + o.need, 0);
  for (let n = 0; n < necesarios + 5 && !(await p.llamar(completada, lesson.id)); n++) {
    const { tipo, enunciado, azar } = await p.llamar(leerEjercicio);
    const kind = TIPO_DE_EJERCICIO.get(tipo);
    if (!kind) return `no sé qué tipo de ejercicio es «${tipo}»`;
    const ex = reproducir(kind, azar, enunciado);
    if (!ex) return `no he podido reproducir el ejercicio de ${kind}: «${enunciado.slice(0, 80)}»`;
    if (ex.choices) {
      if (!(await p.llamar(pulsarEn, 'main form', 0, { texto: String(ex.fields[0].answer) }))) return `no encuentro la opción «${ex.fields[0].answer}»`;
    } else {
      for (const [i, f] of ex.fields.entries()) {
        if (!(await p.llamar(enfocar, 'input', null, 'main form label', i))) return `no encuentro el campo «${f.label}»`;
        await p.send('Input.insertText', { text: String(f.answer) });
      }
      await p.llamar(pulsarEn, 'main form', 0, { patron: '^Comprobar$' });
    }
    await p.evaluar('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
    if (!(await p.evaluar(`document.querySelector('main form').innerText.includes('✓ ¡Correcto!')`))) return `la respuesta del ejercicio de ${kind} no se da por buena`;
    await p.evaluar('window.__azar.length = 0');
    await p.llamar(pulsarEn, 'main form', 0, { patron: '^Siguiente ejercicio' });
    await p.evaluar('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  }
  return null;
}

// Código: cada ejercicio (la opción buena o la línea del error) y cada reto
// (la solución en JavaScript, o lo que va en los huecos en Java y C#).
async function codigo(p, lesson) {
  const ejercicios = lesson.exercises.length;
  for (const [i, ex] of lesson.exercises.entries()) {
    const boton = ex.task === 'line' ? { patron: `^Línea ${[ex.answer].flat()[0]}:` } : { texto: ex.options[ex.answer] };
    if (!(await p.llamar(pulsarEn, 'main article', i, boton))) return `no encuentro la respuesta del ejercicio ${i + 1}`;
  }
  for (const [i, c] of lesson.challenges.entries()) {
    const k = ejercicios + i;
    if (c.kind === 'js') {
      if (!(await p.llamar(enfocar, 'textarea', null, 'main article', k))) return `no encuentro el editor del reto «${c.title}»`;
      await p.send('Input.insertText', { text: c.solution });
    } else {
      for (const [g, gap] of c.gaps.entries()) {
        if (!(await p.llamar(enfocar, `input[aria-label="Hueco ${g + 1}"]`, null, 'main article', k))) return `no encuentro el hueco ${g + 1} del reto «${c.title}»`;
        await p.send('Input.insertText', { text: gap.accept[0] });
      }
    }
    await p.llamar(pulsarEn, 'main article', k, { patron: 'Comprobar$' });
    let superado = false;
    for (let n = 0; n < 50 && !superado; n++) {
      superado = await p.evaluar(`document.querySelectorAll('main article')[${k}].innerText.includes('¡Reto superado!')`);
      if (!superado) await sleep(100);
    }
    if (!superado) return `el reto «${c.title}» no se supera con su solución`;
  }
  return null;
}

async function practicar(p, lesson, sol, pantalla) {
  // En el móvil la práctica va en su pestaña.
  if (pantalla === 'movil' && !(await p.llamar(pulsar, '^Práctica$', 'main'))) throw new Error('no encuentro la pestaña «Práctica»');
  const cuadro = async () => p.evaluar('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  const escribir = async (texto) => {
    if (texto) await p.send('Input.insertText', { text: texto });
  };
  const intro = async () => {
    for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  };

  if (['terminal', 'powershell', 'ios'].includes(lesson.type)) {
    const orden = async (linea) => {
      if (!(await p.llamar(enfocar, 'main input[aria-label^="Orden"]'))) throw new Error('no encuentro la línea de órdenes');
      // En PowerShell, «!» marca las órdenes que deben fallar.
      await escribir(lesson.type === 'powershell' ? linea.replace(/^!/, '') : linea);
      await intro();
      await cuadro();
      return p.llamar(salida);
    };
    for (const linea of typeof sol === 'function' ? await sol(orden) : sol) await orden(linea);
  } else if (lesson.type === 'sql') {
    for (let i = 0; i < 100 && !(await p.llamar(enfocar, 'main textarea[aria-label="Editor SQL"]')); i++) await sleep(100);
    for (const sentencia of sol) {
      if (!(await p.llamar(enfocar, 'main textarea[aria-label="Editor SQL"]'))) throw new Error('no se ha cargado el motor SQL');
      await escribir(sentencia);
      await p.llamar(pulsar, 'Ejecutar', 'main');
      await cuadro();
    }
  } else if (lesson.type === 'web') {
    const espera = () => sleep(350); // la práctica recalcula 250 ms después de escribir
    if (Array.isArray(sol)) {
      for (const intento of sol) {
        if (!(await p.llamar(enfocar, null, '^(Selector CSS|Expresión XPath)'))) throw new Error('no encuentro dónde escribir');
        await escribir(intento);
        await espera();
      }
    } else {
      // Cada fichero en su pestaña (index.html, estilo.css, documento.xml…).
      const PESTANA = { html: '\\.html$', css: '\\.css$', xml: '\\.xml$', dtd: '\\.dtd$' };
      const editar = async (clave, texto) => {
        const campo = `main textarea[aria-label="${clave.toUpperCase()}"]`;
        if (!(await p.llamar(enfocar, campo))) {
          await p.llamar(pulsar, PESTANA[clave], 'main');
          await cuadro();
          if (!(await p.llamar(enfocar, campo))) throw new Error(`no encuentro el editor de ${clave}`);
        }
        await escribir(texto);
        if ((await p.llamar(valorDe, campo)) !== texto) throw new Error(`el editor de ${clave} no tiene lo escrito`);
        await espera();
      };
      for (const [clave, texto] of Object.entries(sol)) if (typeof texto === 'string') await editar(clave, texto);
      if (sol.xml2) {
        await p.llamar(pulsar, PESTANA.xml, 'main');
        await cuadro();
        await editar('xml', sol.xml2(await p.llamar(valorDe, 'main textarea[aria-label="XML"]')));
      }
    }
  }
}

async function esperarCompletada(p) {
  for (let i = 0; i < 30; i++) {
    if (await p.evaluar(`document.querySelector('main').innerText.includes('¡Lección completada!')`)) return [];
    await sleep(100);
  }
  return p.llamar(pendientes);
}

const inicio = Date.now();
const servidor = await servir();
const chrome = await lanzarChrome();
let cdp;
try {
  cdp = await conectar(chrome.ws);
  const { product } = await cdp.send('Browser.getVersion');
  console.log(`TaiPlay · prueba en ${product} contra ${servidor.base}`);
  for (const modo of MODOS) for (const pantalla of PANTALLAS) await pasada(cdp, servidor.base, modo, pantalla);
} finally {
  cdp?.cerrar();
  await chrome.cerrar();
  servidor.cerrar();
}
const segundos = Math.round((Date.now() - inicio) / 1000);
console.log(`\n${total.fallos ? '✗' : '✓'} ${total.paginas} páginas revisadas, ${total.lecciones} lecciones y ${total.fichas} fichas completadas, ${total.esquemas} esquemas en PDF, ${total.fallos} fallo(s) · ${segundos} s`);
process.exit(total.fallos ? 1 : 0);
