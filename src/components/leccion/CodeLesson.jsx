import { useShallow } from 'zustand/react/shallow';
import { useProgress } from '../../store/progress';
import CodeExercises from '../code/CodeExercises';
import Challenges from '../code/Challenges';
import { ReadingLayout } from './comun';

// Ejercicios de código y, al final, retos de programar. En objectives se
// guarda cuáles están resueltos: primero los ejercicios y después los retos.
// La lección se completa cuando están todos.
export default function CodeLesson({ lesson, track, next, prev }) {
  const saved = useProgress((s) => s.lessons[lesson.id]);
  const { saveObjectives, completeLesson } = useProgress(useShallow((s) => ({ saveObjectives: s.saveObjectives, completeLesson: s.completeLesson })));
  const nEx = lesson.exercises.length;
  const solved = [...lesson.exercises, ...lesson.challenges].map((_, i) => Boolean(saved?.objectives?.[i]));
  const onSolve = (i) => {
    const nextSolved = solved.map((v, k) => v || k === i);
    saveObjectives(lesson.id, nextSolved);
    if (nextSolved.every(Boolean) && !saved?.done) completeLesson(lesson.id);
  };
  return (
    <ReadingLayout {...{ lesson, track, next, prev }} done={Boolean(saved?.done)} salto="Ir a los ejercicios">
      <CodeExercises exercises={lesson.exercises} solved={solved.slice(0, nEx)} onSolve={onSolve} />
      <Challenges lessonId={lesson.id} challenges={lesson.challenges} solved={solved.slice(nEx)} onSolve={(i) => onSolve(nEx + i)} />
    </ReadingLayout>
  );
}
