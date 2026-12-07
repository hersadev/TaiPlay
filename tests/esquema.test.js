import { test } from 'node:test';
import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { BLOQUES, TEMAS } from '../src/data/temario/index.js';
import { blocks } from '../src/utils/richtext.js';
import { esquemaTema, frases, sinGlosas, temaTerminado, bloqueTerminado } from '../src/engine/esquema.js';
import { Maquetador, runsDe, winAnsi } from '../src/engine/pdf.js';
import { pdfTema, pdfBloque } from '../src/engine/esquemaPdf.js';
import { testFicha } from '../src/engine/testFicha.js';
import { OFICIALES } from './oficiales.js';

test('las frases no se cortan tras una abreviatura ni dentro de la negrita', () => {
  assert.deepEqual(frases('Lo dice el art. 13.2 de la CE. Y **esto. También** sigue. Fin'), [
    'Lo dice el art. 13.2 de la CE.',
    'Y **esto. También** sigue.',
    'Fin',
  ]);
});

test('el esquema quita las glosas sin datos y conserva las que los llevan', () => {
  assert.equal(sinGlosas('Se aprobó en **referéndum** (una votación directa) en 1978.'), 'Se aprobó en **referéndum** en 1978.');
  assert.equal(sinGlosas('El **ordinario** (art. 167) y la red (LAN).'), 'El **ordinario** (art. 167) y la red (LAN).');
  assert.equal(sinGlosas('No puede dar **indultos generales**, es decir, perdonar a todos.'), 'No puede dar **indultos generales**.');
  assert.equal(sinGlosas('Ley orgánica, que necesita **mayoría absoluta**.'), 'Ley orgánica, que necesita **mayoría absoluta**.');
});

test('cada tema tiene un esquema más corto que su ficha, con todos sus apartados y su test', () => {
  for (const t of TEMAS) {
    const test = testFicha(t, OFICIALES);
    const e = esquemaTema(t, test);
    const titulos = blocks(t.body).filter((b) => b.type === 'h').map((b) => b.text);
    assert.deepEqual(e.bloques.filter((b) => b.type === 'h').map((b) => b.text), titulos, `${t.id}: apartados`);
    const items = e.bloques.flatMap((b) => (b.type === 'items' ? b.items : []));
    assert.ok(items.length >= 5, `${t.id}: esquema casi vacío`);
    const largo = items.reduce((n, it) => n + it.text.length, 0);
    assert.ok(largo < t.body.length, `${t.id}: el esquema no resume`);
    for (const it of items) {
      assert.ok(it.text.trim(), `${t.id}: viñeta vacía`);
      assert.equal(it.text.split('**').length % 2, 1, `${t.id}: negrita sin cerrar en «${it.text}»`);
    }
    assert.equal(e.clave.length, test.length);
    assert.ok(e.clave.every((c) => c.q && c.a && !c.q.includes('\n')));
  }
});

test('todo el texto de las fichas se puede escribir con las fuentes del PDF', () => {
  const extra = new Set([...'→−←↔≤≥≠⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺']);
  for (const t of TEMAS) {
    const texto = [t.body, t.short, t.title, ...esquemaTema(t, testFicha(t, OFICIALES)).clave.flatMap((c) => [c.q, c.a])].join(' ').replace(/\n/g, ' ');
    const faltan = [...new Set([...texto].filter((ch) => winAnsi(ch) === null && !extra.has(ch)))];
    assert.deepEqual(faltan, [], `${t.id}: caracteres sin glifo`);
  }
});

test('ninguna línea del esquema se sale del ancho de la página', () => {
  const m = new Maquetador();
  for (const t of TEMAS)
    for (const b of esquemaTema(t).bloques)
      if (b.type === 'items')
        for (const it of b.items)
          for (const l of m.lineas(runsDe(it.text), { ancho: 400, cuerpo: 9.5 })) {
            const fin = l[l.length - 1];
            assert.ok(fin.x + fin.w <= 400.01, `${t.id}: «${it.text}»`);
          }
});

// Lee la tabla xref y comprueba que cada entrada apunta a su objeto.
function comprobarPdf(bytes, nombre) {
  const s = Buffer.from(bytes).toString('latin1');
  assert.ok(s.startsWith('%PDF-1.4\n'), `${nombre}: cabecera`);
  assert.ok(s.endsWith('%%EOF\n'), `${nombre}: final`);
  const startxref = Number(s.match(/startxref\n(\d+)\n%%EOF\n$/)[1]);
  assert.ok(s.startsWith('xref\n', startxref), `${nombre}: startxref`);
  const [, total] = s.slice(startxref).match(/^xref\n0 (\d+)\n/).map(Number);
  const entradas = s.slice(startxref).split('\n').slice(3, 2 + Number(total));
  entradas.forEach((e, i) => {
    const off = Number(e.slice(0, 10));
    assert.ok(s.startsWith(`${i + 1} 0 obj\n`, off), `${nombre}: objeto ${i + 1}`);
  });
  for (const m of s.matchAll(/<< \/Length (\d+) >>\nstream\n/g)) {
    const desde = m.index + m[0].length;
    assert.ok(s.startsWith('\nendstream', desde + Number(m[1])), `${nombre}: /Length`);
  }
  assert.ok(/^[\x20-\x7e\n]*$/.test(s), `${nombre}: bytes fuera de ASCII sin escapar`);
  return Number(s.match(/\/Type \/Pages \/Kids \[[^\]]*\] \/Count (\d+)/)[1]);
}

test('genera un PDF bien formado para cada tema y cada bloque', () => {
  for (const t of TEMAS) {
    const paginas = comprobarPdf(pdfTema(t.id, OFICIALES), t.id);
    assert.ok(paginas >= 1 && paginas <= 6, `${t.id}: ${paginas} páginas`);
  }
  for (const b of BLOQUES) {
    const paginas = comprobarPdf(pdfBloque(b.n, OFICIALES, new Date('2026-12-06')), `bloque ${b.n}`);
    assert.ok(paginas > b.temas.length, `bloque ${b.n}: portada y un tema por página como mínimo`);
  }
});

test('el esquema se desbloquea al aprobar el test del tema, y el del bloque con todos', () => {
  const temas = TEMAS.filter((t) => t.bloque === 2);
  const lessons = { B2T01: { done: true } };
  assert.equal(temaTerminado(lessons, 'B2T01'), true);
  assert.equal(temaTerminado(lessons, 'B2T02'), false);
  assert.equal(bloqueTerminado(lessons, temas), false);
  for (const t of temas) lessons[t.id] = { done: true };
  assert.equal(bloqueTerminado(lessons, temas), true);
});
