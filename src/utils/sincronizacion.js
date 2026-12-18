// Sincronización del progreso entre dispositivos, sin React ni navegador para
// poder probarla desde Node. El servidor (servidor/taiplay.gs) solo guarda y
// devuelve un texto; la fusión se hace aquí.
//
// Una «copia» es { state, extra, cambio, reinicio }:
//   state:    el progreso del store (las claves de BACKUP_KEYS)
//   extra:    lo demás que la app guarda en localStorage con «taiplay:»
//   cambio:   cuándo cambió por última vez (ms); decide qué lado es el más
//             reciente en lo que no se puede sumar (ajustes, racha actual…)
//   reinicio: cuándo se borró todo el progreso por última vez (ms) o 0. Si
//             los dos lados no coinciden, gana entero el del borrado más
//             reciente: así «Borrar todo» no lo deshace otro dispositivo.
import { makeBackup, readBackup } from './backup.js';

// JSON con las claves ordenadas, para comparar sin que importe el orden.
export function estable(v) {
  if (Array.isArray(v)) return `[${v.map(estable).join(',')}]`;
  if (v && typeof v === 'object') {
    const claves = Object.keys(v)
      .filter((k) => v[k] !== undefined)
      .sort();
    return `{${claves.map((k) => `${JSON.stringify(k)}:${estable(v[k])}`).join(',')}}`;
  }
  return JSON.stringify(v) ?? 'null';
}

// Si dos copias guardan lo mismo (sin mirar `cambio`).
export const iguales = (a, b) =>
  estable({ state: a.state, extra: a.extra, reinicio: a.reinicio ?? 0 }) === estable({ state: b.state, extra: b.extra, reinicio: b.reinicio ?? 0 });

const esObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// Une dos objetos { clave: valor }; si la clave está en los dos, f(a, b).
function porClave(a, b, f) {
  const x = esObjeto(a) ? a : {};
  const y = esObjeto(b) ? b : {};
  const out = { ...x };
  for (const [k, v] of Object.entries(y)) out[k] = k in x ? f(x[k], v) : v;
  return out;
}

// Lecciones: superada si lo está en cualquiera de los dos; cada objetivo,
// cumplido si lo está en cualquiera; lo demás, del lado más reciente.
function leccion(a, b) {
  const [viejo, nuevo] = (a?.at ?? 0) > (b?.at ?? 0) ? [b, a] : [a, b];
  const out = { ...viejo, ...nuevo };
  if (a?.done || b?.done) out.done = true;
  if (Array.isArray(a?.objectives) && Array.isArray(b?.objectives)) {
    const n = Math.max(a.objectives.length, b.objectives.length);
    out.objectives = Array.from({ length: n }, (_, i) => Boolean(a.objectives[i] || b.objectives[i]));
  }
  if (a?.at || b?.at) out.at = Math.max(a?.at ?? 0, b?.at ?? 0);
  return out;
}

// Preguntas: la respuesta más reciente (lleva el recuento hasta entonces).
const respuesta = (a, b) => ((b?.at ?? 0) > (a?.at ?? 0) ? b : a);

// Tarjetas: la que se ha repasado más veces; si empatan, la de repaso más tardío.
function tarjeta(a, b) {
  const veces = (t) => (t?.ok ?? 0) + (t?.ko ?? 0);
  if (veces(b) !== veces(a)) return veces(b) > veces(a) ? b : a;
  return String(b?.due ?? '') > String(a?.due ?? '') ? b : a;
}

// Road: el que va más avanzado (primero las vueltas completadas y luego el
// tramo); si van igual, los fallos más altos de cada tramo.
function road(a, b) {
  if (!esObjeto(a)) return b;
  if (!esObjeto(b)) return a;
  if ((a.vueltas ?? 0) !== (b.vueltas ?? 0)) return (a.vueltas ?? 0) > (b.vueltas ?? 0) ? a : b;
  if ((a.cleared ?? 0) !== (b.cleared ?? 0)) return (a.cleared ?? 0) > (b.cleared ?? 0) ? a : b;
  return { ...a, fails: porClave(a.fails, b.fails, (x, y) => Math.max(x ?? 0, y ?? 0)) };
}

// Ruta recomendada: lo del lado más reciente, salvo lo que esté vacío ahí;
// «examen» (si se ha leído la página) se queda en cuanto se lee en uno.
function guia(viejo, nuevo) {
  const out = { ...(esObjeto(viejo) ? viejo : {}) };
  for (const [k, v] of Object.entries(esObjeto(nuevo) ? nuevo : {})) if (v != null) out[k] = v;
  if (viejo?.examen || nuevo?.examen) out.examen = true;
  return out;
}

function sesion(viejo, nuevo) {
  if (!viejo) return nuevo ?? null;
  if (!nuevo) return viejo;
  return String(viejo.day) > String(nuevo.day) ? viejo : nuevo;
}

function intentos(a = [], b = []) {
  const vistos = new Map();
  for (const x of [...a, ...b]) vistos.set(estable(x), x);
  return [...vistos.values()].sort((x, y) => (y?.at ?? 0) - (x?.at ?? 0)).slice(0, 100);
}

const dias = (a = [], b = []) => [...new Set([...a, ...b])].sort().slice(-400);

export function fusionar(a, b) {
  const ra = a.reinicio ?? 0;
  const rb = b.reinicio ?? 0;
  if (ra !== rb) return ra > rb ? a : b;
  const [viejo, nuevo] = (a.cambio ?? 0) > (b.cambio ?? 0) ? [b, a] : [a, b];
  const sa = a.state ?? {};
  const sb = b.state ?? {};
  const sv = viejo.state ?? {};
  const sn = nuevo.state ?? {};
  const state = {
    lessons: porClave(sa.lessons, sb.lessons, leccion),
    answers: porClave(sa.answers, sb.answers, respuesta),
    attempts: intentos(sa.attempts, sb.attempts),
    settings: { ...sv.settings, ...sn.settings },
    badges: porClave(sa.badges, sb.badges, (x, y) => Math.min(x, y)),
    streak: {
      current: sn.streak?.current ?? sv.streak?.current ?? 0,
      best: Math.max(sa.streak?.best ?? 0, sb.streak?.best ?? 0),
    },
    days: dias(sa.days, sb.days),
    cards: porClave(sa.cards, sb.cards, tarjeta),
    road: road(sa.road, sb.road),
    roadLoco: road(sa.roadLoco, sb.roadLoco),
    welcomed: Boolean(sa.welcomed || sb.welcomed),
    nombrePedido: Boolean(sa.nombrePedido || sb.nombrePedido),
    guia: guia(sv.guia, sn.guia),
    sesion: sesion(sv.sesion, sn.sesion),
  };
  return {
    state,
    extra: { ...viejo.extra, ...nuevo.extra },
    cambio: Math.max(a.cambio ?? 0, b.cambio ?? 0),
    reinicio: ra,
  };
}

// El texto que se guarda en el servidor: una copia de seguridad normal
// (utils/backup.js), que también se puede importar a mano, con `cambio` y
// `reinicio`.
export function empaquetar(copia, version, now = new Date()) {
  return JSON.stringify({ ...makeBackup(copia.state, version, copia.extra, now), cambio: copia.cambio ?? 0, reinicio: copia.reinicio ?? 0 });
}

// Lo contrario: { version, state, extra, cambio, reinicio }, o lanza un
// Error si el texto no es una copia válida.
export function desempaquetar(texto) {
  const { version, state, extra } = readBackup(texto);
  const crudo = JSON.parse(texto);
  const num = (v) => (Number.isFinite(v) ? v : 0);
  return { version, state, extra, cambio: num(crudo.cambio), reinicio: num(crudo.reinicio) };
}
