// Objetivos de las lecciones de ejercicios generados (type: 'drill'):
// reciben el recuento de aciertos por tipo. Van aparte de los de IOS para
// que las rutas que solo tienen ejercicios no se descarguen el simulador.

export const solved = (kind, need) => (counts) => (counts?.[kind] ?? 0) >= need;
export const drillGoal = (drill, need, label) => ({ label, drill, need, check: solved(drill, need) });
