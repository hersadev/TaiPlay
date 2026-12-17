import { useState } from 'react';
import QuestionCard from '../quiz/QuestionCard';
import { topicLabel } from '../../data/topics';
import { useProgress } from '../../store/progress';
import CorteCard from './CorteCard';
import { analizarDudas, esperanzaAzar } from '../../engine/eleccion.js';

const pct = (x) => `${Math.round(x * 100)} %`;
const PENALTY_LABEL = { 0: 'sin penalización', [1 / 4]: '−1/4 por error', [1 / 3]: '−1/3 por error' };

const min = (s) => (s < 60 ? `${s} s` : `${Math.round(s / 60)} min`);

// correccion: lo que de verdad se ha corregido (engine/eleccion.js); flags:
// las preguntas marcadas para revisar (las dudas); tiempos: segundos por
// parte.
export default function ExamResults({ title, questions, answers, result, correccion = null, seen, flags = {}, tiempos = null, onExit }) {
  const penalty = useProgress((s) => s.settings.penalty);
  const [filter, setFilter] = useState('wrong');
  const counted = new Set(result.countedIds);
  const shown = questions.filter((q) => {
    const a = answers[q.id] ?? null;
    if (filter === 'wrong') return a !== null && a !== q.answer && !q.annulled;
    if (filter === 'blank') return a === null && counted.has(q.id);
    if (filter === 'dudas') return flags[q.id];
    return true;
  });
  const topics = Object.entries(result.topics).sort((a, b) => a[1].pct - b[1].pct);
  const dudas = analizarDudas(questions, answers, flags, result.countedIds, penalty);
  const corregidas = correccion ?? { questions, answers };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <header className="rounded-xl border border-gray-700 bg-gray-900 p-5">
        <p className="text-sm text-gray-400">Resultado · {title}</p>
        <div className="mt-2 flex flex-wrap items-end gap-6">
          <div>
            <p className="text-4xl font-bold text-yellow-400">{result.net.toFixed(2)}</p>
            <p className="text-xs text-gray-400">
              aciertos netos de {result.total} ({PENALTY_LABEL[penalty] ?? `−${penalty.toFixed(2)} por error`})
            </p>
          </div>
          <Stat label="Aciertos" value={result.correct} tone="text-green-400" />
          <Stat label="Fallos" value={result.wrong} tone="text-red-400" />
          <Stat label="En blanco" value={result.blank} tone="text-gray-300" />
          <Stat label="Rendimiento" value={pct(result.pct)} tone="text-blue-300" />
        </div>
        {seen?.total > 0 && <SeenNote seen={seen} />}
        <p className="mt-3 text-xs text-gray-500">
          La nota oficial se obtiene transformando las puntuaciones directas según la fórmula que publica el tribunal; esto es una
          estimación para compararte contigo mismo. Las preguntas anuladas no cuentan y en su lugar entran las de reserva.
        </p>
      </header>

      {correccion && correccion.estado !== 'unico' && <EleccionNote correccion={correccion} questions={questions} />}

      <CorteCard questions={corregidas.questions} answers={corregidas.answers} result={result} penalty={penalty} />

      <Estrategia dudas={dudas} blank={result.blank} penalty={penalty} tiempos={tiempos} questions={questions} />

      <section className="rounded-xl border border-gray-700 bg-gray-900 p-5">
        <h2 className="mb-3 font-semibold text-gray-100">Por temas (de peor a mejor)</h2>
        <ul className="space-y-2">
          {topics.map(([id, t]) => (
            <li key={id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm">
              <div>
                <div className="flex justify-between text-gray-300">
                  <span>{topicLabel(id)}</span>
                  <span className="text-gray-500">
                    {t.correct}✓ {t.wrong}✗ {t.blank}○
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded bg-gray-800">
                  <div
                    className={`h-1.5 rounded ${t.pct >= 0.7 ? 'bg-green-500' : t.pct >= 0.4 ? 'bg-yellow-400' : 'bg-red-400'}`}
                    style={{ width: `${Math.round(t.pct * 100)}%` }}
                  />
                </div>
              </div>
              <span className="w-12 text-right font-mono text-gray-300">{pct(t.pct)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-auto font-semibold text-gray-100">Revisión</h2>
          {[
            ['wrong', 'Falladas'],
            ['blank', 'En blanco'],
            ...(dudas.total || Object.values(flags).some(Boolean) ? [['dudas', 'Dudas']] : []),
            ['all', 'Todas'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-full px-3 py-1 text-sm ${filter === id ? 'bg-yellow-400 text-gray-950' : 'bg-gray-800 text-gray-300'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {shown.length === 0 && <p className="text-gray-400">Nada que mostrar con este filtro. 🎉</p>}
        {shown.map((q) => (
          <QuestionCard key={q.id} question={q} mode="review" selected={answers[q.id] ?? null} />
        ))}
      </section>

      <button type="button" onClick={onExit} className="rounded-lg bg-gray-700 px-4 py-2 text-gray-100 hover:bg-gray-600">
        ← Volver
      </button>
    </div>
  );
}

function Stat({ label, value, tone }) {
  return (
    <div>
      <p className={`text-2xl font-semibold ${tone}`}>{value}</p>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  );
}

// Aviso de cuánto de la nota puede ser memoria: preguntas que ya se habían
// respondido antes de empezar.
function SeenNote({ seen }) {
  const frac = seen.seen / seen.total;
  if (frac === 0)
    return <p className="mt-3 rounded-lg bg-green-900/30 p-2 text-sm text-green-100">Todas las preguntas eran nuevas para ti: esta nota mide tu nivel real.</p>;
  return (
    <p className={`mt-3 rounded-lg p-2 text-sm ${frac >= 0.5 ? 'bg-yellow-900/40 text-yellow-100' : 'bg-gray-800 text-gray-200'}`}>
      Ya habías respondido antes {seen.seen} de las {seen.total} preguntas ({Math.round(frac * 100)} %).
      {frac >= 0.5
        ? ' Buena parte de la nota puede ser memoria y no conocimiento: para medir tu nivel real, usa el simulacro mezclado con «priorizar preguntas nuevas».'
        : ' Tenlo en cuenta al compararte con otros simulacros.'}
    </p>
  );
}

// Qué supuesto se ha corregido, o por qué no se ha corregido ninguno.
function EleccionNote({ correccion, questions }) {
  if (correccion.estado === 'ok') {
    const q = questions.find((x) => x.partId === correccion.elegido);
    return (
      <p className="rounded-xl border border-gray-700 bg-gray-900 p-4 text-sm text-gray-300">
        Se ha corregido el <span className="font-semibold text-gray-100">{q.partTitle}</span> ({q.examTitle}), el que marcaste. Las
        respuestas del otro supuesto no cuentan para la nota, pero las tienes en la revisión.
      </p>
    );
  }
  return (
    <p className="rounded-xl border border-red-700 bg-red-900/30 p-4 text-sm text-red-100">
      <span className="font-semibold">La segunda parte no se ha corregido:</span>{' '}
      {correccion.estado === 'ambos' ? 'marcaste los dos supuestos' : 'no marcaste qué supuesto querías que se corrigiera'}, y se
      cuenta como en blanco. En el examen, indica siempre en la hoja de respuestas cuál de los dos eliges (y solo uno).
    </p>
  );
}

// Cómo has gestionado el examen: el tiempo en cada parte, si te ha
// compensado responder las preguntas en las que dudabas y qué dice la
// penalización de las que dejaste en blanco.
function Estrategia({ dudas, blank, penalty, tiempos, questions }) {
  const partes = tiempos ? Object.entries(tiempos).filter(([, s]) => s > 0) : [];
  const titulo = (id) => (id === 'primera' ? 'Primera parte' : (questions.find((q) => q.partId === id)?.partTitle ?? id));
  const total = partes.reduce((n, [, s]) => n + s, 0);
  const azar = esperanzaAzar(penalty);
  const azar1 = esperanzaAzar(penalty, 4, 1);
  if (!partes.length && !dudas.total && !blank) return null;
  return (
    <section className="space-y-3 rounded-xl border border-gray-700 bg-gray-900 p-5 text-sm">
      <h2 className="font-semibold text-gray-100">Cómo has hecho el examen</h2>
      {partes.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Tiempo por parte</h3>
          <ul className="mt-1 space-y-1">
            {partes.map(([id, s]) => (
              <li key={id} className="grid grid-cols-[8rem_minmax(0,1fr)_4rem] items-center gap-3 text-gray-300">
                <span>{titulo(id)}</span>
                <span className="h-1.5 rounded bg-gray-800">
                  <span className="block h-1.5 rounded bg-blue-400" style={{ width: `${Math.round((s / total) * 100)}%` }} />
                </span>
                <span className="text-right font-mono">{min(s)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-gray-500">
            Es el tiempo con cada pregunta en pantalla. El reloj es uno para todo el ejercicio: si el supuesto se te ha quedado
            corto, recuerda que antes de responder hay que leer los dos enunciados y elegir.
          </p>
        </div>
      )}
      {dudas.total > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Las que marcaste como duda</h3>
          <p className="mt-1 text-gray-300">
            De {dudas.total}: <span className="text-green-400">{dudas.correct} acertadas</span>,{' '}
            <span className="text-red-400">{dudas.wrong} falladas</span> y {dudas.blank} en blanco. Te han aportado{' '}
            <span className={`font-mono font-semibold ${dudas.net >= 0 ? 'text-green-300' : 'text-red-300'}`}>
              {dudas.net >= 0 ? '+' : ''}
              {dudas.net.toFixed(2)}
            </span>{' '}
            netos; dejándolas en blanco, 0.{' '}
            {dudas.correct + dudas.wrong > 0 &&
              (dudas.net > 0
                ? 'Cuando dudas, sueles acertar más de lo que pierdes: te compensa responder.'
                : dudas.net < 0
                  ? 'Cuando dudas, pierdes más de lo que ganas: en esas, mejor en blanco salvo que puedas descartar opciones.'
                  : 'Has quedado a la par: ni ganas ni pierdes arriesgando.')}
          </p>
        </div>
      )}
      {blank > 0 && penalty > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Las {blank} en blanco</h3>
          <p className="mt-1 text-gray-300">
            Con {penalty === 1 / 3 ? '−1/3' : `−${penalty.toFixed(2)}`} por error, responder una pregunta completamente al azar vale de
            media {azar.toFixed(2)} netos: {Math.abs(azar) < 0.005 ? 'ni ganas ni pierdes' : azar > 0 ? 'algo ganas' : 'pierdes'}. Pero si
            puedes descartar con seguridad una opción, la esperanza sube a +{azar1.toFixed(2)} por pregunta: en las que tengas una
            opción claramente mal, compensa responder.
          </p>
        </div>
      )}
    </section>
  );
}
