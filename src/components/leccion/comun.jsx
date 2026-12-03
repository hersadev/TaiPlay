import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { findQuestion } from '../../data/exams';
import { href } from '../../hooks/useRoute';
import RichText from '../ui/RichText';
import QuestionCard from '../quiz/QuestionCard';
import { useProgress } from '../../store/progress';

// Piezas comunes a todos los tipos de lección (pages/LessonPage.jsx y las
// prácticas de esta carpeta, que se descargan cada una aparte).

export function Breadcrumb({ track, lesson }) {
  const i = track.lessons.findIndex((l) => l.id === lesson.id);
  return (
    <p className="text-sm text-gray-400">
      <a href={href(`aprende/${track.id}`)} className="hover:text-gray-200">
        {track.title}
      </a>{' '}
      · Lección {i + 1} de {track.lessons.length}
    </p>
  );
}

export function NextNav({ track, next, prev, done }) {
  return (
    <div className="flex flex-wrap gap-2">
      {prev && (
        <a href={href(`aprende/${track.id}/${prev.id}`)} className="rounded-lg border border-gray-600 px-3 py-2 text-sm text-gray-300 hover:border-gray-400">
          ← {prev.title}
        </a>
      )}
      {next ? (
        <a
          href={href(`aprende/${track.id}/${next.id}`)}
          className={`ml-auto rounded-lg px-3 py-2 text-sm font-semibold ${done ? 'bg-yellow-400 text-gray-950 hover:bg-yellow-300' : 'border border-gray-600 text-gray-300'}`}
        >
          {next.title} →
        </a>
      ) : (
        <a href={href(`aprende/${track.id}`)} className="ml-auto rounded-lg border border-gray-600 px-3 py-2 text-sm text-gray-300">
          Volver a la ruta
        </a>
      )}
    </div>
  );
}

// Preguntas reales de examen relacionadas con la lección, para practicar
// justo después de aprenderlo.
export function ExamLinks({ ids }) {
  const qs = (ids ?? []).map(findQuestion).filter(Boolean);
  if (!qs.length) return null;
  return (
    <section id="preguntas-test" className="scroll-mt-20 space-y-3">
      <h2 className="font-semibold text-gray-100">Así lo preguntaron en el examen</h2>
      {qs.map((q) => (
        <QuestionCard key={q.id} question={q} mode="practice" showContext />
      ))}
    </section>
  );
}

function ObjectivesBox({ lesson, done, allDone, onRestart, restartLabel }) {
  const [hintsShown, setHintsShown] = useState(0);
  return (
    <section className="rounded-xl border border-gray-700 bg-gray-900 p-4">
      <h2 className="mb-2 font-semibold text-gray-100">Objetivos</h2>
      <ul className="space-y-2">
        {lesson.objectives.map((o, i) => (
          <li key={o.label} className="flex gap-2 text-sm">
            <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-xs ${done[i] ? 'bg-green-600 text-white' : 'border border-gray-600'}`}>
              {done[i] ? '✓' : ''}
            </span>
            <span className={done[i] ? 'text-gray-400 line-through' : 'text-gray-200'}>{o.label}</span>
          </li>
        ))}
      </ul>
      {allDone && (
        <p className="mt-3 rounded-lg bg-green-900/50 p-2 text-sm text-green-200">¡Lección completada! Puedes seguir trasteando o pasar a la siguiente.</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {hintsShown < lesson.hints.length && (
          <button type="button" onClick={() => setHintsShown((h) => h + 1)} className="rounded-lg border border-gray-600 px-3 py-1 text-gray-300 hover:border-gray-400">
            💡 {hintsShown ? 'Otra pista' : 'Dame una pista'}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            onRestart();
            setHintsShown(0);
          }}
          className="rounded-lg border border-gray-600 px-3 py-1 text-gray-300 hover:border-gray-400"
        >
          ↺ {restartLabel}
        </button>
      </div>
      {hintsShown > 0 && (
        <ol className="mt-3 space-y-1 text-sm text-yellow-200">
          {lesson.hints.slice(0, hintsShown).map((h) => (
            <li key={h} className="break-words font-mono">
              › {h}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

// Aviso al completar todos los objetivos. El recuadro de objetivos queda
// fuera de la vista mientras se practica, así que sin él se puede seguir
// resolviendo sin enterarse. Sale solo al pasar de pendiente a completada,
// no al volver a una lección ya hecha. Se cierra con sus botones, con
// Escape o pulsando fuera. Si la lección trae preguntas tipo test que aún
// no se han respondido nunca, invita a hacerlas antes de seguir.
function CompletadaModal({ lesson, track, next, pendientes, onTest, onClose }) {
  const botonRef = useRef(null);
  useEffect(() => botonRef.current?.focus(), []);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="completada-titulo"
        className="relative w-full max-w-md animate-[logro-entra_.5s_cubic-bezier(.2,1.4,.4,1)] rounded-2xl border border-green-500/70 bg-gray-900 bg-gradient-to-br from-green-600/20 via-gray-900 to-gray-900 p-6 text-center shadow-[0_0_50px_rgba(34,197,94,.25)]"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-md px-1 text-2xl leading-none text-gray-400 hover:bg-gray-800 hover:text-gray-100"
          aria-label="Cerrar"
        >
          ×
        </button>
        <p className="text-5xl" aria-hidden="true">
          🎉
        </p>
        <p className="mt-3 text-xs font-bold uppercase tracking-widest text-green-300">Objetivos cumplidos</p>
        <h2 id="completada-titulo" className="mt-1 text-xl font-bold text-white">
          ¡Lección completada!
        </h2>
        {pendientes ? (
          <p className="mt-2 text-sm text-gray-300">
            Ya has hecho lo necesario en «{lesson.title}». Antes de pasar a la siguiente, te {pendientes === 1 ? 'queda 1 pregunta' : `quedan ${pendientes} preguntas`}{' '}
            tipo test de examen sobre esto: hazlas ahora que lo tienes fresco.
          </p>
        ) : (
          <p className="mt-2 text-sm text-gray-300">
            Ya has hecho lo necesario en «{lesson.title}». Puedes pasar a la siguiente lección o quedarte practicando todo lo que quieras.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {pendientes > 0 && (
            <button
              ref={botonRef}
              type="button"
              onClick={() => {
                onClose();
                onTest();
              }}
              className="rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300"
            >
              Hacer {pendientes === 1 ? 'la pregunta' : 'las preguntas'} tipo test ↓
            </button>
          )}
          <a
            ref={pendientes ? undefined : botonRef}
            href={href(next ? `aprende/${track.id}/${next.id}` : `aprende/${track.id}`)}
            onClick={onClose}
            className={
              pendientes
                ? 'rounded-lg border border-gray-600 px-5 py-2.5 text-gray-200 hover:border-gray-400'
                : 'rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300'
            }
          >
            {next ? 'Siguiente lección →' : 'Volver a la ruta'}
          </a>
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-600 px-5 py-2.5 text-gray-200 hover:border-gray-400">
            Seguir trasteando
          </button>
        </div>
      </div>
    </div>
  );
}

// Preguntas tipo test de la lección que no se han respondido nunca (las
// anuladas no se registran al responderlas, así que no cuentan).
function usePendientes(ids) {
  const answers = useProgress((s) => s.answers);
  return (ids ?? []).map(findQuestion).filter((q) => q && !q.annulled && !answers[q.id]).length;
}

// Lleva a las preguntas tipo test. En el móvil están en la pestaña
// «Explicación», así que primero se cambia a ella.
function useIrAlTest() {
  const show = useContext(PestanaContext);
  return () => {
    show?.('teoria');
    requestAnimationFrame(() => document.getElementById('preguntas-test')?.scrollIntoView({ behavior: 'smooth' }));
  };
}

function AvisoCompletada({ allDone, ...props }) {
  const [antes, setAntes] = useState(allDone);
  const [abierto, setAbierto] = useState(false);
  const pendientes = usePendientes(props.lesson.exam);
  const irAlTest = useIrAlTest();
  if (antes !== allDone) {
    setAntes(allDone);
    setAbierto(!antes && allDone);
  }
  if (!abierto) return null;
  return <CompletadaModal {...props} pendientes={pendientes} onTest={irAlTest} onClose={() => setAbierto(false)} />;
}

// Columna de texto común a las prácticas. En pantalla ancha es la columna
// izquierda, con su propio scroll, y el panel de práctica va a la derecha.
// En el móvil no caben las dos: PracticeLayout muestra unas pestañas y cada
// bloque lleva only-theory u only-practice (ver globals.css) para saber en
// cuál sale. El título y los objetivos salen en las dos.
export function PracticeText({ lesson, track, next, prev, objectives, onRestart, restartLabel, children }) {
  return (
    <div className="space-y-5 lg:min-h-0 lg:overflow-y-auto lg:pr-1">
      <div>
        <Breadcrumb track={track} lesson={lesson} />
        <h1 className="mt-1 text-2xl font-bold text-gray-100">{lesson.title}</h1>
      </div>
      <div className="only-theory">
        <RichText text={lesson.body} />
      </div>
      <div className="only-practice">
        <ObjectivesBox lesson={lesson} {...objectives} onRestart={onRestart} restartLabel={restartLabel} />
      </div>
      {children && <div className="only-practice">{children}</div>}
      <div className="only-theory space-y-5">
        {lesson.curiosity && <p className="rounded-lg border-l-2 border-purple-400 bg-gray-900 p-3 text-sm text-gray-300">💬 {lesson.curiosity}</p>}
        <ExamLinks ids={lesson.exam} />
      </div>
      {/* Al acabar, la siguiente lección también se ofrece en la pestaña de práctica. */}
      <div className={objectives.allDone ? '' : 'only-theory'}>
        <NextNav track={track} next={next} prev={prev} done={objectives.allDone} />
      </div>
      <AvisoCompletada key={lesson.id} allDone={objectives.allDone} lesson={lesson} track={track} next={next} />
    </div>
  );
}

// Cambia de pestaña en el móvil (lo da PracticeLayout).
const PestanaContext = createContext(null);

// Rejilla de las prácticas: PracticeText y el panel (terminal, consola…).
// En el móvil, pestañas «Explicación» y «Práctica»; el panel nunca se
// desmonta, solo se oculta, para no perder lo que se lleva hecho.
export function PracticeLayout({ children: [text, panel] }) {
  const [tab, setTab] = useState('teoria');
  const show = (t) => {
    setTab(t);
    window.scrollTo({ top: 0 });
  };
  const tabClass = (t) =>
    `flex-1 rounded-md px-3 py-2 text-sm font-medium ${tab === t ? 'bg-gray-800 text-yellow-300' : 'text-gray-400 hover:text-gray-200'}`;
  return (
    <div
      data-tab={tab}
      className="practice mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-4 px-4 py-4 lg:h-[calc(100vh-3.5rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
    >
      <div role="tablist" className="sticky top-14 z-10 -mx-4 flex gap-1 border-b border-gray-800 bg-gray-950/95 px-4 py-2 backdrop-blur lg:hidden">
        <button type="button" role="tab" aria-selected={tab === 'teoria'} onClick={() => show('teoria')} className={tabClass('teoria')}>
          Explicación
        </button>
        <button type="button" role="tab" aria-selected={tab === 'practica'} onClick={() => show('practica')} className={tabClass('practica')}>
          Práctica
        </button>
      </div>
      <PestanaContext.Provider value={show}>{text}</PestanaContext.Provider>
      <div className="only-practice lg:grid lg:min-h-0 lg:grid-rows-[minmax(0,1fr)]">{panel}</div>
      <button
        type="button"
        onClick={() => show('practica')}
        className="only-theory rounded-lg bg-yellow-400 px-4 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300 lg:hidden"
      >
        Ir a la práctica →
      </button>
    </div>
  );
}

// Página de lectura con una actividad debajo (emparejar, código, tarjetas…).
// Con `salto`, un botón bajo el título lleva directamente a la actividad:
// en el móvil, tras un texto largo, queda muy abajo.
export function ReadingLayout({ lesson, track, next, prev, done, wide = false, salto, children }) {
  const actividad = useRef(null);
  return (
    <div className={`mx-auto ${wide ? 'max-w-4xl' : 'max-w-3xl'} space-y-6 px-4 py-6`}>
      <div>
        <Breadcrumb track={track} lesson={lesson} />
        <h1 className="mt-1 text-2xl font-bold text-gray-100">{lesson.title}</h1>
        {salto && (
          <button
            type="button"
            onClick={() => actividad.current?.scrollIntoView()}
            className="mt-3 rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-300 hover:border-gray-500 hover:text-gray-100"
          >
            {salto} ↓
          </button>
        )}
      </div>
      <RichText text={lesson.body} />
      <div ref={actividad} className="scroll-mt-20 space-y-6">
        {children}
      </div>
      <ExamLinks ids={lesson.exam} />
      <NextNav track={track} next={next} prev={prev} done={done} />
    </div>
  );
}
