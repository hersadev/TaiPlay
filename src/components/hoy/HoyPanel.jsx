import { useMemo, useState } from 'react';
import { useProgress } from '../../store/progress';
import { href } from '../../hooks/useRoute';
import { useHoy } from '../../hooks/useHoy';
import { addDays, deckStats } from '../../engine/repaso/srs.js';
import { repasoStats } from '../../engine/repaso/falladas.js';
import { BANK } from '../../data/exams';
import { TARJETAS } from '../../data/legislacion/tarjetas.js';
import { today } from '../../utils/dates';

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// «2027-05-22» → «sábado, 22 de mayo de 2027»
const fmtDay = (day) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

// Portada: la sesión del día y el plan hasta el examen. Necesita el banco y
// las tarjetas, así que HomePage lo carga aparte (lazy). Con soloSesion
// (quien acaba de empezar) se queda solo la sesión: la fecha del examen se
// pide en la ruta recomendada.
export default function HoyPanel({ soloSesion = false }) {
  const { plan, sesion } = useHoy();
  const answers = useProgress((s) => s.answers);
  const cards = useProgress((s) => s.cards);
  const day = today();
  const falladas = useMemo(() => repasoStats(BANK, answers, day).pendientes, [answers, day]);
  const tarjetas = useMemo(() => deckStats(TARJETAS, cards, day).pendientes, [cards, day]);
  return (
    <section className={`mt-8 grid gap-4 ${soloSesion ? 'max-w-3xl' : 'lg:grid-cols-2'}`}>
      <SesionCard sesion={sesion} falladas={falladas} tarjetas={tarjetas} estrena={Object.keys(answers).length === 0} />
      {!soloSesion && <PlanCard plan={plan} />}
    </section>
  );
}

// estrena: aún no ha respondido nada. Sin respuestas no hay tema flojo:
// todos empatan y engine/sesion.js elige primero el que más preguntas tiene.
function SesionCard({ sesion, falladas, tarjetas, estrena }) {
  const hecha = useProgress((s) => s.sesion);
  const hoy = hecha?.day === today();
  const preguntas = sesion.falladas.length + sesion.nuevas.length;
  const minutos = Math.max(5, Math.round((preguntas * 1.2 + sesion.tarjetas.length * 0.3) / 5) * 5);
  const temas = sesion.temas.map((t) => t.short);

  return (
    <div className="flex flex-col rounded-xl border border-yellow-700/60 bg-gray-900 p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold text-gray-100">Sesión de hoy</h2>
        {sesion.total > 0 && <span className="text-xs text-gray-500">unos {minutos} min</span>}
      </div>
      {sesion.total ? (
        <ul className="mt-3 space-y-1.5 text-sm text-gray-300">
          {sesion.falladas.length > 0 && (
            <li>
              <span className="text-red-300">●</span> {plural(sesion.falladas.length, 'fallada')} que toca repasar
            </li>
          )}
          {sesion.tarjetas.length > 0 && (
            <li>
              <span className="text-yellow-300">●</span> {plural(sesion.tarjetas.length, 'tarjeta')} de legislación
            </li>
          )}
          {sesion.nuevas.length > 0 && (
            <li>
              <span className="text-blue-300">●</span> {plural(sesion.nuevas.length, 'pregunta nueva', 'preguntas nuevas')}{' '}
              {estrena
                ? temas.length > 1
                  ? 'de los temas que más caen en el examen'
                  : 'del tema que más cae en el examen'
                : `de tu tema más flojo${temas.length > 1 ? ' y los siguientes' : ''}`}
              : <span className="text-gray-400">{temas.join(', ')}</span>
            </li>
          )}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-gray-400">No te queda nada por repasar ni preguntas por estrenar. Toca simulacro.</p>
      )}
      {hoy && (
        <p className="mt-3 text-sm text-green-300">
          ✓ Ya has hecho una hoy ({hecha.ok} de {hecha.total} bien). Si te apetece, otra trae lo que quede.
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4">
        {sesion.total > 0 && (
          <a href={href('sesion')} className="rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300">
            {hoy ? 'Otra sesión' : 'Empezar la sesión'} →
          </a>
        )}
        <span className="flex flex-col gap-1 text-xs">
          {falladas > 0 && (
            <a href={href('preguntas', { estado: 'repaso' })} className="text-red-300 hover:text-red-200">
              Solo las {plural(falladas, 'fallada')} de hoy →
            </a>
          )}
          {tarjetas > 0 && (
            <a href={href('aprende/legislacion/lg-repaso')} className="text-yellow-300 hover:text-yellow-200">
              Solo las {plural(tarjetas, 'tarjeta')} de hoy →
            </a>
          )}
        </span>
      </div>
    </div>
  );
}

function PlanCard({ plan }) {
  const updateSettings = useProgress((s) => s.updateSettings);
  const [editing, setEditing] = useState(false);
  const save = (examDate) => {
    updateSettings({ examDate });
    setEditing(false);
  };

  if (!plan || editing || plan.phase === 'pasado') {
    return (
      <div className="rounded-xl border border-gray-700 bg-gray-900 p-5">
        <h2 className="font-semibold text-gray-100">Tu plan hasta el examen</h2>
        <p className="mt-2 text-sm text-gray-400">
          {plan?.phase === 'pasado'
            ? `La fecha que pusiste (${fmtDay(plan.examDate)}) ya ha pasado. ¿Tienes una nueva?`
            : 'Pon la fecha del examen y TaiPlay lleva la cuenta atrás y calcula cuánto te toca cada día para llegar con todo visto.'}
        </p>
        <DateForm initial={plan?.phase === 'pasado' ? '' : (plan?.examDate ?? '')} onSave={save} onCancel={plan && editing ? () => setEditing(false) : null} onClear={plan ? () => save(null) : null} />
      </div>
    );
  }

  const change = (
    <button type="button" onClick={() => setEditing(true)} className="text-xs text-gray-400 hover:text-gray-200">
      Cambiar la fecha
    </button>
  );

  if (plan.phase === 'hoy') {
    return (
      <div className="rounded-xl border border-green-700 bg-green-900/30 p-5">
        <h2 className="text-2xl font-bold text-green-100">¡Hoy es el examen!</h2>
        <p className="mt-2 text-sm text-green-100/80">Mucha suerte. Lee cada pregunta dos veces y, si dudas entre dos, piensa en la penalización.</p>
        <div className="mt-3">{change}</div>
      </div>
    );
  }

  const finalDesde = addDays(plan.examDate, -plan.reserve);
  return (
    <div className="rounded-xl border border-gray-700 bg-gray-900 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold text-gray-100">Tu plan hasta el examen</h2>
        {change}
      </div>
      <p className="mt-2">
        <span className="font-mono text-4xl font-bold text-yellow-300">{plan.daysLeft}</span>{' '}
        <span className="text-gray-300">{plan.daysLeft === 1 ? 'día' : 'días'}</span>
        {plan.daysLeft >= 14 && <span className="text-sm text-gray-500"> · unas {Math.round(plan.daysLeft / 7)} semanas</span>}
      </p>
      <p className="text-xs text-gray-500">El examen es el {fmtDay(plan.examDate)}.</p>

      {plan.phase === 'final' ? (
        <p className="mt-4 rounded-lg border border-purple-800 bg-purple-900/30 p-3 text-sm text-purple-100">
          Recta final: ya no toca materia nueva. Haz simulacros, repasa las falladas y las tarjetas que toquen y descansa la víspera.
        </p>
      ) : (
        <ul className="mt-4 space-y-3 text-sm">
          <Ritmo
            label="Preguntas nuevas"
            pending={plan.pending.preguntas + plan.hoy.preguntas}
            text={`${plan.perDay.preguntas} al día`}
            done={plan.hoy.preguntas}
            goal={plan.perDay.preguntas}
            doneText="Ya has visto todas las preguntas del banco."
          />
          <Ritmo label="Tarjetas nuevas" pending={plan.pending.tarjetas} text={`${plan.perDay.tarjetas} al día`} doneText="Ya has visto todas las tarjetas." />
          <Ritmo
            label="Fichas del temario"
            pending={plan.pending.fichas}
            text={`${plural(plan.perWeek.fichas, 'ficha')} por semana · te quedan ${plan.pending.fichas}`}
            doneText="Tienes superadas todas las fichas."
          />
          <li className="flex flex-wrap justify-between gap-x-3">
            <span className="text-gray-300">Simulacros</span>
            <span className="text-gray-400">
              uno por semana · esta semana llevas {plan.simulacros.semana}
              {plan.simulacros.semana === 0 && (
                <a href={href('simulacro')} className="ml-2 text-yellow-400 hover:text-yellow-300">
                  hacer uno →
                </a>
              )}
            </span>
          </li>
        </ul>
      )}
      {plan.reserve > 0 && plan.phase === 'estudio' && (
        <p className="mt-4 text-xs text-gray-500">
          El ritmo está calculado para acabar la materia nueva antes del {fmtDay(finalDesde)}: los últimos {plan.reserve} días son de recta final
          (simulacros y repaso).
        </p>
      )}
    </div>
  );
}

function Ritmo({ label, pending, text, done, goal, doneText }) {
  if (!pending) {
    return (
      <li className="flex flex-wrap justify-between gap-x-3">
        <span className="text-gray-300">{label}</span>
        <span className="text-green-300">✓ {doneText}</span>
      </li>
    );
  }
  return (
    <li>
      <div className="flex flex-wrap justify-between gap-x-3">
        <span className="text-gray-300">{label}</span>
        <span className="text-gray-400">
          {text}
          {goal !== undefined && <span className={done >= goal ? 'text-green-300' : 'text-gray-500'}> · hoy {done}/{goal}</span>}
        </span>
      </div>
      {goal !== undefined && (
        <div className="mt-1 h-1.5 rounded bg-gray-800">
          <div className={`h-1.5 rounded ${done >= goal ? 'bg-green-500' : 'bg-yellow-400'}`} style={{ width: `${Math.min(100, (done / Math.max(1, goal)) * 100)}%` }} />
        </div>
      )}
    </li>
  );
}

function DateForm({ initial, onSave, onCancel, onClear }) {
  const [value, setValue] = useState(initial);
  const min = today();
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= today();
  return (
    <form
      className="mt-4 flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave(value);
      }}
    >
      <label className="sr-only" htmlFor="fecha-examen">
        Fecha del examen
      </label>
      <input
        id="fecha-examen"
        type="date"
        min={min}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-gray-100 focus:border-yellow-400 focus:outline-none"
      />
      <button type="submit" disabled={!valid} className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-gray-950 hover:bg-yellow-300 disabled:opacity-40">
        Guardar
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} className="rounded-lg border border-gray-600 px-3 py-2 text-sm text-gray-300 hover:border-gray-400">
          Cancelar
        </button>
      )}
      {onClear && (
        <button type="button" onClick={onClear} className="text-xs text-gray-500 hover:text-red-300">
          Quitar la fecha
        </button>
      )}
    </form>
  );
}
