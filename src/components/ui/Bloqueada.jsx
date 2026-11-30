import { href } from '../../hooks/useRoute';
import { usePrimerosPasos, PRIMEROS_PASOS, listaBloqueadas } from '../../hooks/useDesbloqueo';
import { SECTIONS } from '../../data/secciones';
import BackupCard from './BackupCard';
import Prompt from './Prompt';

// Lo que se ve al entrar en un apartado con candado (engine/desbloqueo.js):
// por qué está cerrado, cuánto falta para abrirlo y por dónde seguir. Se
// descarga aparte (lazy en App.jsx), solo si hace falta.
export default function Bloqueada({ seccion, params }) {
  const { lecciones, preguntas } = usePrimerosPasos();
  const s = SECTIONS.find((x) => x.path === seccion);
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Prompt cmd={`./${seccion}`} />
      <div className="mt-3 flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gray-800 text-2xl" aria-hidden="true">
          🔒
        </span>
        <h1 className="text-2xl font-bold text-gray-100 sm:text-3xl">{s?.title ?? seccion}: aún bloqueado</h1>
      </div>
      {s && <p className="mt-4 text-gray-400">{s.text}</p>}
      <p className="mt-3 text-gray-300">
        Para no abrumarte al principio, {listaBloqueadas()} se abren cuando des tus primeros pasos. Se desbloquean todos a la vez en
        cuanto completes <strong className="text-gray-100">{PRIMEROS_PASOS.lecciones} lecciones</strong> o respondas{' '}
        <strong className="text-gray-100">{PRIMEROS_PASOS.preguntas} preguntas</strong> de examen; lo que llegue antes.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Avance label="Lecciones completadas" value={lecciones} max={PRIMEROS_PASOS.lecciones} />
        <Avance label="Preguntas respondidas" value={preguntas} max={PRIMEROS_PASOS.preguntas} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a href={href('ruta')} className="rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300">
          Seguir la ruta recomendada →
        </a>
        <a href={href('preguntas')} className="rounded-lg border border-gray-600 px-5 py-2.5 text-gray-200 hover:border-gray-400">
          Responder preguntas
        </a>
      </div>

      {/* Quien ya estudiaba en otro navegador tiene que poder traer su
          progreso aunque Progreso siga cerrado (el pie enlaza aquí). */}
      {seccion === 'progreso' && (
        <section className="mt-10">
          <p className="mb-3 text-sm text-gray-400">¿Ya estudiabas en otro dispositivo? Importa tu copia de seguridad y se abrirá todo lo que tengas.</p>
          <BackupCard focus={params?.has('copia')} />
        </section>
      )}
    </div>
  );
}

function Avance({ label, value, max }) {
  const pct = Math.round((Math.min(value, max) / max) * 100);
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
      <p className="flex justify-between text-sm">
        <span className="text-gray-300">{label}</span>
        <span className="font-mono text-gray-100">
          {Math.min(value, max)}/{max}
        </span>
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-800" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div className="h-full rounded-full bg-yellow-400" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
