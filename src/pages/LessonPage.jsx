import { lazy, useCallback, useEffect } from 'react';
import { findLesson, findTrack } from '../lessons';
import { useLecciones } from '../hooks/useLecciones';
import { useProgress } from '../store/progress';
import RichText from '../components/ui/RichText';
import ConceptQuiz from '../components/quiz/ConceptQuiz';
import MatchGame from '../components/quiz/MatchGame';
import Flashcards from '../components/repaso/Flashcards';
import TemaTest from '../components/repaso/TemaTest';
import { Breadcrumb, NextNav, ExamLinks, ReadingLayout } from '../components/leccion/comun';
import { TARJETAS } from '../data/legislacion/tarjetas.js';
import { NotFound, TemasDeLaRuta } from './LearnPage';

// Las prácticas con simulador (terminal, switch, PowerShell, SQL, web…) se
// descargan solo al abrir una lección de su tipo; las de lectura, emparejar,
// tarjetas y test van aquí mismo porque no traen motores.
const TIPOS = {
  terminal: lazy(() => import('../components/leccion/TerminalLesson')),
  ios: lazy(() => import('../components/leccion/IosLesson')),
  powershell: lazy(() => import('../components/leccion/PowerShellLesson')),
  sql: lazy(() => import('../components/leccion/SqlLesson')),
  web: lazy(() => import('../components/leccion/WebLesson')),
  drill: lazy(() => import('../components/leccion/DrillLesson')),
  code: lazy(() => import('../components/leccion/CodeLesson')),
  match: MatchLesson,
  flashcards: FlashcardsLesson,
  test: TestLesson,
};

export default function LessonPage({ trackId, lessonId }) {
  const lesson = findLesson(lessonId);
  const track = findTrack(trackId);
  if (!lesson || !track || lesson.trackId !== track.id) return <NotFound />;
  return <LoadedLesson track={track} lessonId={lesson.id} />;
}

// El contenido de la lección llega con el de su ruta (useLecciones); el
// catálogo basta para la ruta, la miga de pan y las lecciones vecinas.
function LoadedLesson({ track, lessonId }) {
  const { lecciones, error } = useLecciones(track.id);
  if (error) return <LoadError />;
  if (!lecciones) return <p className="px-4 py-8 text-center text-sm text-gray-500">Cargando…</p>;
  const lesson = lecciones.find((l) => l.id === lessonId);
  const i = track.lessons.findIndex((l) => l.id === lessonId);
  const next = track.lessons[i + 1] ?? null;
  const prev = track.lessons[i - 1] ?? null;
  const Component = TIPOS[lesson.type] ?? ConceptLesson;
  return <Component key={lesson.id} lesson={lesson} track={track} next={next} prev={prev} />;
}

function LoadError() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 text-center">
      <p className="text-gray-300">No se ha podido descargar la lección. Comprueba la conexión y vuelve a intentarlo.</p>
      <button type="button" onClick={() => location.reload()} className="mt-4 rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-gray-950 hover:bg-yellow-300">
        Reintentar
      </button>
    </div>
  );
}

function ConceptLesson({ lesson, track, next, prev }) {
  const saved = useProgress((s) => s.lessons[lesson.id]);
  const completeLesson = useProgress((s) => s.completeLesson);
  const onComplete = useCallback(() => completeLesson(lesson.id), [completeLesson, lesson.id]);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <div>
        <Breadcrumb track={track} lesson={lesson} />
        <h1 className="mt-1 text-2xl font-bold text-gray-100">{lesson.title}</h1>
      </div>
      <RichText text={lesson.body} />
      <ConceptQuiz quiz={lesson.quiz} origen={`leccion:${lesson.id}`} done={Boolean(saved?.done)} onComplete={onComplete} />
      <ExamLinks ids={lesson.exam} />
      <NextNav track={track} next={next} prev={prev} done={Boolean(saved?.done)} />
    </div>
  );
}

function MatchLesson({ lesson, track, next, prev }) {
  const saved = useProgress((s) => s.lessons[lesson.id]);
  const completeLesson = useProgress((s) => s.completeLesson);
  const onComplete = useCallback(() => completeLesson(lesson.id), [completeLesson, lesson.id]);
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <div>
        <Breadcrumb track={track} lesson={lesson} />
        <h1 className="mt-1 text-2xl font-bold text-gray-100">{lesson.title}</h1>
      </div>
      <RichText text={lesson.body} />
      <MatchGame pairs={lesson.pairs} leftTitle={lesson.leftTitle} rightTitle={lesson.rightTitle} done={Boolean(saved?.done)} onComplete={onComplete} />
      <ExamLinks ids={lesson.exam} />
      <NextNav track={track} next={next} prev={prev} done={Boolean(saved?.done)} />
    </div>
  );
}

// Repaso espaciado: se completa al haber visto todas las tarjetas.
function FlashcardsLesson({ lesson, track, next, prev }) {
  const saved = useProgress((s) => s.lessons[lesson.id]);
  const cards = useProgress((s) => s.cards);
  const completeLesson = useProgress((s) => s.completeLesson);
  const allSeen = TARJETAS.filter((c) => lesson.temas.includes(c.tema)).every((c) => cards[c.id]);
  useEffect(() => {
    if (allSeen && !saved?.done) completeLesson(lesson.id);
  }, [allSeen, saved?.done, completeLesson, lesson.id]);
  return (
    <ReadingLayout {...{ lesson, track, next, prev }} done={Boolean(saved?.done)}>
      <Flashcards temas={lesson.temas} />
    </ReadingLayout>
  );
}

function TestLesson({ lesson, track, next, prev }) {
  const saved = useProgress((s) => s.lessons[lesson.id]);
  const completeLesson = useProgress((s) => s.completeLesson);
  const onPass = useCallback(() => completeLesson(lesson.id), [completeLesson, lesson.id]);
  return (
    <ReadingLayout {...{ lesson, track, next, prev }} done={Boolean(saved?.done)}>
      <TemasDeLaRuta ids={lesson.temas} title="Lo que se pregunta está en estas fichas" />
      {saved?.done && <p className="rounded-lg bg-green-900/40 p-2 text-sm text-green-200">✓ Ya lo superaste. Puedes seguir haciendo rondas para repasar.</p>}
      <TemaTest temas={lesson.temas} done={Boolean(saved?.done)} onPass={onPass} />
    </ReadingLayout>
  );
}
