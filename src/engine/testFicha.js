// Test de la ficha de un tema: sus preguntas de comprensión (tema.quiz) y,
// además, unas cuantas preguntas oficiales del TAI libre de ese tema, para
// ver cómo lo pregunta el examen. Las oficiales siguen también en el Road y
// en el banco; aquí solo se repiten.
//
// Recibe las preguntas del banco como parámetro (ALL_QUESTIONS) para no
// cargar los JSON de los exámenes desde aquí.

export const MIN_OFICIALES = 2;
export const OBJETIVO_OFICIALES = 5;
export const MAX_OFICIALES = 7;

// Oficiales cuya respuesta ya no vale con la norma vigente: en el test de la
// ficha confundirían (siguen en el banco con su explicación).
export const NO_VALEN_HOY = new Set(['tai2024A-P13']);

// Las que la explicación da por buenas solo «según la plantilla» (respuesta
// discutible) van al final de la cola: se usan si no hay otras.
const discutible = (q) => /seg[uú]n la plantilla/i.test(q.explanation ?? '');

const usable = (temaId) => (q) =>
  q.tema === temaId && q.partId === 'primera' && q.answer && !q.annulled && !NO_VALEN_HOY.has(q.id);

// Elige las oficiales del test: alternando exámenes (de más reciente a más
// antiguo, en el orden del banco) para que haya variedad, hasta el objetivo.
export function oficialesDelTema(temaId, questions) {
  const todas = questions.filter(usable(temaId));
  const porExamen = new Map();
  for (const q of todas.filter((x) => !discutible(x))) {
    if (!porExamen.has(q.examId)) porExamen.set(q.examId, []);
    porExamen.get(q.examId).push(q);
  }
  const elegidas = [];
  const grupos = [...porExamen.values()];
  for (let i = 0; elegidas.length < OBJETIVO_OFICIALES && grupos.some((g) => i < g.length); i++)
    for (const g of grupos) if (g[i] && elegidas.length < OBJETIVO_OFICIALES) elegidas.push(g[i]);
  // Las discutibles solo entran si sin ellas no se llega al mínimo.
  for (const q of todas.filter(discutible)) if (elegidas.length < MIN_OFICIALES) elegidas.push(q);
  return elegidas.slice(0, MAX_OFICIALES);
}

// Una oficial con el formato de las preguntas del test (respuesta por índice).
export const comoPreguntaDeTest = (q) => ({
  q: q.text,
  options: q.options,
  answer: 'abcd'.indexOf(q.answer),
  why: q.explanation ?? '',
  oficial: { id: q.id, examen: q.examTitle },
});

export const testFicha = (tema, questions) => [...tema.quiz, ...oficialesDelTema(tema.id, questions).map(comoPreguntaDeTest)];
