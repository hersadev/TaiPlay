import { useState } from 'react';
import { href } from '../hooks/useRoute';
import { useProgress } from '../store/progress';
import { useRuta } from '../hooks/useRuta';
import { SUPUESTOS } from '../engine/ruta.js';
import { today } from '../utils/dates';

// Ruta recomendada (engine/ruta.js): el orden de estudio para quien parte de
// cero, con cada paso marcado según el progreso guardado.
export default function RutaPage() {
  const ruta = useRuta();
  const { siguiente, hechos, total } = ruta;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="font-mono text-sm text-green-400">alumno@taiplay:~$ ./ruta --desde-cero</p>
      <h1 className="mt-1 text-2xl font-bold text-gray-100 sm:text-3xl">Ruta recomendada</h1>
      <p className="mt-3 text-gray-300">
        El orden en que conviene estudiar si partes de cero, pensado según{' '}
        <a href={href('examen')} className="text-yellow-400 underline hover:text-yellow-300">
          cuánto pesa cada cosa en el examen
        </a>
        . No hace falta seguirla al pie de la letra: cada paso se marca solo cuando lo completas, vayas por donde vayas.
      </p>

      <div className="mt-5">
        <div className="mb-1 flex justify-between text-xs text-gray-400">
          <span>
            {hechos} de {total} pasos
          </span>
          <span>{Math.round((hechos / total) * 100)} %</span>
        </div>
        <div className="h-2 rounded bg-gray-800">
          <div className="h-2 rounded bg-green-500" style={{ width: `${(hechos / total) * 100}%` }} />
        </div>
      </div>

      {siguiente ? (
        <section className="mt-6 rounded-xl border border-yellow-700/60 bg-gray-900 p-5">
          <p className="text-xs uppercase tracking-wide text-yellow-400">Tu siguiente paso</p>
          <h2 className="mt-1 text-lg font-semibold text-gray-100">{siguiente.title}</h2>
          <p className="mt-1 text-sm text-gray-300">{siguiente.text}</p>
          <div className="mt-4">
            <Accion paso={siguiente} principal />
          </div>
        </section>
      ) : (
        <section className="mt-6 rounded-xl border border-green-700/60 bg-gray-900 p-5">
          <h2 className="text-lg font-semibold text-green-300">✓ Has completado la ruta</h2>
          <p className="mt-1 text-sm text-gray-300">
            Ya solo queda mantenerlo: la sesión de cada día, las falladas y un simulacro por semana hasta el examen.
          </p>
        </section>
      )}

      <section className="mt-6 rounded-xl border border-gray-800 bg-gray-900/60 p-4 text-sm text-gray-300">
        <h2 className="font-semibold text-gray-100">Cada día, vayas por donde vayas</h2>
        <p className="mt-1">
          Además del paso en el que estés, unos minutos de repaso: la{' '}
          <a href={href('sesion')} className="text-yellow-400 hover:text-yellow-300">
            sesión de hoy
          </a>{' '}
          trae las preguntas falladas que toca repasar, las tarjetas de legislación del día y unas pocas preguntas nuevas de tus temas
          más flojos. Lo que no se repasa se olvida, y estudiar un poco cada día rinde más que una tarde larga a la semana.
        </p>
      </section>

      <ol className="mt-8 space-y-4">
        {ruta.etapas.map((e, i) => (
          <Etapa key={e.id} etapa={e} n={i + 1} actual={siguiente?.etapa === e.id} />
        ))}
      </ol>
    </div>
  );
}

function Etapa({ etapa, n, actual }) {
  const hechos = etapa.steps.filter((s) => s.done).length;
  return (
    <li className={`rounded-xl border bg-gray-900 ${actual ? 'border-yellow-700/60' : 'border-gray-800'}`}>
      <details open={!etapa.done}>
        <summary className="flex cursor-pointer items-start gap-3 p-4">
          <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-mono text-sm ${
              etapa.done ? 'bg-green-900/60 text-green-300' : actual ? 'bg-yellow-400 text-gray-950' : 'bg-gray-800 text-gray-300'
            }`}
          >
            {etapa.done ? '✓' : n}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-gray-100">{etapa.title}</span>
            <span className="block text-xs text-gray-500">
              {hechos} de {etapa.steps.length} pasos{actual ? ' · estás aquí' : ''}
            </span>
          </span>
        </summary>
        <div className="border-t border-gray-800 p-4 pt-3">
          <p className="text-sm text-gray-400">{etapa.text}</p>
          <ul className="mt-3 space-y-3">
            {etapa.steps.map((s) => (
              <Paso key={s.id} paso={s} />
            ))}
          </ul>
        </div>
      </details>
    </li>
  );
}

function Paso({ paso }) {
  return (
    <li className="flex gap-3 rounded-lg bg-gray-950/40 p-3">
      <span
        aria-label={paso.done ? 'Hecho' : 'Pendiente'}
        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-xs ${
          paso.done ? 'border-green-500 bg-green-900/60 text-green-300' : 'border-gray-600'
        }`}
      >
        {paso.done ? '✓' : ''}
      </span>
      <div className="min-w-0 flex-1">
        <p className={`font-medium ${paso.done ? 'text-gray-400' : 'text-gray-100'}`}>
          {paso.title}
          {paso.optional && <span className="ml-1 text-xs font-normal text-gray-500">(opcional)</span>}
        </p>
        <p className="mt-0.5 text-sm text-gray-400">{paso.text}</p>
        {paso.progress && (
          <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
            <div className="h-1.5 flex-1 rounded bg-gray-800">
              <div
                className={`h-1.5 rounded ${paso.done ? 'bg-green-500' : 'bg-yellow-400'}`}
                style={{ width: `${(paso.progress.n / Math.max(1, paso.progress.total)) * 100}%` }}
              />
            </div>
            <span className="shrink-0">
              {paso.progress.n}/{paso.progress.total}
            </span>
          </div>
        )}
        <div className="mt-2">
          <Accion paso={paso} />
        </div>
      </div>
    </li>
  );
}

// El botón de cada paso; la fecha y la elección del supuesto se resuelven
// aquí mismo.
function Accion({ paso, principal = false }) {
  if (paso.kind === 'fecha') return <Fecha />;
  if (paso.kind === 'eleccion') return <Eleccion stats={paso.stats} />;
  if (!paso.link || (paso.done && !principal)) {
    return paso.link ? (
      <a href={href(paso.link.path, paso.link.params)} className="text-xs text-gray-500 hover:text-gray-300">
        Repasar →
      </a>
    ) : null;
  }
  return (
    <a
      href={href(paso.link.path, paso.link.params)}
      className={
        principal
          ? 'inline-block rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300'
          : 'inline-block rounded-lg border border-gray-600 px-3 py-1.5 text-sm text-gray-200 hover:border-yellow-400'
      }
    >
      {paso.action} →
    </a>
  );
}

function Fecha() {
  const examDate = useProgress((s) => s.settings.examDate);
  const updateSettings = useProgress((s) => s.updateSettings);
  const [value, setValue] = useState(examDate ?? '');
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= today();
  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) updateSettings({ examDate: value });
      }}
    >
      <label className="sr-only" htmlFor="ruta-fecha">
        Fecha del examen
      </label>
      <input
        id="ruta-fecha"
        type="date"
        min={today()}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-1.5 text-sm text-gray-100"
      />
      <button
        type="submit"
        disabled={!valid || value === examDate}
        className="rounded-lg border border-gray-600 px-3 py-1.5 text-sm text-gray-200 hover:border-yellow-400 disabled:opacity-40"
      >
        {examDate ? 'Cambiar' : 'Guardar'}
      </button>
    </form>
  );
}

function Eleccion({ stats }) {
  const supuesto = useProgress((s) => s.guia.supuesto);
  const updateGuia = useProgress((s) => s.updateGuia);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {Object.entries(SUPUESTOS).map(([id, s]) => {
        const st = stats[id];
        const elegido = supuesto === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={elegido}
            onClick={() => updateGuia({ supuesto: id })}
            className={`rounded-lg border p-3 text-left text-sm ${
              elegido ? 'border-yellow-400 bg-yellow-900/20' : 'border-gray-700 hover:border-gray-500'
            }`}
          >
            <span className="block font-semibold text-gray-100">
              {elegido ? '✓ ' : ''}
              {s.label} <span className="font-normal text-gray-400">({s.bloques})</span>
            </span>
            <span className="mt-0.5 block text-xs text-gray-400">{s.temas}</span>
            <span className="mt-1 block text-xs text-gray-500">
              {st.n ? `Llevas ${st.ok} de ${st.n} bien en sus preguntas` : 'Aún no has contestado preguntas de este supuesto'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
