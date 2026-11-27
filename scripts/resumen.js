// Genera src/data/resumen.json: los recuentos y títulos que pinta la
// portada (rutas, lecciones y número de preguntas oficiales). Así la portada
// no importa las lecciones ni los exámenes, que pesan más de 1 MB y se
// descargan solo al entrar en sus apartados.
//   npm run resumen
// Se ejecuta solo antes de `npm run dev` y `npm run build`; el test
// tests/resumen.test.js avisa si el fichero no está al día.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TRACKS } from '../src/lessons/index.js';

const SRC = new URL('../src/', import.meta.url);
export const FICHERO = new URL('data/resumen.json', SRC);

// Los exámenes que importa data/exams/index.js (Node no importa JSON sin
// `with { type: 'json' }`, así que se leen a mano).
function examenes() {
  const index = readFileSync(new URL('data/exams/index.js', SRC), 'utf8');
  return [...index.matchAll(/^import \w+ from '\.\/([\w-]+\.json)';$/gm)].map(([, f]) =>
    JSON.parse(readFileSync(new URL(`data/exams/${f}`, SRC), 'utf8')),
  );
}

export function buildResumen() {
  return {
    preguntas: examenes().reduce((n, e) => n + e.parts.reduce((m, p) => m + p.questions.length, 0), 0),
    rutas: TRACKS.map((t) => ({ id: t.id, title: t.title, icon: t.icon, lecciones: t.lessons.map((l) => ({ id: l.id, title: l.title })) })),
  };
}

export const serializar = (resumen) => `${JSON.stringify(resumen, null, 2)}\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(FICHERO, serializar(buildResumen()));
}
