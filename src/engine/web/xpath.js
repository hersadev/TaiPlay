// XPath 1.0 sobre el árbol de markup.js (modo XML). Rutas absolutas y
// relativas, // y los ejes habituales (child, descendant, parent,
// ancestor, following-sibling, preceding-sibling, attribute, self…),
// predicados con posición o condición, uniones con |, operadores
// (= != < <= > >= and or + - * div mod) y las funciones de uso diario:
// count, sum, position, last, contains, starts-with, string-length,
// normalize-space, concat, substring, not, name, text()…
//
// evaluate(doc, expr) → { type: 'nodes', nodes } | { type: 'number' | 'string' | 'boolean', value }

export class XPathError extends Error {}

// ── Nodos de atributo ──────────────────────────────────────────────────
// Los atributos no son nodos del árbol; se crean al vuelo y se reutilizan
// para que dos consultas devuelvan «el mismo» nodo.
const attrCache = new WeakMap();
function attrNodes(el) {
  if (el.type !== 'element') return [];
  let list = attrCache.get(el);
  if (!list) {
    list = (el.attrOrder ?? Object.keys(el.attrs)).map((name) => ({ type: 'attr', name, value: el.attrs[name], parent: el }));
    attrCache.set(el, list);
  }
  return list;
}

const kids = (n) => (n.type === 'element' || n.type === 'document' ? n.children.filter((c) => c.type !== 'doctype' && c.type !== 'pi') : []);

function descendantsOf(n, out = []) {
  for (const c of kids(n)) {
    out.push(c);
    descendantsOf(c, out);
  }
  return out;
}

export function stringValue(n) {
  if (n.type === 'attr') return n.value;
  if (n.type === 'text' || n.type === 'comment') return n.text;
  return descendantsOf(n)
    .filter((d) => d.type === 'text')
    .map((d) => d.text)
    .join('');
}

// Orden de documento, para devolver los resultados como XPath manda.
function docOrder(doc) {
  const order = new Map();
  let k = 0;
  const visit = (n) => {
    order.set(n, k++);
    for (const a of attrNodes(n)) order.set(a, k++);
    for (const c of kids(n)) visit(c);
  };
  visit(doc);
  return order;
}

// ── Análisis léxico ────────────────────────────────────────────────────

const AXES = ['ancestor-or-self', 'ancestor', 'attribute', 'child', 'descendant-or-self', 'descendant', 'following-sibling', 'following', 'parent', 'preceding-sibling', 'preceding', 'self'];
const NODE_TYPES = ['text', 'node', 'comment', 'processing-instruction'];

function tokenize(src) {
  const toks = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (['//', '..', '::', '!=', '<=', '>='].includes(two)) {
      toks.push({ t: two });
      i += 2;
      continue;
    }
    if ('/()[]@,|.=<>+-*$'.includes(ch)) {
      if (ch === '.' && /\d/.test(src[i + 1] ?? '')) {
        const m = /^\.\d+/.exec(src.slice(i));
        toks.push({ t: 'num', v: Number(m[0]) });
        i += m[0].length;
        continue;
      }
      toks.push({ t: ch });
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const end = src.indexOf(ch, i + 1);
      if (end < 0) throw new XPathError('Falta cerrar las comillas de una cadena');
      toks.push({ t: 'str', v: src.slice(i + 1, end) });
      i = end + 1;
      continue;
    }
    const num = /^\d+(\.\d*)?/.exec(src.slice(i));
    if (num) {
      toks.push({ t: 'num', v: Number(num[0]) });
      i += num[0].length;
      continue;
    }
    const name = /^[A-Za-z_][-\w.]*(:[A-Za-z_][-\w.]*)?/.exec(src.slice(i));
    if (name) {
      toks.push({ t: 'name', v: name[0] });
      i += name[0].length;
      continue;
    }
    throw new XPathError(`Carácter inesperado «${ch}»`);
  }
  // Desambiguación de XPath 1.0: * y and/or/div/mod son operadores si hay
  // algo delante que pueda ser un operando.
  for (let k = 0; k < toks.length; k++) {
    const prev = toks[k - 1];
    const operandBefore = prev && !['@', '::', '(', '[', ',', '/', '//', '|', '+', '-', '=', '!=', '<', '<=', '>', '>=', 'op'].includes(prev.t);
    if (toks[k].t === '*' && operandBefore) toks[k] = { t: 'op', v: '*' };
    else if (toks[k].t === 'name' && operandBefore && ['and', 'or', 'div', 'mod'].includes(toks[k].v)) toks[k] = { t: 'op', v: toks[k].v };
  }
  return toks;
}

// ── Análisis sintáctico (descenso recursivo) ───────────────────────────

function parse(src) {
  const toks = tokenize(src);
  let p = 0;
  const peek = (o = 0) => toks[p + o];
  const is = (t, v) => peek()?.t === t && (v === undefined || peek().v === v);
  const take = (t, v) => {
    if (!is(t, v)) throw new XPathError(peek() ? `Se esperaba «${v ?? t}» y hay «${peek().v ?? peek().t}»` : `Falta «${v ?? t}» al final`);
    return toks[p++];
  };
  const binary = (next, ops) => () => {
    let left = next();
    while (peek() && ops.some((o) => (peek().t === 'op' ? peek().v === o : peek().t === o))) {
      const op = peek().v ?? peek().t;
      p++;
      left = { k: 'bin', op, left, right: next() };
    }
    return left;
  };
  const unary = () => {
    if (is('-')) {
      p++;
      return { k: 'neg', e: unary() };
    }
    return union();
  };
  const mult = binary(unary, ['*', 'div', 'mod']);
  const additive = binary(mult, ['+', '-']);
  const relational = binary(additive, ['<', '<=', '>', '>=']);
  const equality = binary(relational, ['=', '!=']);
  const and = binary(equality, ['and']);
  const or = binary(and, ['or']);

  function union() {
    let left = pathExpr();
    while (is('|')) {
      p++;
      left = { k: 'union', left, right: pathExpr() };
    }
    return left;
  }

  function isStepStart() {
    const t = peek();
    if (!t) return false;
    if (['.', '..', '@', '*'].includes(t.t)) return true;
    if (t.t === 'name') {
      if (peek(1)?.t === '(' && !NODE_TYPES.includes(t.v)) return false;
      return true;
    }
    return false;
  }

  function pathExpr() {
    if (is('/') || is('//')) return locationPath();
    const t = peek();
    const isPrimary = t && (t.t === 'str' || t.t === 'num' || t.t === '(' || t.t === '$' || (t.t === 'name' && peek(1)?.t === '(' && !NODE_TYPES.includes(t.v)));
    if (!isPrimary) return locationPath();
    let e = primary();
    while (is('[')) {
      p++;
      e = { k: 'filter', e, pred: or() };
      take(']');
    }
    if (is('/') || is('//')) {
      const steps = [];
      relative(steps);
      return { k: 'path', from: e, steps };
    }
    return e;
  }

  function primary() {
    const t = peek();
    if (t.t === 'str') {
      p++;
      return { k: 'lit', v: t.v };
    }
    if (t.t === 'num') {
      p++;
      return { k: 'lit', v: t.v };
    }
    if (t.t === '(') {
      p++;
      const e = or();
      take(')');
      return e;
    }
    if (t.t === '$') throw new XPathError('Las variables ($x) no se usan en estas prácticas');
    const name = take('name').v;
    take('(');
    const args = [];
    if (!is(')')) {
      args.push(or());
      while (is(',')) {
        p++;
        args.push(or());
      }
    }
    take(')');
    if (!FUNCS[name]) throw new XPathError(`La función ${name}() no existe (o no está en el simulador)`);
    return { k: 'call', name, args };
  }

  function locationPath() {
    const steps = [];
    let absolute = false;
    if (is('/')) {
      p++;
      absolute = true;
      if (!isStepStart()) return { k: 'path', absolute, steps };
    } else if (is('//')) {
      p++;
      absolute = true;
      steps.push({ axis: 'descendant-or-self', test: { type: 'node' }, preds: [] });
    }
    steps.push(step());
    relative(steps);
    return { k: 'path', absolute, steps };
  }

  function relative(steps) {
    while (is('/') || is('//')) {
      if (peek().t === '//') steps.push({ axis: 'descendant-or-self', test: { type: 'node' }, preds: [] });
      p++;
      steps.push(step());
    }
  }

  function step() {
    if (is('.')) {
      p++;
      return { axis: 'self', test: { type: 'node' }, preds: [] };
    }
    if (is('..')) {
      p++;
      return { axis: 'parent', test: { type: 'node' }, preds: [] };
    }
    let axis = 'child';
    if (is('@')) {
      p++;
      axis = 'attribute';
    } else if (is('name') && peek(1)?.t === '::') {
      axis = take('name').v;
      if (!AXES.includes(axis)) throw new XPathError(`${axis}:: no es un eje de XPath`);
      p++;
    }
    let test;
    if (is('*')) {
      p++;
      test = { type: 'any' };
    } else {
      const t = peek();
      if (!t || t.t !== 'name') throw new XPathError(t ? `Se esperaba un nombre de nodo y hay «${t.v ?? t.t}»` : 'La expresión está incompleta');
      p++;
      if (NODE_TYPES.includes(t.v) && is('(')) {
        p++;
        take(')');
        test = { type: t.v };
      } else test = { type: 'name', name: t.v };
    }
    const preds = [];
    while (is('[')) {
      p++;
      preds.push(or());
      take(']');
    }
    return { axis, test, preds };
  }

  if (!toks.length) throw new XPathError('La expresión está vacía');
  const e = or();
  if (p < toks.length) throw new XPathError(`No se entiende lo que hay a partir de «${toks[p].v ?? toks[p].t}»`);
  return e;
}

// ── Evaluación ─────────────────────────────────────────────────────────

const toNum = (v) => {
  if (v.type === 'number') return v.value;
  if (v.type === 'boolean') return v.value ? 1 : 0;
  const s = v.type === 'string' ? v.value : v.nodes.length ? stringValue(v.nodes[0]) : '';
  const t = s.trim();
  return t === '' || !/^-?(\d+(\.\d*)?|\.\d+)$/.test(t) ? NaN : Number(t);
};
const toStr = (v) => {
  if (v.type === 'string') return v.value;
  if (v.type === 'boolean') return String(v.value);
  if (v.type === 'number') return Number.isNaN(v.value) ? 'NaN' : Number.isInteger(v.value) ? String(v.value) : String(v.value);
  return v.nodes.length ? stringValue(v.nodes[0]) : '';
};
const toBool = (v) => (v.type === 'boolean' ? v.value : v.type === 'number' ? v.value !== 0 && !Number.isNaN(v.value) : v.type === 'string' ? v.value.length > 0 : v.nodes.length > 0);
const N = (value) => ({ type: 'number', value });
const S = (value) => ({ type: 'string', value });
const B = (value) => ({ type: 'boolean', value });

const FUNCS = {
  count: (c, [a]) => N(nodesOf(a, 'count').length),
  sum: (c, [a]) => N(nodesOf(a, 'sum').reduce((s, n) => s + toNum(S(stringValue(n))), 0)),
  last: (c) => N(c.size),
  position: (c) => N(c.pos),
  contains: (c, [a, b]) => B(toStr(a).includes(toStr(b))),
  'starts-with': (c, [a, b]) => B(toStr(a).startsWith(toStr(b))),
  'ends-with': (c, [a, b]) => B(toStr(a).endsWith(toStr(b))),
  'string-length': (c, [a]) => N([...(a ? toStr(a) : stringValue(c.node))].length),
  'normalize-space': (c, [a]) => S((a ? toStr(a) : stringValue(c.node)).trim().replace(/\s+/g, ' ')),
  concat: (c, args) => S(args.map(toStr).join('')),
  substring: (c, [s, start, len]) => {
    const str = [...toStr(s)];
    const st = Math.round(toNum(start));
    const end = len ? st + Math.round(toNum(len)) : Infinity;
    return S(str.filter((_, k) => k + 1 >= st && k + 1 < end).join(''));
  },
  'substring-before': (c, [a, b]) => {
    const x = toStr(a);
    const k = x.indexOf(toStr(b));
    return S(k < 0 ? '' : x.slice(0, k));
  },
  'substring-after': (c, [a, b]) => {
    const x = toStr(a);
    const y = toStr(b);
    const k = x.indexOf(y);
    return S(k < 0 ? '' : x.slice(k + y.length));
  },
  'upper-case': (c, [a]) => S(toStr(a).toUpperCase()),
  'lower-case': (c, [a]) => S(toStr(a).toLowerCase()),
  translate: (c, [a, b, d]) => {
    const from = [...toStr(b)];
    const to = [...toStr(d)];
    return S([...toStr(a)].map((ch) => (from.includes(ch) ? to[from.indexOf(ch)] ?? '' : ch)).join(''));
  },
  not: (c, [a]) => B(!toBool(a)),
  true: () => B(true),
  false: () => B(false),
  boolean: (c, [a]) => B(toBool(a)),
  number: (c, [a]) => N(a ? toNum(a) : toNum(S(stringValue(c.node)))),
  string: (c, [a]) => S(a ? toStr(a) : stringValue(c.node)),
  round: (c, [a]) => N(Math.round(toNum(a))),
  floor: (c, [a]) => N(Math.floor(toNum(a))),
  ceiling: (c, [a]) => N(Math.ceil(toNum(a))),
  name: (c, [a]) => {
    const n = a ? nodesOf(a, 'name')[0] : c.node;
    return S(n ? (n.type === 'attr' ? n.name : n.tag ?? '') : '');
  },
  'local-name': (c, args) => {
    const s = FUNCS.name(c, args).value;
    return S(s.includes(':') ? s.split(':')[1] : s);
  },
};

function nodesOf(v, fn) {
  if (v?.type !== 'nodes') throw new XPathError(`${fn}() necesita un conjunto de nodos, por ejemplo ${fn}(//alumno)`);
  return v.nodes;
}

function axisNodes(n, axis) {
  switch (axis) {
    case 'child':
      return kids(n);
    case 'attribute':
      return attrNodes(n);
    case 'self':
      return [n];
    case 'parent':
      return n.parent ? [n.parent] : [];
    case 'descendant':
      return descendantsOf(n);
    case 'descendant-or-self':
      return [n, ...descendantsOf(n)];
    case 'ancestor': {
      const out = [];
      for (let x = n.parent; x; x = x.parent) out.push(x);
      return out;
    }
    case 'ancestor-or-self': {
      const out = [n];
      for (let x = n.parent; x; x = x.parent) out.push(x);
      return out;
    }
    case 'following-sibling':
    case 'preceding-sibling': {
      if (!n.parent || n.type === 'attr') return [];
      const sib = kids(n.parent);
      const k = sib.indexOf(n);
      return axis === 'following-sibling' ? sib.slice(k + 1) : sib.slice(0, k).reverse();
    }
    case 'following':
    case 'preceding': {
      const all = descendantsOf(rootOf(n));
      const k = all.indexOf(n);
      const anc = new Set(axisNodes(n, 'ancestor'));
      return axis === 'following' ? all.slice(k + 1).filter((x) => !descendantsOf(n).includes(x)) : all.slice(0, k).filter((x) => !anc.has(x)).reverse();
    }
    default:
      return [];
  }
}

const rootOf = (n) => {
  let x = n;
  while (x.parent) x = x.parent;
  return x;
};

function testNode(n, test, axis) {
  switch (test.type) {
    case 'node':
      return true;
    case 'text':
      return n.type === 'text';
    case 'comment':
      return n.type === 'comment';
    case 'any':
      return axis === 'attribute' ? n.type === 'attr' : n.type === 'element';
    case 'name':
      return axis === 'attribute' ? n.type === 'attr' && n.name === test.name : n.type === 'element' && n.tag === test.name;
    default:
      return false;
  }
}

function applyPreds(nodes, preds, ctx) {
  let list = nodes;
  for (const pred of preds) {
    list = list.filter((node, k) => {
      const v = ev(pred, { ...ctx, node, pos: k + 1, size: list.length });
      return v.type === 'number' ? v.value === k + 1 : toBool(v);
    });
  }
  return list;
}

function runSteps(start, steps, ctx) {
  let current = start;
  for (const st of steps) {
    const next = [];
    const seen = new Set();
    for (const n of current) {
      // Los ejes «hacia atrás» numeran las posiciones desde el más cercano.
      const cand = axisNodes(n, st.axis).filter((x) => testNode(x, st.test, st.axis));
      for (const x of applyPreds(cand, st.preds, ctx)) {
        if (!seen.has(x)) {
          seen.add(x);
          next.push(x);
        }
      }
    }
    current = next;
  }
  return sortDoc(current, ctx.order);
}

const sortDoc = (nodes, order) => [...new Set(nodes)].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));

function compare(op, a, b) {
  const cmp = (x, y) => {
    if (op === '=' || op === '!=') {
      let eq;
      if (x.type === 'boolean' || y.type === 'boolean') eq = toBool(x) === toBool(y);
      else if (x.type === 'number' || y.type === 'number') eq = toNum(x) === toNum(y);
      else eq = toStr(x) === toStr(y);
      return op === '=' ? eq : !eq;
    }
    const nx = toNum(x);
    const ny = toNum(y);
    return op === '<' ? nx < ny : op === '<=' ? nx <= ny : op === '>' ? nx > ny : nx >= ny;
  };
  // Con conjuntos de nodos la comparación es existencial: basta con que
  // algún nodo cumpla.
  const expand = (v) => (v.type === 'nodes' ? v.nodes.map((n) => S(stringValue(n))) : [v]);
  if (a.type === 'nodes' && (b.type === 'boolean')) return cmp(B(toBool(a)), b);
  if (b.type === 'nodes' && (a.type === 'boolean')) return cmp(a, B(toBool(b)));
  return expand(a).some((x) => expand(b).some((y) => cmp(a.type === 'nodes' && b.type === 'number' ? N(toNum(x)) : x, b.type === 'nodes' && a.type === 'number' ? N(toNum(y)) : y)));
}

function ev(e, ctx) {
  switch (e.k) {
    case 'lit':
      return typeof e.v === 'number' ? N(e.v) : S(e.v);
    case 'neg':
      return N(-toNum(ev(e.e, ctx)));
    case 'call':
      return FUNCS[e.name](ctx, e.args.map((a) => ev(a, ctx)));
    case 'union': {
      const l = ev(e.left, ctx);
      const r = ev(e.right, ctx);
      if (l.type !== 'nodes' || r.type !== 'nodes') throw new XPathError('«|» une conjuntos de nodos: //nombre | //apellido');
      return { type: 'nodes', nodes: sortDoc([...l.nodes, ...r.nodes], ctx.order) };
    }
    case 'filter': {
      const v = ev(e.e, ctx);
      return { type: 'nodes', nodes: applyPreds(nodesOf(v, 'filtro'), [e.pred], ctx) };
    }
    case 'path': {
      let start;
      if (e.from) start = nodesOf(ev(e.from, ctx), 'ruta');
      else start = e.absolute ? [ctx.doc] : [ctx.node];
      return { type: 'nodes', nodes: runSteps(start, e.steps, ctx) };
    }
    case 'bin': {
      if (e.op === 'and') return B(toBool(ev(e.left, ctx)) && toBool(ev(e.right, ctx)));
      if (e.op === 'or') return B(toBool(ev(e.left, ctx)) || toBool(ev(e.right, ctx)));
      const l = ev(e.left, ctx);
      const r = ev(e.right, ctx);
      if (['=', '!=', '<', '<=', '>', '>='].includes(e.op)) return B(compare(e.op, l, r));
      const x = toNum(l);
      const y = toNum(r);
      return N(e.op === '+' ? x + y : e.op === '-' ? x - y : e.op === '*' ? x * y : e.op === 'div' ? x / y : x % y);
    }
    default:
      throw new XPathError('Expresión no válida');
  }
}

export function evaluate(doc, expr, contextNode = doc) {
  const tree = parse(expr);
  const ctx = { doc, node: contextNode, pos: 1, size: 1, order: docOrder(doc) };
  return ev(tree, ctx);
}

// Para enseñar un resultado: los elementos como <etiqueta>…</etiqueta>,
// los atributos como nombre="valor" y los textos tal cual.
export function describeNode(n) {
  if (n.type === 'attr') return `${n.name}="${n.value}"`;
  if (n.type === 'text') return JSON.stringify(n.text);
  if (n.type === 'comment') return `<!--${n.text}-->`;
  if (n.type === 'document') return '(documento)';
  const attrs = (n.attrOrder ?? Object.keys(n.attrs)).map((k) => ` ${k}="${n.attrs[k]}"`).join('');
  const inner = stringValue(n).trim().replace(/\s+/g, ' ');
  return `<${n.tag}${attrs}>${inner.length > 50 ? inner.slice(0, 47) + '…' : inner}</${n.tag}>`;
}

export const valueText = (v) => (v.type === 'nodes' ? `${v.nodes.length} nodo${v.nodes.length === 1 ? '' : 's'}` : toStr(v));

// ¿Dos resultados son iguales? (mismos nodos, o mismo valor)
export function sameResult(a, b) {
  if (a.type === 'nodes' || b.type === 'nodes') {
    if (a.type !== 'nodes' || b.type !== 'nodes') return false;
    return a.nodes.length === b.nodes.length && a.nodes.every((n, k) => n === b.nodes[k]);
  }
  if (a.type === 'number' || b.type === 'number') return toNum(a) === toNum(b);
  return toStr(a) === toStr(b);
}
