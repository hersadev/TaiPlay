// Elección del supuesto en el simulacro completo. En el examen real se
// reparten los dos supuestos de la segunda parte y cada aspirante decide, con
// el reloj en marcha, cuál de los dos quiere que le corrijan, y lo indica en
// la hoja de respuestas. Aquí se hace igual: el simulacro trae los dos y se
// marca uno (eleccion: { [partId]: true }).
//
// Si no se marca ninguno, o se marcan los dos, la segunda parte no se corrige
// (así lo cuenta «Cómo es el examen», pages/ExamenPage.jsx, según las bases
// de la convocatoria). Aquí se puntúa como si estuviera en blanco, de modo
// que esa parte no llega al mínimo.

// Las partes de supuesto que trae el examen, en su orden.
export const supuestosDe = (questions) => [...new Set(questions.filter((q) => q.partId?.startsWith('supuesto')).map((q) => q.partId))];

// Lo que se corrige: devuelve las preguntas y respuestas que puntúan y el
// estado de la elección:
//   'unico'   solo hay un supuesto (supuesto suelto o simulacro con uno): no
//             hay nada que elegir.
//   'ok'      se ha marcado uno (elegido): el otro queda fuera.
//   'ninguno' o 'ambos': la segunda parte cuenta como en blanco.
export function corregirEleccion(questions, answers, eleccion = {}) {
  const ids = supuestosDe(questions);
  if (ids.length < 2) return { questions, answers, estado: 'unico', elegido: ids[0] ?? null };
  const marcados = ids.filter((id) => eleccion[id]);
  const fuera = (q, dentro) => ids.includes(q.partId) && q.partId !== dentro;
  if (marcados.length === 1) {
    const elegido = marcados[0];
    return { questions: questions.filter((q) => !fuera(q, elegido)), answers, estado: 'ok', elegido };
  }
  // Se queda el primero, sin ninguna respuesta: sus 20 preguntas cuentan,
  // pero en blanco.
  const enBlanco = ids[0];
  const qs = questions.filter((q) => !fuera(q, enBlanco));
  const blancas = new Set(qs.filter((q) => q.partId === enBlanco).map((q) => q.id));
  return {
    questions: qs,
    answers: Object.fromEntries(Object.entries(answers).filter(([id]) => !blancas.has(id))),
    estado: marcados.length ? 'ambos' : 'ninguno',
    elegido: null,
  };
}

// Tiempo por parte: a qué parte se le apunta el tiempo de una pregunta. Las
// de reserva son de la primera parte.
export const parteDe = (q) => q.partId ?? 'primera';

// Suma ms a la parte de la pregunta que está en pantalla. tiempos:
// { [partId]: ms }. No modifica el objeto que recibe.
export const sumarTiempo = (tiempos, partId, ms) => (ms > 0 ? { ...tiempos, [partId]: (tiempos[partId] ?? 0) + ms } : tiempos);

// Las preguntas que se marcaron como duda y puntúan: cuántas se acertaron y
// fallaron, los netos que aportaron y los que habrían quedado de dejarlas en
// blanco (cero). Sirve para saber si te compensa arriesgar cuando dudas.
export function analizarDudas(questions, answers, flags, countedIds, penalty) {
  const counted = new Set(countedIds);
  const dudas = questions.filter((q) => flags[q.id] && counted.has(q.id));
  const out = { total: dudas.length, correct: 0, wrong: 0, blank: 0 };
  for (const q of dudas) {
    const a = answers[q.id] ?? null;
    out[a === null ? 'blank' : a === q.answer ? 'correct' : 'wrong']++;
  }
  out.net = out.correct - out.wrong * penalty;
  return out;
}

// Ganancia esperada de responder al azar una pregunta de `opciones`
// opciones, tras descartar `descartadas`, con la penalización dada. Con 4
// opciones y −1/3, a ciegas sale exactamente 0.
export function esperanzaAzar(penalty, opciones = 4, descartadas = 0) {
  const n = opciones - descartadas;
  return 1 / n - ((n - 1) / n) * penalty;
}
