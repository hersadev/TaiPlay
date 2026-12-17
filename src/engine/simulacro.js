// Simulacro mezclado: un examen nuevo con preguntas reales de todos los
// años, en vez de un examen pasado tal cual.
//
// - Primera parte: 80 preguntas con el reparto por bloques medio de los
//   exámenes reales (REPARTO) y 5 de reserva de cualquier bloque. Solo
//   entran preguntas con respuesta oficial (las anuladas no) que la norma de
//   hoy siga respaldando (sin vigencia.cambia).
// - Segunda parte: como en el examen real, los dos supuestos (I, de
//   desarrollo, y II, de sistemas), cada uno completo y con su enunciado, de
//   un año al azar (pueden ser años distintos). Se marca cuál se corrige
//   (engine/eleccion.js). Sus preguntas no se mezclan porque dependen de ese
//   enunciado. Con supuesto 'supuesto1' o 'supuesto2' trae solo ese.
//
// Las preguntas conservan su id (el progreso se guarda igual) y llevan
// `seq`, su número dentro del simulacro.
//
// Con soloNuevas, dentro de cada bloque van primero las preguntas que nunca
// se han respondido (answers), y cada supuesto se elige entre los que menos se
// han visto: así el simulacro mide lo que sabes y no lo que recuerdas.
// Cuando ya no quedan nuevas, se completa con las demás.
//
// Con foco (ids de temas, `topic`), es un simulacro dirigido: la mitad de la
// primera parte (DIRIGIDAS) sale de esos temas, repartida a partes iguales
// mientras haya preguntas, y el resto de cualquier tema. Los temas flojos se
// sacan de topicsDebiles, con el desglose por tema que calcula scoreExam.

// Preguntas por bloque en la primera parte, media de 2019 a 2025.
export const REPARTO = { 1: 21, 2: 14, 3: 23, 4: 22 };
export const RESERVAS = 5;
export const PRIMERA = Object.values(REPARTO).reduce((a, b) => a + b, 0);
export const DIRIGIDAS = 40;

const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const bloqueOf = (q) => Number(q.tema?.[1]);

// supuesto: 'ambos' (los dos, como en el examen), 'supuesto1' (bloque III)
// o 'supuesto2' (bloque IV).
export const SUPUESTOS = ['supuesto1', 'supuesto2'];

export function buildMixedExam(questions, exams, { supuesto = 'ambos', rng = Math.random, answers = {}, soloNuevas = false, foco = [] } = {}) {
  const isNew = (q) => !answers[q.id];
  const shuffled = shuffle(
    // Fuera las que la norma de hoy ya no respalda (vigencia.cambia): en un
    // examen nuevo no las pondrían así.
    questions.filter((q) => q.partId === 'primera' && q.answer && !q.annulled && !q.vigencia?.cambia && REPARTO[bloqueOf(q)]),
    rng,
  );
  const pool = soloNuevas ? [...shuffled.filter(isNew), ...shuffled.filter((q) => !isNew(q))] : shuffled;
  const main = foco.length ? dirigida(pool, foco) : [];
  if (!foco.length) {
    for (const [b, n] of Object.entries(REPARTO)) main.push(...pool.filter((q) => bloqueOf(q) === Number(b)).slice(0, n));
  }
  // En el examen real las preguntas van más o menos en el orden del temario.
  main.sort((a, b) => a.tema.localeCompare(b.tema));
  const used = new Set(main.map((q) => q.id));
  const reserves = pool.filter((q) => !used.has(q.id)).slice(0, RESERVAS);

  const elegidos = (supuesto === 'ambos' ? SUPUESTOS : [supuesto]).map((id) => elegirSupuesto(questions, exams, id, { rng, isNew, soloNuevas }));
  const nombres = elegidos.map(({ exam, part }) => `${part.title} de ${exam.title}`).join(' y ');

  return {
    title: foco.length
      ? `Simulacro dirigido (${main.filter((q) => foco.includes(q.topic)).length} preguntas de tus temas flojos + ${nombres})`
      : `Simulacro mezclado (primera parte al azar + ${nombres})`,
    questions: [
      ...main.map((q, i) => ({ ...q, reserve: false, seq: i + 1 })),
      ...reserves.map((q, i) => ({ ...q, reserve: true, seq: i + 1 })),
      ...elegidos.flatMap(({ second }) => second.map((q) => ({ ...q, seq: q.n }))),
    ],
  };
}

// Un supuesto (partId) de un año al azar; con soloNuevas, de entre los que
// menos preguntas respondidas tienen.
function elegirSupuesto(questions, exams, id, { rng, isNew, soloNuevas }) {
  let candidatos = shuffle(exams.filter((e) => e.parts.some((p) => p.id === id)), rng);
  if (soloNuevas) {
    const seenIn = (e) => questions.filter((q) => q.examId === e.id && q.partId === id && !isNew(q)).length;
    const least = Math.min(...candidatos.map(seenIn));
    candidatos = candidatos.filter((e) => seenIn(e) === least);
  }
  const exam = candidatos[0];
  return { exam, part: exam.parts.find((p) => p.id === id), second: questions.filter((q) => q.examId === exam.id && q.partId === id) };
}

// Primera parte dirigida: DIRIGIDAS preguntas de los temas de foco, una de
// cada tema por turno hasta agotarlas (si un tema tiene pocas, las que
// falten salen de los demás de foco), y el resto hasta PRIMERA de cualquier
// tema. pool ya viene barajado (y con las nuevas primero si toca).
function dirigida(pool, foco) {
  const porTema = foco.map((t) => pool.filter((q) => q.topic === t));
  const main = [];
  for (let i = 0; main.length < DIRIGIDAS && porTema.some((qs) => i < qs.length); i++) {
    for (const qs of porTema) if (i < qs.length && main.length < DIRIGIDAS) main.push(qs[i]);
  }
  const used = new Set(main.map((q) => q.id));
  return [...main, ...pool.filter((q) => !used.has(q.id)).slice(0, PRIMERA - main.length)];
}

// Desglose por tema ({ [topic]: { correct, wrong, total } }, como el de
// scoreExam) sumando los `last` intentos más recientes que lo guardan
// (simulacros y supuestos). n: cuántos intentos se han sumado.
export function statsFromAttempts(attempts, { last = 5 } = {}) {
  const recent = attempts.filter((a) => a.topics).slice(0, last);
  const stats = {};
  for (const a of recent) {
    for (const [id, t] of Object.entries(a.topics)) {
      const s = (stats[id] ??= { correct: 0, wrong: 0, total: 0 });
      s.correct += t.correct;
      s.wrong += t.wrong;
      s.total += t.total;
    }
  }
  return { stats, n: recent.length };
}

// El mismo desglose a partir del último intento de cada pregunta respondida
// (banco, sesiones, exámenes): para quien aún no tiene simulacros con
// desglose. Las respuestas no guardan los «en blanco».
export function statsFromAnswers(questions, answers) {
  const stats = {};
  for (const q of questions) {
    const a = answers[q.id];
    if (!a || q.annulled || !q.topic) continue;
    const s = (stats[q.topic] ??= { correct: 0, wrong: 0, total: 0 });
    s[a.last === 'ok' ? 'correct' : 'wrong']++;
    s.total++;
  }
  return stats;
}

// Los n temas con peor rendimiento (aciertos netos con la penalización sobre
// el total, como scoreExam), entre los que tienen al menos `min` preguntas:
// con menos, una racha de mala suerte no dice nada.
export function topicsDebiles(stats, { penalty = 1 / 3, min = 5, n = 3 } = {}) {
  return Object.entries(stats)
    .filter(([, t]) => t.total >= min)
    .map(([id, t]) => ({ id, total: t.total, pct: Math.max(0, t.correct - t.wrong * penalty) / t.total }))
    .sort((a, b) => a.pct - b.pct || b.total - a.total)
    .slice(0, n);
}

// Cuántas de las preguntas que puntúan (sin las de reserva) se habían
// respondido antes de empezar: si son muchas, la nota mide en parte memoria.
export function seenBefore(questions, answers) {
  const scored = questions.filter((q) => !q.reserve && !q.annulled);
  return { seen: scored.filter((q) => answers[q.id]).length, total: scored.length };
}
