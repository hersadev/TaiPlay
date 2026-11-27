// Estado de una práctica de desarrollo web (lecciones de tipo «web»). La
// interfaz lo recalcula con cada cambio y los objetivos de la lección lo
// reciben en check(estado). Hay cuatro modos:
//   html:       el alumno escribe HTML (y CSS); se analiza y se calcula la cascada
//   selectores: página fija; el alumno escribe un selector CSS
//   xml:        el alumno escribe XML (y, si la lección lo pide, un DTD)
//   xpath:      documento XML fijo; el alumno escribe expresiones XPath

import { parseMarkup, rootElement, childElements } from './markup.js';
import { parseStylesheet, querySelectorAll, computedStyle, parseSelectorList } from './css.js';
import { evaluate } from './xpath.js';
import { parseDtd, validateDtd, doctypeOf } from './dtd.js';

const safeQuery = (doc, sel) => {
  try {
    return querySelectorAll(doc, sel);
  } catch {
    return [];
  }
};

export function htmlState({ html = '', css = '' }) {
  const { doc } = parseMarkup(html);
  // También cuenta el CSS de las etiquetas <style> de la página.
  const inline = safeQuery(doc, 'style')
    .map((s) => s.children.map((c) => c.text ?? '').join(''))
    .join('\n');
  const sheet = parseStylesheet(`${inline}\n${css}`);
  const all = (sel) => safeQuery(doc, sel);
  const first = (sel) => all(sel)[0] ?? null;
  return {
    mode: 'html',
    html,
    css,
    doc,
    rules: sheet.rules,
    cssErrors: sheet.errors,
    all,
    first,
    style: (sel) => {
      const el = first(sel);
      return el ? computedStyle(el, sheet.rules) : null;
    },
  };
}

export function selectorState({ page, selector }) {
  const { doc } = parseMarkup(page);
  let matched = null;
  let error = null;
  if (selector.trim()) {
    try {
      parseSelectorList(selector);
      matched = querySelectorAll(doc, selector);
    } catch (e) {
      error = e.message;
    }
  }
  return { mode: 'selectores', doc, selector, matched, error };
}

export function xmlState({ xml = '', dtd = null }) {
  const { doc, errors } = parseMarkup(xml, { xml: true });
  const root = rootElement(doc);
  const roots = childElements(doc);
  let dtdInfo = null;
  let validity = null;
  const dt = doctypeOf(doc);
  const dtdText = dtd ?? dt?.internal ?? null;
  if (dtdText !== null) {
    dtdInfo = parseDtd(dtdText);
    if (!errors.length && !dtdInfo.errors.length) validity = validateDtd(doc, dtdInfo, { rootName: dt?.rootName ?? null });
  }
  return { mode: 'xml', xml, dtd, doc, root, roots, errors, wellFormed: errors.length === 0, dtdInfo, validity, valid: Array.isArray(validity) && validity.length === 0 };
}

export function xpathState({ docSrc, expr, doc = null }) {
  const d = doc ?? parseMarkup(docSrc, { xml: true }).doc;
  let result = null;
  let error = null;
  if (expr.trim()) {
    try {
      result = evaluate(d, expr);
    } catch (e) {
      error = e.message;
    }
  }
  return { mode: 'xpath', doc: d, expr, result, error };
}

// El estado según el modo de la lección.
export function webState(lesson, input, cache = {}) {
  switch (lesson.mode) {
    case 'selectores':
      return selectorState({ page: lesson.page, selector: input.selector ?? '' });
    case 'xml':
      return xmlState({ xml: input.xml ?? '', dtd: input.dtd ?? null });
    case 'xpath':
      return xpathState({ docSrc: lesson.doc, expr: input.expr ?? '', doc: cache.doc });
    default:
      return htmlState({ html: input.html ?? '', css: input.css ?? '' });
  }
}

// Lo que el alumno puede editar al empezar.
export const initialInput = (lesson) => ({ ...(lesson.start ?? {}) });

// Los nodos que debe marcar un reto de selector o de XPath.
export function targetsOf(lesson, objective, state) {
  if (!objective?.target) return [];
  try {
    if (lesson.mode === 'selectores') return querySelectorAll(state.doc, objective.target);
    if (lesson.mode === 'xpath') {
      const r = evaluate(state.doc, objective.target);
      return r.type === 'nodes' ? r.nodes : [];
    }
  } catch {
    return [];
  }
  return [];
}
