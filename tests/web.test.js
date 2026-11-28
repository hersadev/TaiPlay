import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkup } from '../src/engine/web/markup.js';
import { selectorSpecificity, querySelectorAll, parseStylesheet, computedStyle, SelectorError, parseSelectorList } from '../src/engine/web/css.js';
import { evaluate, sameResult } from '../src/engine/web/xpath.js';
import { parseDtd, validateDtd } from '../src/engine/web/dtd.js';
import { webState, initialInput } from '../src/engine/web/index.js';
import { cargarTodas } from '../src/lessons/index.js';
import { XML_ERROR_CASES } from '../src/engine/drills/web.js';
import { makeExercise, checkExercise } from '../src/engine/drills/index.js';
import { seeded } from '../src/engine/drills/random.js';
import { WEB } from './soluciones.js';

// Las lecciones completas (el catálogo de lessons/index.js solo trae títulos).
const ALL_LESSONS = await cargarTodas();

const spec = (s) => selectorSpecificity(s)[0].join('-');

test('especificidad de los selectores del examen y de manual', () => {
  assert.equal(spec('input:required'), '0-1-1');
  assert.equal(spec('#menu .item a'), '1-1-1');
  assert.equal(spec('li > a'), '0-0-2');
  assert.equal(spec('*'), '0-0-0');
  assert.equal(spec('a::before'), '0-0-2');
  assert.equal(spec('p:first-line'), '0-0-2');
  assert.equal(spec('li:not(.activo)'), '0-1-1');
  assert.equal(spec('div:where(#x, .y) p'), '0-0-2');
  assert.equal(spec('a[href$=".pdf"]:hover'), '0-2-1');
  assert.throws(() => parseSelectorList('li >'), SelectorError);
  assert.throws(() => parseSelectorList('a:hovr'), SelectorError);
});

test('combinadores y pseudoclases sobre un documento', () => {
  const { doc } = parseMarkup('<ul><li><a>1</a></li><li class="x"><span><a>2</a></span></li><li><a>3</a></li></ul><h2>t</h2><p>a</p><p>b</p>');
  const q = (s) => querySelectorAll(doc, s).length;
  assert.equal(q('li > a'), 2);
  assert.equal(q('li a'), 3);
  assert.equal(q('li:nth-child(odd)'), 2);
  assert.equal(q('li:not(.x)'), 2);
  assert.equal(q('h2 + p'), 1);
  assert.equal(q('h2 ~ p'), 2);
  assert.equal(q('li:last-child a'), 1);
});

test('cascada: !important, especificidad, orden y herencia', () => {
  const { doc } = parseMarkup('<div id="d" class="c"><p class="t">x</p></div>');
  const p = querySelectorAll(doc, 'p')[0];
  const style = (css) => computedStyle(p, parseStylesheet(css).rules);
  assert.equal(style('#d p { color: red } p.t { color: blue }').color, 'red');
  assert.equal(style('p { color: red } p { color: blue }').color, 'blue');
  assert.equal(style('#d p { color: red } p { color: blue !important }').color, 'blue');
  assert.equal(style('div { color: green }').color, 'green');
  assert.equal(style('div { border: 1px solid }').border, undefined);
});

test('XML bien formado: cada regla tiene su error', () => {
  const errs = (x) => parseMarkup(x, { xml: true }).errors.map((e) => e.msg).join(' | ');
  assert.equal(errs('<?xml version="1.0"?><a><b x="1"/></a>'), '');
  assert.match(errs('<a/><b/>'), /más de un elemento raíz/);
  assert.match(errs('<a><b></a></b>'), /orden inverso/);
  assert.match(errs('<a x=1/>'), /entre comillas/);
  assert.match(errs('<Nota>1</nota>'), /mayúsculas/);
  assert.match(errs('<a>&</a>'), /&amp;/);
  assert.match(errs('<a><b></a>'), /orden inverso|Falta cerrar/);
  assert.match(errs(' <?xml version="1.0"?><a/>'), /al principio/);
});

test('cada error inyectado en los ejercicios de XML lo detecta el analizador', () => {
  const { XML_TEMPLATES, XML_ERRORS, wellFormed } = XML_ERROR_CASES;
  for (const t of XML_TEMPLATES)
    for (const [k, e] of Object.entries(XML_ERRORS)) {
      const x = e.inject(t);
      if (k === 'ok') assert.ok(wellFormed(x), x);
      else assert.ok(x !== t && !wellFormed(x), `${k}: ${x}`);
    }
});

test('ejercicios de especificidad y cascada: la respuesta normalizada se acepta', () => {
  const rng = seeded(11);
  for (let i = 0; i < 30; i++) {
    const ex = makeExercise('especificidad', rng);
    const [a, b, c] = ex.fields[0].answer.split('-');
    assert.ok(checkExercise(ex, { spec: `(${a}, ${b}, ${c})` }).ok);
    const cs = makeExercise('cascada', rng);
    assert.ok(cs.choices.includes(cs.fields[0].answer), cs.prompt);
  }
});

const XML = '<c><o id="a" t="x"><n>Ana</n><v>7</v><v>9</v></o><o id="b" t="y"><n>Luis</n><v>4</v></o><o id="c" t="x"><n>Eva</n></o></c>';

test('XPath: rutas, predicados, funciones y ejes', () => {
  const { doc } = parseMarkup(XML, { xml: true });
  const ev = (e) => evaluate(doc, e);
  const names = (e) => ev(e).nodes.map((n) => n.children?.[0]?.text ?? n.value ?? n.text);
  assert.deepEqual(names('/c/o/n'), ['Ana', 'Luis', 'Eva']);
  assert.deepEqual(names('//o[@t="x"]/n'), ['Ana', 'Eva']);
  assert.deepEqual(names('//o[v > 8]/n'), ['Ana']);
  assert.deepEqual(names('//o[not(v)]/n'), ['Eva']);
  assert.deepEqual(names('//o[last()]/@id'), ['c']);
  assert.deepEqual(names('//o[2]/preceding-sibling::o/@id'), ['a']);
  assert.equal(ev('count(//o)').value, 3);
  assert.equal(ev('sum(//o[1]/v)').value, 16);
  assert.equal(ev('sum(//v) div count(//v)').value, 20 / 3);
  assert.equal(ev('name(/*)').value, 'c');
  assert.ok(sameResult(ev('//o[1]/n | //o[3]/n'), ev('//o[@t="x"]/n')));
  assert.throws(() => ev('//o['));
});

test('DTD: modelos de contenido y atributos', () => {
  const dtd = parseDtd('<!ELEMENT c (o+)><!ELEMENT o (n, v*)><!ATTLIST o id ID #REQUIRED t (x|y) "x"><!ELEMENT n (#PCDATA)><!ELEMENT v (#PCDATA)>');
  assert.deepEqual(dtd.errors, []);
  assert.deepEqual(validateDtd(parseMarkup(XML, { xml: true }).doc, dtd), []);
  const bad = validateDtd(parseMarkup('<c><o t="z"><v>1</v></o><o id="1"><n>a</n></o></c>', { xml: true }).doc, dtd);
  assert.equal(bad.length, 4, bad.join('\n'));
  assert.match(parseDtd('<!ELEMENT o (a, b | c)>').errors[0], /mezclar/);
});

for (const lesson of ALL_LESSONS.filter((l) => l.type === 'web')) {
  test(`práctica web ${lesson.id} se puede completar`, () => {
    const start = webState(lesson, initialInput(lesson));
    assert.deepEqual(lesson.objectives.filter((o) => o.check(start)).map((o) => o.label), [], 'ningún objetivo debería cumplirse al empezar');
    const sol = WEB[lesson.id];
    assert.ok(sol, 'falta la solución de referencia en tests/soluciones.js');
    const done = lesson.objectives.map(() => false);
    const states = [];
    const cache = {};
    if (Array.isArray(sol)) {
      const key = lesson.mode === 'xpath' ? 'expr' : 'selector';
      for (const s of sol) states.push(webState(lesson, { ...initialInput(lesson), [key]: s }, cache));
    } else {
      let input = { ...initialInput(lesson), ...Object.fromEntries(Object.entries(sol).filter(([, v]) => typeof v === 'string')) };
      states.push(webState(lesson, input));
      if (sol.xml2) {
        input = { ...input, xml: sol.xml2(input.xml) };
        states.push(webState(lesson, input));
      }
    }
    for (const st of states) lesson.objectives.forEach((o, i) => (done[i] ||= Boolean(o.check(st))));
    const last = states[states.length - 1];
    const detail = JSON.stringify({ errors: last.errors, css: last.cssErrors, dtd: last.dtdInfo?.errors, validity: last.validity, error: last.error });
    assert.deepEqual(lesson.objectives.filter((_, i) => !done[i]).map((o) => o.label), [], detail);
  });
}

test('los retos de selectores y XPath piden conjuntos distintos', () => {
  for (const lesson of ALL_LESSONS.filter((l) => l.type === 'web' && (l.mode === 'selectores' || l.mode === 'xpath'))) {
    const st = webState(lesson, initialInput(lesson));
    const results = lesson.objectives.map((o) => (lesson.mode === 'xpath' ? evaluate(st.doc, o.target) : { type: 'nodes', nodes: querySelectorAll(st.doc, o.target) }));
    for (let i = 0; i < results.length; i++) {
      if (results[i].type === 'nodes') assert.ok(results[i].nodes.length > 0, `${lesson.id}: ${lesson.objectives[i].target} no marca nada`);
      for (let j = i + 1; j < results.length; j++) assert.ok(!sameResult(results[i], results[j]), `${lesson.id}: ${lesson.objectives[i].target} = ${lesson.objectives[j].target}`);
    }
  }
});
