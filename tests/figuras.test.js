import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { blocks, figurasDe, sinFiguras } from '../src/utils/richtext.js';
import { FIGURAS } from '../src/data/figuras.js';
import { TEMAS } from '../src/data/temario/index.js';
import { cargarTodas } from '../src/lessons/index.js';
import { esquemaBloques } from '../src/engine/esquema.js';

const LECCIONES = await cargarTodas();
const textos = [...TEMAS.map((t) => [t.id, t.body]), ...LECCIONES.map((l) => [l.id, l.body ?? ''])];

test('una línea «!figura id» sola es un bloque de figura y corta el párrafo', () => {
  assert.deepEqual(blocks('Antes.\n!figura pila-cola\nDespués.'), [
    { type: 'p', text: 'Antes.' },
    { type: 'figura', id: 'pila-cola' },
    { type: 'p', text: 'Después.' },
  ]);
  // Dentro de una frase no cuenta.
  assert.deepEqual(blocks('Ver !figura pila-cola aquí'), [{ type: 'p', text: 'Ver !figura pila-cola aquí' }]);
  assert.deepEqual(figurasDe('a\n!figura raid\nb\n  !figura joins  '), ['raid', 'joins']);
  assert.equal(sinFiguras('a\n!figura raid\nb'), 'a\nb');
});

test('cada figura citada existe en el catálogo, con su descripción y su pie', () => {
  for (const [id, body] of textos)
    for (const f of figurasDe(body)) {
      assert.ok(FIGURAS[f], `${id}: la figura «${f}» no está en data/figuras.js`);
      assert.ok(FIGURAS[f].alt.length > 40 && FIGURAS[f].pie.length > 20, `${f}: textos demasiado cortos`);
    }
});

test('todas las figuras del catálogo se usan y tienen dibujo', () => {
  const usadas = new Set(textos.flatMap(([, body]) => figurasDe(body)));
  // Los dibujos están en JSX, que node no carga: basta con ver su id escrito.
  const jsx = readFileSync(new URL('../src/components/figuras/Figura.jsx', import.meta.url), 'utf8');
  for (const id of Object.keys(FIGURAS)) {
    assert.ok(usadas.has(id), `la figura «${id}» no aparece en ninguna ficha ni lección`);
    assert.match(jsx, new RegExp(`['\\s]${id}'?: \\{ w:`), `la figura «${id}» no tiene dibujo`);
  }
});

test('las figuras no pasan al esquema en PDF', () => {
  for (const t of TEMAS) {
    if (!figurasDe(t.body).length) continue;
    const bloques = esquemaBloques(t.body);
    assert.ok(!bloques.some((b) => b.type === 'figura'), `${t.id}: el esquema arrastra una figura`);
    assert.ok(!JSON.stringify(bloques).includes('!figura'), `${t.id}: el esquema arrastra una marca de figura`);
  }
});
