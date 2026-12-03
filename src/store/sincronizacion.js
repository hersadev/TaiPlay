import { create } from 'zustand';
import { SERVIDOR } from '../data/servidor';
import { pedir, describirDispositivo, formatear } from '../utils/acceso';

// El código de acceso y el estado de la sincronización del progreso con el
// servidor (servidor/taiplay.gs). Esto va en la carga inicial; la
// sincronización en sí (store/motorSincronizacion.js, con la fusión de
// utils/sincronizacion.js) se descarga aparte la primera vez que hace falta.

export const CODIGO = 'taiplay-codigo';
// { cambio, reinicio } de este dispositivo (ver utils/sincronizacion.js). Sin
// «:» para que no entre en los extras de la copia.
const META = 'taiplay-sincronizacion';
// El hash que guardaba el acceso anterior, que no necesitaba servidor.
const ANTIGUO = 'taiplay-acceso';

export function almacen() {
  try {
    return window.localStorage;
  } catch (_) {
    return null;
  }
}

function leer(k) {
  try {
    return almacen()?.getItem(k) ?? null;
  } catch (_) {
    return null;
  }
}

export function escribir(k, v) {
  try {
    if (v == null) almacen()?.removeItem(k);
    else almacen()?.setItem(k, v);
  } catch (_) {}
}

export function meta() {
  try {
    return { cambio: 0, reinicio: 0, ...JSON.parse(leer(META) ?? '{}') };
  } catch (_) {
    return { cambio: 0, reinicio: 0 };
  }
}
export const ponerMeta = (cambios) => escribir(META, JSON.stringify({ ...meta(), ...cambios }));

export const dispositivo = () => describirDispositivo(navigator.userAgent);

// estado: 'parado' | 'sincronizando' | 'ok' | 'error'; ultima: ms de la
// última sincronización completa.
export const useSincronizacion = create(() => ({
  codigo: SERVIDOR ? leer(CODIGO) : null,
  antiguo: Boolean(leer(ANTIGUO)),
  estado: 'parado',
  ultima: null,
}));

export const sincronizaActiva = () => Boolean(SERVIDOR && useSincronizacion.getState().codigo);

// Comprueba el código con el servidor y, si vale, lo recuerda en este
// dispositivo. Devuelve null si ha entrado, 'codigo' si no vale o
// 'servidor' si el servidor ha fallado; sin red, lanza el Error de fetch.
export async function entrar(texto) {
  const codigo = formatear(texto);
  const r = await pedir(SERVIDOR, { accion: 'entrar', codigo, dispositivo: dispositivo(), local: Boolean(import.meta.env?.DEV) });
  if (!r.ok) return r.error === 'codigo' ? 'codigo' : 'servidor';
  escribir(CODIGO, codigo);
  escribir(ANTIGUO, null);
  useSincronizacion.setState({ codigo, antiguo: false });
  return null;
}

const motor = () => import('./motorSincronizacion');

// Con un código guardado: empieza a vigilar el progreso y sincroniza.
export function arrancar() {
  if (sincronizaActiva()) motor().then((m) => m.arrancar());
}

export const sincronizar = () => motor().then((m) => m.sincronizar());

// «Borrar todo tu progreso»: aquí y, si hay sincronización, también en el
// servidor y en los demás dispositivos cuando se sincronicen.
export const borrarTodo = () => motor().then((m) => m.borrarTodo());
