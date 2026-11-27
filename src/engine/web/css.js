// Selectores, especificidad y cascada de CSS sobre el árbol de markup.js.
// Cubre los selectores de CSS3 que caen en el examen y se usan a diario:
// tipo, *, .clase, #id, [atributo] (=, ~=, |=, ^=, $=, *=), combinadores
// (espacio, >, +, ~), pseudoclases estructurales (:first-child,
// :nth-child(2n+1)…), de formulario (:required, :checked…), :not(), :is(),
// :where() y pseudoelementos (::before, ::after…).

import { childElements } from './markup.js';

export class SelectorError extends Error {}

const PSEUDO_ELEMENTS = new Set(['before', 'after', 'first-line', 'first-letter', 'placeholder', 'selection', 'marker', 'backdrop']);
// Las de CSS2 se pueden escribir con un solo «:».
const LEGACY_PE = new Set(['before', 'after', 'first-line', 'first-letter']);
// Pseudoclases que dependen de la interacción: cuentan para la
// especificidad, pero sobre el documento quieto nunca se cumplen.
const DYNAMIC = new Set(['hover', 'focus', 'active', 'visited', 'focus-within', 'focus-visible', 'target']);
const KNOWN = new Set([
  'first-child', 'last-child', 'only-child', 'nth-child', 'nth-last-child', 'first-of-type', 'last-of-type', 'only-of-type', 'nth-of-type', 'nth-last-of-type',
  'not', 'is', 'where', 'has', 'empty', 'root', 'link', 'checked', 'disabled', 'enabled', 'required', 'optional', 'read-only', 'read-write', 'placeholder-shown', 'lang',
  ...DYNAMIC,
]);

// ── Análisis ───────────────────────────────────────────────────────────

// Devuelve una lista de selectores complejos: [{ parts: [{ comb, compound }] }]
// donde comb es el combinador con el anterior (null en el primero).
export function parseSelectorList(text) {
  const s = text.trim();
  if (!s) throw new SelectorError('El selector está vacío');
  const list = [];
  let i = 0;
  const peek = () => s[i];
  const ws = () => {
    let any = false;
    while (/\s/.test(s[i] ?? '')) {
      i++;
      any = true;
    }
    return any;
  };
  const ident = () => {
    const m = /^-?[_a-zA-Z\u00a0-\uffff][-_a-zA-Z0-9\u00a0-\uffff]*/.exec(s.slice(i));
    if (!m) return null;
    i += m[0].length;
    return m[0];
  };
  const balanced = () => {
    // Lo que hay entre ( y ), respetando paréntesis anidados.
    let depth = 1;
    const start = i;
    while (i < s.length && depth) {
      if (s[i] === '(') depth++;
      else if (s[i] === ')') depth--;
      i++;
    }
    if (depth) throw new SelectorError('Falta cerrar un paréntesis');
    return s.slice(start, i - 1);
  };
  const compound = () => {
    const c = { tag: null, ids: [], classes: [], attrs: [], pseudos: [], pe: null };
    let any = false;
    if (peek() === '*') {
      i++;
      c.tag = '*';
      any = true;
    } else {
      const t = ident();
      if (t) {
        c.tag = t.toLowerCase();
        any = true;
      }
    }
    for (;;) {
      const ch = peek();
      if (ch === '#') {
        i++;
        const n = ident();
        if (!n) throw new SelectorError('Después de # va el nombre del id (#principal)');
        c.ids.push(n);
      } else if (ch === '.') {
        i++;
        const n = ident();
        if (!n) throw new SelectorError('Después de . va el nombre de la clase (.aviso)');
        c.classes.push(n);
      } else if (ch === '[') {
        i++;
        ws();
        const name = ident();
        if (!name) throw new SelectorError('Dentro de [ ] va el nombre de un atributo: [type="email"]');
        ws();
        let op = null;
        let value = null;
        let ci = false;
        const om = /^([~|^$*]?=)/.exec(s.slice(i));
        if (om) {
          op = om[1];
          i += op.length;
          ws();
          const q = peek();
          if (q === '"' || q === "'") {
            const end = s.indexOf(q, i + 1);
            if (end < 0) throw new SelectorError('Falta cerrar las comillas del valor del atributo');
            value = s.slice(i + 1, end);
            i = end + 1;
          } else {
            value = ident();
            if (value === null) throw new SelectorError(`Falta el valor del atributo tras ${op}`);
          }
          ws();
          if (/^[iI]\b/.test(s.slice(i))) {
            ci = true;
            i++;
            ws();
          }
        }
        if (peek() !== ']') throw new SelectorError('Falta cerrar el corchete ]');
        i++;
        c.attrs.push({ name: name.toLowerCase(), op, value, ci });
      } else if (ch === ':') {
        i++;
        const double = peek() === ':';
        if (double) i++;
        const name = ident()?.toLowerCase();
        if (!name) throw new SelectorError('Después de : va una pseudoclase (:hover, :first-child…)');
        if (double || LEGACY_PE.has(name)) {
          if (!PSEUDO_ELEMENTS.has(name)) throw new SelectorError(`::${name} no es un pseudoelemento conocido`);
          if (c.pe) throw new SelectorError('Solo puede haber un pseudoelemento por selector');
          c.pe = name;
        } else {
          if (!KNOWN.has(name)) throw new SelectorError(`:${name} no es una pseudoclase conocida`);
          let arg = null;
          if (peek() === '(') {
            i++;
            arg = balanced();
          } else if (['nth-child', 'nth-last-child', 'nth-of-type', 'nth-last-of-type', 'not', 'is', 'where', 'has', 'lang'].includes(name)) {
            throw new SelectorError(`:${name} necesita un argumento entre paréntesis`);
          }
          const p = { name, arg };
          if (['not', 'is', 'where', 'has'].includes(name)) p.list = parseSelectorList(name === 'has' ? arg.replace(/^\s*[>+~]/, '') : arg);
          if (name.startsWith('nth-')) p.nth = parseNth(arg);
          c.pseudos.push(p);
        }
      } else break;
      any = true;
    }
    return any ? c : null;
  };
  for (;;) {
    const parts = [];
    ws();
    for (;;) {
      const c = compound();
      if (!c) {
        if (!parts.length) throw new SelectorError(i >= s.length ? 'El selector está incompleto' : `No se entiende «${s.slice(i, i + 12)}»`);
        throw new SelectorError(`Después de un combinador tiene que venir otro selector`);
      }
      parts[parts.length - 1] ? (parts[parts.length - 1].compound = c) : parts.push({ comb: null, compound: c });
      const hadWs = ws();
      const ch = peek();
      if (ch === undefined || ch === ',' || ch === ')') break;
      if ('>+~'.includes(ch)) {
        i++;
        ws();
        parts.push({ comb: ch, compound: null });
      } else if (hadWs) parts.push({ comb: ' ', compound: null });
      else throw new SelectorError(`No se entiende «${s.slice(i, i + 12)}»`);
      if (parts[parts.length - 1].compound === null) {
        // el bucle lo rellenará en la siguiente vuelta
      }
    }
    if (parts.some((p, k) => k < parts.length - 1 && p.compound.pe)) throw new SelectorError('El pseudoelemento (::before…) tiene que ir al final del selector');
    list.push({ parts, text: s });
    if (peek() === ',') {
      i++;
      continue;
    }
    if (i < s.length) throw new SelectorError(`No se entiende «${s.slice(i, i + 12)}»`);
    break;
  }
  return list;
}

// an+b: odd, even, 3, 2n, 2n+1, -n+3…
function parseNth(arg) {
  const a0 = (arg ?? '').replace(/\s+/g, '').toLowerCase();
  if (a0 === 'odd') return { a: 2, b: 1 };
  if (a0 === 'even') return { a: 2, b: 0 };
  const m = /^([+-]?\d*)n([+-]\d+)?$/.exec(a0);
  if (m) return { a: m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : Number(m[1]), b: Number(m[2] ?? 0) };
  if (/^[+-]?\d+$/.test(a0)) return { a: 0, b: Number(a0) };
  throw new SelectorError(`«${arg}» no es una fórmula válida para :nth-child (prueba con 2, odd, even o 2n+1)`);
}

const nthMatch = ({ a, b }, pos) => (a === 0 ? pos === b : (pos - b) / a >= 0 && Number.isInteger((pos - b) / a));

// ── Especificidad ──────────────────────────────────────────────────────

const add3 = (x, y) => [x[0] + y[0], x[1] + y[1], x[2] + y[2]];
const cmp3 = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
const maxOf = (list) => list.map(specificity).reduce((m, s) => (cmp3(s, m) > 0 ? s : m), [0, 0, 0]);

// [a, b, c]: a = ids; b = clases, atributos y pseudoclases; c = tipos y
// pseudoelementos. :not(), :is() y :has() valen lo que su argumento más
// específico, y :where() vale 0.
export function specificity(complex) {
  let s = [0, 0, 0];
  for (const { compound: c } of complex.parts) {
    s = add3(s, [c.ids.length, c.classes.length + c.attrs.length, c.tag && c.tag !== '*' ? 1 : 0]);
    if (c.pe) s = add3(s, [0, 0, 1]);
    for (const p of c.pseudos) {
      if (p.name === 'where') continue;
      if (p.list) s = add3(s, maxOf(p.list));
      else s = add3(s, [0, 1, 0]);
    }
  }
  return s;
}

export const specText = (s) => s.join('-');

export function selectorSpecificity(text) {
  const list = parseSelectorList(text);
  return list.map(specificity);
}

// ── Coincidencia ───────────────────────────────────────────────────────

const siblings = (el) => (el.parent ? childElements(el.parent) : [el]);

function attrMatch(el, { name, op, value, ci }) {
  if (!(name in el.attrs)) return false;
  if (!op) return true;
  let v = el.attrs[name];
  let want = value;
  if (ci) {
    v = v.toLowerCase();
    want = want.toLowerCase();
  }
  switch (op) {
    case '=':
      return v === want;
    case '~=':
      return v.split(/\s+/).includes(want);
    case '|=':
      return v === want || v.startsWith(want + '-');
    case '^=':
      return want !== '' && v.startsWith(want);
    case '$=':
      return want !== '' && v.endsWith(want);
    case '*=':
      return want !== '' && v.includes(want);
    default:
      return false;
  }
}

const FORM_FIELDS = new Set(['input', 'select', 'textarea']);

function pseudoMatch(el, p) {
  const sib = siblings(el);
  const pos = sib.indexOf(el) + 1;
  const same = sib.filter((x) => x.tag === el.tag);
  const posT = same.indexOf(el) + 1;
  switch (p.name) {
    case 'first-child':
      return pos === 1;
    case 'last-child':
      return pos === sib.length;
    case 'only-child':
      return sib.length === 1;
    case 'nth-child':
      return nthMatch(p.nth, pos);
    case 'nth-last-child':
      return nthMatch(p.nth, sib.length - pos + 1);
    case 'first-of-type':
      return posT === 1;
    case 'last-of-type':
      return posT === same.length;
    case 'only-of-type':
      return same.length === 1;
    case 'nth-of-type':
      return nthMatch(p.nth, posT);
    case 'nth-last-of-type':
      return nthMatch(p.nth, same.length - posT + 1);
    case 'not':
      return !p.list.some((c) => matchComplex(el, c));
    case 'is':
    case 'where':
      return p.list.some((c) => matchComplex(el, c));
    case 'has':
      return p.list.some((c) => descendants(el).some((d) => matchComplex(d, c)));
    case 'empty':
      return !el.children.some((c) => c.type === 'element' || (c.type === 'text' && c.text.length));
    case 'root':
      return el.parent?.type === 'document';
    case 'link':
      return (el.tag === 'a' || el.tag === 'area') && 'href' in el.attrs;
    case 'checked':
      return 'checked' in el.attrs || (el.tag === 'option' && 'selected' in el.attrs);
    case 'disabled':
      return FORM_FIELDS.has(el.tag) || el.tag === 'button' ? 'disabled' in el.attrs : false;
    case 'enabled':
      return (FORM_FIELDS.has(el.tag) || el.tag === 'button') && !('disabled' in el.attrs);
    case 'required':
      return FORM_FIELDS.has(el.tag) && 'required' in el.attrs;
    case 'optional':
      return FORM_FIELDS.has(el.tag) && !('required' in el.attrs);
    case 'read-only':
      return 'readonly' in el.attrs;
    case 'read-write':
      return FORM_FIELDS.has(el.tag) && !('readonly' in el.attrs);
    case 'placeholder-shown':
      return 'placeholder' in el.attrs && !el.attrs.value;
    case 'lang': {
      for (let n = el; n && n.type === 'element'; n = n.parent) if (n.attrs.lang) return n.attrs.lang === p.arg.trim() || n.attrs.lang.startsWith(p.arg.trim() + '-');
      return false;
    }
    default:
      return false; // las dinámicas (:hover…) no se cumplen con la página quieta
  }
}

function matchCompound(el, c) {
  if (c.tag && c.tag !== '*' && el.tag !== c.tag) return false;
  const classes = (el.attrs.class ?? '').split(/\s+/).filter(Boolean);
  if (c.ids.some((id) => el.attrs.id !== id)) return false;
  if (c.classes.some((k) => !classes.includes(k))) return false;
  if (c.attrs.some((a) => !attrMatch(el, a))) return false;
  return c.pseudos.every((p) => pseudoMatch(el, p));
}

// De derecha a izquierda, como los navegadores.
export function matchComplex(el, complex, k = complex.parts.length - 1) {
  const part = complex.parts[k];
  if (!matchCompound(el, part.compound)) return false;
  if (k === 0) return true;
  const comb = part.comb;
  if (comb === '>') return el.parent?.type === 'element' && matchComplex(el.parent, complex, k - 1);
  if (comb === ' ') {
    for (let p = el.parent; p && p.type === 'element'; p = p.parent) if (matchComplex(p, complex, k - 1)) return true;
    return false;
  }
  const sib = siblings(el);
  const idx = sib.indexOf(el);
  if (comb === '+') return idx > 0 && matchComplex(sib[idx - 1], complex, k - 1);
  if (comb === '~') return sib.slice(0, idx).some((s) => matchComplex(s, complex, k - 1));
  return false;
}

function descendants(node) {
  const out = [];
  const visit = (n) => {
    for (const c of n.children ?? []) {
      if (c.type === 'element') {
        out.push(c);
        visit(c);
      }
    }
  };
  visit(node);
  return out;
}

// Los elementos del documento que encajan, en orden de documento. Los
// selectores con pseudoelemento (::before) apuntan al elemento que lo lleva.
export function querySelectorAll(root, text) {
  const list = typeof text === 'string' ? parseSelectorList(text) : text;
  return descendants(root).filter((el) => list.some((c) => matchComplex(el, c)));
}

// ── Hojas de estilo y cascada ──────────────────────────────────────────

export class CssError extends Error {}

// Reglas: [{ selectorText, selectors, decls: [{ prop, value, important }], media, line }]
// Las reglas que no se pueden leer se anotan en errors (como haría el
// navegador, que las ignora y sigue).
export function parseStylesheet(css) {
  const rules = [];
  const errors = [];
  const src = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  let i = 0;
  const lineAt = (k) => src.slice(0, k).split('\n').length;
  const block = (media) => {
    while (i < src.length) {
      while (/\s/.test(src[i] ?? '')) i++;
      if (i >= src.length) return;
      if (src[i] === '}') {
        if (media === null) errors.push({ line: lineAt(i), msg: 'Sobra una llave de cierre }' });
        i++;
        if (media !== null) return;
        continue;
      }
      const start = i;
      const open = src.indexOf('{', i);
      if (open < 0) {
        errors.push({ line: lineAt(i), msg: `Falta la llave { tras «${src.slice(i).trim().slice(0, 30)}»` });
        i = src.length;
        return;
      }
      const head = src.slice(i, open).trim();
      i = open + 1;
      if (head.startsWith('@media')) {
        block(head.slice(6).trim());
        continue;
      }
      const close = src.indexOf('}', i);
      const body = src.slice(i, close < 0 ? src.length : close);
      if (close < 0) errors.push({ line: lineAt(start), msg: `Falta la llave de cierre } de la regla «${head}»` });
      i = close < 0 ? src.length : close + 1;
      if (head.startsWith('@')) continue; // @font-face, @keyframes… no hacen falta aquí
      let selectors;
      try {
        selectors = parseSelectorList(head);
      } catch (e) {
        errors.push({ line: lineAt(start), msg: `Selector no válido «${head}»: ${e.message}` });
        continue;
      }
      const decls = [];
      for (const raw of body.split(';')) {
        const d = raw.trim();
        if (!d) continue;
        const colon = d.indexOf(':');
        if (colon < 1) {
          errors.push({ line: lineAt(start), msg: `En «${head}» falta «:» en «${d}» (se escribe propiedad: valor;)` });
          continue;
        }
        let value = d.slice(colon + 1).trim();
        const important = /!\s*important$/i.test(value);
        if (important) value = value.replace(/!\s*important$/i, '').trim();
        decls.push({ prop: d.slice(0, colon).trim().toLowerCase(), value, important });
      }
      rules.push({ selectorText: head, selectors, decls, media, line: lineAt(start) });
    }
  };
  block(null);
  return { rules, errors };
}

const INHERITED = new Set(['color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'text-align', 'visibility', 'letter-spacing', 'list-style-type', 'cursor']);

// Estilos que gana cada propiedad en un elemento: !important primero,
// luego la especificidad y, a igualdad, la regla que va después. Las
// propiedades heredables pasan del padre si nadie las fija. media: qué
// hacer con las reglas de @media (por defecto, se ignoran).
export function computedStyle(el, rules, { media = () => false } = {}) {
  const win = {};
  let order = 0;
  for (const r of rules) {
    if (r.media !== null && !media(r.media)) continue;
    const spec = r.selectors.filter((c) => matchComplex(el, c) && !c.parts[c.parts.length - 1].compound.pe).map(specificity);
    if (!spec.length) continue;
    const best = spec.reduce((m, s) => (cmp3(s, m) > 0 ? s : m));
    for (const d of r.decls) {
      order++;
      const cand = { value: d.value, important: d.important, spec: best, order, rule: r };
      const old = win[d.prop];
      if (!old || Number(cand.important) - Number(old.important) > 0 || (cand.important === old.important && (cmp3(cand.spec, old.spec) > 0 || (cmp3(cand.spec, old.spec) === 0 && cand.order > old.order)))) win[d.prop] = cand;
    }
  }
  // style="…" en línea: más que cualquier selector (salvo !important).
  if (el.attrs?.style) {
    for (const raw of el.attrs.style.split(';')) {
      const colon = raw.indexOf(':');
      if (colon < 1) continue;
      const prop = raw.slice(0, colon).trim().toLowerCase();
      const value = raw.slice(colon + 1).trim();
      if (!win[prop]?.important) win[prop] = { value, important: false, spec: [1, 0, 0, 0], inline: true };
    }
  }
  const out = Object.fromEntries(Object.entries(win).map(([k, v]) => [k, v.value]));
  if (el.parent?.type === 'element') {
    const parent = computedStyle(el.parent, rules, { media });
    for (const p of INHERITED) if (out[p] === undefined && parent[p] !== undefined) out[p] = parent[p];
  }
  for (const [k, v] of Object.entries(out)) if (v === 'inherit') out[k] = el.parent?.type === 'element' ? computedStyle(el.parent, rules, { media })[k] : undefined;
  return out;
}

// La regla que gana una propiedad (para explicar la cascada).
export function winningRule(el, rules, prop) {
  let best = null;
  let order = 0;
  for (const r of rules) {
    if (r.media !== null) continue;
    const spec = r.selectors.filter((c) => matchComplex(el, c)).map(specificity);
    for (const d of r.decls) {
      order++;
      if (d.prop !== prop || !spec.length) continue;
      const s = spec.reduce((m, x) => (cmp3(x, m) > 0 ? x : m));
      if (!best || Number(d.important) > Number(best.important) || (d.important === best.important && (cmp3(s, best.spec) > 0 || (cmp3(s, best.spec) === 0 && order > best.order)))) best = { rule: r, value: d.value, important: d.important, spec: s, order };
    }
  }
  return best;
}

export { cmp3 as compareSpecificity };
