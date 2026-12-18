// Logros y niveles. Todo se calcula a partir del progreso guardado (ctx):
//   { lessons, answers, attempts, streak, days, cards, road, roadLoco, questions }
// donde questions son las preguntas del banco (se pasan desde fuera para que
// este módulo no dependa de los JSON y se pueda probar con node --test).
//
// Cada logro tiene check(ctx) → boolean y, si es de contador, progress(ctx)
// → [actual, objetivo] para pintar la barra de lo que falta.

import { TRACKS } from '../lessons/index.js';
import { TEMAS, BLOQUES } from './temario/index.js';
import { today } from '../utils/dates.js';
import { buildRoad, cleanStreak, passedAfterFails, stageCleared, lapsCompleted } from '../engine/road.js';
import { inRepaso } from '../engine/repaso/falladas.js';
import { examAnswers, answered, correct, xpOf, LEVELS, levelOf } from './niveles.js';

const done = (ctx, id) => Boolean(ctx.lessons[id]?.done);
const trackLessons = (id) => TRACKS.find((t) => t.id === id)?.lessons ?? [];
const trackProgress = (id) => (ctx) => [trackLessons(id).filter((l) => done(ctx, l.id)).length, trackLessons(id).length];
const temasDone = (ctx, list = TEMAS) => list.filter((t) => done(ctx, t.id)).length;
const examAttempts = (ctx, kind) => ctx.attempts.filter((a) => a.kind === kind);
const pctOf = (a) => (a.total ? a.net / a.total : 0);
const bestPct = (ctx, kind) => Math.max(0, ...examAttempts(ctx, kind).map(pctOf));
// Parte de las preguntas del intento que ya se habían respondido antes
// (null en los intentos de antes de guardarse este dato).
const seenFrac = (a) => (a.seenTotal ? a.seen / a.seenTotal : null);
// Falladas que salieron del repaso: se acertaron tres veces seguidas.
const repasoSuperadas = (ctx) => examAnswers(ctx).filter((a) => a.ko > 0 && !inRepaso(a)).length;

// Días seguidos de estudio, contando hasta hoy (o hasta ayer, para no
// perder la racha por la mañana antes de haber estudiado).
export function dayStreak(days, now = new Date()) {
  const set = new Set(days);
  const d = new Date(now);
  if (!set.has(today(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(today(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// Un tema está dominado si se han acertado (en el último intento) todas sus
// preguntas no anuladas, y tiene al menos 3.
// Las preguntas no anuladas, en total y por tema, se agrupan una vez por
// lista: los logros se evalúan tras cada respuesta.
const validCache = new WeakMap();
const validOf = (ctx) => {
  if (!validCache.has(ctx.questions)) {
    const all = ctx.questions.filter((q) => !q.annulled);
    const porTema = new Map();
    for (const q of all) porTema.set(q.tema, [...(porTema.get(q.tema) ?? []), q]);
    validCache.set(ctx.questions, { all, porTema });
  }
  return validCache.get(ctx.questions);
};
const temasDominados = (ctx) => {
  const { porTema } = validOf(ctx);
  return TEMAS.filter((t) => {
    const qs = porTema.get(t.id) ?? [];
    return qs.length >= 3 && qs.every((q) => ctx.answers[q.id]?.last === 'ok');
  }).length;
};

// Los tramos del Road dependen de las preguntas: se calculan una vez por lista.
const roadCache = new WeakMap();
const roadOf = (ctx) => {
  if (!roadCache.has(ctx.questions)) roadCache.set(ctx.questions, buildRoad(ctx.questions));
  return roadCache.get(ctx.questions);
};
// Quien ya ha dado una vuelta entera cuenta como si tuviera todos los tramos
// superados: al reiniciar el camino no se pierde lo conseguido.
const clearedOf = (road, ctx) => ((road?.vueltas ?? 0) > 0 ? roadOf(ctx).length : road?.cleared ?? 0);
const roadCleared = (ctx) => clearedOf(ctx.road, ctx);
const locoCleared = (ctx) => clearedOf(ctx.roadLoco, ctx);
const jefeVencido = (road, ctx, n) => (road?.vueltas ?? 0) > 0 || stageCleared(road, roadOf(ctx), `B${n}-jefe`);
const segurasCompletas = (ctx) => lapsCompleted(ctx.road, roadOf(ctx));
const locasCompletas = (ctx) => lapsCompleted(ctx.roadLoco, roadOf(ctx));

const counter = (fn, target) => ({ check: (ctx) => fn(ctx) >= target, progress: (ctx) => [Math.min(fn(ctx), target), target] });
const fromProgress = (progress) => ({ check: (ctx) => { const [a, b] = progress(ctx); return b > 0 && a >= b; }, progress });

export const CATEGORIES = [
  { id: 'inicio', title: 'Primeros pasos' },
  { id: 'aprende', title: 'Aprende' },
  { id: 'temario', title: 'Temario' },
  { id: 'preguntas', title: 'Preguntas de examen' },
  { id: 'examen', title: 'Supuestos y simulacros' },
  { id: 'road', title: 'Road' },
  { id: 'constancia', title: 'Constancia' },
];

export const LOGROS = [
  { id: 'primer-paso', cat: 'inicio', icon: '👣', name: 'Primer paso', desc: 'Completa tu primera lección o ficha del temario.', ...counter((c) => Object.values(c.lessons).filter((l) => l.done).length, 1) },
  { id: 'primera-respuesta', cat: 'inicio', icon: '✅', name: 'Primera de muchas', desc: 'Acierta tu primera pregunta de examen.', ...counter(correct, 1) },
  { id: 'primer-dia', cat: 'inicio', icon: '🌱', name: 'Aquí empieza todo', desc: 'Estudia tu primer día con TaiPlay.', ...counter((c) => c.days.length, 1) },

  { id: 'ruta-fundamentos', cat: 'aprende', icon: '🧠', name: 'Bases sólidas', desc: 'Completa la ruta «Empieza desde cero».', ...fromProgress(trackProgress('fundamentos')) },
  { id: 'ruta-linux', cat: 'aprende', icon: '🐧', name: 'Pingüino', desc: 'Completa la ruta de Linux y la terminal.', ...fromProgress(trackProgress('linux')) },
  { id: 'sysadmin', cat: 'aprende', icon: '🖥️', name: 'Administrador de web01', desc: 'Supera la práctica de administrar el servidor del supuesto de 2025.', check: (c) => done(c, 'lx-sistema') },
  { id: 'ruta-windows', cat: 'aprende', icon: '🪟', name: 'Administrador de Windows', desc: 'Completa la ruta de Windows y PowerShell.', ...fromProgress(trackProgress('windows')) },
  { id: 'dc-promocion', cat: 'aprende', icon: '🏛️', name: 'Señor del dominio', desc: 'Promociona un controlador de dominio y arregla su replicación.', check: (c) => done(c, 'win-dc') && done(c, 'win-replicacion') },
  { id: 'lvm', cat: 'aprende', icon: '💽', name: 'Sin parar el servicio', desc: 'Amplía en caliente el volumen LVM de db01.', check: (c) => done(c, 'lx-lvm') },
  { id: 'ruta-docker', cat: 'aprende', icon: '🐳', name: 'Capitán de contenedores', desc: 'Completa la ruta de Docker.', ...fromProgress(trackProgress('docker')) },
  { id: 'sql-join', cat: 'aprende', icon: '🔗', name: 'Maestro del JOIN', desc: 'Supera la práctica de JOIN.', check: (c) => done(c, 'sql-join') },
  { id: 'ruta-bbdd', cat: 'aprende', icon: '🗄️', name: 'Arquitecto de datos', desc: 'Completa la ruta de Bases de datos y SQL.', ...fromProgress(trackProgress('bbdd')) },
  { id: 'subnetting', cat: 'aprende', icon: '🧮', name: 'Calculadora humana', desc: 'Supera los dos bloques de ejercicios de subnetting.', check: (c) => done(c, 'rd-subnet-basico') && done(c, 'rd-subnet-dividir') },
  { id: 'calculos', cat: 'aprende', icon: '🔢', name: 'Sin calculadora', desc: 'Supera las prácticas de cálculo: numeración y bits, unidades y RAID, crontab, y puertos e IPv6.', check: (c) => ['f-bases', 'f-almacenamiento', 'lx-cron-calc', 'rd-puertos-ipv6'].every((id) => done(c, id)) },
  { id: 'cisco', cat: 'aprende', icon: '🔌', name: 'Consola Cisco', desc: 'Configura la SVI, el DHCP relay y el troncal del switch de distribución.', check: (c) => done(c, 'rd-ios-svi') },
  { id: 'ruta-redes', cat: 'aprende', icon: '🌐', name: 'Señor de las redes', desc: 'Completa la ruta de Redes y comunicaciones.', ...fromProgress(trackProgress('redes')) },
  { id: 'ruta-seguridad', cat: 'aprende', icon: '🛡️', name: 'Guardián del ENS', desc: 'Completa la ruta de Seguridad.', ...fromProgress(trackProgress('seguridad')) },
  { id: 'js-ejecutado', cat: 'aprende', icon: '🟨', name: 'Lo he visto con mis ojos', desc: 'Resuelve todos los ejercicios de JavaScript.', check: (c) => ['pg-js-tipos', 'pg-js-control', 'pg-js-funciones', 'pg-js-async'].every((id) => done(c, id)) },
  { id: 'ruta-programacion', cat: 'aprende', icon: '💻', name: 'Lector de código', desc: 'Completa la ruta de Programación.', ...fromProgress(trackProgress('programacion')) },
  { id: 'api-rest', cat: 'aprende', icon: '🔑', name: 'Portador del token', desc: 'Crea, modifica y borra una solicitud en la API REST con un token.', check: (c) => done(c, 'sw-rest') },
  { id: 'ruta-servicios', cat: 'aprende', icon: '🔐', name: 'Apretón de manos', desc: 'Completa la ruta de Servicios web, HTTP y TLS.', ...fromProgress(trackProgress('servicios')) },
  { id: 'normalizacion', cat: 'aprende', icon: '📐', name: 'En forma normal', desc: 'Supera la práctica de dependencias, claves y formas normales.', check: (c) => done(c, 'bd-normalizacion') },
  { id: 'patrones', cat: 'aprende', icon: '🧩', name: 'Banda de los cuatro', desc: 'Empareja los patrones de diseño GoF y los principios SOLID.', check: (c) => done(c, 'pg-patrones') && done(c, 'pg-principios') },
  { id: 'selectores', cat: 'aprende', icon: '🎯', name: 'Puntería CSS', desc: 'Supera los ocho retos de selectores CSS.', check: (c) => done(c, 'web-selectores') },
  { id: 'ruta-web', cat: 'aprende', icon: '🧱', name: 'Maquetador', desc: 'Completa la ruta de Desarrollo web: HTML, CSS y XML.', ...fromProgress(trackProgress('web')) },
  { id: 'git-conflicto', cat: 'aprende', icon: '🔀', name: 'Sin miedo a los conflictos', desc: 'Resuelve a mano un conflicto de fusión en Git.', check: (c) => done(c, 'git-conflictos') },
  { id: 'ruta-git', cat: 'aprende', icon: '🌳', name: 'Guardián del historial', desc: 'Completa la ruta de Git y control de versiones.', ...fromProgress(trackProgress('git')) },
  { id: 'ruta-jakarta', cat: 'aprende', icon: '☕', name: 'Políglota empresarial', desc: 'Completa la ruta de Jakarta EE y .NET.', ...fromProgress(trackProgress('jakarta')) },
  { id: 'ruta-ia', cat: 'aprende', icon: '🤖', name: 'Pensamiento artificial', desc: 'Completa la ruta de IA y análisis de datos.', ...fromProgress(trackProgress('ia')) },
  { id: 'ruta-legislacion', cat: 'aprende', icon: '⚖️', name: 'Jurista de guardia', desc: 'Completa la ruta de Legislación y Administración.', ...fromProgress(trackProgress('legislacion')) },
  { id: 'memoria-30', cat: 'aprende', icon: '🐘', name: 'Memoria de elefante', desc: 'Domina 30 tarjetas del repaso espaciado (caja 4 o más).', ...counter((c) => Object.values(c.cards ?? {}).filter((x) => x.box >= 4).length, 30) },

  { id: 'ficha-1', cat: 'temario', icon: '📘', name: 'Primera ficha', desc: 'Supera el test de una ficha del temario.', ...counter((c) => temasDone(c), 1) },
  { id: 'fichas-10', cat: 'temario', icon: '📚', name: 'Diez temas', desc: 'Supera 10 fichas del temario.', ...counter((c) => temasDone(c), 10) },
  ...BLOQUES.map((b) => ({
    id: `bloque-${b.n}`,
    cat: 'temario',
    icon: ['⚖️', '💾', '🧩', '🌐'][b.n - 1],
    name: `Bloque ${b.roman} superado`,
    desc: `Supera todas las fichas del bloque ${b.roman}: ${b.title}.`,
    ...fromProgress((c) => [temasDone(c, TEMAS.filter((t) => t.bloque === b.n)), b.temas.length]),
  })),
  { id: 'temario-completo', cat: 'temario', icon: '🎓', name: 'Temario al completo', desc: 'Supera las 34 fichas del temario.', ...counter((c) => temasDone(c), TEMAS.length) },

  { id: 'preguntas-25', cat: 'preguntas', icon: '🎯', name: 'Calentando', desc: 'Responde 25 preguntas de examen distintas.', ...counter(answered, 25) },
  { id: 'preguntas-100', cat: 'preguntas', icon: '💯', name: 'Centenario', desc: 'Responde 100 preguntas de examen distintas.', ...counter(answered, 100) },
  {
    id: 'preguntas-todas',
    cat: 'preguntas',
    icon: '🗂️',
    name: 'Las he visto todas',
    desc: 'Responde todas las preguntas del banco (no anuladas) al menos una vez.',
    ...fromProgress((c) => {
      const valid = validOf(c).all;
      return [valid.filter((q) => c.answers[q.id]).length, valid.length];
    }),
  },
  { id: 'aciertos-50', cat: 'preguntas', icon: '⭐', name: 'Medio centenar', desc: 'Ten 50 preguntas acertadas (en tu último intento).', ...counter(correct, 50) },
  { id: 'racha-10', cat: 'preguntas', icon: '🔥', name: 'En racha', desc: 'Acierta 10 preguntas seguidas.', ...counter((c) => c.streak.best, 10) },
  { id: 'racha-25', cat: 'preguntas', icon: '☄️', name: 'Imparable', desc: 'Acierta 25 preguntas seguidas.', ...counter((c) => c.streak.best, 25) },
  { id: 'repaso-10', cat: 'preguntas', icon: '🧷', name: 'Esta ya no se escapa', desc: 'Saca 10 preguntas falladas del repaso: cada una acertada tres veces seguidas, en días distintos.', ...counter(repasoSuperadas, 10) },
  { id: 'remontada', cat: 'preguntas', icon: '🔄', name: 'Aprender del error', desc: 'Acierta una pregunta que habías fallado antes.', check: (c) => examAnswers(c).some((a) => a.ko > 0 && a.last === 'ok') },
  { id: 'tema-dominado', cat: 'preguntas', icon: '🏅', name: 'Tema dominado', desc: 'Acierta todas las preguntas de examen de un tema del programa.', ...counter(temasDominados, 1) },

  { id: 'primer-supuesto', cat: 'examen', icon: '📝', name: 'Al toro', desc: 'Termina un supuesto práctico en modo examen.', ...counter((c) => examAttempts(c, 'supuesto').length, 1) },
  { id: 'supuesto-aprobado', cat: 'examen', icon: '✔️', name: 'Supuesto aprobado', desc: 'Consigue al menos la mitad de aciertos netos en un supuesto.', check: (c) => bestPct(c, 'supuesto') >= 0.5 },
  { id: 'primer-simulacro', cat: 'examen', icon: '⏱️', name: 'Prueba de fuego', desc: 'Termina un simulacro completo.', ...counter((c) => examAttempts(c, 'simulacro').length, 1) },
  {
    id: 'simulacro-70',
    cat: 'examen',
    icon: '🏆',
    name: 'Listo para el examen',
    desc: 'Saca al menos un 70 % de aciertos netos en un simulacro en el que no hubieras visto antes más de la mitad de las preguntas.',
    check: (c) => examAttempts(c, 'simulacro').some((a) => pctOf(a) >= 0.7 && seenFrac(a) !== null && seenFrac(a) <= 0.5),
  },
  {
    id: 'nivel-real',
    cat: 'examen',
    icon: '🎯',
    name: 'Nivel real',
    desc: 'Aprueba (al menos la mitad de aciertos netos) un simulacro en el que todas las preguntas eran nuevas para ti.',
    check: (c) => examAttempts(c, 'simulacro').some((a) => pctOf(a) >= 0.5 && seenFrac(a) === 0),
  },

  { id: 'road-1', cat: 'road', icon: '🚩', name: 'Primer tramo', desc: 'Supera tu primer tramo del Road: 10 preguntas seguidas sin fallar.', ...counter(roadCleared, 1) },
  { id: 'road-5', cat: 'road', icon: '🥾', name: 'Caminante', desc: 'Supera 5 tramos del Road.', ...counter(roadCleared, 5) },
  ...[1, 2, 3, 4].map((n) => ({
    id: `road-jefe-${n}`,
    cat: 'road',
    icon: ['🏰', '🗿', '🐉', '👾'][n - 1],
    name: `Jefe del bloque ${['I', 'II', 'III', 'IV'][n - 1]}`,
    desc: `Vence al jefe del bloque ${['I', 'II', 'III', 'IV'][n - 1]} en el Road.`,
    check: (c) => jefeVencido(c.road, c, n),
  })),
  { id: 'road-mitad', cat: 'road', icon: '⛰️', name: 'Media montaña', desc: 'Llega a la mitad del Road.', ...fromProgress((c) => {
      const half = Math.ceil(roadOf(c).length / 2);
      return [Math.min(roadCleared(c), half), half];
    }) },
  { id: 'road-meta', cat: 'road', icon: '🏁', name: 'Fin del camino', desc: 'Completa el Road entero, meta incluida.', ...fromProgress((c) => [roadCleared(c), roadOf(c).length]) },
  { id: 'road-limpio', cat: 'road', icon: '✨', name: 'Sin tropiezos', desc: 'Supera 3 tramos seguidos del Road a la primera.', ...counter((c) => cleanStreak(c.road, roadOf(c)), 3) },
  { id: 'road-limpio-10', cat: 'road', icon: '💎', name: 'Pulso de cirujano', desc: 'Supera 10 tramos seguidos del Road a la primera.', ...counter((c) => cleanStreak(c.road, roadOf(c)), 10) },
  { id: 'loco-1', cat: 'road', icon: '🎲', name: 'Tirada alocada', desc: 'Supera un tramo del camino alocado: 10 preguntas seguidas de cualquier tema.', ...counter(locoCleared, 1) },
  { id: 'loco-jefe', cat: 'road', icon: '🃏', name: 'Comodín', desc: 'Vence a un jefe de bloque en el camino alocado.', check: (c) => [1, 2, 3, 4].some((n) => jefeVencido(c.roadLoco, c, n)) },
  { id: 'loco-meta', cat: 'road', icon: '🌀', name: 'Caos dominado', desc: 'Completa el camino alocado entero.', ...fromProgress((c) => [locoCleared(c), roadOf(c).length]) },
  { id: 'road-perseverante', cat: 'road', icon: '🧗', name: 'Perseverante', desc: 'Supera un tramo del Road que habías fallado 3 veces o más.', check: (c) => passedAfterFails(c.road, roadOf(c), 3) },
  // Vueltas: al completar un camino se puede reiniciar y recorrerlo otra vez.
  { id: 'vuelta-reinicio', cat: 'road', icon: '🔁', name: 'Otra vuelta', desc: 'Completa un camino del Road y vuelve a empezarlo desde el principio.', check: (c) => (c.road?.vueltas ?? 0) + (c.roadLoco?.vueltas ?? 0) >= 1 },
  { id: 'vuelta-seguro-2', cat: 'road', icon: '🥈', name: 'Segunda vuelta', desc: 'Completa el camino seguro por segunda vez.', ...counter(segurasCompletas, 2) },
  { id: 'vuelta-loco-2', cat: 'road', icon: '🌪️', name: 'Caos al cuadrado', desc: 'Completa el camino alocado por segunda vez.', ...counter(locasCompletas, 2) },
  { id: 'vuelta-leyenda', cat: 'road', icon: '👑', name: 'Leyenda del Road', desc: 'Completa tres veces cada camino, el seguro y el alocado.', ...counter((c) => Math.min(segurasCompletas(c), locasCompletas(c)), 3) },

  { id: 'dias-3', cat: 'constancia', icon: '📅', name: 'Tres en raya', desc: 'Estudia 3 días seguidos.', ...counter((c) => dayStreak(c.days), 3) },
  { id: 'dias-7', cat: 'constancia', icon: '🗓️', name: 'Semana completa', desc: 'Estudia 7 días seguidos.', ...counter((c) => dayStreak(c.days), 7) },
  { id: 'dias-30', cat: 'constancia', icon: '🌳', name: 'Hábito de opositor', desc: 'Acumula 30 días de estudio.', ...counter((c) => c.days.length, 30) },
];

// Los niveles viven en data/niveles.js (los pinta la cabecera); se
// reexportan aquí para quien ya los toma de este módulo.
export { xpOf, LEVELS, levelOf };

// Logros que se acaban de conseguir (no ganados todavía y con check cierto).
export function newlyEarned(ctx, badges) {
  return LOGROS.filter((l) => !badges[l.id] && l.check(ctx)).map((l) => l.id);
}
