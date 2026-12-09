// Reglas mnemotécnicas de todas las preguntas de test. Se enseñan al fallar
// una, para que la correcta se quede. Se descargan aparte, solo cuando hacen
// falta (hooks/useMnemotecnia).
//
//   bloque1-4   oficiales de la primera parte (las del Road), por id
//   supuestos   oficiales de los supuestos prácticos, por id
//   propias     preguntas propias no oficiales (tp-…), por id
//   fichas      test de comprensión de cada ficha: tema → una por pregunta,
//               en el orden de tema.quiz
//   lecciones   test de cada lección: id de la lección → una por pregunta,
//               en el orden de lesson.quiz
//   tarjetas    tarjetas de Legislación, que salen como pregunta en los tests
//               por tema: id de la tarjeta → regla
import bloque1 from './bloque1.js';
import bloque2 from './bloque2.js';
import bloque3 from './bloque3.js';
import bloque4 from './bloque4.js';
import supuestos from './supuestos.js';
import propias from './propias.js';
import fichas from './fichas.js';
import lecciones from './lecciones.js';
import tarjetas from './tarjetas.js';

export const MNEMOTECNIAS = { ...bloque1, ...bloque2, ...bloque3, ...bloque4, ...supuestos, ...propias };
export const FICHAS = fichas;
export const LECCIONES = lecciones;
export const TARJETAS = tarjetas;

// ref: el id de una pregunta del banco (tai2025A-P1, tp-B1T01-01), o
// «ficha:B1T01:3», «leccion:lg-constitucion:0» y «tarjeta:ce-fecha», con el
// índice de la pregunta dentro de su test.
export function mnemotecnia(ref) {
  const [tipo, id, i] = ref.split(':');
  if (tipo === 'ficha') return FICHAS[id]?.[i] ?? null;
  if (tipo === 'leccion') return LECCIONES[id]?.[i] ?? null;
  if (tipo === 'tarjeta') return TARJETAS[id] ?? null;
  return MNEMOTECNIAS[ref] ?? null;
}
