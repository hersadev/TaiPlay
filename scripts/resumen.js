// Genera dos ficheros a partir de las lecciones completas y los exámenes:
// - src/data/resumen.json: los recuentos y títulos que pinta la portada
//   (rutas, lecciones y número de preguntas oficiales: todas y las que se
//   pueden contestar, sin las anuladas). Así la portada no
//   importa las lecciones ni los exámenes, que pesan más de 1 MB y se
//   descargan solo al entrar en sus apartados.
// - src/lessons/catalogo.js: id, título, resumen y tipo de cada lección, lo
//   que necesitan las listas y los enlaces (lessons/index.js) sin bajarse el
//   contenido de las rutas.
//   npm run resumen
// Se ejecuta solo antes de `npm run dev` y `npm run build`; el test
// tests/resumen.test.js avisa si algún fichero no está al día.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TRACKS, cargarRuta } from '../src/lessons/index.js';

const SRC = new URL('../src/', import.meta.url);
export const FICHERO = new URL('data/resumen.json', SRC);
export const FICHERO_CATALOGO = new URL('lessons/catalogo.js', SRC);

// Las rutas con sus lecciones completas (no las del catálogo, que es lo que
// se genera aquí).
const RUTAS = await Promise.all(TRACKS.map(async (t) => ({ ...t, lessons: await cargarRuta(t.id) })));

// Los exámenes que importa data/exams/index.js (Node no importa JSON sin
// `with { type: 'json' }`, así que se leen a mano).
function examenes() {
  const index = readFileSync(new URL('data/exams/index.js', SRC), 'utf8');
  return [...index.matchAll(/^import \w+ from '\.\/([\w-]+\.json)';$/gm)].map(([, f]) =>
    JSON.parse(readFileSync(new URL(`data/exams/${f}`, SRC), 'utf8')),
  );
}

export function buildResumen() {
  const preguntas = examenes().flatMap((e) => e.parts.flatMap((p) => p.questions));
  return {
    preguntas: preguntas.length,
    jugables: preguntas.filter((q) => !q.annulled && q.answer).length,
    rutas: RUTAS.map((t) => ({ id: t.id, title: t.title, icon: t.icon, lecciones: t.lessons.map((l) => ({ id: l.id, title: l.title })) })),
  };
}

export const serializar = (resumen) => `${JSON.stringify(resumen, null, 2)}\n`;

export const buildCatalogo = () =>
  Object.fromEntries(RUTAS.map((t) => [t.id, t.lessons.map(({ id, title, summary, type }) => ({ id, title, summary, type }))]));

export const serializarCatalogo = (catalogo) => `// Generado por scripts/resumen.js (npm run resumen): no lo edites a mano.
// Id, título, resumen y tipo de las lecciones de cada ruta (ver lessons/index.js).
export const CATALOGO = ${JSON.stringify(catalogo, null, 2)};
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(FICHERO, serializar(buildResumen()));
  writeFileSync(FICHERO_CATALOGO, serializarCatalogo(buildCatalogo()));
}
