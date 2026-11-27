import { useMemo } from 'react';
import { BANK } from '../data/exams';
import { TEMAS } from '../data/temario';
import { TARJETAS } from '../data/legislacion/tarjetas.js';
import { useProgress } from '../store/progress';
import { buildSession, SESSION } from '../engine/sesion.js';
import { examPlan } from '../engine/plan.js';
import { today } from '../utils/dates';

// El plan hasta el examen (null si no hay fecha) a partir del progreso.
export const planFor = (s, day = today()) =>
  examPlan({
    examDate: s.settings?.examDate,
    day,
    questions: BANK,
    answers: s.answers,
    temas: TEMAS,
    lessons: s.lessons,
    tarjetas: TARJETAS,
    cards: s.cards,
    attempts: s.attempts,
  });

// Con fecha de examen, la sesión trae las preguntas nuevas que faltan para
// cumplir el ritmo de hoy (entre 5 y 30); sin fecha, 5.
export const nuevasFor = (plan) =>
  plan?.phase === 'estudio' ? Math.min(30, Math.max(SESSION.nuevas, plan.perDay.preguntas - plan.hoy.preguntas)) : SESSION.nuevas;

export const sesionFor = (s, plan, day = today()) =>
  buildSession({ questions: BANK, answers: s.answers, temas: TEMAS, tarjetas: TARJETAS, cards: s.cards, day, nuevas: nuevasFor(plan) });

export function useHoy() {
  const answers = useProgress((s) => s.answers);
  const cards = useProgress((s) => s.cards);
  const lessons = useProgress((s) => s.lessons);
  const attempts = useProgress((s) => s.attempts);
  const settings = useProgress((s) => s.settings);
  const day = today();
  return useMemo(() => {
    const s = { answers, cards, lessons, attempts, settings };
    const plan = planFor(s, day);
    return { plan, sesion: sesionFor(s, plan, day) };
  }, [answers, cards, lessons, attempts, settings, day]);
}
