import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useProgress } from '../store/progress';

// Objetivos acumulativos: una vez conseguidos se quedan conseguidos, aunque
// después cambie el estado (p. ej. borrar el contenedor que paraste). Se
// evalúan tras cada orden o consulta con evaluate(target), donde target es
// la shell o la base de datos que reciben los check().
export function useObjectives(lesson) {
  const saved = useProgress((s) => s.lessons[lesson.id]);
  const { saveObjectives, completeLesson } = useProgress(useShallow((s) => ({ saveObjectives: s.saveObjectives, completeLesson: s.completeLesson })));
  const [done, setDone] = useState(() => lesson.objectives.map((_, i) => Boolean(saved?.objectives?.[i])));
  const allDone = done.every(Boolean);

  useEffect(() => {
    if (allDone && !saved?.done) completeLesson(lesson.id);
  }, [allDone, saved?.done, completeLesson, lesson.id]);

  const evaluate = (target) => {
    const nextDone = lesson.objectives.map((o, i) => {
      if (done[i]) return true;
      try {
        return Boolean(o.check(target));
      } catch (_) {
        return false;
      }
    });
    if (nextDone.some((d, i) => d !== done[i])) {
      setDone(nextDone);
      saveObjectives(lesson.id, nextDone);
    }
  };
  return { done, allDone, evaluate };
}
