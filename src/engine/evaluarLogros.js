// Evalúa los logros sobre el progreso guardado. Es el único módulo que junta
// los logros con las preguntas del banco, y se importa con import() desde
// hooks/useAchievements.js: así las lecciones, el temario y los exámenes no
// viajan en la carga inicial.
import { ALL_QUESTIONS } from '../data/exams';
import { LOGROS, newlyEarned } from '../data/logros.js';

export const logrosContext = (s) => ({
  lessons: s.lessons,
  answers: s.answers,
  attempts: s.attempts,
  streak: s.streak,
  days: s.days,
  cards: s.cards,
  road: s.road,
  roadLoco: s.roadLoco,
  questions: ALL_QUESTIONS,
});

// Logros conseguidos y aún no concedidos, con su icono y su texto.
export function logrosNuevos(s) {
  const ids = new Set(newlyEarned(logrosContext(s), s.badges));
  return LOGROS.filter((l) => ids.has(l.id));
}
