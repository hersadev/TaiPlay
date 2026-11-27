// Sesión del día: junta en una sola tanda lo que toca repasar y algo nuevo.
//   1. falladas: las preguntas del repaso espaciado que tocan hoy (falladas.js)
//   2. tarjetas: las de legislación que tocan hoy y, si sobra hueco, nuevas (srs.js)
//   3. nuevas:   preguntas sin responder nunca del tema más flojo (y, si se
//                acaban, del siguiente más flojo)
// Si hay menos falladas de la cuenta, el hueco se rellena con nuevas para
// que la sesión no se quede corta.

import { repasoQueue } from './repaso/falladas.js';
import { sessionQueue } from './repaso/srs.js';

export const SESSION = { falladas: 10, tarjetas: 10, nuevas: 5 };

const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const playable = (q) => !q.annulled && Boolean(q.answer);

// Temas ordenados del más flojo al más fuerte. El acierto se estima como
// (aciertos + 1) / (respondidas + 2): un tema sin responder cuenta como un
// 50 %, de modo que va por delante de los que se dominan y por detrás de los
// que se fallan; y una sola pregunta no basta para hundir ni salvar un tema.
// A igualdad, primero el menos visto y después el que más preguntas tiene.
// Solo entran los temas a los que les quedan preguntas sin responder.
export function temasFlojos(questions, answers, temas) {
  return temas
    .map((tema) => {
      const qs = questions.filter((q) => q.tema === tema.id && playable(q));
      const seen = qs.filter((q) => answers[q.id]);
      const ok = seen.filter((q) => answers[q.id].last === 'ok').length;
      return { tema, total: qs.length, seen: seen.length, ok, score: (ok + 1) / (seen.length + 2), nuevas: qs.length - seen.length };
    })
    .filter((r) => r.nuevas > 0)
    .sort((a, b) => a.score - b.score || a.seen - b.seen || b.total - a.total);
}

// Preguntas nuevas de los temas más flojos, primero las de teoría (las de
// los supuestos piden leer el enunciado entero) y barajadas dentro de cada
// grupo.
function nuevasDe(questions, answers, ranking, n, rng) {
  const out = [];
  const temasUsados = [];
  for (const r of ranking) {
    if (out.length >= n) break;
    const fresh = questions.filter((q) => q.tema === r.tema.id && playable(q) && !answers[q.id]);
    const teoria = fresh.filter((q) => !q.partId?.startsWith('supuesto'));
    const supuestos = fresh.filter((q) => q.partId?.startsWith('supuesto'));
    const picked = [...shuffle(teoria, rng), ...shuffle(supuestos, rng)].slice(0, n - out.length);
    out.push(...picked);
    temasUsados.push(r.tema);
  }
  return { nuevas: out, temas: temasUsados };
}

// questions: el banco (BANK); temas: TEMAS; tarjetas: TARJETAS; cards: su
// estado guardado. nuevas: cuántas preguntas nuevas como mínimo.
export function buildSession({ questions, answers, temas, tarjetas, cards, day, nuevas = SESSION.nuevas, rng = Math.random }) {
  const falladas = repasoQueue(questions, answers, day).slice(0, SESSION.falladas);
  const fichas = sessionQueue(tarjetas, cards, day, SESSION.tarjetas).slice(0, SESSION.tarjetas);
  const want = Math.max(nuevas, SESSION.falladas + SESSION.nuevas - falladas.length);
  const fresh = nuevasDe(questions, answers, temasFlojos(questions, answers, temas), want, rng);
  return { falladas, tarjetas: fichas, nuevas: fresh.nuevas, temas: fresh.temas, total: falladas.length + fichas.length + fresh.nuevas.length };
}

// La sesión como una sola fila de pasos, en el orden en que se hacen.
export const sessionSteps = (s) => [
  ...s.falladas.map((q) => ({ kind: 'fallada', id: q.id, question: q })),
  ...s.tarjetas.map((c) => ({ kind: 'tarjeta', id: `tarjeta:${c.id}`, card: c })),
  ...s.nuevas.map((q) => ({ kind: 'nueva', id: q.id, question: q })),
];
