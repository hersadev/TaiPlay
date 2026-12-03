import { SERVIDOR } from '../data/servidor';
import { useProgress, VERSION, migrateState } from './progress';
import { BACKUP_KEYS, extraEntries } from '../utils/backup';
import { pedir } from '../utils/acceso';
import { fusionar, iguales, empaquetar, desempaquetar } from '../utils/sincronizacion';
import { CODIGO, almacen, escribir, meta, ponerMeta, dispositivo, useSincronizacion, sincronizaActiva } from './sincronizacion';

// La sincronización del progreso con el servidor. Se carga con import()
// desde store/sincronizacion.js para no engordar la carga inicial.
//
// Cada vez que cambia el progreso se espera un poco y se sincroniza: se lee
// lo guardado en el servidor, se fusiona con lo de este dispositivo y se sube
// el resultado. También al volver a la pestaña y al recuperar la conexión.
// Sin red, la app sigue funcionando con lo que hay en el navegador.

const ESPERA = 4000;

const elegir = (s) => Object.fromEntries(BACKUP_KEYS.map((k) => [k, s[k]]));

function copiaLocal() {
  const m = meta();
  const ls = almacen();
  return { state: elegir(useProgress.getState()), extra: ls ? extraEntries(ls) : {}, cambio: m.cambio, reinicio: m.reinicio };
}

// Mientras se aplica lo que llega del servidor, los cambios del store no
// cuentan como cambios de este dispositivo.
let aplicando = false;
function aplicar(copia) {
  aplicando = true;
  try {
    useProgress.setState(copia.state);
    const ls = almacen();
    for (const [k, v] of Object.entries(copia.extra)) {
      try {
        ls?.setItem(k, v);
      } catch (_) {}
    }
  } finally {
    aplicando = false;
  }
  ponerMeta({ cambio: copia.cambio, reinicio: copia.reinicio });
}

// Código dado de baja en la hoja: se vuelve a pedir. El progreso de este
// navegador se queda donde está.
function salir() {
  escribir(CODIGO, null);
  useSincronizacion.setState({ codigo: null, estado: 'parado', ultima: null });
}

const fallo = (r) => Object.assign(new Error(r.mensaje ?? r.error), { codigo: r.error === 'codigo' });

let enMarcha = null;
let otraVez = false;

export function sincronizar() {
  const { codigo } = useSincronizacion.getState();
  if (!SERVIDOR || !codigo) return Promise.resolve();
  if (enMarcha) {
    otraVez = true;
    return enMarcha;
  }
  enMarcha = (async () => {
    useSincronizacion.setState({ estado: 'sincronizando' });
    try {
      const r = await pedir(SERVIDOR, { accion: 'leer', codigo });
      if (!r.ok) throw fallo(r);
      let remoto = null;
      if (r.datos) {
        try {
          const d = desempaquetar(r.datos);
          remoto = { ...d, state: elegir(migrateState(d.state, d.version)) };
        } catch (_) {
          // Lo del servidor está dañado: se sustituye por lo de aquí.
        }
      }
      const local = copiaLocal();
      const fusion = remoto ? fusionar(local, remoto) : local;
      if (!iguales(fusion, local)) aplicar(fusion);
      if (!remoto || !iguales(fusion, remoto)) {
        const g = await pedir(SERVIDOR, { accion: 'guardar', codigo, datos: empaquetar(fusion, VERSION), dispositivo: dispositivo() });
        if (!g.ok) throw fallo(g);
      }
      useSincronizacion.setState({ estado: 'ok', ultima: Date.now() });
    } catch (err) {
      if (err.codigo) salir();
      else useSincronizacion.setState({ estado: 'error' });
    }
  })().finally(() => {
    enMarcha = null;
    if (otraVez) {
      otraVez = false;
      sincronizar();
    }
  });
  return enMarcha;
}

let temporizador = null;
function programar() {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    temporizador = null;
    sincronizar();
  }, ESPERA);
}

let vigilando = false;
function vigilar() {
  if (vigilando) return;
  vigilando = true;
  useProgress.subscribe((s, prev) => {
    if (aplicando || !BACKUP_KEYS.some((k) => s[k] !== prev[k])) return;
    ponerMeta({ cambio: Date.now() });
    programar();
  });
  // Al volver a la pestaña puede haber progreso de otro dispositivo; al
  // dejarla, se sube lo que estuviera esperando.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') sincronizar();
    else if (temporizador) {
      clearTimeout(temporizador);
      temporizador = null;
      sincronizar();
    }
  });
  window.addEventListener('online', () => sincronizar());
}

export function arrancar() {
  if (!sincronizaActiva()) return;
  vigilar();
  sincronizar();
}

export function borrarTodo() {
  useProgress.getState().reset();
  const ahora = Date.now();
  ponerMeta({ cambio: ahora, reinicio: ahora });
  clearTimeout(temporizador);
  temporizador = null;
  sincronizar();
}
