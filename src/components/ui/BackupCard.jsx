import { useEffect, useRef, useState } from 'react';
import { useProgress, VERSION } from '../../store/progress';
import { makeBackup, readBackup, extraEntries, backupSummary } from '../../utils/backup';
import { today } from '../../utils/dates';
import { useSincronizacion, sincronizar } from '../../store/sincronizacion';

const storage = () => {
  try {
    return window.localStorage;
  } catch (_) {
    return null;
  }
};

const fecha = (d) => new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const hora = (d) => new Date(d).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

// Cómo va la sincronización con el servidor (store/sincronizacion.js).
function Sincronizacion() {
  const estado = useSincronizacion((s) => s.estado);
  const ultima = useSincronizacion((s) => s.ultima);
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      {estado === 'sincronizando' ? (
        <span className="text-gray-400">Sincronizando…</span>
      ) : estado === 'error' ? (
        <span className="text-yellow-200/80">No se ha podido sincronizar. Se volverá a intentar al recuperar la conexión o volver a la app.</span>
      ) : ultima ? (
        <span className="text-green-300">✓ Sincronizado a las {hora(ultima)}.</span>
      ) : null}
      {estado !== 'sincronizando' && (
        <button type="button" onClick={() => sincronizar()} className="text-gray-400 underline hover:text-gray-200">
          Sincronizar ahora
        </button>
      )}
    </div>
  );
}

// Exportar e importar el progreso en un fichero JSON (utils/backup.js). Con
// código de acceso el progreso ya viaja solo entre dispositivos; sin él, es la
// única forma de pasarlo a otro navegador o de no perderlo si el navegador
// borra los datos.
export default function BackupCard({ focus = false }) {
  const ref = useRef(null);
  const lastBackup = useProgress((s) => s.lastBackup);
  const markBackup = useProgress((s) => s.markBackup);
  const importState = useProgress((s) => s.importState);
  const sincroniza = useSincronizacion((s) => Boolean(s.codigo));
  const [persisted, setPersisted] = useState(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState(null);
  const [imported, setImported] = useState(false);

  useEffect(() => {
    if (focus) ref.current?.scrollIntoView({ block: 'start' });
  }, [focus]);
  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted, () => {});
  }, []);

  const exportar = () => {
    const ls = storage();
    const data = makeBackup(useProgress.getState(), VERSION, ls ? extraEntries(ls) : {});
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `taiplay-progreso-${today()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    markBackup();
  };

  const elegir = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImported(false);
    try {
      setPending(readBackup(await file.text()));
      setError(null);
    } catch (err) {
      setPending(null);
      setError(err.message);
    }
  };

  const importar = () => {
    importState(pending.state, pending.version);
    const ls = storage();
    for (const [k, v] of Object.entries(pending.extra)) {
      try {
        ls?.setItem(k, v);
      } catch (_) {
        // Sin espacio o sin almacenamiento: el progreso principal ya está.
      }
    }
    setPending(null);
    setImported(true);
  };

  const resumen = pending && backupSummary(pending.state);
  const dias = lastBackup ? Math.floor((Date.now() - lastBackup) / 86400000) : null;

  return (
    <section ref={ref} className="scroll-mt-20 rounded-xl border border-gray-700 bg-gray-900 p-5">
      <h2 className="font-semibold text-gray-100">Copia de seguridad</h2>
      {sincroniza ? (
        <>
          <p className="mt-1 text-sm text-gray-400">
            Tu progreso se guarda con tu código de acceso: entra con él en otro dispositivo y lo tendrás allí. Si quieres, exporta además
            una copia en un fichero.
          </p>
          <Sincronizacion />
        </>
      ) : (
        <p className="mt-1 text-sm text-gray-400">
          Tu progreso se guarda solo en este navegador. Exporta una copia para pasarlo a otro dispositivo o para no perderlo si se borran
          los datos del navegador.
        </p>
      )}
      {sincroniza ? null : persisted === true ? (
        <p className="mt-2 text-xs text-green-300">✓ Este navegador ha aceptado conservar tus datos aunque le falte espacio.</p>
      ) : (
        <p className="mt-2 text-xs text-yellow-200/80">
          Este navegador puede borrar tus datos. En iPhone y iPad (Safari) se borran si pasas 7 días sin entrar, salvo que instales
          TaiPlay en la pantalla de inicio (Compartir → Añadir a pantalla de inicio). Haz una copia de vez en cuando.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={exportar} className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-gray-950 hover:bg-yellow-300">
          Exportar progreso
        </button>
        <label className="cursor-pointer rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-200 hover:border-gray-400 focus-within:border-yellow-400">
          Importar una copia…
          <input type="file" accept="application/json,.json" onChange={elegir} className="sr-only" />
        </label>
        <span className="text-xs text-gray-500">
          {dias === null ? 'Aún no has hecho ninguna copia.' : `Última copia: ${dias === 0 ? 'hoy' : dias === 1 ? 'ayer' : `hace ${dias} días`}.`}
        </span>
      </div>

      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      {imported && <p className="mt-3 text-sm text-green-300">✓ Progreso importado.</p>}
      {pending && (
        <div className="mt-4 rounded-lg border border-red-800 bg-red-900/20 p-4 text-sm">
          <p className="text-gray-100">
            Copia {pending.exportedAt ? `del ${fecha(pending.exportedAt)}` : 'sin fecha'}: {resumen.preguntas} preguntas respondidas,{' '}
            {resumen.lecciones} lecciones y fichas superadas, {resumen.simulacros} simulacros y supuestos y {resumen.dias} días de estudio.
          </p>
          <p className="mt-1 text-red-200">
            {sincroniza
              ? 'Se combina con el progreso que tienes guardado con tu código.'
              : 'Sustituye todo tu progreso actual en este navegador. No se puede deshacer.'}
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={importar} className="rounded-lg bg-red-500 px-4 py-2 font-semibold text-white hover:bg-red-400">
              Sí, importar
            </button>
            <button type="button" onClick={() => setPending(null)} className="rounded-lg border border-gray-600 px-4 py-2 text-gray-200 hover:border-gray-400">
              Cancelar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
