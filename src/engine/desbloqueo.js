import { answered } from '../data/niveles.js';

// Quien acaba de llegar ve la portada reducida y estos apartados con
// candado, para no abrumar. Todo se abre a la vez al completar unas
// lecciones o responder unas preguntas de examen, lo que llegue antes. Sale
// del progreso, así que reiniciarlo vuelve a bloquear. resumen es
// data/resumen.json; se recibe aparte para probarlo en Node.
export const PRIMEROS_PASOS = { lecciones: 2, preguntas: 20 };

export const BLOQUEADAS = ['road', 'calculos', 'supuestos', 'simulacro', 'editor', 'progreso'];

export function primerosPasos({ lessons, answers }, resumen) {
  return {
    lecciones: resumen.rutas.reduce((n, t) => n + t.lecciones.filter((l) => lessons[l.id]?.done).length, 0),
    preguntas: Math.min(answered({ answers }), resumen.preguntas),
  };
}

export function estaEmpezando(progreso, resumen) {
  const { lecciones, preguntas } = primerosPasos(progreso, resumen);
  return lecciones < PRIMEROS_PASOS.lecciones && preguntas < PRIMEROS_PASOS.preguntas;
}
