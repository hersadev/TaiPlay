import { useEffect, useMemo, useRef, useState } from 'react';
import QuestionCard from '../quiz/QuestionCard';
import SupuestoContext from './SupuestoContext';
import ExamResults from './ExamResults';
import { scoreExam } from '../../utils/scoring';
import { useProgress } from '../../store/progress';
import { useShallow } from 'zustand/react/shallow';
import { findExam } from '../../data/exams';
import { seenBefore } from '../../engine/simulacro';
import { secondsLeft, toItems } from '../../engine/enCurso.js';
import { corregirEleccion, parteDe, sumarTiempo, supuestosDe } from '../../engine/eleccion.js';
import { useKeys } from '../../hooks/useKeys';
import KeyHints from '../ui/KeyHints';

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const LETTERS = ['a', 'b', 'c', 'd'];

// Examen cronometrado: respondes sin ver soluciones, puedes marcar preguntas
// para revisar y saltar entre ellas, y al entregar (o al acabarse el tiempo)
// se corrige con la penalización configurada.
//
// Si trae los dos supuestos (simulacro completo), se marca cuál se corrige,
// como en la hoja de respuestas del examen (engine/eleccion.js). Las
// respuestas se pueden dar en la tarjeta de la pregunta o en la hoja de
// respuestas, una plantilla con las burbujas A-D de todas. Se apunta cuánto
// tiempo se pasa en cada parte (el de la pregunta que está en pantalla).
//
// Mientras dura se guarda en el progreso (store.enCurso): si se recarga, se
// cierra la pestaña o se va a otra sección, se retoma con `resume` (lo
// guardado). El reloj sigue corriendo mientras tanto, como en el examen.
// route: { path, params } de la página que lo abre, para volver a ella.
export default function ExamRunner({ title, questions, timeLimitMin, kind, route, resume = null, onExit }) {
  const { settings, addAttempt, recordAnswer, saveEnCurso, clearEnCurso } = useProgress(
    useShallow((s) => ({
      settings: s.settings,
      addAttempt: s.addAttempt,
      recordAnswer: s.recordAnswer,
      saveEnCurso: s.saveEnCurso,
      clearEnCurso: s.clearEnCurso,
    })),
  );
  const [answers, setAnswers] = useState(() => resume?.answers ?? {});
  const [flags, setFlags] = useState(() => resume?.flags ?? {});
  const [idx, setIdx] = useState(() => Math.min(resume?.idx ?? 0, questions.length - 1));
  const [result, setResult] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [eleccion, setEleccion] = useState(() => resume?.eleccion ?? {});
  const [hoja, setHoja] = useState(false);
  const [startedAt] = useState(() => resume?.startedAt ?? Date.now());
  const [left, setLeft] = useState(() => secondsLeft(startedAt, timeLimitMin));
  // Las respuestas guardadas al empezar: al corregir, todas pasan a estar
  // respondidas.
  const [previas] = useState(() => useProgress.getState().answers);
  const [supuestos] = useState(() => supuestosDe(questions));

  const q = questions[idx];

  // Tiempo por parte ({ [partId]: ms }): lo que pasa desde la última marca se
  // apunta a la parte de la pregunta que estaba en pantalla. Al retomar, el
  // rato con la página cerrada no se apunta a ninguna.
  const tiempos = useRef(resume?.tiempos ?? {});
  const marca = useRef({ at: Date.now(), part: parteDe(q) });
  const apuntar = () => {
    const now = Date.now();
    tiempos.current = sumarTiempo(tiempos.current, marca.current.part, now - marca.current.at);
    marca.current = { at: now, part: marca.current.part };
  };
  useEffect(() => {
    apuntar();
    marca.current.part = parteDe(q);
  }, [idx]); // eslint-disable-line react-hooks/exhaustive-deps
  const part = useMemo(
    () => (q.partId !== 'primera' ? findExam(q.examId)?.parts.find((p) => p.id === q.partId) : null),
    [q.examId, q.partId],
  );

  const finish = () => {
    apuntar();
    const correccion = corregirEleccion(questions, answers, eleccion);
    const r = scoreExam(correccion.questions, correccion.answers, settings.penalty);
    const seen = seenBefore(correccion.questions, previas);
    const porParte = Object.fromEntries(Object.entries(tiempos.current).map(([k, ms]) => [k, Math.round(ms / 1000)]));
    for (const qq of questions) {
      if (answers[qq.id] && !qq.annulled) recordAnswer(qq.id, answers[qq.id] === qq.answer);
    }
    addAttempt({
      at: Date.now(),
      kind,
      title,
      seconds: Math.round((Date.now() - startedAt) / 1000),
      correct: r.correct,
      wrong: r.wrong,
      blank: r.blank,
      total: r.total,
      net: r.net,
      penalty: settings.penalty,
      seen: seen.seen,
      seenTotal: seen.total,
      tiempos: porParte,
      ...(supuestos.length > 1 ? { eleccion: correccion.elegido ?? correccion.estado } : {}),
      // Desglose por tema, para el simulacro dirigido (engine/simulacro.js).
      topics: Object.fromEntries(Object.entries(r.topics).map(([id, t]) => [id, { correct: t.correct, wrong: t.wrong, total: t.total }])),
    });
    clearEnCurso();
    setResult({ r, correccion, seen, tiempos: porParte });
    window.scrollTo(0, 0);
  };

  // Guarda el intento tras cada cambio para poder retomarlo.
  const [items] = useState(() => toItems(questions));
  const guardar = useRef(null);
  guardar.current = () => {
    if (result) return;
    apuntar();
    saveEnCurso({ kind, title, route, timeLimitMin, startedAt, items, answers, flags, idx, eleccion, tiempos: tiempos.current });
  };
  useEffect(() => guardar.current(), [answers, flags, idx, eleccion]);

  // Recargar o cerrar la pestaña a medias pide confirmación (lo respondido
  // está guardado, pero el reloj no se para).
  useEffect(() => {
    if (result) return undefined;
    const warn = (e) => {
      guardar.current();
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [result]);

  // Cuenta atrás a partir de la hora de inicio: con el móvil bloqueado o la
  // pestaña en segundo plano los intervalos se frenan, pero al volver el
  // reloj marca lo que de verdad queda. Al llegar a cero se entrega solo.
  const finishRef = useRef(finish);
  finishRef.current = finish;
  useEffect(() => {
    if (result) return undefined;
    let n = 0;
    const tick = () => {
      setLeft(secondsLeft(startedAt, timeLimitMin));
      // Cada medio minuto, y al ocultar la pestaña, se guarda también el
      // tiempo por parte.
      if (++n % 30 === 0 || document.hidden) guardar.current();
    };
    const t = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [result, startedAt, timeLimitMin]);
  useEffect(() => {
    if (left === 0 && !result) finishRef.current();
  }, [left, result]);

  // Atajos: 1-4/A-D responden (en QuestionCard), ←/→ se mueven y M marca.
  // Con la confirmación de entrega abierta no se mueve nada.
  useKeys(
    (key) => {
      if (key === 'arrowleft') setIdx((i) => Math.max(0, i - 1));
      else if (key === 'arrowright') setIdx((i) => Math.min(questions.length - 1, i + 1));
      else if (key === 'm') setFlags((f) => ({ ...f, [q.id]: !f[q.id] }));
      else return false;
      return true;
    },
    !result && !confirming,
  );

  if (result) {
    return (
      <ExamResults
        title={title}
        questions={questions}
        answers={answers}
        result={result.r}
        correccion={result.correccion}
        seen={result.seen}
        flags={flags}
        tiempos={result.tiempos}
        onExit={onExit}
      />
    );
  }

  const answered = questions.filter((x) => answers[x.id]).length;
  const marcados = supuestos.filter((id) => eleccion[id]).length;
  const answer = (id, l) => setAnswers((a) => ({ ...a, [id]: l }));
  const sections = [];
  questions.forEach((x, i) => {
    const key = `${x.partTitle}${x.reserve ? ' · reserva' : ''}`;
    if (sections[sections.length - 1]?.key !== key) sections.push({ key, items: [] });
    sections[sections.length - 1].items.push({ x, i });
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-4">
      <div className="sticky top-0 z-10 -mx-4 mb-4 flex flex-wrap items-center gap-3 border-b border-gray-800 bg-gray-950/95 px-4 py-3 backdrop-blur">
        <h1 className="min-w-0 flex-1 truncate font-semibold text-gray-100">{title}</h1>
        <span className="text-sm text-gray-400">
          {answered}/{questions.length} respondidas
        </span>
        <span className={`rounded px-2 py-1 font-mono text-sm ${left < 300 ? 'bg-red-800/60 text-red-100' : 'bg-gray-800 text-gray-100'}`}>
          ⏱ {fmt(left)}
        </span>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-lg bg-yellow-400 px-3 py-1.5 text-sm font-semibold text-gray-950 hover:bg-yellow-300"
        >
          Entregar
        </button>
      </div>

      {confirming && (
        <div className="mb-4 rounded-xl border border-yellow-700 bg-yellow-900/30 p-4 text-sm">
          <p className="mb-3 text-gray-100">
            ¿Entregar ya? Tienes {questions.length - answered} sin responder
            {Object.values(flags).some(Boolean) ? ' y algunas marcadas para revisar' : ''}.
          </p>
          {supuestos.length > 1 && marcados !== 1 && (
            <p className="mb-3 font-semibold text-orange-200">
              {marcados
                ? 'Has marcado los dos supuestos: no se sabe cuál corregir, así que la segunda parte no se corregirá.'
                : 'No has marcado qué supuesto quieres que se corrija: la segunda parte no se corregirá.'}
            </p>
          )}
          <div className="flex gap-2">
            <button type="button" onClick={finish} className="rounded-lg bg-yellow-400 px-3 py-1.5 font-semibold text-gray-950">
              Sí, corregir
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="rounded-lg border border-gray-600 px-3 py-1.5 text-gray-200">
              Seguir
            </button>
          </div>
        </div>
      )}

      <div className={`grid gap-4 ${part ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]' : ''}`}>
        {part && (
          <aside className="rounded-xl border border-gray-700 bg-gray-900 p-4 text-sm lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            <details className="lg:hidden">
              <summary className="cursor-pointer text-yellow-400">Enunciado del {part.title.toLowerCase()}</summary>
              <div className="mt-3">
                <SupuestoContext part={part} />
              </div>
            </details>
            <div className="hidden lg:block">
              <h2 className="mb-2 font-semibold text-yellow-400">{part.title}</h2>
              <SupuestoContext part={part} />
            </div>
          </aside>
        )}

        <div className="min-w-0 space-y-4">
          <QuestionCard
            key={q.id}
            question={q}
            mode="exam"
            selected={answers[q.id] ?? null}
            onSelect={(l) => answer(q.id, l)}
            showSource={false}
            keyboard={!confirming}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx(idx - 1)}
              className="rounded-lg border border-gray-600 px-3 py-1.5 text-sm text-gray-200 disabled:opacity-40"
            >
              ← Anterior
            </button>
            <button
              type="button"
              onClick={() => setFlags((f) => ({ ...f, [q.id]: !f[q.id] }))}
              className={`rounded-lg border px-3 py-1.5 text-sm ${flags[q.id] ? 'border-orange-500 text-orange-300' : 'border-gray-600 text-gray-300'}`}
            >
              {flags[q.id] ? '★ Marcada' : '☆ Marcar para revisar'}
            </button>
            <button
              type="button"
              disabled={idx === questions.length - 1}
              onClick={() => setIdx(idx + 1)}
              className="ml-auto rounded-lg bg-gray-700 px-3 py-1.5 text-sm text-gray-100 hover:bg-gray-600 disabled:opacity-40"
            >
              Siguiente →
            </button>
          </div>

          <KeyHints
            items={[
              [['1–4', 'A–D'], 'responder (otra vez para borrar)'],
              [['←', '→'], 'anterior y siguiente'],
              [['M'], 'marcar para revisar'],
            ]}
          />

          {supuestos.length > 1 && <Eleccion supuestos={supuestos} questions={questions} eleccion={eleccion} onChange={setEleccion} />}

          <nav className="space-y-3 rounded-xl border border-gray-800 p-3" aria-label="Ir a la pregunta">
            <div className="flex gap-1 text-xs" role="tablist">
              {[
                [false, 'Rejilla'],
                [true, 'Hoja de respuestas'],
              ].map(([v, l]) => (
                <button
                  key={l}
                  type="button"
                  role="tab"
                  aria-selected={hoja === v}
                  onClick={() => setHoja(v)}
                  className={`rounded-full px-3 py-1 ${hoja === v ? 'bg-gray-200 text-gray-950' : 'bg-gray-800 text-gray-300'}`}
                >
                  {l}
                </button>
              ))}
            </div>
            {sections.map((s) => (
              <div key={s.key}>
                <p className="mb-1 text-xs text-gray-500">{s.key}</p>
                {hoja ? (
                  <Hoja items={s.items} idx={idx} answers={answers} flags={flags} onGo={setIdx} onAnswer={answer} />
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {s.items.map(({ x, i }) => (
                      <button
                        key={x.id}
                        type="button"
                        onClick={() => setIdx(i)}
                        className={`h-8 w-8 rounded text-xs font-mono ${
                          i === idx
                            ? 'bg-yellow-400 text-gray-950'
                            : flags[x.id]
                              ? 'bg-orange-700 text-white'
                              : answers[x.id]
                                ? 'bg-blue-700 text-white'
                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                        }`}
                        aria-label={`Pregunta ${x.seq ?? x.n}${answers[x.id] ? ', respondida' : ''}`}
                      >
                        {x.seq ?? x.n}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

// Las casillas del supuesto elegido, como en la hoja de respuestas del
// examen: hay que marcar uno (y solo uno) para que se corrija.
function Eleccion({ supuestos, questions, eleccion, onChange }) {
  const marcados = supuestos.filter((id) => eleccion[id]).length;
  return (
    <fieldset className={`rounded-xl border p-3 text-sm ${marcados === 1 ? 'border-gray-800' : 'border-orange-600 bg-orange-950/30'}`}>
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-gray-400">Supuesto que quieres que se corrija</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        {supuestos.map((id) => {
          const q = questions.find((x) => x.partId === id);
          return (
            <label key={id} className="flex items-center gap-2 text-gray-200">
              <input
                type="checkbox"
                checked={Boolean(eleccion[id])}
                onChange={(e) => onChange((el) => ({ ...el, [id]: e.target.checked }))}
                className="accent-yellow-400"
              />
              {q.partTitle} <span className="text-xs text-gray-500">({q.examTitle})</span>
            </label>
          );
        })}
      </div>
      <p className={`mt-1 text-xs ${marcados === 1 ? 'text-gray-500' : 'text-orange-200'}`}>
        {marcados === 1
          ? 'Solo se corrige el supuesto marcado; el otro no cuenta, aunque lo respondas.'
          : marcados
            ? 'Has marcado los dos: así no se corrige ninguno. Deja solo uno.'
            : 'Aún no has marcado ninguno. Lee los dos enunciados y elige: sin marca, la segunda parte no se corrige.'}
      </p>
    </fieldset>
  );
}

// Hoja de respuestas: una fila por pregunta con las burbujas A-D. Pulsar una
// burbuja responde (otra vez, la borra); pulsar el número lleva a la
// pregunta.
function Hoja({ items, idx, answers, flags, onGo, onAnswer }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-x-4 gap-y-1">
      {items.map(({ x, i }) => (
        <div key={x.id} className={`flex items-center gap-1 rounded px-1 ${i === idx ? 'bg-yellow-400/15 ring-1 ring-yellow-400' : ''}`}>
          <button
            type="button"
            onClick={() => onGo(i)}
            className={`w-8 text-right font-mono text-xs ${flags[x.id] ? 'text-orange-300' : 'text-gray-400'} hover:text-yellow-300`}
            aria-label={`Ir a la pregunta ${x.seq ?? x.n}${flags[x.id] ? ', marcada' : ''}`}
          >
            {x.seq ?? x.n}
            {flags[x.id] ? '★' : ''}
          </button>
          {LETTERS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onAnswer(x.id, answers[x.id] === l ? null : l)}
              aria-pressed={answers[x.id] === l}
              aria-label={`Pregunta ${x.seq ?? x.n}, opción ${l.toUpperCase()}`}
              className={`h-7 w-7 rounded-full border text-xs font-semibold ${
                answers[x.id] === l ? 'border-blue-400 bg-blue-600 text-white' : 'border-gray-600 text-gray-400 hover:border-gray-400'
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
