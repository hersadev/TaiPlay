// Vigila la carga inicial: lo que se importa de forma estática desde
// src/main.jsx viaja en el primer paquete que descarga el navegador. Los
// import() (lazy en App.jsx, el panel de hoy, la evaluación de los logros)
// se descargan aparte y no cuentan.
//
// Si un import estático arrastra las lecciones, el temario o los exámenes, la
// app vuelve a bajarse más de 1 MB al arrancar. El test dice qué cadena de
// imports lo ha traído.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY = join(ROOT, 'src/main.jsx');

// Lo que nunca debe ir en la carga inicial.
const PESADOS = ['src/data/exams/', 'src/data/temario/', 'src/data/propias/', 'src/data/legislacion/', 'src/lessons/', 'src/data/logros.js'];
// Código propio (sin React ni zustand) que se carga al arrancar, sin
// comprimir ni minificar. Hoy anda por unos 75 KB; con más de esto, algo
// pesado se ha colado o conviene partir algo con import().
const PRESUPUESTO_KB = 120;

// import … from '…', export … from '…' e import '…' (no import()).
const IMPORT = /^\s*(?:import|export)\s+(?:[^'"]*?\sfrom\s+)?['"]([^'"]+)['"]/gm;
const quitarComentarios = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

function resolver(desde, spec) {
  if (!spec.startsWith('.')) return null; // paquetes de node_modules
  const base = resolve(dirname(desde), spec);
  const candidatos = [base, ...['.js', '.jsx', '.json'].map((e) => base + e), ...['index.js', 'index.jsx'].map((f) => join(base, f))];
  const f = candidatos.find((c) => existsSync(c) && statSync(c).isFile());
  assert.ok(f, `no se resuelve ${spec} desde ${relative(ROOT, desde)}`);
  return f;
}

// Módulos alcanzables con imports estáticos, con la cadena que lleva a cada uno.
function grafo(entry) {
  const via = new Map([[entry, null]]);
  const pendientes = [entry];
  while (pendientes.length) {
    const f = pendientes.pop();
    if (!/\.jsx?$/.test(f)) continue;
    for (const [, spec] of quitarComentarios(readFileSync(f, 'utf8')).matchAll(IMPORT)) {
      const dep = resolver(f, spec);
      if (dep && !via.has(dep)) {
        via.set(dep, f);
        pendientes.push(dep);
      }
    }
  }
  return via;
}

const cadena = (via, f) => {
  const pasos = [];
  for (let x = f; x; x = via.get(x)) pasos.unshift(relative(ROOT, x));
  return pasos.join(' → ');
};

const VIA = grafo(ENTRY);
const MODULOS = [...VIA.keys()];

test('la carga inicial no arrastra lecciones, temario, exámenes ni logros', () => {
  const colados = MODULOS.filter((f) => PESADOS.some((p) => relative(ROOT, f).startsWith(p)));
  assert.deepEqual(
    colados.map((f) => cadena(VIA, f)),
    [],
    'cárgalo con import() o lazy(), o usa los recuentos de src/data/resumen.json',
  );
});

test(`el código de la carga inicial cabe en ${PRESUPUESTO_KB} KB`, () => {
  const kb = MODULOS.reduce((n, f) => n + statSync(f).size, 0) / 1024;
  const mayores = MODULOS.map((f) => [relative(ROOT, f), Math.round(statSync(f).size / 1024)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([f, n]) => `${f} (${n} KB)`);
  assert.ok(kb <= PRESUPUESTO_KB, `${Math.round(kb)} KB; los mayores: ${mayores.join(', ')}`);
});

test('el test ve los imports de verdad', () => {
  // Si la expresión regular dejara de reconocer los imports, los dos tests
  // de arriba pasarían sin mirar nada.
  for (const f of ['src/App.jsx', 'src/pages/HomePage.jsx', 'src/store/progress.js', 'src/data/resumen.json']) {
    assert.ok(VIA.has(join(ROOT, f)), `${f} debería estar en la carga inicial`);
  }
  for (const f of ['src/pages/LessonPage.jsx', 'src/components/hoy/HoyPanel.jsx', 'src/engine/evaluarLogros.js']) {
    assert.ok(!VIA.has(join(ROOT, f)), `${f} se carga con import() y no debería contar`);
  }
});

// Las lecciones completas de cada ruta (src/lessons/linux.js…) se descargan
// solo al abrir una lección o el buscador, con el import() de
// lessons/index.js. Un import estático de cualquiera de ellas mete esa ruta y
// sus simuladores en el trozo de quien la importa: las listas y los enlaces
// tienen bastante con el catálogo (TRACKS, findLesson).
test('ninguna ruta de lecciones se importa de forma estática', () => {
  const LESSONS = join(ROOT, 'src/lessons');
  const esRuta = (f) => dirname(f) === LESSONS && !/^(_|index\.js$|catalogo\.js$)/.test(f.slice(LESSONS.length + 1));
  const todos = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? todos(join(dir, n)) : [join(dir, n)]));
  const estaticos = [];
  for (const f of todos(join(ROOT, 'src')).filter((f) => /\.jsx?$/.test(f))) {
    for (const [, spec] of quitarComentarios(readFileSync(f, 'utf8')).matchAll(IMPORT)) {
      const dep = resolver(f, spec);
      if (dep && esRuta(dep)) estaticos.push(`${relative(ROOT, f)} → ${relative(ROOT, dep)}`);
    }
  }
  assert.deepEqual(estaticos, [], 'usa TRACKS/findLesson del catálogo o cargarRuta()');
  // Y el filtro reconoce las rutas de verdad.
  assert.ok(esRuta(join(LESSONS, 'linux.js')) && !esRuta(join(LESSONS, '_helpers.js')) && !esRuta(join(LESSONS, 'index.js')));
});
