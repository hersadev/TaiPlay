// Examen en curso (simulacro o supuesto en modo examen): lo que hace falta
// para retomarlo si se recarga la página, se cierra la pestaña o se sale a
// otra sección. Se guarda con el resto del progreso (store.enCurso):
//   { kind, title, route, timeLimitMin, startedAt, items, answers, flags, idx,
//     eleccion, tiempos }
// eleccion es el supuesto marcado ({ [partId]: true }, engine/eleccion.js) y
// tiempos, los ms pasados en cada parte.
// items son las preguntas en su orden, solo con lo que no está en el banco:
// { id, reserve, seq } (el simulacro mezclado renumera y elige las reservas).

// Cómo se nombra cada tipo de examen en los avisos.
export const KIND = { simulacro: 'simulacro', supuesto: 'supuesto' };

export const toItems = (questions) => questions.map((q) => ({ id: q.id, reserve: Boolean(q.reserve), seq: q.seq ?? null }));

// find: id → pregunta del banco. Las que ya no existan (el banco cambia
// entre versiones) se quedan fuera.
export const fromItems = (items, find) =>
  items.flatMap(({ id, reserve, seq }) => {
    const q = find(id);
    if (!q) return [];
    return [{ ...q, reserve, ...(seq != null ? { seq } : {}) }];
  });

// Segundos que quedan. Se calcula con el reloj, no contando ticks: con la
// pestaña en segundo plano o el móvil bloqueado el navegador frena los
// temporizadores, pero el examen sigue corriendo.
export const secondsLeft = (startedAt, timeLimitMin, now = Date.now()) =>
  Math.max(0, Math.ceil((startedAt + timeLimitMin * 60000 - now) / 1000));
