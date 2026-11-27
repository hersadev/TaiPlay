// Plan hasta el examen: con la fecha del examen calcula la cuenta atrás y el
// ritmo que hace falta para verlo todo a tiempo. Los últimos días se dejan
// sin materia nueva, para simulacros y repaso (la «recta final»).

import { today as localDay } from '../utils/dates.js';

const toUTC = (day) => {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

// Días de `from` a `to` (AAAA-MM-DD): 1 si `to` es mañana, negativo si ya pasó.
export const daysBetween = (from, to) => Math.round((toUTC(to) - toUTC(from)) / 86400000);

// La última semana es la recta final: simulacros y repaso, sin materia
// nueva. Es un número fijo para que la fecha en que empieza no se mueva
// según pasan los días.
export const RECTA_FINAL = 7;

const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

// questions: el banco (BANK); temas: TEMAS; lessons: progreso de fichas y
// lecciones; tarjetas: TARJETAS; cards: su estado; attempts: los simulacros.
export function examPlan({ examDate, day, questions, answers, temas, lessons, tarjetas, cards, attempts }) {
  if (!isDay(examDate)) return null;
  const daysLeft = daysBetween(day, examDate);
  const base = { examDate, daysLeft };
  if (daysLeft < 0) return { ...base, phase: 'pasado' };
  if (daysLeft === 0) return { ...base, phase: 'hoy' };

  const reserve = Math.min(RECTA_FINAL, daysLeft);
  const studyDays = daysLeft - reserve;
  const phase = studyDays > 0 ? 'estudio' : 'final';

  const playable = questions.filter((q) => !q.annulled && q.answer);
  // Preguntas nuevas de hoy: respondidas hoy por primera vez. Se suman a las
  // pendientes para que el ritmo de hoy no baje a medida que se cumple.
  const nuevasHoy = playable.filter((q) => {
    const a = answers[q.id];
    return a && a.ok + a.ko === 1 && a.at && localDay(new Date(a.at)) === day;
  }).length;
  const preguntas = playable.filter((q) => !answers[q.id]).length;
  const fichas = temas.filter((t) => !lessons[t.id]?.done).length;
  const tarjetasNuevas = tarjetas.filter((c) => !cards[c.id]).length;
  const [y, m, d] = day.split('-').map(Number);
  const semana = new Date(y, m - 1, d - 6).getTime(); // hace 6 días, a las 0:00 (hora local)
  const simulacros = attempts.filter((a) => a.kind === 'simulacro' && a.at >= semana).length;

  const perDay = (n) => (studyDays > 0 ? Math.ceil(n / studyDays) : 0);
  return {
    ...base,
    phase,
    reserve,
    studyDays,
    pending: { preguntas, fichas, tarjetas: tarjetasNuevas },
    perDay: { preguntas: perDay(preguntas + nuevasHoy), tarjetas: perDay(tarjetasNuevas) },
    perWeek: { fichas: studyDays > 0 ? Math.min(fichas, Math.ceil((fichas * 7) / studyDays)) : 0 },
    hoy: { preguntas: nuevasHoy },
    simulacros: { semana: simulacros, quedan: Math.max(1, Math.round(daysLeft / 7)) },
  };
}
