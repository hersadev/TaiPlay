import { findQuestion } from '../../data/exams';
import { fromItems } from '../../engine/enCurso.js';

export const KIND = { simulacro: 'simulacro', supuesto: 'supuesto' };

// Las preguntas de un intento guardado, tal como estaban al empezar.
export const resumeQuestions = (enCurso) => fromItems(enCurso.items, findQuestion);

// Antes de empezar otro examen: si hay uno a medias, se pierde.
export const confirmReplace = (enCurso) =>
  !enCurso || window.confirm(`Tienes un ${KIND[enCurso.kind] ?? 'examen'} a medias. Si empiezas otro, se pierde. ¿Seguir?`);
