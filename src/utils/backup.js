// Copia de seguridad del progreso en un fichero JSON, para pasarlo a otro
// navegador o guardarlo por si el navegador borra los datos (Safari lo hace
// con las webs que no se visitan en 7 días, salvo que estén instaladas).
//   { app: 'taiplay', version, exportedAt, state, extra }
// state: el progreso del store; extra: lo demás que la app guarda en
// localStorage con el prefijo «taiplay:» (el código del editor, los retos).
// El código de acceso no viaja en la copia.

export const PROGRESS_KEY = 'taiplay:progress';

const OBJECTS = ['lessons', 'answers', 'settings', 'badges', 'streak', 'cards', 'road', 'roadLoco', 'guia'];
const ARRAYS = ['attempts', 'days'];
const OTHERS = ['welcomed', 'nombrePedido', 'sesion'];
export const BACKUP_KEYS = [...OBJECTS, ...ARRAYS, ...OTHERS];

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// storage: algo con length/key/getItem (localStorage).
export function extraEntries(storage) {
  const out = {};
  try {
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k?.startsWith('taiplay:') && k !== PROGRESS_KEY) out[k] = storage.getItem(k);
    }
  } catch (_) {
    // Sin almacenamiento: la copia va sin extras.
  }
  return out;
}

export function makeBackup(state, version, extra = {}, now = new Date()) {
  const picked = Object.fromEntries(BACKUP_KEYS.filter((k) => state[k] !== undefined).map((k) => [k, state[k]]));
  return { app: 'taiplay', version, exportedAt: now.toISOString(), state: picked, extra };
}

// Devuelve { version, state, extra, exportedAt } o lanza un Error con un
// mensaje para el usuario. Las claves desconocidas se descartan.
export function readBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (_) {
    throw new Error('El fichero no es un JSON válido.');
  }
  if (!isObject(data) || data.app !== 'taiplay' || !isObject(data.state)) {
    throw new Error('El fichero no es una copia de progreso de TaiPlay.');
  }
  const state = {};
  for (const k of BACKUP_KEYS) {
    const v = data.state[k];
    if (v === undefined) continue;
    const ok = OBJECTS.includes(k) ? isObject(v) : ARRAYS.includes(k) ? Array.isArray(v) : true;
    if (!ok) throw new Error(`La copia está dañada: «${k}» no tiene el formato esperado.`);
    state[k] = v;
  }
  const extra = isObject(data.extra)
    ? Object.fromEntries(Object.entries(data.extra).filter(([k, v]) => k.startsWith('taiplay:') && k !== PROGRESS_KEY && typeof v === 'string'))
    : {};
  return { version: Number.isInteger(data.version) ? data.version : 0, state, extra, exportedAt: data.exportedAt ?? null };
}

// Resumen para confirmar antes de importar.
export const backupSummary = (state) => ({
  preguntas: Object.keys(state.answers ?? {}).length,
  lecciones: Object.values(state.lessons ?? {}).filter((l) => l?.done).length,
  simulacros: (state.attempts ?? []).length,
  dias: (state.days ?? []).length,
});
