// Experiencia y niveles: una forma sencilla de ver el avance de un vistazo.
// Va aparte de los logros (data/logros.js) porque lo pinta la cabecera en
// todas las páginas y no debe arrastrar las lecciones, el temario ni los
// exámenes a la carga inicial: solo usa el progreso guardado.

// Solo preguntas de examen: las propias de TaiPlay (ids «tp-…», no
// oficiales) no cuentan para los niveles ni para los logros de preguntas.
export const examAnswers = (ctx) => Object.entries(ctx.answers).filter(([id]) => !id.startsWith('tp-')).map(([, a]) => a);
export const answered = (ctx) => examAnswers(ctx).length;
export const correct = (ctx) => examAnswers(ctx).filter((a) => a.last === 'ok').length;

export function xpOf(ctx, badges = {}) {
  const lessons = Object.entries(ctx.lessons).filter(([, l]) => l.done);
  const temas = lessons.filter(([id]) => /^B\dT\d\d$/.test(id)).length;
  return (
    (lessons.length - temas) * 20 +
    temas * 15 +
    correct(ctx) * 3 +
    answered(ctx) +
    ctx.attempts.length * 25 +
    ((ctx.road?.cleared ?? 0) + (ctx.roadLoco?.cleared ?? 0)) * 15 +
    Object.keys(badges).length * 10
  );
}

export const LEVELS = [
  { min: 0, name: 'Primeros pasos' },
  { min: 100, name: 'En marcha' },
  { min: 250, name: 'Cogiendo ritmo' },
  { min: 500, name: 'Constancia' },
  { min: 850, name: 'Buen nivel' },
  { min: 1300, name: 'Dominio' },
  { min: 1900, name: 'Experto en el temario' },
  { min: 2600, name: 'Preparado para el examen' },
];

export function levelOf(xp) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].min) i++;
  const next = LEVELS[i + 1];
  return { n: i + 1, name: LEVELS[i].name, xp, from: LEVELS[i].min, to: next?.min ?? null };
}
