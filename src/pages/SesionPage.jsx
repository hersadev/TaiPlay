import { useState } from 'react';
import { useProgress } from '../store/progress';
import { href } from '../hooks/useRoute';
import { useKeys } from '../hooks/useKeys';
import { planFor, sesionFor } from '../hooks/useHoy';
import { sessionSteps } from '../engine/sesion.js';
import { INTERVALS, MAX_BOX } from '../engine/repaso/srs.js';
import { findTema, temaLabel } from '../data/temario';
import QuestionCard from '../components/quiz/QuestionCard';
import KeyHints from '../components/ui/KeyHints';

const KINDS = {
  fallada: { title: 'Repaso de falladas', short: 'Falladas', tone: 'text-red-300' },
  tarjeta: { title: 'Tarjetas de legislación', short: 'Tarjetas', tone: 'text-yellow-300' },
  nueva: { title: 'Preguntas nuevas', short: 'Nuevas', tone: 'text-blue-300' },
};

// Sesión del día (engine/sesion.js): falladas que tocan, tarjetas y unas
// preguntas nuevas del tema más flojo, una detrás de otra. La sesión se
// monta al entrar y no cambia mientras se hace; cada respuesta se guarda al
// momento, así que salir a medias no pierde nada.
export default function SesionPage() {
  const [sesion] = useState(() => {
    const s = useProgress.getState();
    return sesionFor(s, planFor(s));
  });
  const [steps] = useState(() => sessionSteps(sesion));
  const reviewCard = useProgress((s) => s.reviewCard);
  const cards = useProgress((s) => s.cards);
  const finishSesion = useProgress((s) => s.finishSesion);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState({});
  const [shown, setShown] = useState(false);

  const step = steps[idx];
  const done = idx >= steps.length;
  const answered = results[idx] !== undefined;

  const advance = (res = results) => {
    if (idx + 1 >= steps.length) finishSesion(Object.values(res).filter(Boolean).length, steps.length);
    setIdx(idx + 1);
    setShown(false);
    window.scrollTo(0, 0);
  };

  const rateCard = (ok) => {
    reviewCard(step.card.id, ok);
    const res = { ...results, [idx]: ok };
    setResults(res);
    advance(res);
  };

  useKeys(
    (key) => {
      if (step.kind === 'tarjeta') {
        if (!shown) {
          if (key !== ' ' && key !== 'enter') return false;
          setShown(true);
        } else if (key === 'arrowleft' || key === '1') rateCard(false);
        else if (key === 'arrowright' || key === '2') rateCard(true);
        else return false;
        return true;
      }
      if (key !== 'arrowright' || !answered) return false;
      advance();
      return true;
    },
    !done && steps.length > 0,
  );

  if (!steps.length) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 text-center">
        <h1 className="text-2xl font-bold text-gray-100">Nada para hoy</h1>
        <p className="mt-2 text-gray-400">No te toca repasar nada y ya has respondido todas las preguntas. Prueba un simulacro.</p>
        <a href={href('simulacro')} className="mt-6 inline-block rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300">
          Ir al simulacro →
        </a>
      </div>
    );
  }

  if (done) return <Resumen steps={steps} results={results} />;

  const kind = KINDS[step.kind];
  const ofKind = steps.filter((s) => s.kind === step.kind);
  const posInKind = ofKind.indexOf(step) + 1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="font-semibold text-gray-100">Sesión de hoy</h1>
          <p className="text-xs text-gray-500">
            <span className={kind.tone}>{kind.title}</span> · {posInKind} de {ofKind.length}
            {step.kind === 'nueva' && step.question.tema && ` · ${temaLabel(step.question.tema)}: ${findTema(step.question.tema)?.short ?? ''}`}
          </p>
        </div>
        <span className="text-sm text-gray-400">
          {idx + 1}/{steps.length}
        </span>
        <a href={href('')} className="rounded-lg border border-gray-600 px-3 py-1.5 text-sm text-gray-300 hover:border-gray-400" title="Lo que ya has respondido queda guardado">
          Salir
        </a>
      </div>

      <ol className="mb-4 flex gap-0.5" aria-label={`Paso ${idx + 1} de ${steps.length}`}>
        {steps.map((s, i) => (
          <li
            key={s.id}
            className={`h-2 flex-1 first:rounded-l-full last:rounded-r-full ${
              results[i] === true ? 'bg-green-500' : results[i] === false ? 'bg-red-400' : i === idx ? 'bg-yellow-400' : 'bg-gray-800'
            } ${i > 0 && steps[i - 1].kind !== s.kind ? 'ml-1.5' : ''}`}
          />
        ))}
      </ol>

      {step.kind === 'tarjeta' ? (
        <Tarjeta card={step.card} state={cards[step.card.id]} shown={shown} onShow={() => setShown(true)} onRate={rateCard} />
      ) : (
        <>
          <QuestionCard
            key={step.id}
            question={step.question}
            mode="practice"
            showContext
            keyboard={!answered}
            onAnswer={(ok) => setResults((r) => ({ ...r, [idx]: ok }))}
          />
          {answered && (
            <div className="mt-4 flex justify-end">
              <button type="button" onClick={() => advance()} autoFocus className="rounded-lg bg-yellow-400 px-5 py-2 font-semibold text-gray-950 hover:bg-yellow-300">
                {idx + 1 < steps.length ? 'Siguiente →' : 'Terminar la sesión'}
              </button>
            </div>
          )}
          <div className="mt-4">
            <KeyHints
              items={[
                [['1–4', 'A–D'], 'responder'],
                [['→', 'Intro'], 'siguiente'],
              ]}
            />
          </div>
        </>
      )}
    </div>
  );
}

function Tarjeta({ card, state, shown, onShow, onRate }) {
  return (
    <div className="rounded-xl border border-gray-700 bg-gray-900 p-5">
      <p className="mb-3 text-xs text-gray-400">
        {findTema(card.tema)?.short} · {state ? `caja ${state.box} de ${MAX_BOX}` : 'nueva'}
      </p>
      <p className="text-lg font-medium text-gray-100">{card.q}</p>
      {shown ? (
        <>
          <p className="mt-4 rounded-lg bg-gray-800 p-3 text-lg text-yellow-200">{card.a}</p>
          <p className="mt-1 text-xs text-gray-400">{card.src}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onRate(false)} className="rounded-lg border border-red-400 px-3 py-2 text-red-200 hover:bg-red-900/30">
              ✗ No la sabía
            </button>
            <button type="button" onClick={() => onRate(true)} className="rounded-lg border border-green-500 px-3 py-2 text-green-200 hover:bg-green-900/30">
              ✓ La sabía
              <span className="block text-xs text-green-300/70">vuelve en {INTERVALS[Math.min(MAX_BOX, (state?.box ?? 0) + 1)]} d</span>
            </button>
          </div>
        </>
      ) : (
        <button type="button" onClick={onShow} className="mt-4 w-full rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-gray-950 hover:bg-yellow-300">
          Mostrar la respuesta
        </button>
      )}
      <div className="mt-3">
        <KeyHints
          items={[
            [['Espacio'], 'mostrar'],
            [['←', '1'], 'no la sabía'],
            [['→', '2'], 'la sabía'],
          ]}
        />
      </div>
    </div>
  );
}

function Resumen({ steps, results }) {
  const ok = Object.values(results).filter(Boolean).length;
  const groups = Object.keys(KINDS)
    .map((k) => {
      const idxs = steps.map((s, i) => (s.kind === k ? i : -1)).filter((i) => i >= 0);
      return { k, total: idxs.length, ok: idxs.filter((i) => results[i]).length };
    })
    .filter((g) => g.total);
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 text-center">
      <p className="text-5xl" aria-hidden="true">
        ✅
      </p>
      <h1 className="mt-3 text-2xl font-bold text-gray-100">Sesión de hoy terminada</h1>
      <p className="mt-2 text-gray-400">
        {ok} de {steps.length} bien. Lo que has fallado vuelve al repaso.
      </p>
      <dl className="mx-auto mt-6 grid max-w-md gap-2 sm:grid-cols-3">
        {groups.map((g) => (
          <div key={g.k} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
            <dt className={`text-xs ${KINDS[g.k].tone}`}>{KINDS[g.k].short}</dt>
            <dd className="text-lg font-semibold text-gray-100">
              {g.ok}/{g.total}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href={href('')} className="rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300">
          Volver a la portada
        </a>
        <a href={href('progreso')} className="rounded-lg border border-gray-600 px-5 py-2.5 text-gray-200 hover:border-gray-400">
          Ver mi progreso
        </a>
      </div>
    </div>
  );
}
